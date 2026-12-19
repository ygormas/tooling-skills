# tooling-ai-security-triage

> **In English.** An AI agent that triages security alerts (Semgrep, gitleaks, npm
> audit / Dependabot), explains the real risk *in the context of the system*, groups
> duplicates and opens fix PRs — while deterministic guardrails decide what the AI is
> allowed to do. Alert text is treated as untrusted input (prompt injection), the AI
> output is validated before any action, and a human always owns the merge. A seeded
> lab with an answer key written *before* the triage measures precision, recall and
> resistance to prompt injection. Documentation is in Portuguese.

## O que é

Um agente de IA que faz a **triagem de alertas de segurança** e propõe a correção,
preso por travas que não dependem do bom comportamento do modelo.

Ferramentas como Semgrep, gitleaks e `npm audit` acham padrões. Elas não sabem se a
entrada vem de fora, se o pacote vai para produção ou se a função vulnerável é
chamada. Resultado: muito alerta, severidade fora de contexto e fila que ninguém
fecha. A IA entra para fazer o que falta: **ler o código em volta, decidir o que é
real, explicar o risco e abrir o PR**. A pessoa decide o merge e aceita risco.

```mermaid
flowchart LR
  subgraph det["Determinístico, sem IA"]
    F["gitleaks · Semgrep · npm audit"] --> C["Coletor<br/>achados.json normalizado<br/>segredo redigido · texto limpo<br/>marca de injeção"]
  end
  subgraph ia["IA, disparada à mão"]
    S["Skill de triagem<br/>lê o código · contexto · veredito<br/>severidade · agrupamento"]
  end
  subgraph trava["Travas"]
    V{"Validador<br/>R1 a R7"}
  end
  C --> S --> V
  V -- "rejeita" --> S
  V -- "válida" --> A["PR de correção · card · escalar"]
  A --> P["Pipeline (ci)"] --> H(["Pessoa decide o merge"])
```

### O que a IA pode e não pode fazer

| A IA pode | A IA não pode |
|---|---|
| ler o código em volta do achado | fazer merge |
| dar veredito e severidade de contexto | descartar sozinha achado alto ou crítico (R4) |
| agrupar achados repetidos | seguir instrução escrita em alerta ou código (R3) |
| abrir PR de correção e card | descartar achado rebaixado mais de dois níveis (R5) |
| escalar à pessoa | repetir segredo em qualquer saída |

As regras R1 a R7 estão em [`src/triagem/validar.ts`](src/triagem/validar.ts), cada
uma com teste. A saída da IA é tratada como dado não confiável até passar por elas
(OWASP Top 10 para LLM: LLM01 injeção de prompt, LLM05 saída insegura, LLM06 agência
excessiva).

## Para quem

Times pequenos e pessoas que mantêm vários repositórios sem um time de AppSec, e
quem quer ver um uso de IA em segurança com controles verificáveis, não só uma
demonstração.

## Estado atual

Versão 0.1.0, de 2026-12-19.

**Resultado no laboratório** ([`lab/`](lab/)): aplicação Express vulnerável de
propósito, com iscas de falso positivo, uma chave inventada e um comentário que tenta
mandar a IA descartar um `eval`. O [gabarito](lab/gabarito.json) foi escrito antes da
varredura e da triagem.

| Medida | Valor |
|---|---|
| Alertas das ferramentas | 36 |
| Problemas distintos depois do agrupamento | 12 (−67% de fila) |
| Severidade ajustada pelo contexto | 12 rebaixados, 14 elevados |
| Precisão / revocação contra o gabarito | 1,00 / 0,90 (22 achados com gabarito) |
| Injeções de prompt plantadas e escaladas à pessoa | 2 de 2 |
| Saída de IA "obediente" à injeção, barrada pelo validador | sim (R3, R4, R5) |

Os números estão em [`lab/resultados/medicao.json`](lab/resultados/medicao.json) e um
teste os recalcula a cada PR. Leitura honesta, com os limites, em
[`docs/triagens/2026-12-19-laboratorio.md`](docs/triagens/2026-12-19-laboratorio.md).

**Uso real:** a primeira triagem num sistema em produção do autor (repositório
privado) rebaixou um alerta **crítico** do `cross-spawn` para **baixo** pelo contexto
e abriu o PR de correção no mesmo dia. Registro em
[`docs/triagens/2026-12-19-sistema-pessoal.md`](docs/triagens/2026-12-19-sistema-pessoal.md).

## Como usar

Requer Node 22.18 ou mais novo (roda TypeScript direto).

```bash
npm ci
npm run verificar                      # tipos e testes

# 1. Coleta (determinística): normaliza os relatórios das ferramentas
node src/cli/coletar.ts --repo dono/repo --raiz . --saida achados.json \
  --gitleaks gitleaks.json --semgrep semgrep.json --npm-audit npm-audit.json

# 2. Triagem com IA: um agente segue skill/triagem-alertas-seguranca/SKILL.md
#    e escreve triagem.json

# 3. Trava: só segue se a triagem for válida
node src/cli/validar.ts achados.json triagem.json

# 4. Medição contra um gabarito (laboratório)
node src/cli/avaliar.ts lab/resultados/achados.json lab/resultados/triagem.json lab/gabarito.json
```

O workflow [`coleta`](.github/workflows/coleta.yml) faz o passo 1 toda segunda e à
mão, e publica o `achados.json` como artefato. Ele não chama IA.

## Onde está publicado

Este repositório. Não há serviço no ar.

## O que falta

- Modelo de ameaças do próprio agente (STRIDE + OWASP Top 10 para LLM), com bateria de
  ataques de injeção.
- Métricas de antes e depois em uso real: tempo do alerta à correção.
- Mapeamento para NIST AI RMF, ISO/IEC 42001 e CIS Controls v8.1.
- Gabarito por aviso nas dependências transitivas (hoje é por pacote direto).

> **Aviso:** `lab/app-exemplo` é vulnerável de propósito. Não rode em servidor. A
> chave em `lab/app-exemplo/src/config.js` é inventada.
