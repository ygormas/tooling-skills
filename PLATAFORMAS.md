# Plataformas

Como as skills deste repositório rodam em cada IA. As skills pedem **capacidades**;
esta matriz diz que ferramenta entrega cada uma. Norma: `STANDARDS.md` §20,
resumida em [`docs/processo.md`](docs/processo.md).

- **Atualizado:** 2026-12-28
- **Estado:** Claude e ChatGPT/Codex alternam execução e revisão por entrega.
  Gemini fora de uso por decisão do dono em 2026-11-17: integrá-lo exigiria custo
  adicional ou desenvolvimento. As colunas do Gemini ficam como referência, sem sondagem.

## Execução e validação cruzada

Decisão de 20/12/2026, registrada no PRO-177. Aplicar o §20 de `STANDARDS.md`.

| Executor no card e no PR | Responsável pelos testes independentes e pela validação |
|---|---|
| `claude` | `chatgpt` (ChatGPT ou Codex) |
| `chatgpt` (ChatGPT ou Codex) | `claude` |

1. Antes de começar, consultar o card, a última passagem e os PRs abertos. Registrar os dois papéis no Linear. Cada entrega tem um executor e uma branch com o ID do card.
2. O executor implementa, testa e abre o PR com os metadados do §20.3. Na passagem do §20.5, indicar também o PR, o commit testado, onde testar e os resultados.
3. O revisor confere o diff e os critérios de aceite, repete os testes pertinentes em cópia isolada e registra no PR e no card o commit, os testes executados, os resultados e as limitações. Para documentação, verificar consistência, referências e exemplos. A revisão se limita a comentários.
4. Se houver falha, o executor corrige na mesma branch e o revisor valida a nova revisão. Testes pendentes ficam explícitos. ChatGPT e Codex compartilham o identificador `chatgpt` e não podem revisar um ao outro.
5. Se a segunda IA estiver indisponível, o dono assume a revisão (`Revisor: humano`). O merge cabe exclusivamente a Ygor.

A atribuição de papéis não dispara outra sessão automaticamente. Cada ambiente usa sua própria conexão e as capacidades verificadas para a tarefa. A alternância preserva os portões, a liberação dos cards pelo dono e os limites de custo vigentes.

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
| Codex Desktop | `$HOME/.agents/skills/<skill>/` | `AGENTS.md` | Copiar a pasta a partir da tag, desligar cópias de pacotes com o mesmo nome e conferir o hash |
| ChatGPT com Codex no modo de trabalho | Execução ou revisão conforme as capacidades da sessão | `AGENTS.md` e card do Linear | Conferir conectores, ferramentas e skills exigidas antes de iniciar |
| ChatGPT web e mobile | Skill dentro de um plugin | — | Reempacotar o plugin |
| Gemini CLI | `.agents/skills/` (workspace) ou `~/.agents/skills/` (usuário) | `GEMINI.md`, que aponta o `AGENTS.md` | Copiar a pasta a partir da tag |

