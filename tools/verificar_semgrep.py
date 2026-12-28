"""Recusa achados, erros e relatórios incompletos do Semgrep no CI."""

import argparse
import json
from pathlib import Path
import sys


def verificar(caminho, codigo):
    if codigo != 0:
        return [f"Semgrep terminou com código {codigo}; análise não aprovada."]
    try:
        relatorio = json.loads(Path(caminho).read_text(encoding="utf-8"))
    except (OSError, UnicodeError, ValueError):
        return ["Relatório Semgrep ausente ou JSON inválido."]
    if not isinstance(relatorio, dict):
        return ["Relatório Semgrep deve ser um objeto."]
    if any(not isinstance(relatorio.get(campo), list) for campo in ("results", "errors")):
        return ["Relatório Semgrep sem listas results e errors válidas."]
    erros = []
    if relatorio["errors"]:
        erros.append(f"Semgrep informou {len(relatorio['errors'])} erro(s) de análise.")
        for erro in relatorio["errors"]:
            if isinstance(erro, dict):
                detalhe = {campo: erro.get(campo) for campo in ("type", "path", "message")}
                erros.append("Detalhe Semgrep: " + json.dumps(detalhe, ensure_ascii=True))
    if relatorio["results"]:
        erros.append(f"Semgrep encontrou {len(relatorio['results'])} achado(s).")
    return erros


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("relatorio")
    parser.add_argument("--exit-code", type=int, required=True)
    args = parser.parse_args()
    erros = verificar(args.relatorio, args.exit_code)
    for erro in erros:
        print(f"::error::{erro}", file=sys.stderr)
    if erros:
        return 1
    print("Semgrep concluiu sem achados ou erros de análise.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
