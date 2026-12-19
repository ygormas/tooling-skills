# Triagem de um sistema pessoal em produção — 2026-12-19

Primeiro uso real, num aplicativo pessoal do autor (TypeScript e React, empacotado
num único HTML, repositório privado com pipeline de gitleaks, Semgrep, lint e testes).

## Achados

| Achado | Ferramenta | Severidade da ferramenta | No contexto | Por quê |
|---|---|---|---|---|
| `cross-spawn` 7.0.6 · GHSA-w3gc-668g-rf8f, GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh (CWE-78, CWE-88) | npm audit | crítica | **baixa** | Injeção de comando só no Windows, com argumento controlado por quem ataca. É dependência de desenvolvimento do ESLint: não vai para o pacote publicado, o pipeline roda em Linux e os argumentos são fixos. |
| `semver` 6.3.1 · GHSA-rfgr-cjwv-66j6 (CWE-400) | npm audit | média | **baixa** | ReDoS na leitura de faixas de versão, só no Babel, em tempo de build, com faixas do próprio projeto. |

Semgrep e gitleaks, com as regras do pipeline, sem achados. gitleaks no histórico
inteiro dos três repositórios do autor: sem segredo.

## Ação

- **PR de correção aberto no mesmo dia:** só o `package-lock.json`, três entradas,
  `cross-spawn` 7.1.2 e `semver` 6.3.2. `npm audit` passou a zero e o pipeline
  local passou.
- O `npm audit fix` também removia campos `libc` do lockfile por diferença de versão
  do npm. O agente tirou esse ruído do PR, para o diff mostrar só a correção.
- O merge é do dono.

## Leitura

Um painel que só mostra a severidade da ferramenta poria um "crítico" vermelho na
frente de todo o resto. Com contexto, o risco é baixo, e mesmo assim a correção sai,
porque é barata.
