# Plataformas

Como as skills deste repositório rodam em cada IA. As skills pedem **capacidades**;
esta matriz diz que ferramenta entrega cada uma. Norma: `STANDARDS.md` §20.

- **Atualizado:** 2026-11-14
- **Estado:** Claude verificado em uso. Codex Desktop sondado em 2026-11-14, só em
  leitura; escrita no Linear verificada no mesmo dia (PRO-99). Gemini a sondar.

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
| Listar e criar projeto, card, etiqueta e comentário no Linear | `concepcao-ideia`, `levantamento-requisitos` | Conector do Linear | Leitura e escrita verificadas (PRO-99: card, etiqueta, comentário, Canceled) | a sondar |
| Buscar, ler e criar arquivo e pasta no Drive | `concepcao-ideia`, `levantamento-requisitos`, `arquitetura-tecnica` | Conector do Google Drive | Busca e leitura verificadas; criação não testada | a sondar |
| Ler e editar célula de planilha Google | `concepcao-ideia` | Conector do Google Sheets | Leitura verificada; edição exposta, não testada | a sondar |
| Ler repositório, criar branch, commit e PR | todas as de software | Integração do GitHub | Leitura verificada; PR exposto, não testado | a sondar |
| Rodar Python com `openpyxl` | `levantamento-requisitos` | Ambiente da sessão | Verificado (`openpyxl` 3.1.2, local) | a sondar |
| Recalcular planilha `.xlsx` | `levantamento-requisitos` | `recalc.py` da skill `xlsx` | não há; conferir totais | não há; conferir totais |
| Pesquisar na web | `concepcao-ideia`, `arquitetura-tecnica` | Busca da sessão | não testado | a sondar |

## Resultado das sondagens

### ChatGPT/Codex — 2026-11-14

Sondado no Codex Desktop, modelo da família GPT-5 (variante exata não informada), só
em leitura.

| Verificação | Resultado |
|---|---|
| As cinco skills próprias instaladas e carregáveis | Sim, 5 de 5 |
| Skills idênticas à tag `v2.5.0` | Não: só a `cenografia-briefing` confere. A `levantamento-requisitos` é a v2.4.0; a `revisao-segura-codigo` é a versão de 29/09 da conta Claude; `concepcao-ideia` e `arquitetura-tecnica` são cópias anteriores da conta Claude. Nenhuma das quatro tem a seção de origem do registro |
| `concepcao-ideia` dispara sem ser chamada (Codex Desktop) | Sim. Aplicou o portão e parou o registro formal por faltar Drive, Sheets e Linear na conversa, sem simular |
| `levantamento-requisitos` dispara sem ser chamada (Codex Desktop) | Sim. IDs `RF-001` e `RS-001`, critérios Dado/Quando/Então, perguntas antes de fechar regra e pendências listadas. Desvio: regras numeradas à parte (`RN-01`), quando o padrão as põe dentro de cada RF; não gerou `requisitos.json` nem planilha porque não foi pedido |
| `arquitetura-tecnica` dispara sem ser chamada (Codex Desktop) | Sim. Recomendação provisória de TypeScript, adiando a decisão formal até haver PRD e requisitos não funcionais, como a skill manda |

No ChatGPT web, sem skills, as três respostas seguiram o processo em linhas gerais, mas
fora do formato: IDs `RF-01` (padrão `RF-001`), critérios fora de Dado/Quando/Então, PDF
em vez de `requisitos.json` e arquitetura sem a bateria de temas. Conclusão: o ChatGPT
web não executa etapas do processo; só o Codex Desktop, com as skills instaladas.

Os conectores do Codex valem por conversa: na conversa dos testes de disparo, Drive,
Sheets e Linear não estavam ligados, embora estivessem na da sondagem. Antes de
executar uma etapa, confira se a conversa tem os três.

Escrita no Linear verificada no card PRO-99: card criado no projeto Pessoal com `origem:chatgpt`, comentário com prefixo e passagem para Canceled. O autor no Linear aparece como Ygor Moretti, o que confirma que a origem só se distingue pela etiqueta.

O Codex carrega as skills de `~/.codex/plugins/cache/claude-cowork/anthropic-skills/1.0.0/skills/`, um pacote antigo vindo da conta Claude, e não dos ZIPs da tag. Correção: instalar as pastas da tag em `$HOME/.agents/skills/` (pasta de usuário do Codex) e desligar as cópias do pacote com `[[skills.config]]` no `~/.codex/config.toml`. Duas skills com o mesmo nome não se fundem: as duas aparecem, e o Codex pode escolher a antiga.

Validador e planilha da `levantamento-requisitos` rodaram no Windows (0 erros, planilha com 6 requisitos e 39 fórmulas), com duas ressalvas:
- o console do Windows (cp1252) derrubava o validador ao imprimir "→"; corrigido na 2.6.0, os scripts passam a forçar UTF-8;
- o `recalc.py` não roda no Windows (depende de `socket.AF_UNIX`); a planilha recalcula ao ser aberta, e os totais devem ser conferidos contra os do script.

## Limites conhecidos

| Limite | Plataforma | Consequência |
|---|---|---|
| O conector do Drive cria documento Google, mas não edita | Claude | Ficha da Ideia e parecer nascem completos, uma vez só |
| Não cria repositório, tag, Release, ruleset nem topics | Claude | Passos manuais do dono (`STANDARDS.md` §16) |
| Descrição da skill pode ser encurtada ou omitida quando há muitas skills | Codex | Medir se as skills disparam; encurtar a `description` se preciso |
| O formato de saída da `levantamento-requisitos` não foi seguido no primeiro teste | ChatGPT/Codex | Pedir explicitamente o `requisitos.json` e rodar `scripts/backlog_github.py validar` antes de aceitar |

Mesmo que outra plataforma consiga configurar repositório ou publicar, a regra não
muda: configuração e publicação são do dono.

## Instruções de operação

Para uma IA que não é o Claude consultar e atualizar o Linear seguindo o processo,
cole [`instrucoes/operacao-linear.md`](instrucoes/operacao-linear.md) nas
instruções do Projeto (ChatGPT), do Gem (Gemini) ou no `AGENTS.md` da pasta de
trabalho (Codex, Gemini CLI). Até a sondagem, ela trabalha só em leitura.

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
