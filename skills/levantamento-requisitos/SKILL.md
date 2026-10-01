---
name: levantamento-requisitos
description: Conduz o levantamento de requisitos de um software do zero — entrevista de descoberta a partir da Ficha da Ideia, documento de visão (PRD) e backlog com requisitos funcionais, não funcionais e de segurança e privacidade (LGPD), regras de negócio, critérios de aceite Dado/Quando/Então e corte de MVP. Entrega planilha xlsx priorizável e resumo em Markdown e, depois da aprovação do escopo, cria o backlog nas Issues do GitHub com escopo congelado. Use sempre que o usuário mencionar requisitos, backlog, escopo de sistema, PRD, documento de visão, especificação, levantamento, priorização de MVP, importar backlog para o GitHub, mudança de escopo, ou quando ele trouxer notas, ideias ou um rascunho de produto e quiser transformar isso em algo que dê para construir, orçar ou apresentar a investidor. Vale mesmo que ele não use a palavra "requisito" — descrever uma operação e pedir ajuda para "montar um sistema que faça isso" é o gatilho.
---

# Levantamento de requisitos

Transforma a descrição de uma operação em artefatos encadeados: entendimento validado, documento de visão, backlog priorizado e, depois da aprovação, o backlog vivo nas Issues do GitHub. Serve para construir, para orçar e para captar investimento.

O valor desta skill não está em transcrever o que o usuário pediu. Está em **deduzir o que ele não pediu**. Quem descreve o próprio trabalho descreve o caminho feliz e a parte que executa pessoalmente — e omite o que outra pessoa faz, o que só acontece quando dá errado, como o sistema precisa se comportar sob carga e o que ele precisa ter para ser seguro. Boa parte do backlog final vem daí.

## Lugar no processo de projetos

Esta skill cobre as **etapas 3 (visão do produto) e 5 (backlog)** do processo de projetos do usuário, e a criação do backlog nas Issues no **portão G2**. O padrão que ela segue é o `STANDARDS.md` v2.0 do repositório `ygormas/index` (§13 backlog, §17 Drive, §18 processo).

| Entra | Sai |
|---|---|
| Ficha da Ideia (Drive, pasta do projeto), notas, rascunhos | `docs/prd.md` no repositório do projeto |
| Trilha do projeto (P, M ou G) e nível ASVS (L1 ou L2) | `requisitos.json` validado — arquivo de trabalho até o G2 |
| | Planilha de priorização — cópia datada para `02 Definição` no Drive |
| | Resumo em Markdown |
| Aprovação do escopo (G2) | Issues, etiquetas e marcos no repositório + `docs/baseline/scope-v1.json` |

Depois do G2 o backlog vivo são **as Issues**. O arquivo JSON não é mais editado: vira registro do que foi aprovado.

## Arquivos desta skill

- `scripts/backlog_github.py` (versão 2.0.0) — valida, importa para as Issues, exporta de volta
- `scripts/gerar_planilha.py` — gera a planilha a partir do JSON (de trabalho ou exportado)
- `references/` — entrevista, documento de visão, padrão de requisitos, schema, Issues, exemplo calibrado

A cópia versionada e completa fica em `ygormas/tooling-skills`, em `skills/levantamento-requisitos/`. **Se algum desses arquivos faltar na pasta instalada da skill, ou se `backlog_github.py` não declarar `VERSAO = "2.0.0"`, anexe esse repositório à sessão e use os arquivos de lá.** Não reescreva os scripts de memória.

## Fluxo

Seis etapas. Não pule para as últimas, mesmo quando o usuário chegar com material aparentemente completo — material completo costuma estar completo em um eixo só.

### 1. Entender antes de perguntar

Procure primeiro a **Ficha da Ideia** na pasta do projeto no Drive (`Projetos/<ID> <Nome>/`). O que ela responde não se pergunta de novo. Depois leia tudo o mais que o usuário entregou, monte uma hipótese do ciclo de vida, dos módulos e dos atores, e só então pergunte o que ficou em aberto.

Leia `references/entrevista.md` para as perguntas que mais mudam o resultado — inclusive as de comportamento e números, que viram os requisitos não funcionais.

Devolva a síntese do que entendeu antes de avançar. A correção que o usuário faz na sua síntese vale mais do que qualquer resposta direta.

