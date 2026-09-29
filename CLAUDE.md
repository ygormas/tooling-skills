# Instruções para o Claude neste repositório

## Contexto

| | |
|---|---|
| Bucket | `tooling-` — instrumentos de trabalho |
| Tipo | `type-skill` |
| Dono | Ygor Moretti (`ygormas`) |
| Licença | sem licença — todos os direitos reservados |
| Padrão vigente | `STANDARDS.md` do repositório `index` |

## Este repositório é backup, não a instalação

As skills que rodam de fato são as da **conta Claude**. O que está aqui é cópia
versionada. Consequências práticas:

1. **Editar arquivo aqui não altera a skill instalada.** Os arquivos sincronizados
   em `~/.claude/skills/synced/` também são cache somente-leitura: editá-los não
   muda nada.
2. Para alterar uma skill de verdade, use a ferramenta de proposta de skill, com o
   `SKILL.md` completo. O usuário aprova no cartão que aparece.
3. Depois que ele aprovar, **traga a alteração para este repositório no mesmo
   turno**. Skill alterada e não versionada é exatamente o risco que este
   repositório existe para eliminar.

## Só skills próprias

Critério objetivo, no `manifest.json` da pasta sincronizada:

- `"source": "plugin"` → é do usuário, entra aqui
- `"source": "anthropic"` ou `"anthropic-example"` → não entra

Nunca versione skill da Anthropic neste repositório.

## revisao-segura-codigo tem duas versões, de propósito

- A de `tooling-security-checklist` lê `checklist/items.csv` — é a fonte da
  verdade dos itens.
- A daqui embute os itens no próprio `SKILL.md` — é a versão instalada na conta,
  que funciona sem o repositório do checklist na sessão.

**Quando `checklist/items.csv` mudar, a versão instalada precisa ser reproposta
com os itens novos**, e a cópia daqui atualizada junto. Sem isso, a skill
instalada aplica um checklist velho sem avisar ninguém.

## Ao escrever ou alterar uma skill

- A `description` do frontmatter é o que decide quando a skill dispara. Ela
  importa mais que o corpo: skill boa que nunca dispara não serve.
- Mantenha o padrão que as três já seguem: descrição longa, com gatilhos
  explícitos e a ressalva de que vale mesmo sem a palavra exata.
- `references/` é lido durante a execução; não repita no `SKILL.md` o que está lá.
- Não coloque dado de cliente real em exemplo. Use caso inventado.

## Commits

Conventional Commits, tipo em inglês, descrição em português.

```
feat(cenografia): acrescenta skill do cenotecnico
fix(requisitos): corrige schema do backlog no gerar_planilha
docs(readme): registra divergencia da versao instalada
```
