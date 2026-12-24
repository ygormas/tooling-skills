# Drive: estrutura, portfólio e IDs

Regra do `STANDARDS.md` §17: o que é do negócio e do cliente mora no Drive pessoal
do dono (a conta Google conectada à sessão), na pasta raiz `Projetos`. Antes de criar ou alterar arquivo
Google, leia a skill de Google Workspace da sua plataforma, se houver (no Claude,
`google-workspace`), e as referências de Sheets e Docs dele.

## O que existe na pasta Projetos

```
Projetos/
  Portfólio de projetos               planilha, aba "Portfólio": uma linha por ideia
  Parâmetros do processo              planilha, abas "Comercial" e "Formulário"
  Conte sua ideia                     Google Forms (criado pelo script)
  Respostas do formulário de ideias   planilha, aba "Respostas" (ligada ao formulário)
  2026-001 Nome do projeto/           uma pasta por ideia
```

**Encontre sempre pelo nome**, com Drive `search_files`: primeiro
`title = 'Projetos' and mimeType = 'application/vnd.google-apps.folder' and parentId = 'root'`,
depois os arquivos com `parentId = '<id da pasta>'`. Nenhum ID fica gravado na
skill. Se a busca devolver mais de um item com o mesmo nome, pare e pergunte qual é
o certo.

Se `Projetos`, o portfólio ou os parâmetros não existirem, recrie-os com a estrutura
desta página e diga ao usuário que criou. O formulário e a planilha de respostas só
nascem pelo script (`references/formulario.md`).

## Pasta do projeto

Nome: `<ID> <Nome do projeto>`, nome em português, curto, sem nome de pessoa física.
Criada na captura da ideia, antes do G1, com as subpastas:

```
2026-001 Nome do projeto/
  01 Concepção/
  02 Definição/
  03 Construção/
  04 Entrega/
  Comercial/
```

Crie cada pasta com Drive `create_file`,
`contentMimeType: "application/vnd.google-apps.folder"` e `parentId`. São seis
chamadas: a pasta do projeto e as cinco subpastas.

## ID do projeto

Formato `AAAA-NNN`, sequencial no ano: `2026-001`, `2026-002`.

1. Leia `'Portfólio'!A:A` com `get_values`.
2. Pegue os IDs do ano corrente, o maior número, e some um. Sem nenhum no ano,
   comece em `001`.
3. Grave a linha do portfólio **antes** de criar a pasta. A linha é a reserva do ID:
   se a criação da pasta falhar, a linha existe e é corrigida; nunca o contrário.

Um ID nunca é reaproveitado, nem quando a ideia é arquivada.

## Portfólio de projetos

Aba `Portfólio`, colunas fixas (`STANDARDS.md` §17.2). Origem, trilha, fase e
situação têm lista suspensa: escreva exatamente um dos valores.

| Coluna | Valor |
|---|---|
| A · ID | `'2026-001` (com apóstrofo: sem ele o Sheets pode converter) |
| B · Projeto | nome em português |
| C · Origem | `própria` · `produto` · `cliente` |
| D · Dono da ideia | nome de quem decide pelo lado do negócio |
| E · Trilha | `P` · `M` · `G` (vazio até a classificação) |
| F · Fase | `1 Concepção` · `2 Definição` · `3 Construção` · `4 Entrega e operação` |
| G · Último portão | `—` até o primeiro portão; depois `G1 · 2026-10-01` |
| H · Situação | `ativo` · `pausado` · `arquivado` |
| I · Pasta | link da pasta do projeto |
| J · Repositório | link, quando existir |
| K · Atualizado | data `AAAA-MM-DD` |

- **Nova linha:** **não use `append_values`.** Ele insere uma linha nova acima das
  que já estão formatadas, e a linha inserida nasce sem lista suspensa e sem o formato
  de data e de texto. Em vez disso: leia `'Portfólio'!A:A`, a primeira linha vazia é o
  número de linhas lidas mais um, e escreva com `update_values` em
  `'Portfólio'!A<n>:K<n>`. Essa linha já tem o formato e as listas.
