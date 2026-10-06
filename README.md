# tooling-skills

Backup versionado das skills próprias instaladas na conta Claude de `ygormas`.

## O que é

As skills que este repositório guarda **não existem em outro lugar**. Elas vivem
dentro da conta Claude e são sincronizadas para a máquina onde a sessão roda, mas
essa cópia é cache: se a skill for apagada ou sobrescrita, não há histórico e não
há como voltar. Este repositório é esse histórico.

Só entram skills **próprias**. As skills da Anthropic que aparecem na mesma pasta
sincronizada (`docx`, `pdf`, `pptx`, `xlsx`, `skill-creator`, `deep-research`,
`google-workspace` e outras) ficam de fora: não são do usuário e são
redistribuídas pela plataforma.

O critério objetivo está no `manifest.json` da pasta sincronizada: as próprias
têm `"source": "plugin"`; as da Anthropic, `"source": "anthropic"` ou
`"anthropic-example"`.

## Para quem

Uso próprio de Ygor Moretti. São instrumentos de trabalho, não produto — ainda.

## Estado atual

Cinco skills versionadas.

| Skill | O que faz | Arquivos |
|---|---|---|
| `levantamento-requisitos` | Levantamento de requisitos do zero: entrevista a partir da Ficha da Ideia, PRD e backlog com requisitos funcionais, não funcionais e de segurança, critérios Dado/Quando/Então e corte de MVP. Entrega planilha priorizável e resumo e, no G2, cria o backlog nas Issues do GitHub com escopo congelado | 9 |
| `arquitetura-tecnica` | Etapa 6 do processo de projetos: percorre a bateria de doze temas a partir do PRD e dos requisitos, recomenda e registra cada decisão em ADR, faz as provas técnicas possíveis na sessão, escreve o modelo de ameaças STRIDE do fluxo crítico, os diagramas em Mermaid e o custo mensal | 6 |
| `concepcao-ideia` | Fase 1 do processo de projetos: captura da ideia (conversa, formulário Google para o cliente ou material de reunião), registro no portfólio e na pasta do Drive, trilha e nível ASVS, pesquisa leve, estimativa e parecer do G1 | 6 |
| `cenografia-briefing` | Briefing de abertura de projeto cenográfico: classifica porte, identifica gatilho de risco estrutural e decide o pacote documental que o projeto exige | 5 |
| `revisao-segura-codigo` | Revisão segura de código com checklist ancorado em ASVS 5.0 nível 2, OWASP Top 10:2025 e CWE Top 25 | 1 |

## Como usar

As skills não se instalam a partir deste repositório. Elas já estão na conta e
disparam sozinhas quando o assunto aparece na conversa — ou por nome, como
`/levantamento-requisitos`.

Este repositório serve para três coisas:

1. **Recuperar** uma skill apagada ou quebrada, reenviando o conteúdo do
   `SKILL.md` pela ferramenta de proposta de skill.
2. **Comparar** o que está instalado hoje com o que foi versionado, e descobrir
   alteração feita e não registrada.
3. **Evoluir** a skill com histórico: o que mudou, quando e por quê.

## Estrutura

```
skills/<nome>/SKILL.md          o que define a skill
skills/<nome>/references/       material que a skill lê durante a execução
skills/<nome>/scripts/          o que a skill executa
skills/<nome>/assets/           modelos que a skill entrega preenchidos
```

## Um caso especial: revisao-segura-codigo

Esta skill tem **duas versões vivas, de propósito**, e é importante não confundir:

| Onde | Qual versão | Para que |
|---|---|---|
| [`tooling-security-checklist`](https://github.com/ygormas/tooling-security-checklist) | Lê os itens de `checklist/items.csv` | Fonte da verdade do checklist; é onde os itens evoluem |
| Aqui, em `skills/revisao-segura-codigo/` | Itens embutidos no próprio `SKILL.md` | É a versão instalada na conta, que funciona quando o repositório do checklist não está disponível na sessão |

A versão instalada carrega um retrato dos itens. Quando o checklist mudar, ela
precisa ser reproposta — senão a cópia embutida envelhece em silêncio. Está
registrado no `CLAUDE.md`.

## O que falta

- Rotina para comparar o que está instalado com o que está versionado, e avisar
  quando divergirem
- As demais skills de cenografia previstas — arquiteto, cenotécnico, designer e
  venda — que o `cenografia-briefing` já pressupõe como existentes
