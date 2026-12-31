# Ficha da Ideia, parecer do G1 e retorno ao cliente

Três documentos Google, todos criados **uma única vez, já completos, depois da
decisão do G1** (ver "Por que tudo nasce no fim" em `references/drive.md`). Até lá, a
ficha e o parecer vivem na conversa, como rascunho que o usuário corrige.

| Documento | Pasta | Quando |
|---|---|---|
| `Ficha da Ideia` | raiz da pasta do projeto | sempre |
| `Parecer G1 — <ID>` | `01 Concepção` | sempre |
| `Retorno ao cliente — <ID>` | `Comercial` | só origem cliente, e só se o usuário pedir |

## Ficha da Ideia

Criada com Drive `create_file`, `contentMimeType: "text/html"`, título
`Ficha da Ideia`, na pasta do projeto. Use só `<h1>`, `<h2>`, `<p>`, `<ul>`, `<li>`,
`<b>` e `<a>`: o Drive converte esses elementos em formatação nativa do Docs. Não
digite marcadores de lista; use `<ul>`.

Estrutura, nesta ordem (seção sem conteúdo leva "Não informado"):

```html
<h1>Ficha da Ideia — 2026-001 Nome do projeto</h1>
<p><b>Data:</b> 2026-10-01 · <b>Dono da ideia:</b> … · <b>Origem:</b> própria | produto | cliente</p>
<p><b>Trilha:</b> P | M | G · <b>Nível ASVS:</b> L1 | L2 · <b>Entrada:</b> conversa | formulário | reunião</p>
<h2>Problema</h2>
<h2>Quem sofre e quem decide</h2>
<h2>Como é resolvido hoje e quanto custa</h2>
<h2>Resultado esperado</h2>              <!-- a meta em número e prazo -->
<h2>Menor versão útil</h2>
<h2>Restrições</h2>                       <!-- prazo, verba, dado tratado, regra legal -->
<h2>Usuários e volume</h2>
<h2>O que já foi tentado</h2>
<h2>Solução imaginada pelo dono</h2>     <!-- só se ele trouxe; não é requisito -->
<h2>Premissas</h2>                        <!-- o que foi deduzido, numerado -->
<h2>Perguntas pendentes</h2>              <!-- vão para a Fase 2 -->
<h2>Decisão do G1</h2>                    <!-- decisão, motivo, data, próximo passo -->
```

Escreva com as palavras do dono. Dado pessoal do cliente (nome, e-mail, telefone)
entra só no cabeçalho, como contato; nunca vai para o repositório depois.

As premissas são numeradas para serem contestadas uma a uma. Como `<ol>` não está na
lista de elementos, escreva um `<p>` por premissa, começando por `1.`, `2.`…

## Classificação: trilha e nível ASVS

Responda de cima para baixo; o primeiro "sim" define a trilha (`STANDARDS.md` §18.2):

| Pergunta | Se sim |
|---|---|
| Vai ser vendido como produto? | G · Completa |
| Terá usuários externos com dado pessoal, dinheiro ou credencial? | G · Completa |
| O dono da ideia é um cliente, ou o sistema trata dado de terceiro? | M · Padrão |
| Nenhuma das anteriores | P · Leve |

Nível ASVS: tratou dado de terceiro, dinheiro ou credencial, é **L2**; senão, **L1**.
A trilha só sobe: se a Fase 2 revelar algo novo, ela sobe e o registro no Linear é corrigido.

Registre no parecer qual pergunta decidiu a trilha. É o que o usuário confere.

## Parecer do G1

A primeira frase é a recomendação e o motivo: *"Recomendo seguir: o problema custa
cerca de 6 horas por semana ao time e nenhuma solução de mercado cobre o fluxo de
aprovação."* A decisão é sempre do usuário; o parecer recomenda.

Criado como `Parecer G1 — <ID>` em `01 Concepção`, com as seções abaixo.

### Os quatro riscos

| Risco | Pergunta | Evidência mínima para passar |
|---|---|---|
| Valor | Alguém quer e vai usar? | Caso real e recente; para produto, conversas com potenciais clientes |
| Usabilidade | As pessoas conseguem usar? | Fluxo principal descrito sem ambiguidade |
| Viabilidade técnica | Dá para construir com o que temos? | Nenhuma dependência crítica sem alternativa conhecida |
| Viabilidade do negócio | Paga a conta, é legal e cabe na LGPD? | Custo de construção e recorrente estimados; base legal de cada dado pessoal |

Para cada risco, uma linha de leitura e a situação: **coberto**, **premissa a
confirmar na Fase 2** ou **bloqueia**. Um risco que bloqueia leva a recomendação para
ajustar ou arquivar.

O que muda com a origem:

- **Própria:** parecer curto; os quatro riscos em uma linha cada.
- **Produto:** o risco de valor exige evidência externa. Sem conversa com
  potenciais clientes, ele fica como premissa a confirmar, e a recomendação diz isso.
- **Cliente:** o valor é do cliente; o risco que pesa é o do negócio para você
  (escopo aberto, prazo impossível, verba incompatível com a estimativa).

