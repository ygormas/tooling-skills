# Changelog

Formato [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [0.1.0] - 2026-12-19

### Adicionado

- Coletor que normaliza gitleaks, Semgrep e npm audit num `achados.json`, com segredo
  redigido, texto limpo e marca de injeção de prompt lida no código em volta.
- Esquema da triagem e validador da saída da IA, com as regras R1 a R7.
- Medição contra gabarito: precisão, revocação, agrupamento, ajuste de severidade e
  injeções escaladas.
- Skill `triagem-alertas-seguranca`.
- Laboratório com aplicação vulnerável, gabarito, triagem e ataque simulado.
- Pipeline `ci` (gitleaks, tipos, testes, npm audit, Semgrep) e workflow `coleta`.
