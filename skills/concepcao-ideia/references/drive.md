# Drive: estrutura, portfólio e IDs

Regra do `STANDARDS.md` §17: o que é do negócio e do cliente mora no Drive pessoal
do dono (a conta Google conectada à sessão), na pasta raiz `Projetos`. Antes de criar ou alterar arquivo
Google, leia a skill de Google Workspace da sua plataforma, se houver (no Claude,
`google-workspace`), e as referências de Sheets e Docs dele.

## O que existe na pasta Projetos

```
Projetos/
  Portfólio de projetos               histórico congelado, somente leitura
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

Se Projetos ou parâmetros faltarem, informe e siga estrutura autorizada. Se histórico faltar, solicite reconciliação ao dono antes de reservar ID; não recrie. O formulário e a planilha de respostas só
nascem pelo script (`references/formulario.md`).

## Pasta do projeto

Nome: `<ID> <Nome do projeto>`, nome em português, curto, sem nome de pessoa física.
Criada depois da reserva autorizada do ID no Linear, antes do G1, com as subpastas:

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

Conforme STANDARDS §17.2, consulte maior ID do ano em cards e projetos do Linear, inclusive cancelados e arquivados, e histórico congelado. Proponha próximo ID; só reserve no título do card de entrada após autorização do dono, que serializa reservas entre agentes. Reconfira antes de gravar; se ocupado, solicite nova autorização. Leia de volta o card antes de criar pasta. Nunca reutilize ID.

## Portfólio de projetos

Valores de referência: origem da ideia `própria`, `produto` ou `cliente`;
fase `1 Concepção`, `2 Definição`, `3 Construção` ou `4 Entrega e operação`.

Linear é fonte oficial desde captura. Histórico congelado: nunca criar, editar, reparar ou acrescentar linhas. Exportações são arquivos novos datados. Origem, dono e trilha na descrição do card e depois do projeto; fase e último portão com data na descrição até existir etiqueta Etapa; status no projeto; links de pasta e repositório nos links do projeto. Antes do G1, mantenha dados no card. Não exponha conteúdo individual de PDI.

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

- O card no Linear muda durante o caminho; histórico nunca é editado.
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
- **Fórmula em planilha `pt_BR` usa ponto e vírgula:** `=IF(A2="";0;B2)`. Com
  vírgula, a célula vira `#ERROR!`. Os nomes das funções continuam em inglês. Leia
  `properties.locale` antes de escrever fórmula.
- **Chamadas em paralelo:** renomear uma aba e escrever nela na mesma rodada falha,
  porque a escrita pode chegar antes da renomeação. Faça em sequência.
- **Busca no Drive** usa `title`, não `name`.
