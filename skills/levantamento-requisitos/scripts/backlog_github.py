#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Backlog de requisitos <-> GitHub Issues.

Uso:
    python backlog_github.py validar  requisitos.json
    python backlog_github.py importar requisitos.json --repo dono/repositorio
    python backlog_github.py importar requisitos.json --repo dono/repositorio --aplicar \\
                                      --baseline docs/baseline/scope-v1.json
    python backlog_github.py exportar --repo dono/repositorio saida.json \\
                                      [--base docs/baseline/scope-v1.json]

validar   Confere o arquivo contra o schema e as regras de consistência. Erro bloqueia
          a importação; aviso não bloqueia, mas deve ser resolvido ou justificado.
importar  Sem --aplicar, só simula: mostra o que seria criado. Com --aplicar, cria as
          etiquetas, os marcos e uma Issue por requisito. É idempotente: requisito que
          já tem Issue (marcador <!-- req-id: ... -->) não é recriado nem alterado.
          Com --baseline, grava o escopo congelado com o número de cada Issue.
exportar  Lê as Issues de requisito e devolve o backlog no mesmo schema, com o número
          e a situação de cada Issue. Serve para a planilha e para o retrato por release.

Autenticação: nas sessões do Claude o proxy autentica sozinho. Fora delas, defina
GITHUB_TOKEN (ou GH_TOKEN). GITHUB_API_URL troca o endereço da API (usado em teste).

