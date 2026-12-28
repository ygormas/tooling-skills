"""As cópias autônomas devem conservar as mesmas regras de registro e reteste."""
from pathlib import Path
import unittest


class ConsistenciaInterface(unittest.TestCase):
    def test_secoes_comuns(self):
        raiz = Path(__file__).resolve().parents[1] / "skills"
        nomes = ("design-interface", "revisao-editorial", "validacao-experiencia")
        for titulo in ("Plataforma e origem do registro", "Entrega e reteste"):
            with self.subTest(titulo=titulo):
                textos = []
                for nome in nomes:
                    conteudo = (raiz / nome / "SKILL.md").read_text(encoding="utf-8")
                    marca = f"\n## {titulo}\n"
                    self.assertEqual(conteudo.count(marca), 1, nome)
                    trecho = conteudo.split(marca)[1].split("\n## ")[0].strip()
                    self.assertTrue(trecho, nome)
                    textos.append(trecho)
                self.assertEqual(len(set(textos)), 1, nomes)
