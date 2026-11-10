@AGENTS.md

# Específico do Claude

As instruções gerais estão no `AGENTS.md`, importado acima. Aqui fica só o caminho
de instalação na conta Claude.

## Instalar ou atualizar uma skill na conta Claude

Os arquivos sincronizados em `~/.claude/skills/synced/` são cache somente-leitura:
editá-los não muda nada. Há dois caminhos, conforme o que mudou:

| O que mudou | Caminho |
|---|---|
| Só o `SKILL.md` | Ferramenta de proposta de skill, com o `SKILL.md` completo. O usuário aprova no cartão que aparece |
| Qualquer arquivo em `references/`, `scripts/` ou `assets/` | ZIP da pasta inteira, gerado a partir da tag no `main`. O usuário apaga a skill em **Customize → Skills** e envia o ZIP em **+ → Create skill → Upload a skill** |

**A proposta de skill troca só o `SKILL.md`.** Verificado em 2026-10-01: a
`levantamento-requisitos` 2.0 foi aprovada pelo cartão e a instalação ficou com
o `SKILL.md` novo e os arquivos de apoio da versão 1. Enviar o ZIP por cima da
skill existente, sem apagar antes, tem histórico de não sobrescrever os
arquivos ([anthropics/claude-code#46836](https://github.com/anthropics/claude-code/issues/46836)).

Gerar o ZIP, depois do merge e da tag:

```bash
cd skills && zip -qr -X ../<nome>.zip <nome> -x "*/__pycache__/*" "*.DS_Store"
```

O ZIP é saída gerada: entrega-se ao usuário e não se versiona.

## Conferir a instalação

Compare a pasta sincronizada com a deste repositório (`diff -r`). A única
diferença aceita é a de formatação do frontmatter, que a plataforma reescreve
entre aspas.

Critério de skill própria, no `manifest.json` da pasta sincronizada:
`"source": "plugin"` é do usuário; `"source": "anthropic"` ou
`"anthropic-example"` não entra neste repositório.
