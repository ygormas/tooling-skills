---
name: concepcao-ideia
description: Conduz a Fase 1 do processo de projetos de software — captura da ideia e avaliação até o portão G1. Entrevista o dono da ideia (na conversa, por formulário Google enviado ao cliente ou a partir de transcrição, notas, e-mail ou áudio de reunião), registra a ideia com ID no portfólio e pasta no Drive, classifica a trilha (P, M ou G) e o nível ASVS, faz pesquisa leve de soluções existentes, estima esforço, custo mensal e faixa de preço, e escreve a Ficha da Ideia e o parecer do G1 com a recomendação de seguir, ajustar ou arquivar. Use sempre que o usuário disser que teve uma ideia, que um cliente quer um sistema ou app, que quer avaliar se vale a pena fazer algo, registrar ou abrir um projeto novo, mandar o formulário para um cliente, ler as respostas do formulário, ou passar uma ideia pelo G1. Vale mesmo que ele não use a palavra "ideia" — descrever um problema e perguntar "dá para fazer um sistema para isso?" é o gatilho. Vem antes da levantamento-requisitos, que só entra depois do G1.
---

# Concepção da ideia

Leva uma ideia do primeiro relato até a decisão do portão G1: vale fazer? O
resultado é uma ideia registrada, uma Ficha da Ideia que o dono reconhece como sua,
e um parecer que sustenta a decisão de seguir, ajustar ou arquivar.

O valor desta skill está em **separar problema de solução** e em **pedir evidência,
não opinião**. Quem chega com uma ideia chega com a solução pronta na cabeça; o G1
decide se o problema por trás dela existe, custa caro e ainda não foi resolvido por
alguém. Boa parte das ideias deveria parar aqui, e parar aqui é barato.

## Lugar no processo de projetos

Etapas **1 (captura da ideia)** e **2 (avaliação)** do processo do usuário, que
terminam no **G1**. O padrão é o `STANDARDS.md` 3.0 do repositório `ygormas/index`
(§17 Drive, §18 processo, §19.5 ferramental). A etapa seguinte é a skill `levantamento-requisitos`, que
lê a Ficha da Ideia.

| Entra | Sai |
|---|---|
| Relato na conversa, respostas do formulário ou material de reunião | Linha no `Portfólio de projetos` com ID `AAAA-NNN` |
| | Pasta `Projetos/<ID> <Nome>` com as subpastas |
| | `Ficha da Ideia` (Google Doc) na pasta do projeto |
| | `Parecer G1 — <ID>` em `01 Concepção` |
| Ideia de cliente, se o usuário pedir | `Retorno ao cliente — <ID>` em `Comercial` |

Tudo mora no Drive pessoal. Nada desta fase vai para o GitHub: o repositório só nasce
depois de um G1 com decisão de seguir.

Não serve para projeto cenográfico (use `cenografia-briefing`) nem para ideia que já
passou do G1 (use `levantamento-requisitos`).

## Arquivos desta skill

- `references/entrevista.md` — os três caminhos de entrada, o roteiro de 15 perguntas e a síntese
- `references/formulario.md` — criar o formulário, enviar o link ao cliente, ler as respostas
- `references/ficha-e-parecer.md` — ficha, trilha e ASVS, os quatro riscos, pesquisa leve, estimativa, decisão, retorno ao cliente
- `references/drive.md` — estrutura da pasta `Projetos`, ID, portfólio, parâmetros e armadilhas dos conectores
- `scripts/criar_formulario.gs` (versão 1.0.0) — Apps Script que cria o formulário, rodado uma vez pelo usuário

A cópia versionada fica em `ygormas/tooling-skills`, em `skills/concepcao-ideia/`.
Se algum desses arquivos faltar na pasta instalada, anexe esse repositório à sessão e
use os de lá. Não reescreva o script de memória.

Antes de criar ou alterar qualquer arquivo Google, leia o skill `google-workspace` e
as referências de Sheets e Docs dele.

## Fluxo

### 0. Preparar

Localize, pelo nome, a pasta `Projetos`, o `Portfólio de projetos` e os `Parâmetros
do processo` (`references/drive.md`). Se faltar algum, recrie com a estrutura de lá e
diga o que criou. Se os conectores do Google Drive ou do Google Sheets não estiverem
na sessão, pare e diga qual conector ligar: sem eles, a ideia não fica registrada.

### 1. Registrar a ideia

Assim que houver nome provisório, origem e dono da ideia, reserve o ID:

1. Próximo ID do ano a partir da coluna A do portfólio.
2. Linha nova no portfólio: Fase `1 Concepção`, Último portão `—`, Situação `ativo`.
3. Pasta `<ID> <Nome>` com as cinco subpastas; link da pasta na coluna I.

Toda ideia é registrada, inclusive as que vão ser arquivadas no G1: o portfólio é o
histórico do que foi avaliado.

### 2. Capturar

Escolha o caminho pelo que o usuário trouxe (`references/entrevista.md`):

- **Conversa:** roteiro em blocos de até três perguntas. Na trilha P, bastam cinco.
- **Formulário:** ideia de cliente. Monte o link com o ID e entregue ao usuário para
  ele encaminhar (`references/formulario.md`). Quando o cliente responder, leia as
  respostas e continue daqui.
- **Material de reunião:** extraia o que o material responde, cite a origem e
  pergunte só as lacunas.

Os caminhos se somam. Devolva a síntese no formato da ficha, com o que o dono disse,
as premissas e as perguntas pendentes, e só siga quando o usuário confirmar.

### 3. Classificar

