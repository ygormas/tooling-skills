#!/usr/bin/env python3
"""Verifica o formato das skills e os links internos do repositório.

Uso: python3 tools/verificar_skills.py [raiz do repositório]

Sai com código 1 quando encontra problema, um por linha, com o arquivo. Usa só a
biblioteca padrão. Não acessa a rede: links para outros sites não são testados.
"""
import os
import re
import sys
from pathlib import Path

LIMITE_DESCRICAO = 900  # bytes, não caracteres (AGENTS.md)
SECAO_PLATAFORMA = "Plataforma e origem do registro"
# Título da mesma seção nas skills em inglês (exceção ao §2, registrada no README).
SECAO_PLATAFORMA_EN = "Platform and provenance"
# O repositório foi recriado em 24/12/2026 e a numeração dos PRs recomeçou: um link
# antigo dá 404 hoje e, no futuro, pode abrir o PR errado.
PR_PROPRIO = re.compile(r"github\.com/ygormas/tooling-skills/(?:pull|issues)/\d+")
LINK = re.compile(r"\]\(\s*<?([^)\s>]+)>?(?:\s+\"[^\"]*\")?\s*\)")
ARQUIVO_DE_APOIO = re.compile(r"`((?:references|scripts|assets)/[\w./-]+\.\w+)`")
CERCA = re.compile(r"^\s*(```|~~~)")


def sem_blocos_de_codigo(texto):
    """Troca o conteúdo dos blocos de código por linhas vazias."""
    linhas, marca = [], None
    for linha in texto.splitlines():
        cerca = CERCA.match(linha)
        if cerca and marca in (None, cerca.group(1)):
            marca = None if marca else cerca.group(1)
            linhas.append("")
        else:
            linhas.append("" if marca else linha)
    return "\n".join(linhas)


def ler_frontmatter(texto):
    """Devolve os campos do frontmatter, ou None se ele não existir.

    Só aceita valor em uma linha, que é o formato usado neste repositório.
    """
    partes = re.match(r"---\n(.*?)\n---(?:\n|$)", texto, re.S)
    if not partes:
        return None
    campos = {}
    for linha in partes.group(1).splitlines():
        campo = re.match(r"([\w-]+):\s*(.*)$", linha)
        if campo:
            valor = campo.group(2).strip()
            if len(valor) > 1 and valor[0] == valor[-1] and valor[0] in "\"'":
                valor = valor[1:-1]
            campos[campo.group(1)] = valor
    return campos


def verificar_skill(pasta):
    arquivo = pasta / "SKILL.md"
    if not arquivo.is_file():
        return [(pasta, "falta o SKILL.md")]
    texto = arquivo.read_text(encoding="utf-8")
    campos = ler_frontmatter(texto)
    if campos is None:
        return [(arquivo, "falta o frontmatter com name e description")]

    erros = []
    nome = campos.get("name", "")
    if nome != pasta.name:
        erros.append((arquivo, f'name "{nome}" difere do nome da pasta "{pasta.name}"'))

    descricao = campos.get("description", "")
    tamanho = len(descricao.encode("utf-8"))
    if not descricao or descricao[0] in "|>":
        erros.append((arquivo, "description vazia ou em mais de uma linha; escreva em uma linha só"))
    elif tamanho >= LIMITE_DESCRICAO:
        erros.append((arquivo, f"description com {tamanho} bytes; o limite é ficar abaixo de {LIMITE_DESCRICAO}"))

    corpo = sem_blocos_de_codigo(texto)
    if not re.search(rf"^#+ (?:{SECAO_PLATAFORMA}|{SECAO_PLATAFORMA_EN})\s*$", corpo, re.M):
        erros.append((arquivo, f'falta a seção "{SECAO_PLATAFORMA}"'))
    for citado in sorted(set(ARQUIVO_DE_APOIO.findall(corpo))):
        if not (pasta / citado).is_file():
            erros.append((arquivo, f"cita {citado}, que não existe na skill"))
    return erros


def verificar_links(raiz, arquivo):
    erros = []
    corpo = sem_blocos_de_codigo(arquivo.read_text(encoding="utf-8"))
    for destino in LINK.findall(corpo):
        if PR_PROPRIO.search(destino):
            erros.append((arquivo, f"link para PR ou issue deste repositório: {destino}; descreva o que ele mostra"))
            continue
        caminho = destino.split("#")[0]
        if not caminho or re.match(r"[a-zA-Z][\w+.-]*:", destino):
            continue
        base = raiz if caminho.startswith("/") else arquivo.parent
        if not (base / caminho.lstrip("/")).exists():
            erros.append((arquivo, f"link quebrado: {destino}"))
    return erros


def verificar(raiz):
    raiz = Path(raiz).resolve()
    pastas = sorted(p for p in (raiz / "skills").glob("*") if p.is_dir())
    if not pastas:
        return [(Path("skills"), "nenhuma skill encontrada")], 0
    erros = [erro for pasta in pastas for erro in verificar_skill(pasta)]
    for arquivo in sorted(raiz.rglob("*.md")):
        if ".git" not in arquivo.parts and "node_modules" not in arquivo.parts:
            erros += verificar_links(raiz, arquivo)
    return [(caminho.relative_to(raiz), erro) for caminho, erro in erros], len(pastas)


def main():
    for saida in (sys.stdout, sys.stderr):
        saida.reconfigure(encoding="utf-8")  # o console do Windows não é UTF-8
    raiz = sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
    erros, total = verificar(raiz)
    no_actions = os.environ.get("GITHUB_ACTIONS") == "true"
    for arquivo, erro in erros:
        caminho = Path(arquivo).as_posix()
        print(f"::error file={caminho}::{caminho}: {erro}" if no_actions else f"{caminho}: {erro}")
    if erros:
        print(f"{len(erros)} problema(s) em {total} skill(s).")
        return 1
    print(f"{total} skills no padrão, links internos em ordem.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
