# Instruções para agentes neste repositório

Arquivo canônico, lido por qualquer IA (`STANDARDS.md` §20). O `CLAUDE.md` importa
este arquivo e acrescenta só o que é específico do Claude.

## Contexto

| | |
|---|---|
| Bucket | `tooling-` — instrumentos de trabalho |
| Tipo | `type-skill` |
| Visibilidade | **público** |
| Dono | Ygor Moretti (`ygormas`) |
| Licença | sem licença — todos os direitos reservados |
| Padrão vigente | `STANDARDS.md` do repositório `index` (privado); resumo público em `docs/processo.md` |

## Este repositório é a fonte das skills

As skills seguem o formato aberto Agent Skills: uma pasta com `SKILL.md` (`name` e
`description` no frontmatter) e, quando preciso, `references/`, `scripts/` e
`assets/`. A mesma pasta é instalada em cada IA; a instalação é cópia, e a verdade
está aqui.

1. **Editar arquivo aqui não altera nenhuma instalação.** Depois do merge e da tag,
   cada plataforma é atualizada pelo caminho dela (`PLATAFORMAS.md`).
2. **Skill alterada numa plataforma e não versionada aqui é o risco que este
   repositório existe para eliminar.** Traga a alteração no mesmo turno.
3. **Confira a instalação** numa sessão seguinte, comparando a pasta instalada com
   a deste repositório.

## Repositório público

1. **Nenhum dado real:** nome de cliente ou de pessoa, e-mail, valor, link privado do
   Drive ou de artefato. Exemplo e teste usam caso inventado. Vale também para mensagem de
   commit, PR e resultado gravado.
2. **`cases/ai-security-triage/lab/` é vulnerável de propósito.** Não corrija o
   `lab/sample-app`: é o que o laboratório mede. O Dependabot o ignora por isso.
3. **As travas da triagem não afrouxam para uma triagem passar.** Mudança em
   `cases/ai-security-triage/src/triage/validate.ts` exige teste e explicação no PR.
4. Dentro de `cases/<nome>/` vale também o `AGENTS.md` da pasta.

## Só skills próprias

Skill redistribuída pela plataforma (da Anthropic, da OpenAI, do Google) nunca
entra aqui.

## revisao-segura-codigo tem duas versões, de propósito

- A de `tooling-security-checklist` lê `checklist/items.csv` — é a fonte da
  verdade dos itens.
- A daqui embute os itens no próprio `SKILL.md` — funciona sem o repositório do
  checklist na sessão.

Quando `checklist/items.csv` mudar, a versão daqui e todas as instalações precisam
ser atualizadas juntas.

## Ao escrever ou alterar uma skill

- A `description` decide quando a skill dispara. Mantenha gatilhos explícitos e
  fique abaixo de 900 bytes: o limite das plataformas é 1.024, e cada letra
  acentuada conta dois.
- `references/` é lido durante a execução; não repita no `SKILL.md` o que está lá.
- Não coloque dado de cliente real em exemplo. Use caso inventado.
- **Escreva para qualquer IA:**
  - peça a capacidade ("ferramenta que cria card no Linear"), não o nome da
    ferramenta de uma plataforma; os nomes ficam em `PLATAFORMAS.md`;
  - não use caminho do ambiente de uma plataforma (`/mnt/skills/...`,
    `~/.claude/...`) sem dizer o que fazer fora dela;
  - chame quem executa de "agente" ou "IA", não pelo nome do produto;
  - toda skill do processo traz a seção "Plataforma e origem do registro".

## Antes de abrir o PR

```bash
python3 tools/verificar_skills.py
python3 -m unittest discover -s tests

# quando mudar algo em cases/ai-security-triage ou .github
cd cases/ai-security-triage && npm ci && npm run check
```

A `ci` roda tudo isso, o `gitleaks` no histórico, o Semgrep no case e a conferência do
título do PR. Os jobs do case só rodam quando ele ou o `.github` muda. O
verificador cobre `name`, tamanho da `description`, seção de plataforma, arquivos de
apoio citados e links internos. Não crie link para PR ou issue deste repositório: a
numeração recomeçou quando ele foi recriado, em 24/12/2026.

## Commits

Conventional Commits, tipo em inglês, descrição em português. Commit feito por IA
termina com o trailer `Origem: <ia>`, além da coautoria que a ferramenta grava.

```
feat(cenografia): acrescenta skill do cenotecnico
fix(requisitos): corrige schema do backlog no gerar_planilha
docs(readme): registra divergencia da versao instalada
```