Referência completa: references/github-issues.md e references/schema-requisitos.md.
"""
import argparse
import datetime
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.request

# Console do Windows (cp1252) não imprime "→" nem acentos sem isto.
for _fluxo in (sys.stdout, sys.stderr):
    if hasattr(_fluxo, "reconfigure"):
        _fluxo.reconfigure(encoding="utf-8", errors="replace")

VERSAO = "2.0.0"

PRIORIDADES = ["MVP", "V2", "V3"]
COMPLEXIDADES = {"Baixa": "size:s", "Média": "size:m", "Alta": "size:l"}
TIPOS = {
    "funcional": {"prefixo": "RF", "label": "type:functional"},
    "nao-funcional": {"prefixo": "RNF", "label": "type:non-functional"},
    "seguranca": {"prefixo": "RS", "label": "type:security"},
}
PREFIXO_TIPO = {v["prefixo"]: k for k, v in TIPOS.items()}
LABEL_TIPO = {v["label"]: k for k, v in TIPOS.items()}
RE_ID = re.compile(r"^(RF|RNF|RS)-(\d{3,})$")
RE_REF = re.compile(r"\b(RF|RNF|RS)-\d{3,}\b")
RE_MARCADOR = re.compile(r"<!--\s*req-id:\s*((?:RF|RNF|RS)-\d{3,})\s*-->")

LABELS_FIXAS = [
    ("type:functional", "1D76DB", "Requisito funcional (RF)"),
    ("type:non-functional", "5319E7", "Requisito não funcional (RNF)"),
    ("type:security", "B60205", "Requisito de segurança ou privacidade (RS)"),
    ("type:task", "C5DEF5", "Card filho de um requisito"),
    ("type:bug", "D73A4A", "Defeito"),
    ("type:scope-change", "FBCA04", "Pedido de mudança de escopo depois do G2"),
    ("type:release", "0E8A16", "Checklist de publicação de uma versão (G4)"),
    ("size:s", "EDEDED", "Complexidade baixa"),
    ("size:m", "BFDADC", "Complexidade média"),
    ("size:l", "8BA5A8", "Complexidade alta"),
    ("risk:security", "E99695", "Toca login, permissão, upload, pagamento ou dado pessoal: exige revisão segura"),
    ("status:ready", "2EA44F", "Cumpriu a Definição de Pronto para Começar (G3)"),
]
COR_MODULO = "D4C5F9"
MARCOS = [
    ("MVP", "Sem isso o produto não resolve o problema nem sustenta a primeira venda"),
    ("V2", "Aumenta valor e diferenciação; o cliente sobrevive um ciclo sem"),
    ("V3", "Depende de hardware, escala, integração pesada ou base histórica"),
]
DOR = [
    "Critérios de aceite verificáveis, incluindo o caminho de erro",
    "Dependências resolvidas",
    "Tela referenciada no protótipo, quando houver",
    "Risco classificado",
    "Cabe em um PR que dá para ler de uma vez",
]
PALAVRAS_RISCO = ["login", "senha", "autentic", "permiss", "perfil de acesso", "upload", "anexo",
                  "pagamento", "cartão", "pix", "boleto", "dado pessoal", "dados pessoais", "cpf",
                  "lgpd", "token", "credencial", "biometria", "localização"]


# ---------------------------------------------------------------- utilidades

def slug(texto, limite=40):
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    t = re.sub(r"[^a-zA-Z0-9]+", "-", t).strip("-").lower()
    return t[:limite].rstrip("-")


def label_modulo(modulo_id):
    return "module:" + slug(modulo_id, 42)


def tipo_de(req):
    if req.get("tipo"):
        return req["tipo"]
    m = RE_ID.match(str(req.get("id", "")))
    return PREFIXO_TIPO.get(m.group(1)) if m else None


def refs(texto):
    return [m.group(0) for m in RE_REF.finditer(str(texto or ""))]


def deps_de(req):
    v = req.get("depende_de", "")
    if isinstance(v, list):
        v = ",".join(v)
    return refs(v)


def aplicaveis_de(req):
    v = req.get("aplicaveis", [])
    if isinstance(v, str):
        v = [v]
    return [r for item in v for r in refs(item)]


def carregar(caminho):
    with open(caminho, encoding="utf-8") as f:
        return json.load(f)


# ---------------------------------------------------------------- validação

def validar(d):
    erros, avisos = [], []
    for campo in ("projeto", "modulos", "requisitos"):
        if campo not in d:
            erros.append("campo obrigatório ausente no topo do arquivo: '%s'" % campo)
    if erros:
        return erros, avisos

    reqs = d["requisitos"]
    mods = {m["id"] for m in d["modulos"]}
    fases = d.get("fases") or []
    ids = [r.get("id") for r in reqs]
    por_id = {r.get("id"): r for r in reqs}

    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        erros.append("IDs duplicados: %s" % ", ".join(dup))

    labels_mod = {}
    for m in mods:
        lab = label_modulo(m)
        if lab in labels_mod:
            erros.append("módulos '%s' e '%s' geram a mesma etiqueta %s — renomeie um deles"
                         % (labels_mod[lab], m, lab))
        labels_mod[lab] = m

    for r in reqs:
        rid = r.get("id", "?")
        tipo = tipo_de(r)
        if not r.get("tipo"):
            avisos.append("%s: campo 'tipo' ausente — inferido como '%s' pelo prefixo" % (rid, tipo))
        if tipo not in TIPOS:
            erros.append("%s: tipo '%s' inválido (use funcional, nao-funcional ou seguranca)" % (rid, tipo))
            continue
        m = RE_ID.match(str(rid))
        if not m or m.group(1) != TIPOS[tipo]["prefixo"]:
            erros.append("%s: ID não segue o padrão %s-NNN do tipo '%s'" % (rid, TIPOS[tipo]["prefixo"], tipo))
        for campo in ("modulo", "fase", "titulo", "descricao", "prioridade"):
            if not r.get(campo):
                erros.append("%s: campo obrigatório '%s' vazio" % (rid, campo))
        if r.get("modulo") and r["modulo"] not in mods:
            erros.append("%s: módulo '%s' não está declarado em 'modulos'" % (rid, r["modulo"]))
        if fases and r.get("fase") and r["fase"] not in fases:
            erros.append("%s: fase '%s' fora da lista declarada" % (rid, r["fase"]))
        if r.get("prioridade") and r["prioridade"] not in PRIORIDADES:
            erros.append("%s: prioridade '%s' inválida (use MVP, V2 ou V3)" % (rid, r["prioridade"]))
        if r.get("complexidade") and r["complexidade"] not in COMPLEXIDADES:
            erros.append("%s: complexidade '%s' inválida (use Baixa, Média ou Alta)" % (rid, r["complexidade"]))
        if len(str(r.get("titulo", ""))) > 70:
            avisos.append("%s: título com mais de 70 caracteres — vira título de Issue" % rid)

        crit = r.get("criterios") or []
        if not crit:
            erros.append("%s: sem critérios de aceite" % rid)
        if tipo == "funcional":
            if not r.get("ator"):
                erros.append("%s: requisito funcional sem ator" % rid)
            if not r.get("regras"):
                erros.append("%s: requisito funcional sem regras de negócio" % rid)
            if 0 < len(crit) < 2:
                avisos.append("%s: só um critério de aceite — o padrão pede de 2 a 3" % rid)
            for c in crit:
                cl = c.lower()
                if "quando" not in cl or "então" not in cl:
                    avisos.append("%s: critério fora do formato Dado / Quando / Então: \"%s\"" % (rid, c[:70]))
                    break

        texto = " ".join([str(r.get("titulo", "")), str(r.get("descricao", ""))] + list(r.get("regras", []))).lower()
        if not r.get("risco") and any(p in texto for p in PALAVRAS_RISCO):
            avisos.append("%s: menciona tema sensível (login, upload, pagamento, dado pessoal…) "
                          "mas não tem 'risco': true" % rid)

        for ref in deps_de(r) + aplicaveis_de(r):
            if ref == rid:
                erros.append("%s: depende de si mesmo" % rid)
            elif ref not in por_id:
                erros.append("%s: referencia %s, que não existe" % (rid, ref))

    # cadeias de prioridade: quem é MVP não pode depender de V2 ou V3
    ordem = {p: i for i, p in enumerate(PRIORIDADES)}
    for r in reqs:
        pr = ordem.get(r.get("prioridade"))
        for ref in deps_de(r):
            alvo = por_id.get(ref)
            if alvo and pr is not None and ordem.get(alvo.get("prioridade"), -1) > pr:
                erros.append("%s (%s) depende de %s (%s) — a cadeia quebra; alinhe as prioridades"
                             % (r["id"], r["prioridade"], ref, alvo["prioridade"]))

    ciclo = achar_ciclo(reqs)
    if ciclo:
        erros.append("dependência circular: %s" % " → ".join(ciclo))

    rf = [r for r in reqs if tipo_de(r) == "funcional"]
    if rf:
        mvp = sum(1 for r in rf if r.get("prioridade") == "MVP") / len(rf)
        if not 0.25 <= mvp <= 0.40:
            avisos.append("MVP com %.0f%% dos requisitos funcionais — a faixa saudável é de 25%% a 40%%" % (mvp * 100))
    if not any(tipo_de(r) == "nao-funcional" for r in reqs):
        avisos.append("nenhum requisito não funcional (RNF) — desempenho, disponibilidade e capacidade decidem a arquitetura")
    if not any(tipo_de(r) == "seguranca" for r in reqs):
        avisos.append("nenhum requisito de segurança ou privacidade (RS)")
    if d.get("trilha") == "G" and len(rf) < 80:
        avisos.append("trilha G com %d requisitos funcionais — abaixo de 80 costuma indicar checklist de cobertura não aplicado" % len(rf))
    if not d.get("repositorio"):
        avisos.append("campo 'repositorio' ausente — será exigido na importação via --repo")
    return erros, avisos


def achar_ciclo(reqs):
    grafo = {r.get("id"): deps_de(r) + aplicaveis_de(r) for r in reqs}
    estado, pilha = {}, []

    def visita(n):
        estado[n] = 1
        pilha.append(n)
        for v in grafo.get(n, []):
            if v not in grafo:
                continue
            if estado.get(v) == 1:
                return pilha[pilha.index(v):] + [v]
            if v not in estado:
                achado = visita(v)
                if achado:
                    return achado
        estado[n] = 2
        pilha.pop()
        return None

    for n in grafo:
        if n not in estado:
            achado = visita(n)
            if achado:
                return achado
    return None


def ordem_topologica(reqs):
    """Dependências primeiro; empate por tipo (RS, RNF, RF) e ID. Assim cada Issue nasce
    já com o número das que ela referencia, sem segunda passada."""
    peso = {"seguranca": 0, "nao-funcional": 1, "funcional": 2}
    chave = lambda r: (peso.get(tipo_de(r), 9), r["id"])
    pendentes = {r["id"]: set(deps_de(r) + aplicaveis_de(r)) for r in reqs}
    por_id = {r["id"]: r for r in reqs}
    feitos, saida = set(), []
    while pendentes:
        prontos = sorted((por_id[i] for i, d in pendentes.items() if d <= feitos), key=chave)
        if not prontos:  # não deveria ocorrer: ciclo é barrado na validação
            prontos = sorted((por_id[i] for i in pendentes), key=chave)
        for r in prontos:
            saida.append(r)
            feitos.add(r["id"])
            pendentes.pop(r["id"], None)
    return saida


# ---------------------------------------------------------------- corpo da Issue

def com_numero(ref, mapa):
    n = mapa.get(ref)
    return "%s (#%d)" % (ref, n) if n else ref


def corpo_issue(r, mapa):
    deps = deps_de(r)
    apl = aplicaveis_de(r)
    linhas = ["<!-- req-id: %s -->" % r["id"], ""]
    linhas.append("- **Módulo:** %s" % r["modulo"])
    linhas.append("- **Fase:** %s" % r["fase"])
    linhas.append("- **Ator:** %s" % (r.get("ator") or "—"))
    linhas.append("- **Depende de:** %s" % (", ".join(com_numero(x, mapa) for x in deps) if deps else "—"))
    linhas += ["", "## Descrição", "", r["descricao"], "", "## Regras de negócio", ""]
    linhas += ["- " + x for x in r.get("regras", [])] or ["—"]
    linhas += ["", "## Critérios de aceite", ""]
    linhas += ["- " + x for x in r.get("criterios", [])]
    linhas += ["", "## Requisitos não funcionais e de segurança aplicáveis", ""]
    linhas += ["- " + com_numero(x, mapa) for x in apl] or ["—"]
    linhas += ["", "## Fora do escopo", ""]
    linhas += ["- " + x for x in r.get("fora_escopo", [])] or ["—"]
    linhas += ["", "## Pronto para começar (DoR)", ""]
    linhas += ["- [ ] " + x for x in DOR]
    return "\n".join(linhas) + "\n"


def labels_de(r):
    labs = [TIPOS[tipo_de(r)]["label"], label_modulo(r["modulo"])]
    if r.get("complexidade") in COMPLEXIDADES:
        labs.append(COMPLEXIDADES[r["complexidade"]])
    if r.get("risco"):
        labs.append("risk:security")
    return labs


def titulo_issue(r):
    return "%s · %s" % (r["id"], r["titulo"])


# ---------------------------------------------------------------- API do GitHub

class GitHub:
    def __init__(self, repo, pausa=1.0):
        if not re.match(r"^[\w.-]+/[\w.-]+$", repo or ""):
            sys.exit("ERRO: --repo deve ter o formato dono/repositorio")
        self.base = os.environ.get("GITHUB_API_URL", "https://api.github.com").rstrip("/")
        self.repo = repo
        self.pausa = pausa
        self.token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
        self.criacoes = 0

    def _req(self, metodo, caminho, corpo=None, tentativas=4):
        url = caminho if caminho.startswith("http") else "%s/repos/%s%s" % (self.base, self.repo, caminho)
        dados = json.dumps(corpo).encode() if corpo is not None else None
        cab = {"Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28",
               "User-Agent": "backlog-github/" + VERSAO}
        if dados is not None:
            cab["Content-Type"] = "application/json"
        if self.token:
            cab["Authorization"] = "Bearer " + self.token
        for tentativa in range(tentativas):
            req = urllib.request.Request(url, data=dados, method=metodo, headers=cab)
            try:
                with urllib.request.urlopen(req, timeout=60) as resp:
                    texto = resp.read().decode() or "null"
                    return json.loads(texto), resp.headers
            except urllib.error.HTTPError as e:
                texto = e.read().decode(errors="replace")
                limite = e.code in (403, 429) and ("rate limit" in texto.lower() or e.headers.get("Retry-After"))
                if limite and tentativa < tentativas - 1:
                    espera = int(e.headers.get("Retry-After") or 60)
                    print("  limite de taxa da API — aguardando %ds" % espera)
                    time.sleep(espera)
                    continue
                raise SystemExit("ERRO %d em %s %s: %s" % (e.code, metodo, url, texto[:300]))
        raise SystemExit("ERRO: tentativas esgotadas em %s %s" % (metodo, url))

    def listar(self, caminho):
        itens, url = [], "%s/repos/%s%s" % (self.base, self.repo, caminho)
        while url:
            pagina, cab = self._req("GET", url)
            itens += pagina
            prox = re.search(r'<([^>]+)>;\s*rel="next"', cab.get("Link", "") or "")
            url = prox.group(1) if prox else None
        return itens

    def criar(self, caminho, corpo):
        resultado, _ = self._req("POST", caminho, corpo)
        self.criacoes += 1
        time.sleep(self.pausa)
        return resultado

    def issues(self):
        return [i for i in self.listar("/issues?state=all&per_page=100") if "pull_request" not in i]


# ---------------------------------------------------------------- importar

def importar(d, gh, aplicar, caminho_baseline):
    reqs = d["requisitos"]
    modulos = {m["id"]: m.get("descricao", "") for m in d["modulos"]}

    labels_existentes = {l["name"] for l in gh.listar("/labels?per_page=100")}
    marcos_existentes = {m["title"]: m["number"] for m in gh.listar("/milestones?state=all&per_page=100")}
    existentes = {}
    for i in gh.issues():
        m = RE_MARCADOR.search(i.get("body") or "")
        if m:
            existentes[m.group(1)] = i["number"]

    novas_labels = [(n, c, desc) for n, c, desc in LABELS_FIXAS if n not in labels_existentes]
    for mid, mdesc in modulos.items():
        n = label_modulo(mid)
        if n not in labels_existentes:
            novas_labels.append((n, COR_MODULO, (mid + " — " + mdesc)[:100]))
    novos_marcos = [(t, desc) for t, desc in MARCOS if t not in marcos_existentes]
    a_criar = [r for r in ordem_topologica(reqs) if r["id"] not in existentes]
    ja_existem = [r for r in reqs if r["id"] in existentes]

    total_criacoes = len(novas_labels) + len(novos_marcos) + len(a_criar)
    print("Repositório: %s" % gh.repo)
    print("Etiquetas a criar: %d | marcos a criar: %d | Issues a criar: %d | já existentes (intocadas): %d"
          % (len(novas_labels), len(novos_marcos), len(a_criar), len(ja_existem)))
    if total_criacoes > 450:
        print("AVISO: %d criações passam perto do limite de 500 por hora da API. "
              "A importação pode pausar; não interrompa." % total_criacoes)

    if not aplicar:
        if a_criar:
            amostra = a_criar[0]
            print("\nAmostra — %s\nEtiquetas: %s | Marco: %s\n\n%s"
                  % (titulo_issue(amostra), ", ".join(labels_de(amostra)), amostra["prioridade"],
                     corpo_issue(amostra, existentes)))
        print("SIMULAÇÃO. Nada foi criado. Rode de novo com --aplicar para criar.")
        return None

    for n, c, desc in novas_labels:
        gh.criar("/labels", {"name": n, "color": c, "description": desc})
    for t, desc in novos_marcos:
        marcos_existentes[t] = gh.criar("/milestones", {"title": t, "description": desc})["number"]

    mapa = dict(existentes)
    for k, r in enumerate(a_criar, start=1):
        issue = gh.criar("/issues", {"title": titulo_issue(r), "body": corpo_issue(r, mapa),
                                     "labels": labels_de(r), "milestone": marcos_existentes[r["prioridade"]]})
        mapa[r["id"]] = issue["number"]
        print("  [%d/%d] #%d %s" % (k, len(a_criar), issue["number"], titulo_issue(r)))

    print("Concluído: %d criações na API." % gh.criacoes)
    if caminho_baseline:
        gravar_baseline(d, mapa, gh.repo, caminho_baseline)
    return mapa


def gravar_baseline(d, mapa, repo, caminho):
    base = json.loads(json.dumps(d))
    for r in base["requisitos"]:
        r["issue"] = mapa.get(r["id"])
    base["repositorio"] = repo
    m = re.search(r"scope-v(\d+)", os.path.basename(caminho))
    base["baseline"] = {"versao": int(m.group(1)) if m else 1,
                        "aprovado_em": datetime.date.today().isoformat(),
                        "gerado_por": "backlog_github.py " + VERSAO,
                        "regra": "Escopo aprovado no G2. Não editar: mudança de escopo entra como Issue type:scope-change."}
    os.makedirs(os.path.dirname(os.path.abspath(caminho)), exist_ok=True)
    with open(caminho, "w", encoding="utf-8") as f:
        json.dump(base, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("Escopo congelado gravado em %s — suba por PR próprio no repositório do projeto." % caminho)


# ---------------------------------------------------------------- exportar

def ler_corpo(corpo):
    meta, secoes, atual = {}, {}, None
    for linha in (corpo or "").splitlines():
        m = re.match(r"^- \*\*(.+?):\*\*\s*(.*)$", linha)
        if m and atual is None:
            meta[m.group(1)] = m.group(2).strip()
            continue
        h = re.match(r"^##\s+(.+?)\s*$", linha)
        if h:
            atual = h.group(1)
            secoes[atual] = []
            continue
        if atual is not None:
            secoes[atual].append(linha)
    return meta, secoes


def itens(linhas):
    saida = []
    for l in linhas:
        m = re.match(r"^- (?:\[[ xX]\] )?(.*)$", l)
        if m and m.group(1).strip() not in ("", "—"):
            saida.append(m.group(1).strip())
    return saida


def sem_numero(texto):
    return re.sub(r"\s*\(#\d+\)", "", texto)


def exportar(gh, base):
    labels = {l["name"]: l for l in gh.listar("/labels?per_page=100")}
    reqs = []
    for i in gh.issues():
        m = RE_MARCADOR.search(i.get("body") or "")
        nomes = [l["name"] for l in i.get("labels", [])]
        if not m or not any(n in LABEL_TIPO for n in nomes):
            continue
        meta, secoes = ler_corpo(i["body"])
        rid = m.group(1)
        titulo = i["title"].split(" · ", 1)[1] if " · " in i["title"] else i["title"]
        tipo = next(LABEL_TIPO[n] for n in nomes if n in LABEL_TIPO)
        deps = sem_numero(meta.get("Depende de", "—"))
        r = {
            "id": rid, "tipo": tipo, "modulo": meta.get("Módulo", ""), "fase": meta.get("Fase", ""),
            "titulo": titulo, "descricao": "\n".join(secoes.get("Descrição", [])).strip(),
            "ator": meta.get("Ator", "—"), "regras": itens(secoes.get("Regras de negócio", [])),
            "criterios": itens(secoes.get("Critérios de aceite", [])),
            "prioridade": (i.get("milestone") or {}).get("title", ""),
            "complexidade": next((k for k, v in COMPLEXIDADES.items() if v in nomes), ""),
            "depende_de": deps if deps.strip() else "—",
            "aplicaveis": [sem_numero(x) for x in itens(secoes.get("Requisitos não funcionais e de segurança aplicáveis", []))],
            "fora_escopo": itens(secoes.get("Fora do escopo", [])),
            "risco": "risk:security" in nomes,
            "issue": i["number"],
            "situacao": "fechada" if i["state"] == "closed" else ("pronta" if "status:ready" in nomes else "aberta"),
        }
        if i["state"] == "closed" and i.get("state_reason") == "not_planned":
            r["situacao"] = "descartada"
        reqs.append(r)

    ordem_tipo = {"funcional": 0, "nao-funcional": 1, "seguranca": 2}
    reqs.sort(key=lambda r: (ordem_tipo[r["tipo"]], int(RE_ID.match(r["id"]).group(2))))
    saida = {k: v for k, v in (base or {}).items() if k not in ("requisitos", "baseline")}
    saida.setdefault("projeto", gh.repo)
    if not saida.get("modulos"):
        mods = {}
        for r in reqs:
            lab = labels.get(label_modulo(r["modulo"]), {})
            desc = (lab.get("description") or "").split(" — ", 1)
            mods.setdefault(r["modulo"], desc[1] if len(desc) > 1 else "")
        saida["modulos"] = [{"id": k, "descricao": v} for k, v in mods.items()]
    if not saida.get("fases"):
        vistas = []
        for r in reqs:
            if r["fase"] not in vistas:
                vistas.append(r["fase"])
        saida["fases"] = vistas
    saida["repositorio"] = gh.repo
    saida["exportado_em"] = datetime.date.today().isoformat()
    saida["requisitos"] = reqs
    return saida


# ---------------------------------------------------------------- principal

def main():
    ap = argparse.ArgumentParser(description="Backlog de requisitos <-> GitHub Issues")
    sub = ap.add_subparsers(dest="cmd", required=True)
    v = sub.add_parser("validar")
    v.add_argument("arquivo")
    im = sub.add_parser("importar")
    im.add_argument("arquivo")
    im.add_argument("--repo", required=True)
    im.add_argument("--aplicar", action="store_true")
    im.add_argument("--baseline")
    im.add_argument("--pausa", type=float, default=1.0, help="segundos entre criações (padrão 1)")
    ex = sub.add_parser("exportar")
    ex.add_argument("saida")
    ex.add_argument("--repo", required=True)
    ex.add_argument("--base", help="escopo congelado de onde herdar fases, módulos, perfis e premissas")
    a = ap.parse_args()

    if a.cmd == "exportar":
        base = carregar(a.base) if a.base else None
        dados = exportar(GitHub(a.repo), base)
        with open(a.saida, "w", encoding="utf-8") as f:
            json.dump(dados, f, ensure_ascii=False, indent=2)
            f.write("\n")
        n = len(dados["requisitos"])
        fechadas = sum(1 for r in dados["requisitos"] if r["situacao"] == "fechada")
        print("Exportado: %s | %d requisitos | %d fechados" % (a.saida, n, fechadas))
        return

    dados = carregar(a.arquivo)
    erros, avisos = validar(dados)
    for x in avisos:
        print("AVISO: " + x)
    for x in erros:
        print("ERRO: " + x)
    print("Validação: %d erro(s), %d aviso(s)" % (len(erros), len(avisos)))
    if erros:
        sys.exit(1)
    if a.cmd == "importar":
        if a.baseline and not a.aplicar:
            print("(--baseline só grava junto com --aplicar)")
        importar(dados, GitHub(a.repo, a.pausa), a.aplicar, a.baseline)


if __name__ == "__main__":
    main()
