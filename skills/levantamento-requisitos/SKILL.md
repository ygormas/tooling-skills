---
name: levantamento-requisitos
description: Conduz o levantamento de requisitos funcionais de um software do zero — entrevista de descoberta, documento de visão (PRD) e backlog detalhado com regras de negócio, critérios de aceite e corte de MVP, entregue como planilha xlsx priorizável mais resumo em Markdown. Use sempre que o usuário mencionar requisitos funcionais, backlog, escopo de sistema, PRD, documento de visão, especificação, levantamento, priorização de MVP, ou quando ele trouxer notas, ideias ou um rascunho de produto e quiser transformar isso em algo que um time de desenvolvimento consiga construir ou que sirva para orçar e captar investimento. Vale mesmo que ele não use a palavra "requisito" — descrever uma operação e pedir ajuda para "montar um sistema que faça isso" é o gatilho.
---

# Levantamento de requisitos

Transforma a descrição de uma operação em três artefatos encadeados: entendimento validado, documento de visão e backlog priorizado. Serve tanto para orçar e contratar desenvolvimento quanto para captar investimento.

O valor desta skill não está em transcrever o que o usuário pediu. Está em **deduzir o que ele não pediu**. Quem descreve o próprio trabalho descreve o caminho feliz e a parte que executa pessoalmente — e omite o que outra pessoa faz, o que só acontece quando dá errado, e o que uma plataforma precisa ter para ser plataforma. Boa parte do backlog final vem daí.

## Fluxo

Quatro etapas. Não pule para a última, mesmo quando o usuário chegar com material aparentemente completo — material completo costuma estar completo em um eixo só.

### 1. Entender antes de perguntar

Leia tudo o que já foi entregue. Monte uma hipótese do ciclo de vida, dos módulos e dos atores. Só então pergunte, e pergunte o que a leitura deixou em aberto — nunca o que já está escrito.

Leia `references/entrevista.md` para as perguntas que mais mudam o resultado e para como conduzir sem cansar o usuário.

Devolva a síntese do que entendeu antes de avançar. A correção que o usuário faz na sua síntese vale mais do que qualquer resposta direta.

### 2. Documento de visão

Escreva o PRD conforme `references/documento-visao.md`. Duas a quatro páginas. Serve para o usuário corrigir premissa errada **antes** de você escrever duzentos requisitos em cima dela.

Pule esta etapa apenas se o usuário já tiver um documento de visão próprio e aprovado — nesse caso, leia, aponte lacunas e siga.

### 3. Backlog

Leia `references/padrao-requisitos.md` antes de escrever o primeiro requisito. Ele define a anatomia de cada item, a diferença entre regra de negócio e critério de aceite, os critérios de priorização e o checklist de cobertura que revela as lacunas típicas.

Ordem de trabalho que funciona:

1. **Fases do ciclo de vida** — com o vocabulário do usuário, cobrindo do primeiro contato ao encerramento.
2. **Módulos** — por área de responsabilidade de quem opera, sempre com um `M00` de fundação da plataforma.
3. **Requisitos por módulo** — numeração sequencial contínua, sem reiniciar a cada módulo.
4. **Passe o checklist de cobertura** — e volte a escrever o que faltou.
5. **Priorize** — MVP entre 25% e 40% do total, verificando as cadeias funcionais.

Escreva os requisitos direto no JSON descrito em `references/schema-requisitos.md`. Em backlogs grandes, divida em arquivos por grupo de módulos e junte no final — é mais fácil manter consistência assim do que num arquivo único gigante.

Volume esperado: um domínio operacional completo costuma render entre 120 e 250 requisitos. Menos de 80 quase sempre significa que o checklist de cobertura não foi aplicado de verdade.

### 4. Gerar e entregar

```bash
python scripts/gerar_planilha.py requisitos.json "Backlog_<Projeto>.xlsx"
python /mnt/skills/public/xlsx/scripts/recalc.py "Backlog_<Projeto>.xlsx"
```

Corrija todo aviso de validação antes de entregar. Confirme `"total_errors": 0` no recálculo e que os totais do Resumo batem com o que o script imprimiu.

A planilha sai com cinco abas — Leia-me, Backlog, Resumo, Módulos, Perfis — e com duas colunas amarelas reservadas ao usuário: prioridade final (lista suspensa) e observações. O Resumo acompanha a repriorização dele automaticamente.

Entregue também o resumo em Markdown, descrito abaixo.

## Resumo em Markdown

Acompanha sempre a planilha. Não repete o backlog — dá o mapa e a leitura crítica que a planilha não consegue dar.

```markdown
# [Projeto] — Backlog de requisitos

## Números
Total, distribuição MVP/V2/V3, número de módulos e fases.

## Módulos
Tabela: módulo | o que cobre | requisitos | MVP.

## O que foi acrescentado ao material original
Lacunas encontradas, agrupadas por tema, com uma linha explicando por que
cada uma importa. Esta é a seção que justifica o trabalho.

## Cadeias que não podem ser quebradas
As duas ou três sequências de requisitos que só funcionam inteiras.

## Decisões de corte
Por que cada bloco grande ficou fora do MVP, e sob que condição isso mudaria.

## Pontos que precisam da sua decisão
Premissas assumidas, riscos abertos, escolhas que dependem do usuário.
```

## Como conversar durante o processo

**Pergunte em blocos curtos.** Até três perguntas por vez, com alternativas objetivas. Questionário longo mata a energia do usuário na primeira rodada, e é na terceira que estão as respostas boas.

**Posicione-se.** Quando algo no material do usuário estiver frágil — um requisito que depende de hardware caro, um risco legal mal endereçado, um MVP que não fecha um ciclo completo — diga, com o motivo técnico. Ele pediu um analista, não um transcritor. Mas apresente como leitura fundamentada, não como veredito: a decisão continua sendo dele, e é para isso que existe a coluna de prioridade final.

**Marque a fronteira entre o que ele disse e o que você deduziu.** Premissa assumida vai declarada como premissa. Isso permite que ele conteste item a item em vez de aprovar no diagonal.

**Não feche o backlog sozinho.** A entrega é um documento de trabalho. Diga isso explicitamente e deixe claro o que você espera de volta.

## Sinais de que o resultado ficou fraco

- Todos os requisitos estão na fase de operação — faltou a fase zero e o encerramento.
- Nenhum requisito trata de permissão, auditoria, privacidade ou falha de conexão.
- Os critérios de aceite não têm número nem comportamento de exceção.
- Mais de 40% do backlog está no MVP.
- Cada módulo tem exatamente o mesmo tamanho — sinal de preenchimento mecânico, não de análise.
- Os requisitos usam vocabulário de produto onde o usuário usa vocabulário do ofício dele.

## Arquivos de referência

- `references/entrevista.md` — como conduzir a descoberta e o que perguntar
- `references/documento-visao.md` — estrutura do PRD
- `references/padrao-requisitos.md` — anatomia do requisito, priorização e checklist de cobertura
- `references/schema-requisitos.md` — schema JSON e uso do script
- `references/exemplo-calibrado.md` — caso completo com números de referência