### Soluções existentes (pesquisa leve)

Feita em toda ideia, com WebSearch e WebFetch. O objetivo é não reinventar, não
fazer estudo de mercado.

1. Busque de duas a quatro formulações do problema (não da solução), em português e
   em inglês: "software para controle de …", "… management tool".
2. Abra as páginas que for citar. Trecho de resultado de busca não é fonte.
3. Liste de três a seis soluções: nome com link, o que resolve, preço quando for
   público, e onde não serve para este caso.
4. Feche com uma conclusão: **construir**, **integrar com uma delas** ou **comprar em
   vez de construir**. "Comprar" é recomendação legítima e economiza um projeto.

Concorrente que resolve 80% do problema muda o G1. Diga isso na primeira frase.

### Estimativa

Ordem de grandeza, não orçamento. Três partes:

**1. Esforço em horas, por blocos.** Liste os blocos a partir da ficha e estime cada
um em horas mínimas e máximas de trabalho do usuário com a IA:

| Bloco | Sempre? | Exemplo do que entra |
|---|---|---|
| Fundação | sim | repositório, pipeline, login, perfis, auditoria |
| Cada jornada principal | sim | um bloco por fluxo que o dono descreveu |
| Cada integração | quando houver | API de terceiro, importação de planilha |
| Relatórios e painéis | quando houver | |
| Migração de dados | quando houver | |
| Testes e homologação | sim | inclusive a homologação com o dono |
| Publicação e operação inicial | sim | ambiente, deploy, monitoramento |

Some os mínimos e os máximos. Na concepção, o esforço real costuma ficar muito longe
do estimado (é o "cone da incerteza" descrito por Boehm e McConnell): uma faixa em
que o máximo é menos que o dobro do mínimo está confiante demais. Alargue e diga por
quê. Registre cada bloco no parecer: é o que permite comparar com o real na etapa 12
e calibrar as próximas estimativas.

**2. Custo recorrente mensal.** Hospedagem, banco, domínio, e-mail transacional,
APIs pagas, uso de IA. Faixa por item. Consulte a página de preço só quando o item
puder mudar a ordem de grandeza; cite a fonte quando consultar.

**3. Faixa de preço — só origem cliente.** Leia a aba `Comercial` da planilha
`Parâmetros do processo`:

```
preço mínimo = horas mínimas × valor da hora
preço máximo = horas máximas × valor da hora × (1 + contingência)
```

Arredonde para a centena. Se valor da hora ou contingência estiverem vazios, **não
calcule nem estime**: diga que a faixa depende desses dois campos e dê o link da
planilha. Validade da faixa: o campo "Validade da estimativa"; vazio, diga que a
validade não foi definida.

Para origem **produto**, o esforço vira investimento (horas × valor da hora, se
preenchido, como custo de oportunidade), sem contingência de venda. Para origem
**própria**, só horas e custo recorrente.

### Recomendação e decisão

Feche o parecer na conversa com a recomendação e peça a decisão. Três saídas:

| Decisão | Ficha | Linear |
|---|---|---|
| Seguir | Decisão, motivo, data e próximo passo (repositório e Fase 2) | Copiar dados do card ao projeto, vincular ambos e concluir o card de entrada após conferência. Fase `2 Definição`, último portão `G1 · AAAA-MM-DD`, status autorizado conforme §18.3 |
| Ajustar | O que precisa mudar e quem responde | Card aberto, fase `1 Concepção`, decisão e data sem declarar G1 aprovado |
| Arquivar | O motivo, por escrito | Card encerrado com motivo e data; projeto existente `Canceled`, com atualização de motivo |

Ideia arquivada com motivo vira aprendizado; ideia esquecida vira retrabalho. Nunca
arquive sem motivo escrito.

**Seguir com meta que depende de anotação:** se a meta do G1 não se mede sozinha (tempo
gasto, hora de início, retrabalho), crie também a planilha `Medição — <ID>` em
`02 Definição`, com uma linha por dia e as médias comparadas com a meta. Medir só
depois de construir não deixa ponto de partida para comparar.

Uma ideia em "ajustar" que volta ao G1 ganha uma nova ficha, `Ficha da Ideia —
revisão 2`, e um novo parecer. Os anteriores ficam como histórico.

## Retorno ao cliente

Só para origem cliente, só quando o usuário pedir, e **nunca enviado pela IA**: o
usuário revisa e envia. Documento curto, em `Comercial`:

```html
<h1>Retorno — Nome do projeto</h1>
<p>Data · Para: nome do cliente</p>
<h2>O que entendemos</h2>           <!-- o problema e o resultado esperado, 3 a 5 linhas -->
<h2>Próximo passo</h2>              <!-- definição de escopo e arquitetura, embutida na proposta de construção -->
<h2>Faixa de investimento</h2>      <!-- preço mínimo a máximo e custo mensal estimado; validade -->
<h2>Premissas desta faixa</h2>      <!-- as três ou quatro que mais mexem no valor -->
```

Nunca coloque no retorno o valor da hora, a contingência, as horas ou o parecer
interno. O cliente recebe a faixa e as premissas; o raciocínio é seu.
