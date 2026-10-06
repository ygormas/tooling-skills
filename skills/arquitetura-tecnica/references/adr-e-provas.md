# ADR e provas técnicas

## O ADR

Registro de decisão de arquitetura. Serve para responder, um ano depois, por que a
arquitetura é o que é. Formato do `STANDARDS.md` §13, sem alterar as seções.

Arquivo: `docs/adr/NNNN-titulo-curto.md`, numeração sequencial de quatro dígitos a
partir de `0001`, título curto em português sem acento no nome do arquivo.

```markdown
# 0003 — Autorização do Google guardada no cofre do Windows

- Data: 2026-10-10
- Status: proposta

## Contexto

O que força a decisão, em três a seis linhas, com os requisitos que pesam
(RNF-…, RS-…) e as restrições do PRD. Se houve prova técnica, ela entra aqui, com
data e resultado (ver "Registrar a prova", abaixo). Premissa assumida vai marcada
como premissa.

## Decisão

Uma frase com a decisão, depois o que ela implica na prática.

## Alternativas consideradas

- **Alternativa A.** Por que ficou de fora, ligado ao requisito.
- **Alternativa B.** Idem.

## Consequências

O que fica mais fácil, o que fica mais difícil, o que passa a ser obrigatório
(requisito novo) e em que condição esta decisão deve ser revista.
```

### Situação

| Situação | Quando |
|---|---|
| `proposta` | Escrito pela skill, aguardando o dono, ou aguardando prova que ficou com ele |
| `aceita` | O dono aprovou no PR |
| `substituída por NNNN` | Uma decisão nova toma o lugar. O ADR antigo nunca é apagado nem reescrito |

### O que merece ADR

| Trilha | ADR |
|---|---|
| P | Nenhum obrigatório. Se o dono pedir, um ADR da stack |
| M | As decisões de mão única (`references/bateria.md`): plataforma, stack e estilo, dados, hospedagem com custo, identidade (ou a ausência dela), cada integração que guarda dado ou credencial, segredos, monitoramento de tarefa agendada |
| G | Toda decisão da bateria |

Na M, decisões de mão dupla cabem numa lista no fim do ADR da stack, uma linha cada.

### Ordem sugerida

`0001` stack e estilo (linguagem, framework, estilo, decisões de mão dupla em lista)
· `0002` plataforma e acesso · `0003` dados e retenção · `0004` hospedagem e custo ·
depois identidade, integrações, segredos e monitoramento. A numeração é por ordem de
escrita; não renumere para encaixar.

## Provas técnicas

Prova é qualquer verificação que transforma "acho que" em "verifiquei que". Toda
decisão que depende de um fato verificável passa por uma.

### O que o Claude prova na sessão

| Prova | Como |
|---|---|
| A API faz o que o requisito pede | Documentação oficial aberta com WebFetch; citar a página |
| Preço e limite de uso | Página de preço oficial, com a data da consulta |
| Termos de uso permitem o uso pretendido | Página de termos; citar o trecho |
| Uma fonte tem feed ativo e recente | WebFetch do endereço do feed; ver a data do item mais novo |
| Uma biblioteca faz o que se espera | Instalar no espaço de trabalho (pip ou npm) e rodar um trecho mínimo |
| Um formato, cálculo ou transformação funciona | Código no espaço de trabalho, com dado inventado |

Limites do espaço de trabalho, que também são resultado:

- O terminal só alcança os repositórios de pacotes e o GitHub. Sites e APIs de
  terceiros se leem com WebFetch, não com `curl`.
- Algumas APIs bloqueiam o WebFetch pelo `robots.txt`. Não contorne: registre
  "não verificável na sessão" e passe a prova para o dono. Exemplo verificado em
  2026-10-03: a API de previsão do Open-Meteo recusa o WebFetch, embora funcione
  normalmente para um programa.
- Nenhuma prova usa credencial do dono, nem dado real de terceiro.

### O que fica para o dono

Tudo que exige o computador dele, a conta dele ou credencial: o fluxo de autorização
de uma API, o agendador do sistema operacional, o comportamento na rede de casa, o
desempenho na máquina real.

Entregue como roteiro numerado, no corpo do PR e no ADR:

```markdown
**Prova P2 — a autorização do Google não expira em 7 dias**

1. No Google Cloud, abra a tela de consentimento do app e confirme o status
   "Em produção" (não "Teste").
2. Rode `python -m app autorizar` e conclua o login.
3. Oito dias depois, rode `python -m app agenda --hoje`.

Resultado esperado: a agenda do dia aparece, sem pedir login de novo.
Me diga o resultado; o ADR 0005 fica `proposta` até lá.
```

### Registrar a prova

No `Contexto` do ADR, um parágrafo por prova:

> **Prova (2026-10-10, feita na sessão):** o feed do veículo X respondeu com 30 itens,
> o mais recente de hoje às 6h12. Fonte: endereço do feed.

> **Prova (pendente, com o dono):** roteiro P2 no PR #4.

Prova que falhou também entra: ela é o motivo de uma alternativa ter sido
descartada.
