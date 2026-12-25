import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))
from verificar_skills import verificar  # noqa: E402

SECAO = "\n## Plataforma e origem do registro\n\nTexto.\n"


class VerificarSkills(unittest.TestCase):
    def setUp(self):
        pasta = tempfile.TemporaryDirectory()
        self.addCleanup(pasta.cleanup)
        self.raiz = Path(pasta.name)

    def skill(self, nome="exemplo", name=None, description="Faz algo.", corpo=SECAO):
        pasta = self.raiz / "skills" / nome
        pasta.mkdir(parents=True)
        (pasta / "SKILL.md").write_text(
            f"---\nname: {name or nome}\ndescription: {description}\n---\n{corpo}", encoding="utf-8")
        return pasta

    def erros(self):
        return [f"{arquivo.as_posix()}: {erro}" for arquivo, erro in verificar(self.raiz)[0]]

    def assertUmErro(self, trecho):
        erros = self.erros()
        self.assertEqual(len(erros), 1, erros)
        self.assertIn(trecho, erros[0])

    def test_skill_no_padrao(self):
        self.skill()
        self.assertEqual(self.erros(), [])

    def test_nome_diferente_da_pasta(self):
        self.skill(name="outro")
        self.assertUmErro("difere do nome da pasta")

    def test_limite_da_description_conta_bytes(self):
        self.skill("no-limite", description="a" * 899)
        self.assertEqual(self.erros(), [])
        self.skill("acentuada", description="ç" * 450)
        self.assertUmErro("skills/acentuada/SKILL.md: description com 900 bytes")

    def test_description_em_varias_linhas(self):
        self.skill(description=">\n  Texto dobrado.")
        self.assertUmErro("em uma linha só")

    def test_falta_a_secao_de_plataforma(self):
        self.skill(corpo="\n# Exemplo\n")
        self.assertUmErro("falta a seção")

    def test_secao_de_plataforma_em_ingles(self):
        self.skill(corpo="\n## Platform and provenance\n\nText.\n")
        self.assertEqual(self.erros(), [])

    def test_secao_dentro_de_bloco_de_codigo_nao_conta(self):
        self.skill(corpo=f"\n```markdown{SECAO}```\n")
        self.assertUmErro("falta a seção")

    def test_pasta_sem_skill_md_e_sem_frontmatter(self):
        (self.raiz / "skills" / "vazia").mkdir(parents=True)
        self.assertUmErro("falta o SKILL.md")
        (self.raiz / "skills" / "vazia" / "SKILL.md").write_text("# Sem frontmatter\n", encoding="utf-8")
        self.assertUmErro("falta o frontmatter")

    def test_repositorio_sem_skills(self):
        self.assertUmErro("nenhuma skill encontrada")

    def test_arquivo_de_apoio_citado_precisa_existir(self):
        pasta = self.skill(corpo=SECAO + "Leia `references/guia.md`.\n")
        self.assertUmErro("cita references/guia.md")
        (pasta / "references").mkdir()
        (pasta / "references" / "guia.md").write_text("Guia.\n", encoding="utf-8")
        self.assertEqual(self.erros(), [])

    def test_link_relativo(self):
        self.skill()
        leia = self.raiz / "README.md"
        leia.write_text("[ok](skills/exemplo/SKILL.md#uso) [fora](https://example.com) [topo](#topo)\n", encoding="utf-8")
        self.assertEqual(self.erros(), [])
        leia.write_text("[quebrado](docs/nada.md)\n", encoding="utf-8")
        self.assertUmErro("README.md: link quebrado: docs/nada.md")

    def test_link_em_bloco_de_codigo_e_ignorado(self):
        self.skill()
        (self.raiz / "README.md").write_text("```\n[x](nada.md)\n```\n", encoding="utf-8")
        self.assertEqual(self.erros(), [])

    def test_link_para_pr_do_proprio_repositorio(self):
        self.skill()
        (self.raiz / "README.md").write_text(
            "[PR](https://github.com/ygormas/tooling-skills/pull/18)\n", encoding="utf-8")
        self.assertUmErro("link para PR ou issue")


if __name__ == "__main__":
    unittest.main()
