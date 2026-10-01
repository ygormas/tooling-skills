# Documento de visão (PRD)

Peça intermediária entre a entrevista e o backlog. Serve para o usuário corrigir o entendimento **antes** de você escrever duzentos requisitos em cima de uma premissa errada — e, na prática, é a peça que ele leva para sócio, cliente ou investidor.

Alvo: 2 a 4 páginas. Se passar disso, virou backlog com outro nome.

Onde ele mora: `docs/prd.md` no repositório do projeto. Quando for entregue ao cliente, a cópia datada em PDF vai para a pasta `02 Definição` do projeto no Drive — a versão viva continua sendo a do repositório.

## Estrutura

```markdown
# [Nome do produto]
## Documento de Visão

### 1. Resumo executivo
Cinco a dez linhas: que problema resolve, para quem, em que modelo de negócio,
com que restrição de orçamento e prazo.

### 2. Problema e oportunidade
O que dói hoje, quanto custa a dor, como é resolvido atualmente (planilha,
WhatsApp, papel) e por que isso não escala.

### 3. Público-alvo e atores
Quem compra, quem usa, quem é impactado sem usar. Uma linha por ator, com a
responsabilidade dele. Esta seção vira a base do modelo de permissões.

### 4. Ciclo de vida da operação
As fases, em ordem, com o que acontece em cada uma. É a espinha dorsal do
backlog: todo requisito vai ser ancorado em uma dessas fases.

### 5. Arquitetura de módulos
Tabela: módulo | o que cobre | por que existe. Um parágrafo antes explicando o
critério de agrupamento adotado.

### 6. Estratégia de MVP
O que entra na primeira versão e — mais importante — o que fica de fora e por quê.
Um MVP definido só pelo que inclui não ajuda ninguém a dizer não depois.

### 7. Fronteiras do produto
O que o produto deliberadamente NÃO faz, e com o que integra em vez de construir.
Esta seção economiza mais dinheiro do que qualquer outra.

### 8. Métricas de sucesso e restrições de comportamento
As metas da Ficha da Ideia, em número e prazo — é com elas que o projeto será
medido depois de publicado. E os números que limitam a solução: usuários
simultâneos, disponibilidade exigida, uso sem rede, dado pessoal tratado. Esta
seção é a semente dos requisitos não funcionais e de segurança.

### 9. Riscos e mitigação
Riscos de produto, técnicos, legais e de adoção. Para cada um, a mitigação
adotada. Quando há responsabilidade legal envolvida, deixe explícito onde a
decisão continua sendo humana e de quem é.

### 10. Premissas
Tudo o que você assumiu sem confirmação do usuário. Numerada, para ele poder
contestar item a item.
```

## O que faz um bom documento de visão

**Seja explícito sobre o que não será feito.** A seção de fronteiras é a mais valiosa e a mais omitida. "Não desenvolveremos motor 3D nem meio de pagamento; integramos por API com o que o mercado já resolve" é uma frase que evita meses de discussão.

**Separe premissa de decisão.** Se o usuário disse, é decisão. Se você deduziu, é premissa e vai para a seção 10. Misturar as duas faz o usuário aprovar por engano coisas que nunca falou.

**Não escreva requisito aqui.** A tentação é detalhar. Resista: o documento de visão existe para validar o *entendimento*, e detalhe demais faz o usuário aprovar no diagonal. Requisito é o próximo artefato.

**Ancore no vocabulário do usuário.** Se ele diz "obra" para a montagem, escreva obra. Traduzir para jargão de produto faz o documento parecer de outra pessoa — e ele precisa poder mostrar isso a um sócio sem reexplicar.
