# Plataformas

Como as skills deste repositório rodam em cada IA. As skills pedem **capacidades**;
esta matriz diz que ferramenta entrega cada uma. Norma: `STANDARDS.md` §20.

- **Atualizado:** 2026-11-10
- **Estado:** Claude verificado em uso. ChatGPT/Codex e Gemini a sondar: nada nesta
  página foi testado neles ainda.

## Identificadores de origem

| Identificador | Quem é |
|---|---|
| `claude` | Claude, no app e no Claude Code |
| `chatgpt` | ChatGPT e Codex |
| `gemini` | Gemini, no app e no CLI |
| `humano` | Pessoa, sem IA |

## Onde instalar

| Plataforma | Skills | Instruções do repositório | Como atualizar |
|---|---|---|---|
| Claude | Skills da conta | `CLAUDE.md`, que importa o `AGENTS.md` | Cartão de proposta ou ZIP (`CLAUDE.md`) |
| Codex e app desktop do ChatGPT | Pasta da skill, com `SKILL.md` | `AGENTS.md` | Copiar a pasta a partir da tag |
| ChatGPT web e mobile | Skill dentro de um plugin | — | Reempacotar o plugin |
| Gemini CLI | `.agents/skills/` (workspace) ou `~/.agents/skills/` (usuário) | `GEMINI.md`, que aponta o `AGENTS.md` | Copiar a pasta a partir da tag |

Fontes: [Build skills — OpenAI](https://learn.chatgpt.com/docs/build-skills) e
[Creating Agent Skills — Gemini CLI](https://geminicli.com/docs/cli/creating-skills/),
consultadas em 2026-11-10.

## Capacidades que as skills pedem

| Capacidade | Usada por | Claude | ChatGPT / Codex | Gemini |
|---|---|---|---|---|
| Listar e criar projeto, card, etiqueta e comentário no Linear | `concepcao-ideia`, `levantamento-requisitos` | Conector do Linear | a sondar | a sondar |
| Buscar, ler e criar arquivo e pasta no Drive | `concepcao-ideia`, `levantamento-requisitos`, `arquitetura-tecnica` | Conector do Google Drive | a sondar | a sondar |
| Ler e editar célula de planilha Google | `concepcao-ideia` | Conector do Google Sheets | a sondar | a sondar |
| Ler repositório, criar branch, commit e PR | todas as de software | Integração do GitHub | a sondar | a sondar |
| Rodar Python com `openpyxl` | `levantamento-requisitos` | Ambiente da sessão | a sondar | a sondar |
| Recalcular planilha `.xlsx` | `levantamento-requisitos` | `recalc.py` da skill `xlsx` | não há; conferir totais | não há; conferir totais |
| Pesquisar na web | `concepcao-ideia`, `arquitetura-tecnica` | Busca da sessão | a sondar | a sondar |

## Limites conhecidos

| Limite | Plataforma | Consequência |
|---|---|---|
| O conector do Drive cria documento Google, mas não edita | Claude | Ficha da Ideia e parecer nascem completos, uma vez só |
| Não cria repositório, tag, Release, ruleset nem topics | Claude | Passos manuais do dono (`STANDARDS.md` §16) |
| Descrição da skill pode ser encurtada ou omitida quando há muitas skills | Codex | Medir se as skills disparam; encurtar a `description` se preciso |

Mesmo que outra plataforma consiga configurar repositório ou publicar, a regra não
muda: configuração e publicação são do dono.

## Sondagem de uma plataforma nova

Antes de usar uma IA no processo, rode nela esta sondagem, que não cria nada, e
preencha as colunas acima:

1. Listar os projetos do Linear e ler um card.
2. Buscar a pasta `Projetos` no Drive e ler o `Portfólio de projetos`.
3. Ler o `STANDARDS.md` do `index` e listar os branches de um repositório.
4. Dizer, sem executar, se consegue criar etiqueta no Linear, editar documento
   Google e abrir PR.
5. Rodar `python -c "import openpyxl"`.
6. Disparar cada skill pelo assunto, sem dizer o nome dela, e anotar se disparou.

O primeiro trabalho real numa plataforma nova é sempre um projeto de teste.
