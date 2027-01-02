# Registro de alteracoes

Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).
Versionamento: [SemVer](https://semver.org/lang/pt-BR/).

## [Não publicado]

## [3.4.0] - 2027-01-02

Instale a `pr-seguro`, que é nova e tem só o `SKILL.md`. As outras dez não mudaram.

### Adicionado

- Skill `pr-seguro`: prepara, abre e confere Pull Requests em qualquer repositório, com
  evidência, perigo do merge e revisão por quem não implementou.
- `instrucoes/pr-seguro.md`: as regras em versão curta, para as instruções da conta de
  cada IA.

### Alterado

- Security Evals: modelo de ameaças com travessias e limites de evidência;
  controles C12/C14 separados, referências ASVS 5.0.0 e SAMM rastreáveis e
  registro das verificações da PoC. Sem mudança de código ou dos dados do laboratório.
- `instrucoes/operacao-linear.md` e `PLATAFORMAS.md`: alinhados ao `STANDARDS.md` 3.6
  (PRO-239), com a reserva de ID passo a passo, a precedência da norma e a revisão
  semanal do excesso de frentes. Quem usa as instruções em outra IA precisa colá-las de
  novo.

## [3.3.0] - 2026-12-31

Reinstale só a `concepcao-ideia`, pelo ZIP da tag: arquivos de apoio também mudaram. No
Claude, apague a versão instalada antes de enviar a nova. As outras nove não mudaram.

### Alterado

- `concepcao-ideia`: a captura da ideia, a reserva do ID e as decisões do G1 passam a ser
  registradas no Linear. A planilha de portfólio vira histórico congelado, só para
  consulta, e o ID só é reservado com autorização do dono (`STANDARDS.md` 3.6, PRO-239).
- `concepcao-ideia`: o portão de entrada funciona sem acesso à norma, com cópia
  identificada do §18.3. O card de entrada é concluído quando o projeto é criado.
- `docs/processo.md` e `README.md`: resumo público atualizado para o `STANDARDS.md` 3.6.

## [3.2.2] - 2026-12-29

Reinstale só a `security-alert-triage`. As outras nove não mudaram.

### Corrigido

- `security-alert-triage`: a IA não aceita mais risco sozinha. O veredito `accepted-risk` só
  passa com a ação `escalate`, em qualquer severidade (regra R4 do case, PRO-268).

## [3.2.1] - 2026-12-29

Reinstale só a `security-alert-triage`, direto nesta versão: não instale a 3.2.0. As outras
nove não mudaram.

### Corrigido

- `security-alert-triage`: falha na consulta de CVE deixa de parecer ausência no catálogo
  CISA KEV, inclusive quando a resposta do OSV vem malformada. O alerta fica com
  situação desconhecida e, para ser descartado, exige uma pessoa (regra R9). Datas
  impossíveis do catálogo são descartadas (PRO-243).

## [3.2.0] - 2026-12-28

Reinstale só a `security-alert-triage`. As outras nove não mudaram.

### Adicionado

- `security-alert-triage`: sinal do catálogo CISA KEV. CVE explorada de fato fica no
  mínimo alta e só uma pessoa a descarta (regra R9 do case). Reinstale a skill (PRO-243).

## [3.1.0] - 2026-12-28

Instale as três skills novas. As outras sete não mudaram.

### Adicionado

- Skill `design-interface`: projeta e revisa telas, mede cortes antes do foco e confere
  contraste e larguras (PRO-254, PRO-257).
- Skill `revisao-editorial`: revisa textos e traduções e compara a promessa com o
  comportamento do produto (PRO-254, PRO-257).
- Skill `validacao-experiencia`: percorre a jornada, a recuperação de erros e os efeitos nos
  dados. Não altera o aceite, que continua na `validacao-funcional` (PRO-254, PRO-257).
- Teste que mantém iguais as seções comuns das três skills.

### Alterado

- `PLATAFORMAS.md`: capacidade de navegador e resultado do teste de acionamento. As três
  skills disparam em tarefas amplas e quase nunca em perguntas pontuais (PRO-257).
- `docs/processo.md`: fases em que as três skills entram.

## [3.0.1] - 2026-12-28

Nenhuma skill mudou: não é preciso reinstalar nada.

### Corrigido

- Case: a trava R4 recusa o descarte de alertas altos e críticos com qualquer veredito.
  Na 3.0.0, um alerta desses podia ser descartado sem revisão humana quando o veredito
  não era falso positivo (PRO-244).
- CI: reprova saída de erro, relatório ausente ou inválido e erros de análise do
  Semgrep, mesmo sem achados. Testes cobrem o comando usado no workflow.
- Coleta: passa o nome do repositório por variável de ambiente, evitando erro
  de análise das regras Bash do Semgrep sem alterar o argumento recebido.
- README do case: diz que o repositório de origem está arquivado e privado, e que o histórico
  dele não veio para cá. Na 3.0.0, o texto dizia que tinha vindo.

## [3.0.0] - 2026-12-25

O repositório muda de natureza e passa a ter, além das skills, um case com código, testes e laboratório.

### Adicionado

- `cases/ai-security-triage`: case de triagem de alertas com IA, vindo do repositório
  `tooling-ai-security-triage` (commit `e2f8beb`), com o histórico (PRO-234).
- Skill `security-alert-triage`, em inglês. Instalação nova.
- `ci`: testes, avaliação e Semgrep do case, só quando ele ou o `.github` muda. Workflow
  `collect`, semanal, que coleta os alertas do laboratório sem chamar IA.
- `AGENTS.md`: regras de repositório público.
- Pipeline `ci` em todo PR: título em Conventional Commits, `gitleaks` no histórico e
  verificador de skills (`tools/verificar_skills.py`), com testes. Dependabot nas
  actions (PRO-235).
- `cenografia-briefing`: seção "Plataforma e origem do registro".

### Corrigido

- `description` abaixo de 900 bytes em `cenografia-briefing` (tinha 1.001) e
  `levantamento-requisitos` (tinha 994), com os mesmos gatilhos.
- `PLATAFORMAS.md`: retira os links para PRs que ficaram no repositório antigo.

### Reinstalar

- `cenografia-briefing` e `levantamento-requisitos`, só o `SKILL.md`.

### Segurança

- Tira o e-mail pessoal da referência de Drive da `concepcao-ideia`, antes de o
  repositório ficar público. A skill passa a usar a conta Google conectada à sessão.

### Documentação

- README com abertura em inglês e texto para quem chega de fora. Saem "uso próprio" e a
  lista do que falta, que vive no Linear (PRO-236).
- `docs/processo.md`: resumo público das seções do `STANDARDS.md` que as skills citam,
  com a mesma numeração. As skills de software apontam para ele; reinstalar
  `concepcao-ideia`, `levantamento-requisitos`, `arquitetura-tecnica` e
  `validacao-funcional`, só o `SKILL.md`.

## [2.8.0] - 2026-12-22

### Adicionado

- Modo focado da revisão segura para o diff de um slice (PRO-68).
- Skill `validacao-funcional` para registrar evidências por critério antes do merge (PRO-69).
  Dois revisores independentes avaliam a aderência ao card e a conformidade com os
  padrões do projeto, um por eixo. O aceite requer aprovação nos dois eixos.

## [2.7.0] - 2026-12-18

Segue o `STANDARDS.md` 3.4: card do slice com "Onde testar". Ideias trazidas da
comparação com o fluxo de engenharia de Matt Pocock (`mattpocock/skills`).

### Adicionado
- `levantamento-requisitos`, regras de corte:
  - **Preparação primeiro**: preparo do código que dificulta um slice vira slice próprio, antes dele.
  - **Mudança ampla em três tempos**: expandir, migrar em lotes e contrair, com o pipeline verde em cada um.
  - **Onde testar**: a interface pública em que o comportamento do slice é verificado.
- O card do slice ganha a seção **Onde testar**, e a tabela do corte, a coluna de mesmo nome.
- `scope-v1.json`: chave `onde_testar` em cada slice.
- Dois sinais novos de resultado fraco: slice sem "Onde testar" e mudança ampla cortada como fatia única.

### Reinstalar
- Conta Claude: `levantamento-requisitos`, pela ferramenta de proposta de skill (só o `SKILL.md` mudou).
- Codex: a pasta `levantamento-requisitos` desta tag.

## [2.6.0] - 2026-11-14

### Adicionado
- `instrucoes/operacao-linear.md`: instruções para ChatGPT, Codex e Gemini consultarem e atualizarem o Linear seguindo o processo, com marca de origem, limites, rotina de atualização, passagem de bastão, revisão cruzada e registro de tempo.
- `PLATAFORMAS.md` aponta as instruções de operação.
- `PLATAFORMAS.md`: resultado da sondagem do Codex Desktop (leitura, escrita no Linear, disparo das skills, integridade e scripts no Windows).

### Corrigido
- `levantamento-requisitos`: `backlog_github.py` e `gerar_planilha.py` forçam UTF-8 na saída. No console do Windows (cp1252), o validador caía ao imprimir "→" numa dependência circular.

## [2.5.0] - 2026-11-10

Segue o `STANDARDS.md` 3.2: operação em mais de uma IA e origem do registro.

### Adicionado
- `AGENTS.md`: instruções canônicas para qualquer IA. O `CLAUDE.md` passa a importá-lo e guarda só a instalação na conta Claude.
- `PLATAFORMAS.md`: identificadores de origem, onde cada IA instala as skills, capacidades que as skills pedem e a sondagem de uma plataforma nova.
- Seção "Plataforma e origem do registro" em `concepcao-ideia`, `levantamento-requisitos`, `arquitetura-tecnica` e `revisao-segura-codigo`.

### Corrigido
- `arquitetura-tecnica`: a `description` versionada tinha 1.044 bytes, acima do limite de 1.024, e a instalada na conta Claude estava resumida, sem os gatilhos. Nova descrição, com os gatilhos, abaixo de 900 bytes. O corpo e as referências instaladas eram iguais aos versionados.

- A coluna de origem nas planilhas chama-se `Origem do registro`: o portfólio já tem uma coluna `Origem`, que diz se a ideia é própria, de produto ou de cliente.

### Alterado
- As quatro skills do processo chamam quem executa de "agente" ou "IA" e leem `AGENTS.md` (ou `CLAUDE.md`, enquanto durar a migração).
- `concepcao-ideia`: a skill de Google Workspace e a ferramenta de leitura do Drive deixam de ser citadas pelo nome do Claude.
- `levantamento-requisitos`: o recálculo da planilha diz o que fazer fora do Claude.
- `revisao-segura-codigo`: a seção sobre código do Claude vale para código gerado por qualquer IA; o laudo registra executor e revisor.
- `README.md`: o repositório é a fonte das skills, não só o backup; a linha da `levantamento-requisitos` deixa de citar as Issues.

## [2.4.0] - 2026-10-25

Segue o `STANDARDS.md` 3.1: toda frente no Linear, com portão de entrada e limite de 3 frentes próprias ativas.

### Alterado
- `concepcao-ideia`:
  - novo passo 1, o portão de entrada (capacidade, custo de atraso, valor), com triagem: o que não é software vira projeto leve no Linear e não passa pelo G1;
  - na decisão de seguir, cria o projeto `<Nome> (<ID>)` no Linear com links da ficha, do parecer e da pasta, e o card do repositório;
  - ao arquivar, o projeto no Linear vai para `Canceled` com motivo;
  - a descrição passa a disparar para qualquer frente nova, não só software.
- `levantamento-requisitos`: o schema e o padrão de requisitos deixam de citar as Issues como trabalho vivo; `github-issues.md` marcado como legado.

## [2.3.0] - 2026-10-07

Segue o `STANDARDS.md` 3.0: requisitos em arquivo, trabalho no Linear, slices e laço de construção.

### Alterado
- `levantamento-requisitos`:
  - nova etapa 5 incorpora a volta da `arquitetura-tecnica` antes do G2;
  - no G2, a etapa 6 corta os slices (fatias verticais de 3 a 8 requisitos, fundação primeiro, segurança de gravação junto do RF que grava, `manual` quando cabe) e os cria no Linear;
  - o `scope-v1.json` ganha a chave `slices`;
  - mudança de escopo vira card `evolução` com mini-G2;
  - a importação para as Issues fica como legado.
- `arquitetura-tecnica`:
  - stack escolhida num pool (TypeScript padrão, Python por critério, Go por exceção), com matriz requisito por requisito para sair do padrão;
  - perfil de arquitetura por trilha;
  - gatilho de migração na opção mais barata;
  - regras do perfil em `docs/arquitetura/` para o agente de construção ler;
  - volta ao backlog depois do G2 como card `evolução`.
- `concepcao-ideia`: o parecer do G1 ganha diferencial, dono do domínio, custo de construir e, em projeto de cliente, quem paga o ferramental; a pesquisa inclui projetos de código aberto como a alternativa "usar pronto".

## [2.2.0] - 2026-10-03

### Adicionado
- `arquitetura-tecnica` — etapa 6 do processo de projetos, antes do portão G2. Parte
  do PRD, dos RNF e dos RS; percorre os doze temas da bateria, separando decisão de
  mão única de mão dupla; recomenda e registra cada decisão em ADR; executa na sessão
  as provas técnicas possíveis e entrega roteiro para as que exigem o computador do
  dono; escreve o modelo de ameaças STRIDE do fluxo crítico (curto na trilha M,
  completo na G), os diagramas em Mermaid e o custo mensal com fonte de preço; e
  devolve ao backlog os requisitos que a arquitetura revelar. Segue o `STANDARDS.md`
  2.4.

## [2.1.2] - 2026-10-03

Correções do primeiro uso real da `concepcao-ideia`, na ideia 2026-001 (#5, #6).

### Corrigido
- `concepcao-ideia`: a linha nova do portfólio passa a ser escrita com `update_values`
  na primeira linha vazia. O `append_values` inseria uma linha sem lista suspensa e
  sem o formato de data e de texto.
- `concepcao-ideia`: a resposta mais recente do formulário passa a ser a última linha
  da planilha, e a coluna de data é localizada pela posição. O título vinha como
  `Timestamp`, e a data, com o mês antes do dia.
- `concepcao-ideia`: a origem da ideia vem sempre do portfólio, não do formulário, que
  também pode ser usado para ideia própria.
- `concepcao-ideia`: o `SKILL.md` aponta o `STANDARDS.md` 2.2.

### Adicionado
- `concepcao-ideia`: lacunas comuns do formulário (pergunta 12 com quase tudo
  marcado, pergunta 2 genérica); armadilhas das planilhas (`PASTE_FORMAT` não copia a
  lista suspensa, fórmula com ponto e vírgula em planilha `pt_BR`, aba `Untitled` em
  planilha criada por CSV); numeração das premissas na ficha; planilha de medição
  quando a meta do G1 depende de anotação; depois do G1, conferir o repositório,
  montar a estrutura inicial e registrar a linha no mapa do `index`.

## [2.1.1] - 2026-10-02

### Corrigido
- `concepcao-ideia`: retira a orientação de criar a ficha no início quando houver
  conector de Google Docs. Verificado que o conector do Docs não lê nem edita
  documento criado pelo conector do Drive; a ficha e o parecer continuam nascendo
  completos na decisão do G1.

## [2.1.0] - 2026-10-01

### Adicionado
- `concepcao-ideia` — Fase 1 do processo de projetos, até o portão G1: entrevista
  pela conversa, por formulário Google para o cliente ou por material de reunião;
  ID no `Portfólio de projetos` e pasta no Drive; trilha e nível ASVS; os quatro
  riscos, pesquisa leve de soluções existentes, estimativa de esforço, custo mensal
  e faixa de preço; Ficha da Ideia e parecer do G1 criados já completos na decisão.
- `concepcao-ideia/scripts/criar_formulario.gs` — Apps Script que cria o formulário
  "Conte sua ideia" e a planilha de respostas, com aviso de privacidade (LGPD) e
  desfazer em caso de falha.

## [2.0.0] - 2026-10-01

### Alterado
- `levantamento-requisitos` alinhada ao processo de projetos e ao `STANDARDS.md` v2.0:
  parte da Ficha da Ideia, cobre requisitos não funcionais (`RNF`) e de segurança e
  privacidade (`RS`, ancorados no nível ASVS e na LGPD), critérios no formato
  Dado / Quando / Então e o campo `risco`.
- `gerar_planilha.py`: nova coluna Tipo (as colunas do usuário passam a ser M e N),
  dependências entre os três prefixos e colunas Issue e Situação quando a planilha
  é gerada a partir das Issues. **Incompatível** com fórmulas ou macros externas
  que apontem para as colunas antigas.

### Adicionado
- `scripts/backlog_github.py`: valida o backlog (cadeias de prioridade, ciclos,
  referências), cria etiquetas, marcos e uma Issue por requisito de forma
  idempotente, grava o escopo congelado e exporta as Issues de volta para o
  schema da skill.
- `references/github-issues.md`: importação no G2, formato da Issue, mudança de
  escopo e retrato por release.

## [1.0.0] - 2026-09-29

### Adicionado
- `levantamento-requisitos` — entrevista de descoberta, PRD e backlog com corte
  de MVP; 5 arquivos de referencia e o gerador de planilha.
- `cenografia-briefing` — briefing de abertura, classificacao de porte, gatilhos
  de risco estrutural, ficha de projeto e plano de documentacao.
- `revisao-segura-codigo` — versao instalada na conta, com os itens do checklist
  embutidos. Fonte da verdade dos itens em `tooling-security-checklist`.

Primeira versao. Antes deste commit as tres skills existiam apenas dentro da
conta Claude, sem historico nem copia.