### 2. Documento de visão

Escreva o PRD conforme `references/documento-visao.md`. Duas a quatro páginas. Ele mora em `docs/prd.md` no repositório do projeto e serve para o usuário corrigir premissa errada **antes** de você escrever duzentos requisitos em cima dela.

Pule esta etapa apenas se o usuário já tiver um documento de visão próprio e aprovado — nesse caso, leia, aponte lacunas e siga.

### 3. Backlog

Leia `references/padrao-requisitos.md` antes de escrever o primeiro requisito. Ele define a anatomia de cada item, os três tipos de requisito, a diferença entre regra de negócio e critério de aceite, os critérios de priorização e o checklist de cobertura.

Três tipos, com prefixo próprio e numeração sequencial por prefixo:

- **RF** funcional — o que o sistema faz para alguém
- **RNF** não funcional — como precisa se comportar, sempre com número
- **RS** segurança e privacidade — os controles do nível ASVS do projeto e o inventário LGPD

Ordem de trabalho que funciona:

1. **Fases do ciclo de vida** — com o vocabulário do usuário, cobrindo do primeiro contato ao encerramento.
2. **Módulos** — por área de responsabilidade de quem opera, sempre com um `M00` de fundação da plataforma.
3. **Requisitos funcionais por módulo.**
4. **Requisitos não funcionais e de segurança** — e ligue cada RF aos que valem para ele (`aplicaveis`). Marque `risco: true` em tudo que toca login, permissão, upload, pagamento ou dado pessoal.
5. **Passe o checklist de cobertura** — e volte a escrever o que faltou.
6. **Priorize** — MVP entre 25% e 40% dos RF, verificando as cadeias funcionais.

Escreva direto no JSON descrito em `references/schema-requisitos.md`. Em backlogs grandes, divida em arquivos por grupo de módulos e junte no final.

Critério de aceite sempre no formato **Dado / Quando / Então**, com pelo menos um caminho de erro por RF. Na construção, cada critério vira teste automatizado escrito antes do código.

Volume esperado: um domínio operacional completo costuma render entre 120 e 250 requisitos funcionais. Menos de 80 numa trilha G quase sempre significa que o checklist de cobertura não foi aplicado de verdade.

### 4. Validar, gerar e entregar

```bash
python scripts/backlog_github.py validar requisitos.json
python scripts/gerar_planilha.py requisitos.json "Backlog_<Projeto>.xlsx"
python /mnt/skills/public/xlsx/scripts/recalc.py "Backlog_<Projeto>.xlsx"
```

**Nenhum erro de validação passa.** Aviso se resolve ou se justifica no resumo. Confirme `"total_errors": 0` no recálculo e que os totais do Resumo batem com os do script.

A planilha sai com cinco abas — Leia-me, Backlog, Resumo, Módulos, Perfis — e com duas colunas amarelas reservadas ao usuário: prioridade final (lista suspensa) e observações. Entregue também o resumo em Markdown (abaixo). Quando houver pasta do projeto no Drive, a planilha vai para `02 Definição`, com a data no nome.

Diga explicitamente que é um documento de trabalho e o que você espera de volta. Quando ele devolver a planilha repriorizada, atualize o JSON e valide de novo.

### 5. Criar o backlog nas Issues — só no portão G2

Só depois de o usuário aprovar o escopo, e com o repositório do projeto anexado à sessão. Leia `references/github-issues.md` antes.

```bash
# simulação: mostra o que será criado e uma Issue de amostra
python scripts/backlog_github.py importar requisitos.json --repo ygormas/<repo>
# depois de o usuário ver a simulação e confirmar
python scripts/backlog_github.py importar requisitos.json --repo ygormas/<repo> \
       --aplicar --baseline docs/baseline/scope-v1.json
```

Cada requisito vira uma Issue `RF-012 · Título`, com o marcador `<!-- req-id: RF-012 -->`, etiquetas de tipo, módulo, tamanho e risco, e o marco `MVP`, `V2` ou `V3` como prioridade. A importação é idempotente: repetir não duplica nem altera o que já existe.

Em seguida, suba o `scope-v1.json` por **PR próprio** no repositório do projeto e diga ao usuário o que é manual: o quadro do GitHub Projects, se ele quiser, com as automações nativas — o Claude não acessa o Projects.

