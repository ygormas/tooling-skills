# Registro de alteracoes

Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).
Versionamento: [SemVer](https://semver.org/lang/pt-BR/).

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
