#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Gera a planilha de backlog de requisitos a partir de um arquivo JSON.

Uso:
    python gerar_planilha.py requisitos.json saida.xlsx

O JSON precisa seguir o schema descrito em references/schema-requisitos.md.
O script valida o conteúdo antes de gerar e avisa sobre IDs duplicados,
dependências quebradas, módulos não declarados e fases inválidas.
"""
import json
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

FONT = "Arial"
AZUL = "1F3864"
AZUL_CLARO = "D9E2F3"
CINZA = "F2F2F2"
AMARELO = "FFF2CC"
BORDA = Border(*[Side(style="thin", color="BFBFBF")] * 4)
PRIORIDADES = ["MVP", "V2", "V3"]


def validar(d):
    avisos = []
    reqs = d["requisitos"]
    ids = [r["id"] for r in reqs]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        avisos.append("IDs duplicados: %s" % ", ".join(sorted(dup)))
    mods = {m["id"] for m in d["modulos"]}
    fases = set(d.get("fases", []))
    for r in reqs:
        if r["modulo"] not in mods:
            avisos.append("%s: módulo '%s' não está declarado em 'modulos'" % (r["id"], r["modulo"]))
        if fases and r["fase"] not in fases:
            avisos.append("%s: fase '%s' fora da lista declarada" % (r["id"], r["fase"]))
        if r["prioridade"] not in PRIORIDADES:
            avisos.append("%s: prioridade '%s' inválida" % (r["id"], r["prioridade"]))
        if not r.get("regras") or not r.get("criterios"):
            avisos.append("%s: sem regras de negócio ou sem critérios de aceite" % r["id"])
        for dep in str(r.get("depende_de", "")).replace(";", ",").split(","):
            dep = dep.strip()
            if dep.startswith("RF-") and dep not in ids:
                avisos.append("%s: depende de %s, que não existe" % (r["id"], dep))
    return avisos


def cab(ws, headers, widths, row=1):
    for i, h in enumerate(headers, start=1):
        c = ws.cell(row=row, column=i, value=h)
        c.font = Font(name=FONT, size=10, bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor=AZUL)
        c.alignment = Alignment(vertical="center", horizontal="center", wrap_text=True)
        ws.column_dimensions[get_column_letter(i)].width = widths[i - 1]
    ws.row_dimensions[row].height = 30


def gerar(d, destino):
    reqs = d["requisitos"]
    modulos = [m["id"] for m in d["modulos"]]
    fases = d.get("fases") or sorted({r["fase"] for r in reqs})
    total = {p: sum(1 for r in reqs if r["prioridade"] == p) for p in PRIORIDADES}
    wb = Workbook()

    # ---------------- Leia-me ----------------
    ws = wb.active
    ws.title = "Leia-me"
    ws.sheet_view.showGridLines = False
    ws.column_dimensions["A"].width = 3
    ws.column_dimensions["B"].width = 34
    ws.column_dimensions["C"].width = 92

    bloco = [
        ("titulo", d["projeto"]),
        ("sub", d.get("subtitulo", "Backlog de Requisitos Funcionais — documento de trabalho para priorização do MVP")),
        ("branco", ""),
        ("sec", "Como usar esta planilha"),
        ("kv", ("Aba Backlog", "Lista completa dos %d requisitos, com regras de negócio e critérios de aceite." % len(reqs))),
        ("kv", ("Aba Resumo", "Contagem por módulo e por fase. Atualiza sozinha conforme você mexe no Backlog.")),
        ("kv", ("Aba Módulos", "Dicionário dos %d módulos e o que cada um cobre." % len(modulos))),
        ("kv", ("Aba Perfis", "Atores do sistema, base para o desenho de permissões (RBAC).")),
        ("branco", ""),
        ("sec", "Células que você deve preencher (destacadas em amarelo)"),
        ("kv", ("Coluna L — Prioridade final", "Sua decisão. Lista suspensa: MVP, V2, V3 ou Fora de escopo.")),
        ("kv", ("Coluna M — Observações", "Texto livre: dúvidas, ajustes de regra, decisões tomadas.")),
        ("kv", ("Demais colunas", "Não precisam ser editadas para priorizar — edite apenas se quiser corrigir conteúdo.")),
        ("branco", ""),
        ("sec", "Exemplo de preenchimento"),
        ("ex", (d.get("exemplo_id", reqs[0]["id"]) + "  " + d.get("exemplo_titulo", reqs[0]["titulo"]),
                d.get("exemplo_texto", "Prioridade final: MVP   |   Observações: manter no MVP, mas simplificar a v1 — validar com o time técnico."))),
        ("branco", ""),
        ("sec", "Legenda de prioridade"),
        ("kv", ("MVP", "Sem isso o produto não resolve o problema nem sustenta a primeira venda.")),
        ("kv", ("V2", "Aumenta valor e diferenciação, mas o cliente sobrevive sem por um ciclo.")),
        ("kv", ("V3", "Depende de hardware, escala, integração pesada ou maturidade da base de dados.")),
        ("branco", ""),
        ("sec", "Premissas assumidas na priorização"),
    ]
    for par in d.get("premissas", []):
        bloco.append(("kv", (par[0], par[1])))
    bloco.append(("kv", ("Corte proposto", "%d requisitos em MVP, %d em V2, %d em V3 — sugestão do analista, não decisão fechada."
                         % (total["MVP"], total["V2"], total["V3"]))))

    r = 2
    for tipo, val in bloco:
        if tipo == "titulo":
            c = ws.cell(row=r, column=2, value=val); c.font = Font(name=FONT, size=16, bold=True, color=AZUL)
        elif tipo == "sub":
            c = ws.cell(row=r, column=2, value=val); c.font = Font(name=FONT, size=11, italic=True, color="595959")
        elif tipo == "sec":
            c = ws.cell(row=r, column=2, value=val)
            c.font = Font(name=FONT, size=11, bold=True, color="FFFFFF")
            c.fill = PatternFill("solid", fgColor=AZUL)
            ws.cell(row=r, column=3).fill = PatternFill("solid", fgColor=AZUL)
        elif tipo in ("kv", "ex"):
            fill = PatternFill("solid", fgColor=AMARELO) if tipo == "ex" else None
            a = ws.cell(row=r, column=2, value=val[0])
            a.font = Font(name=FONT, size=10, bold=True, color=AZUL if tipo == "ex" else "000000")
            a.alignment = Alignment(vertical="top", wrap_text=True)
            b = ws.cell(row=r, column=3, value=val[1])
            b.font = Font(name=FONT, size=10, italic=(tipo == "ex"))
            b.alignment = Alignment(vertical="top", wrap_text=True)
            if fill:
                a.fill, b.fill = fill, fill
        r += 1

    # ---------------- Backlog ----------------
    bl = wb.create_sheet("Backlog")
    headers = ["ID", "Módulo", "Fase do ciclo", "Requisito", "Descrição", "Ator principal",
               "Regras de negócio", "Critérios de aceite", "Prioridade sugerida", "Complexidade",
               "Depende de", "Prioridade final", "Observações"]
    cab(bl, headers, [9, 30, 15, 34, 52, 24, 62, 62, 13, 13, 12, 15, 30])

    for i, req in enumerate(reqs, start=2):
        vals = [req["id"], req["modulo"], req["fase"], req["titulo"], req["descricao"], req["ator"],
                "\n".join("• " + x for x in req["regras"]),
                "\n".join("• " + x for x in req["criterios"]),
                req["prioridade"], req.get("complexidade", ""), req.get("depende_de", "—"), "", ""]
        for j, v in enumerate(vals, start=1):
            c = bl.cell(row=i, column=j, value=v)
            c.font = Font(name=FONT, size=10)
            c.alignment = Alignment(vertical="top", wrap_text=True)
            c.border = BORDA
            if j == 1:
                c.font = Font(name=FONT, size=10, bold=True, color=AZUL)
            if j == 4:
                c.font = Font(name=FONT, size=10, bold=True)
            if j in (3, 9, 10):
                c.alignment = Alignment(vertical="top", horizontal="center", wrap_text=True)
            if j in (12, 13):
                c.fill = PatternFill("solid", fgColor=AMARELO)
        if i % 2 == 0:
            for j in range(1, 12):
                bl.cell(row=i, column=j).fill = PatternFill("solid", fgColor=CINZA)
        bl.row_dimensions[i].height = 96

    dv = DataValidation(type="list", formula1='"MVP,V2,V3,Fora de escopo"', allow_blank=True)
    bl.add_data_validation(dv)
    dv.add("L2:L%d" % (len(reqs) + 1))
    bl.freeze_panes = "D2"
    bl.auto_filter.ref = "A1:M%d" % (len(reqs) + 1)

    # ---------------- Resumo ----------------
    rs = wb.create_sheet("Resumo")
    rs.sheet_view.showGridLines = False
    rs.cell(row=1, column=1, value="Resumo do backlog").font = Font(name=FONT, size=14, bold=True, color=AZUL)

    def tabela(titulo_cols, itens, coluna_backlog, linha, extra_final=False):
        cab(rs, titulo_cols, [30, 10, 10, 10, 10, 22][:len(titulo_cols)], row=linha)
        r0 = linha + 1
        r = r0
        for item in itens:
            rs.cell(row=r, column=1, value=item).font = Font(name=FONT, size=10)
            rs.cell(row=r, column=1).border = BORDA
            for col, pr in ((2, "MVP"), (3, "V2"), (4, "V3")):
                c = rs.cell(row=r, column=col,
                            value='=COUNTIFS(Backlog!$%s:$%s,$A%d,Backlog!$I:$I,"%s")' % (coluna_backlog, coluna_backlog, r, pr))
                c.font = Font(name=FONT, size=10); c.alignment = Alignment(horizontal="center"); c.border = BORDA
            c = rs.cell(row=r, column=5, value='=COUNTIF(Backlog!$%s:$%s,$A%d)' % (coluna_backlog, coluna_backlog, r))
            c.font = Font(name=FONT, size=10, bold=True); c.alignment = Alignment(horizontal="center"); c.border = BORDA
            if extra_final:
                c = rs.cell(row=r, column=6,
                            value='=COUNTIFS(Backlog!$%s:$%s,$A%d,Backlog!$L:$L,"MVP")' % (coluna_backlog, coluna_backlog, r))
                c.font = Font(name=FONT, size=10); c.alignment = Alignment(horizontal="center")
                c.border = BORDA; c.fill = PatternFill("solid", fgColor=AMARELO)
            r += 1
        rs.cell(row=r, column=1, value="TOTAL").font = Font(name=FONT, size=10, bold=True)
        rs.cell(row=r, column=1).fill = PatternFill("solid", fgColor=AZUL_CLARO)
        rs.cell(row=r, column=1).border = BORDA
        for col in range(2, 7 if extra_final else 6):
            L = get_column_letter(col)
            c = rs.cell(row=r, column=col, value="=SUM(%s%d:%s%d)" % (L, r0, L, r - 1))
            c.font = Font(name=FONT, size=10, bold=True); c.alignment = Alignment(horizontal="center")
            c.fill = PatternFill("solid", fgColor=AZUL_CLARO); c.border = BORDA
        return r

    fim = tabela(["Módulo", "MVP", "V2", "V3", "Total", "Prioridade final · MVP"], modulos, "B", 3, extra_final=True)
    r = fim + 3
    rs.cell(row=r, column=1, value="Distribuição por fase do ciclo de vida").font = Font(name=FONT, size=12, bold=True, color=AZUL)
    fim = tabela(["Fase", "MVP", "V2", "V3", "Total"], fases, "C", r + 1)

    r = fim + 3
    c = rs.cell(row=r, column=1, value="A coluna amarela acompanha a sua repriorização: preencha a coluna L do Backlog "
                                       "e o número atualiza aqui. Os demais valores refletem a sugestão do analista.")
    c.font = Font(name=FONT, size=9, italic=True, color="595959")
    c.alignment = Alignment(wrap_text=True, vertical="top")
    rs.merge_cells(start_row=r, start_column=1, end_row=r + 1, end_column=6)

    # ---------------- Módulos ----------------
    md = wb.create_sheet("Módulos")
    md.sheet_view.showGridLines = False
    cab(md, ["Módulo", "O que cobre", "Requisitos", "MVP"], [30, 88, 12, 10])
    for i, m in enumerate(d["modulos"], start=2):
        a = md.cell(row=i, column=1, value=m["id"])
        a.font = Font(name=FONT, size=10, bold=True); a.alignment = Alignment(vertical="top", wrap_text=True); a.border = BORDA
        b = md.cell(row=i, column=2, value=m["descricao"])
        b.font = Font(name=FONT, size=10); b.alignment = Alignment(vertical="top", wrap_text=True); b.border = BORDA
        c = md.cell(row=i, column=3, value='=COUNTIF(Backlog!$B:$B,$A%d)' % i)
        c.font = Font(name=FONT, size=10); c.alignment = Alignment(horizontal="center"); c.border = BORDA
        c = md.cell(row=i, column=4, value='=COUNTIFS(Backlog!$B:$B,$A%d,Backlog!$I:$I,"MVP")' % i)
        c.font = Font(name=FONT, size=10); c.alignment = Alignment(horizontal="center"); c.border = BORDA
        md.row_dimensions[i].height = 30

    # ---------------- Perfis ----------------
    pf = wb.create_sheet("Perfis")
    pf.sheet_view.showGridLines = False
    cab(pf, ["Perfil (ator)", "Responsabilidade", "Escopo de acesso sugerido"], [38, 42, 62])
    for i, p in enumerate(d.get("perfis", []), start=2):
        for j, v in enumerate(p, start=1):
            c = pf.cell(row=i, column=j, value=v)
            c.font = Font(name=FONT, size=10, bold=(j == 1))
            c.alignment = Alignment(vertical="top", wrap_text=True); c.border = BORDA
        pf.row_dimensions[i].height = 30

    wb.save(destino)
    return total


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    with open(sys.argv[1], encoding="utf-8") as f:
        dados = json.load(f)
    avisos = validar(dados)
    for a in avisos:
        print("AVISO: " + a)
    total = gerar(dados, sys.argv[2])
    print("Gerado: %s | %d requisitos | MVP %d · V2 %d · V3 %d"
          % (sys.argv[2], len(dados["requisitos"]), total["MVP"], total["V2"], total["V3"]))
    if avisos:
        print("Corrija os avisos acima antes de entregar ao usuário.")