Sem acesso à API do GitHub na sessão, pare na etapa 4 e diga que a importação precisa de uma sessão com o repositório anexado.

### 6. Depois do G2

- **Mudança de escopo** entra como Issue `type:scope-change`, com impacto em prazo e custo. Aprovada, vira requisito novo com o próximo ID. Requisito descartado é fechado como *not planned*, nunca apagado nem renumerado.
- **Retrato do backlog** a cada release, no portão G4:
  `python scripts/backlog_github.py exportar docs/snapshots/backlog-vX.Y.Z.json --repo ygormas/<repo> --base docs/baseline/scope-v1.json`
- **Planilha atualizada** para o cliente ou para priorizar a V2: exporte e rode o `gerar_planilha.py` sobre o arquivo exportado — ele ganha as colunas Issue e Situação.

## Resumo em Markdown

Acompanha sempre a planilha. Não repete o backlog — dá o mapa e a leitura crítica que a planilha não consegue dar.

```markdown
# [Projeto] — Backlog de requisitos

## Números
Total por tipo (RF, RNF, RS), distribuição MVP/V2/V3 dos RF, número de módulos
e fases, requisitos com risco de segurança.

## Módulos
Tabela: módulo | o que cobre | requisitos | MVP.

## O que foi acrescentado ao material original
Lacunas encontradas, agrupadas por tema, com uma linha explicando por que
cada uma importa. Esta é a seção que justifica o trabalho.

## Comportamento e segurança
Os RNF que decidem a arquitetura e os RS do nível ASVS adotado, com o
inventário de dados pessoais em uma tabela.

## Cadeias que não podem ser quebradas
As duas ou três sequências de requisitos que só funcionam inteiras.

## Decisões de corte
Por que cada bloco grande ficou fora do MVP, e sob que condição isso mudaria.

## Pontos que precisam da sua decisão
Premissas assumidas, riscos abertos, escolhas que dependem do usuário —
incluindo os avisos de validação que ficaram justificados.
```

## Como conversar durante o processo

**Pergunte em blocos curtos.** Até três perguntas por vez, com alternativas objetivas. Questionário longo mata a energia do usuário na primeira rodada, e é na terceira que estão as respostas boas.

**Posicione-se.** Quando algo no material do usuário estiver frágil — um requisito que depende de hardware caro, um risco legal mal endereçado, um MVP que não fecha um ciclo completo, um número de desempenho que ninguém sustentou — diga, com o motivo técnico. Ele pediu um analista, não um transcritor. Mas apresente como leitura fundamentada, não como veredito: a decisão continua sendo dele, e é para isso que existe a coluna de prioridade final.

**Marque a fronteira entre o que ele disse e o que você deduziu.** Premissa assumida vai declarada como premissa. Isso permite que ele conteste item a item em vez de aprovar no diagonal.

**Não feche o backlog sozinho e não importe sem confirmação.** A planilha é documento de trabalho; a importação para as Issues só acontece com o escopo aprovado e depois de o usuário ver a simulação.

## Sinais de que o resultado ficou fraco

- Todos os requisitos estão na fase de operação — faltou a fase zero e o encerramento.
- Nenhum requisito trata de permissão, auditoria, privacidade ou falha de conexão.
- Nenhum RNF tem número, ou não há RNF nenhum.
- Os RS não cobrem o nível ASVS do projeto, ou não há inventário de dados pessoais numa trilha M ou G.
- Os critérios de aceite não seguem Dado / Quando / Então, não têm número nem caminho de erro.
- Mais de 40% dos RF estão no MVP.
- Cada módulo tem exatamente o mesmo tamanho — sinal de preenchimento mecânico, não de análise.
- Os requisitos usam vocabulário de produto onde o usuário usa vocabulário do ofício dele.

## Arquivos de referência

- `references/entrevista.md` — como conduzir a descoberta, partindo da Ficha da Ideia
- `references/documento-visao.md` — estrutura do PRD
- `references/padrao-requisitos.md` — anatomia, os três tipos, priorização e checklist de cobertura
- `references/schema-requisitos.md` — schema JSON, validação e geração da planilha
- `references/github-issues.md` — importação para as Issues, escopo congelado, mudança de escopo e exportação
- `references/exemplo-calibrado.md` — caso completo com números de referência