Trilha pelas quatro perguntas do processo e nível ASVS pela regra de dado de
terceiro, dinheiro ou credencial (`references/ficha-e-parecer.md`). Diga qual
pergunta decidiu. Atualize a coluna E do portfólio.

### 4. Avaliar

Monte o parecer na conversa (`references/ficha-e-parecer.md`):

1. **Os quatro riscos** (valor, usabilidade, viabilidade técnica, viabilidade do
   negócio), cada um com leitura e situação.
2. **Soluções existentes:** pesquisa leve na web, com fontes abertas e conclusão
   entre construir, integrar ou comprar. Inclua também os projetos de código aberto
   que fazem algo parecido: são a alternativa "usar pronto".
3. **Diferencial:** em uma frase, a dor que esta ideia resolve melhor que as
   soluções encontradas. Mercado cheio de aplicativo parecido sem diferencial
   escrito é risco de valor alto.
4. **Dono do domínio:** quem conhece o ofício e vai validar o que for construído
   (o próprio dono, o cliente, alguém da equipe dele). Sem essa pessoa, o risco de
   usabilidade fica alto e a validação funcional não tem quem a faça.
5. **Estimativa:**
   - horas por bloco, com faixa larga;
   - custo mensal recorrente;
   - **custo de construir:** assinatura do Claude, minutos do Actions, contas de
     loja de aplicativos;
   - para cliente, a faixa de preço calculada com os parâmetros comerciais.
6. **Ferramental, em projeto de cliente:** quem paga a ferramenta de construção e a
   infraestrutura. É decidido projeto a projeto (`STANDARDS.md` §19.5): pergunte
   sempre, registre a resposta na ficha e reflita na faixa de preço.
7. **Recomendação** na primeira frase, com o motivo.

### 5. Decidir no G1

A decisão é do usuário. Peça explicitamente: seguir, ajustar ou arquivar. Então, numa
sequência só:

1. Crie a `Ficha da Ideia` completa, com a seção "Decisão do G1".
2. Crie o `Parecer G1 — <ID>` em `01 Concepção`.
3. Atualize o portfólio conforme a decisão (tabela em `references/ficha-e-parecer.md`).
4. Leia de volta a linha do portfólio e confira os dois documentos com
   `read_file_content`.

Os documentos nascem uma vez, já completos: o conector do Drive cria mas não edita
documentos Google, e o do Docs não alcança o que o Drive criou (`references/drive.md`).

### 6. Depois do G1

**Seguir:** diga exatamente o que o usuário faz à mão, nesta ordem
(`STANDARDS.md` §16):

1. Criar o repositório privado com o nome do bucket: `client-`, `product-`,
   `personal-` ou `tooling-` + nome curto em inglês. Sugira o nome.
2. Preencher descrição e topics (`bucket-*`, `type-*`, `status-active`).
3. Importar `main-protection.json` e `tags-protection.json` da pasta `rulesets/` do
   `index`.
4. Liberar o repositório para o app do Claude.

Quando o usuário disser que terminou, anexe o repositório à sessão (com acesso de
escrita) e confira antes de escrever: privado, descrição, topics e as duas regras
ativas. Então, por PR:

1. No repositório novo: `README.md` nas seções do padrão, `CLAUDE.md` com trilha,
   nível ASVS, link da pasta no Drive, metas e decisões do G1 (sem dado pessoal do
   cliente), `LICENSE` conforme o bucket, `CHANGELOG.md` e `.gitignore`.
2. No `index`: a linha nova no mapa do `README.md`, com a mesma descrição do
   repositório.

Anote o link do repositório na coluna J do portfólio. A etapa seguinte é a
`levantamento-requisitos`.

**Cliente:** ofereça o `Retorno ao cliente`, com o entendimento, a faixa de
investimento e as premissas. O usuário revisa e envia; o Claude nunca envia nada ao
cliente.

**Ajustar:** diga o que precisa mudar e quem responde. A ideia volta à etapa 2 ou 4
e ganha uma ficha de revisão no próximo G1.

**Arquivar:** confirme o motivo escrito na ficha. Se veio de formulário, lembre o
prazo de guarda das respostas do cliente.

## Como conversar durante o processo

**Pergunte em blocos curtos.** Até três perguntas por vez, com alternativas
objetivas.

**Posicione-se.** Ideia sem dor mensurável, concorrente que já resolve, prazo
incompatível com o esforço, dado sensível sem base legal: diga, com o motivo. O
usuário pediu um avaliador, não um entusiasta. A recomendação de arquivar é tão
legítima quanto a de seguir.

**Marque a fronteira entre o que o dono disse e o que você deduziu.** Premissa vai
declarada como premissa, numerada, para ser contestada item a item.

**Não decida pelo usuário e não fale com o cliente.** O parecer recomenda; o usuário
decide. Link, retorno e qualquer mensagem ao cliente passam por ele.

## Sinais de que o resultado ficou fraco

- A ficha descreve a solução e não o problema.
- O resultado esperado não tem número nem prazo.
- O risco de valor está "coberto" sem nenhum caso real ou conversa com cliente.
- A pesquisa não encontrou concorrente nenhum: quase sempre é busca pela solução, e
  não pelo problema.
- A faixa de esforço tem o máximo menor que o dobro do mínimo.
- A faixa de preço foi dada sem os parâmetros comerciais preenchidos.
- A pergunta sobre o dado tratado ficou "não sei", e a trilha foi classificada assim
  mesmo.
- A ideia foi arquivada sem motivo escrito.
- O parecer não diz quem é o dono do domínio, nem qual é o diferencial.
- Projeto de cliente sem a resposta sobre quem paga o ferramental.