- **Atualizar uma linha:** leia `'Portfólio'!A:K`, ache a linha pelo ID na coluna A,
  e escreva com `update_values` só as células que mudam, mais a coluna K. Releia a
  aba logo antes de escrever; outra sessão pode ter acrescentado linhas.
- **Confira depois de escrever:** leia a linha de volta e veja se o ID saiu como
  texto (`2026-001`) e não como número ou data.

## Parâmetros do processo

**Aba `Comercial`** (o usuário preenche; a skill só lê):

| Célula | Parâmetro |
|---|---|
| B2 | Valor da hora (R$) |
| B3 | Contingência (%), guardada como fração: 20% é `0,2` |
| B4 | Validade da estimativa (dias) |

`get_values` devolve o valor formatado (`R$ 150,00`, `20%`): converta para número
antes de calcular. Célula vazia volta como ausente: não calcule a faixa de preço.

Esses valores **nunca** vão para o repositório nem para a memória: são valor
comercial (`STANDARDS.md` §12). Ficam no Drive e, quando usados, só no parecer
interno.

**Aba `Formulário`** (o script preenche; ninguém edita à mão):

| Célula | Conteúdo |
|---|---|
| B2 | Link do formulário para o cliente |
| B3 | Link de edição |
| B4 | Modelo de link com o marcador `ID_DO_PROJETO` |
| B5 | ID da planilha de respostas |
| B6 | Data de criação e versão do script |

## Por que tudo nasce no fim

O conector do Drive cria documentos Google mas não os edita, e o conector do
Google Docs não alcança documento criado pelo Drive. Verificado em 2026-10-02: com
os dois conectores ligados, o do Docs respondeu "Permission denied" ao ler e ao
editar uma ficha recém-criada pelo Drive, na mesma conta. Cada conector tem a sua
própria autorização, e a do Docs só cobre documentos abertos ou criados por ele; e
ele não cria documentos. Por isso:

- A **planilha** (portfólio) é o único registro que muda durante o caminho: o
  conector do Sheets edita no lugar.
- A **Ficha da Ideia** e o **parecer** são criados **uma vez, depois da decisão do
  G1**, já completos. Antes disso, são rascunho na conversa.
- Uma revisão posterior vira arquivo novo (`Ficha da Ideia — revisão 2`), e o
  anterior fica como histórico. Nunca mande para a lixeira um documento do projeto.

Não crie a ficha no início para completar depois, mesmo que o conector do Docs esteja
ligado: a edição vai falhar e deixar uma ficha incompleta. Se um dia isso mudar,
teste num documento descartável antes de mudar o fluxo.

## Armadilhas já vistas

- **Nome de aba imprevisível:** planilha nova criada vazia pelo conector nasce com a
  aba `Página1`; criada por upload de CSV, nasce com `Untitled`. Nunca `Sheet1`. Leia
  `sheets.properties` antes de escrever numa planilha nova.
- **`append_values` perde formato e validação:** ver "Nova linha" acima. Se uma linha
  já entrou assim, copie da linha de baixo com `update_spreadsheet` e `copyPaste`, em
  **duas** chamadas: `PASTE_FORMAT` e depois `PASTE_DATA_VALIDATION`. O
  `PASTE_FORMAT` sozinho não leva a lista suspensa.
- **Fórmula em planilha `pt_BR` usa ponto e vírgula:** `=IF(A2="";0;B2)`. Com
  vírgula, a célula vira `#ERROR!`. Os nomes das funções continuam em inglês. Leia
  `properties.locale` antes de escrever fórmula.
- **Chamadas em paralelo:** renomear uma aba e escrever nela na mesma rodada falha,
  porque a escrita pode chegar antes da renomeação. Faça em sequência.
- **Busca no Drive** usa `title`, não `name`.
