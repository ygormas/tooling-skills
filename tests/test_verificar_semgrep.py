import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import os


SCRIPT = Path(__file__).resolve().parent.parent / "tools" / "verificar_semgrep.py"


class VerificarSemgrep(unittest.TestCase):
    def executar(self, conteudo, codigo=0):
        with tempfile.TemporaryDirectory() as pasta:
            arquivo = Path(pasta) / "semgrep.json"
            if conteudo is not None:
                arquivo.write_text(conteudo, encoding="utf-8")
            return subprocess.run(
                [sys.executable, str(SCRIPT), str(arquivo), "--exit-code", str(codigo)],
                capture_output=True, text=True, check=False,
            )

    def test_analise_completa_sem_achados_passa(self):
        self.assertEqual(self.executar(json.dumps({"results": [], "errors": []})).returncode, 0)

    def test_achado_reprova(self):
        self.assertNotEqual(self.executar(json.dumps({"results": [{}], "errors": []})).returncode, 0)

    def test_erros_nao_podem_parecer_ausencia_de_achados(self):
        for tipo in ("download da regra", "erro de parse", "execução parcial"):
            with self.subTest(tipo=tipo):
                r = self.executar(json.dumps({"results": [], "errors": [{"message": tipo}]}))
                self.assertNotEqual(r.returncode, 0)
                self.assertIn("erro(s) de análise", r.stderr)

    def test_saida_nao_zero_reprova_mesmo_com_json_limpo(self):
        for codigo in (1, 2, 7, 127, 137):
            with self.subTest(codigo=codigo):
                self.assertNotEqual(self.executar('{"results": [], "errors": []}', codigo).returncode, 0)

    def test_ausente_invalido_ou_incompleto_reprova(self):
        for conteudo in (None, "{", "null", "[]", "{}", '{"results": []}',
                         '{"results": [], "errors": null}', '{"results": {}, "errors": []}'):
            with self.subTest(conteudo=conteudo):
                self.assertNotEqual(self.executar(conteudo).returncode, 0)

    def test_workflow_preserva_saida_do_semgrep_e_rejeita_relatorio_parcial(self):
        workflow = SCRIPT.parent.parent / ".github" / "workflows" / "ci.yml"
        bloco = workflow.read_text(encoding="utf-8").split(
            "      - name: Scan the agent code and the workflows\n", 1
        )[1].split("\n  ci:", 1)[0]
        comando = "\n".join(linha[10:] for linha in bloco.splitlines() if linha.startswith("          "))
        for resultado, erros, codigo, passa in (([], [], 0, True), ([{}], [], 0, False),
                                                ([], [{"message": "parse"}], 0, False),
                                                ([], [], 2, False)):
            with self.subTest(codigo=codigo, erros=erros, resultado=resultado):
                with tempfile.TemporaryDirectory() as pasta:
                    raiz = Path(pasta)
                    (raiz / "tools").mkdir()
                    (raiz / "tools" / SCRIPT.name).write_text(SCRIPT.read_text(), encoding="utf-8")
                    mock = raiz / "semgrep"
                    mock.write_text(
                        "#!/bin/sh\ncat > semgrep.json <<'JSON'\n"
                        + json.dumps({"results": resultado, "errors": erros})
                        + f"\nJSON\nexit {codigo}\n", encoding="utf-8"
                    )
                    mock.chmod(0o700)
                    env = {**os.environ, "PATH": str(raiz) + os.pathsep + os.environ["PATH"]}
                    r = subprocess.run(["bash", "-e", "-c", comando], cwd=raiz, env=env,
                                       capture_output=True, text=True, check=False)
                    self.assertEqual(r.returncode == 0, passa, r.stderr)


if __name__ == "__main__":
    unittest.main()