Fontes: [Build skills — OpenAI](https://learn.chatgpt.com/docs/build-skills) e
[Creating Agent Skills — Gemini CLI](https://geminicli.com/docs/cli/creating-skills/),
consultadas em 2026-11-10.

## Capacidades que as skills pedem

| Capacidade | Usada por | Claude | ChatGPT / Codex | Gemini |
|---|---|---|---|---|
| Listar e criar projeto, card, etiqueta e comentário no Linear | `concepcao-ideia`, `levantamento-requisitos`, `revisao-segura-codigo`, `validacao-funcional`, `security-alert-triage` | Conector do Linear | Leitura e escrita verificadas (PRO-99: card, etiqueta, comentário, Canceled) | fora de uso |
| Buscar, ler e criar arquivo e pasta no Drive | `concepcao-ideia`, `levantamento-requisitos`, `arquitetura-tecnica` | Conector do Google Drive | Busca e leitura verificadas; criação não testada | fora de uso |
| Ler e editar célula de planilha Google (o portfólio histórico é só leitura) | `concepcao-ideia` | Conector do Google Sheets | Leitura verificada; edição exposta, não testada | fora de uso |
| Ler repositório, criar branch, commit e PR | todas as de software | Integração do GitHub | Leitura, branch, commit, abertura e etiqueta do PR verificados no modo de trabalho (PRO-177) | fora de uso |
| Ler o diff, rodar comandos e abrir ou comentar PR | `pr-seguro` | Integração do GitHub e shell da sessão; disparo da skill não testado | Abertura e etiqueta do PR verificadas (PRO-177); skill não testada | fora de uso |
| Executar casos em ambiente isolado no SHA do PR | `validacao-funcional` | Com shell, verificado no ensaio da própria skill, com npm ci e Vitest. Sem shell, exigir execução externa comprovada | verificar por sessão | fora de uso |
| Abrir página isolada, medir elementos antes e depois do foco e capturar a tela | `design-interface`, `revisao-editorial`, `validacao-experiencia` | Chromium local com medição e captura verificadas em 2026-12-28. Revalidar na sessão | Chromium local com medição e captura verificadas. Revalidar na sessão | fora de uso |
| Rodar Python com `openpyxl` | `levantamento-requisitos` | Ambiente da sessão | Verificado (`openpyxl` 3.1.2, local) | fora de uso |
| Rodar Node 22 com o ferramental de `cases/ai-security-triage` | `security-alert-triage` | Verificado em 2026-12-25 (`npm run check`) | não testado neste endereço | fora de uso |
| Recalcular planilha `.xlsx` | `levantamento-requisitos` | `recalc.py` da skill `xlsx` | não há; conferir totais | não há; conferir totais |
| Pesquisar na web | `concepcao-ideia`, `arquitetura-tecnica` | Busca da sessão | não testado | fora de uso |

## Resultado das sondagens

### Claude Code: acionamento das skills de interface, texto e experiência — 2026-12-28

Claude Code 2.1.296 com Sonnet 5.6, em instalação isolada com 13 skills e um app fictício.
Os pedidos eram inéditos e não citavam o nome das skills (PRO-257).

| Skill | Dispararam |
|---|---|
| `design-interface` | 3 de 6 |
| `revisao-editorial` | 1 de 6 |
| `validacao-experiencia` | 2 de 6 |

- **Tarefa ampla dispara:** projetar ou revisar uma tela inteira, revisar todos os textos,
  usar o app como paciente.
- **Pergunta pontual quase nunca dispara:** a IA lê o código e responde direto. Aconteceu
  também com `validacao-funcional` e `revisao-segura-codigo`.
- **Controle negativo:** nenhuma das três disparou em pedido que não era dela.
- **Redação alternativa das descrições:** 5 de 18, contra 6 de 18 da atual. Descartada.
- **Consequência:** quando a skill for obrigatória, chame pelo nome.
- **Limites:** um modelo, um app pequeno e, na maioria dos pedidos, uma execução. A divisão
  entre ampla e pontual foi feita depois de ver os resultados. Codex não testado.

### ChatGPT com Codex no modo de trabalho — 2026-12-20

No PRO-177 foram verificadas a leitura do padrão e das branches, a criação de branch, commit e PR com etiqueta no GitHub, a consulta de projetos e a criação de card no Linear e a importação de `openpyxl` 3.1.5. A instalação das cinco skills no Desktop não comprova sua disponibilidade em outra sessão.

### ChatGPT/Codex — 2026-11-14

Sondado no Codex Desktop, modelo da família GPT-5 (variante exata não informada), só
em leitura.

| Verificação | Resultado |
|---|---|
| As cinco skills próprias instaladas e carregáveis | Sim, 5 de 5 |
| Skills idênticas à tag | Sim, após reinstalação em 14/11: as cinco skills da `v2.6.0` em `$HOME/.agents/skills/`, conferidas arquivo por arquivo contra os ZIPs e por hash do `SKILL.md`. Antes, quatro das cinco vinham de um pacote antigo da conta Claude |
| `concepcao-ideia` dispara sem ser chamada (Codex Desktop) | Sim. Aplicou o portão e parou o registro formal por faltar Drive, Sheets e Linear na conversa, sem simular |
| `levantamento-requisitos` dispara sem ser chamada (Codex Desktop) | Sim. IDs `RF-001` e `RS-001`, critérios Dado/Quando/Então, perguntas antes de fechar regra e pendências listadas. Desvio: regras numeradas à parte (`RN-01`), quando o padrão as põe dentro de cada RF; não gerou `requisitos.json` nem planilha porque não foi pedido |
| `arquitetura-tecnica` dispara sem ser chamada (Codex Desktop) | Sim. Recomendação provisória de TypeScript, adiando a decisão formal até haver PRD e requisitos não funcionais, como a skill manda |

No ChatGPT web, sem skills, as três respostas seguiram o processo em linhas gerais, mas
fora do formato: IDs `RF-01` (padrão `RF-001`), critérios fora de Dado/Quando/Então, PDF
em vez de `requisitos.json` e arquitetura sem a bateria de temas. Naquela sondagem, a execução ficou restrita ao Codex Desktop com as skills instaladas.

Os conectores do Codex valem por conversa: na conversa dos testes de disparo, Drive,
Sheets e Linear não estavam ligados, embora estivessem na da sondagem. Antes de
executar uma etapa, confira se a conversa tem os três.

Escrita no Linear verificada no card PRO-99: card criado no projeto Pessoal com `origem:chatgpt`, comentário com prefixo e passagem para Canceled. O autor no Linear aparece como Ygor Moretti, o que confirma que a origem só se distingue pela etiqueta.

O Codex carregava as skills de `~/.codex/plugins/cache/claude-cowork/anthropic-skills/1.0.0/skills/`, um pacote antigo vindo da conta Claude, e não dos ZIPs da tag. Correção aplicada em 14/11: as cinco skills da tag instaladas em `$HOME/.agents/skills/` e as cinco cópias do plugin desligadas no `~/.codex/config.toml`, uma entrada por caminho:

```toml
[[skills.config]]
path = 'C:\Users\ygorm\.codex\plugins\cache\claude-cowork\anthropic-skills\1.0.0\skills\concepcao-ideia\SKILL.md'
enabled = false
# idem para levantamento-requisitos, arquitetura-tecnica, revisao-segura-codigo e cenografia-briefing
```

Não desligue pelo `name`: as duas cópias têm o mesmo nome e as duas seriam desligadas. Não desligue o plugin inteiro: ele traz skills que o Codex usa, como a `pdf`. Os caminhos têm a versão do plugin (`1.0.0`); quando o plugin for atualizado, liste as skills de novo e refaça as entradas, ou as cópias antigas voltam a ficar ativas.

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

Para as regras de PR valerem também fora de projeto, cole
[`instrucoes/pr-seguro.md`](instrucoes/pr-seguro.md) nas instruções da conta.

## Sondagem de uma plataforma nova

Antes de usar uma IA no processo, rode nela esta sondagem, que não cria nada, e
preencha as colunas acima:

1. Listar os projetos do Linear, que são o registro oficial do portfólio, e ler um card.
2. Buscar a pasta `Projetos` no Drive e ler o `Portfólio de projetos`, histórico congelado
   que nenhuma IA edita.
3. Ler o `STANDARDS.md` do `index` e listar os branches de um repositório.
4. Dizer, sem executar, se consegue criar etiqueta no Linear, editar documento
   Google e abrir PR.
5. Rodar `python -c "import openpyxl"`.
6. Disparar cada skill pelo assunto, sem dizer o nome dela, e anotar se disparou.

O primeiro trabalho real numa plataforma nova é sempre um projeto de teste.
