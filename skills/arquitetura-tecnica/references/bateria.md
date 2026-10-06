# Bateria de arquitetura: os doze temas

Percorra na ordem: os primeiros temas restringem os seguintes. Para cada tema, a
resposta tem uma de três origens: **decidido pelo dono** (registre), **decorre dos
requisitos** (recomende, com o motivo) ou **escolha do dono** (pergunte).

O ponto de partida é o padrão que o mercado consolidou. Contrarie só com motivo
concreto, escrito no ADR.

## Mão única e mão dupla

Antes de gastar tempo num tema, classifique a decisão:

- **Mão única:** desfazer custa semanas ou exige migrar dado. Linguagem, banco, onde
  roda, como autentica, como guarda credencial, estilo (monolito ou serviços). Merece
  análise, prova e ADR.
- **Mão dupla:** desfazer custa horas. Biblioteca de interface, formato de log,
  ferramenta de teste. Decida pelo ponto de partida, registre numa linha do ADR da
  stack e siga.

## Os temas

### 1. Plataforma

- **Pergunta:** web, PWA, app nativo ou desktop? Funciona sem internet? Usa câmera,
  GPS, microfone ou notificação?
- **Ponto de partida:** web responsivo ou PWA; nativo só se o hardware exigir.
- **O que decide:** os aparelhos do PRD, o uso sem rede, a notificação.
- **Vira ADR:** sempre na M e na G.
- **Atenção:** "abrir no celular" não pede app nativo; um painel web na rede de casa
  resolve. Notificação no celular com o navegador fechado já pede PWA ou app.

### 2. Estilo

- **Pergunta:** monolito ou serviços separados?
- **Ponto de partida:** monolito modular, com os módulos do backlog como pacotes.
- **O que decide:** partes com escala muito diferente, ou que precisam de publicação
  independente.
- **Vira ADR:** na M, junto com o ADR da stack; na G, ADR próprio.
- **Atenção:** um processo agendado (a geração das 7h, uma importação noturna) não é
  motivo para outro serviço: é outra entrada do mesmo programa.

### 3. Dados

- **Pergunta:** relacional, documento ou chave-valor? Qual volume e qual crescimento?
- **Ponto de partida:** relacional. PostgreSQL quando há servidor; SQLite quando roda
  numa máquina só e com poucos usuários.
- **O que decide:** usuários simultâneos, volume em um ano, cópia de segurança,
  retenção.
- **Vira ADR:** sempre na M e na G.
- **Atenção:** o RNF de retenção (por quanto tempo guardar, quando apagar) decide o
  desenho das tabelas desde o início; não é detalhe para depois.

### 4. Hospedagem

- **Pergunta:** onde roda? Máquina própria, PaaS, serverless ou servidor?
- **Ponto de partida:** serviço gerenciado antes de servidor próprio. Para uso
  pessoal sem acesso externo, a máquina do dono é uma resposta legítima.
- **O que decide:** quem acessa e de onde, o teto de custo, a disponibilidade exigida.
- **Vira ADR:** sempre na M e na G. Na M, este ADR carrega o **custo mensal**
  (`references/custo.md`).
- **Atenção:** rodar local muda a segurança (o limite de confiança passa a ser a rede
  de casa) e a operação (a máquina precisa estar ligada; atualizações do sistema
  operacional reiniciam).

### 5. Identidade

- **Pergunta:** como a pessoa entra? Há perfis e permissões?
- **Ponto de partida:** provedor pronto (Google, Microsoft, Auth0, Clerk, Supabase
  Auth). Login feito em casa, nunca.
- **O que decide:** os atores do PRD, os RS de autenticação do nível ASVS.
- **Vira ADR:** sempre que houver login, ou quando a ausência de login for decisão
  (registre o que compensa a ausência).
- **Atenção:** diferencie **identidade do usuário** (quem abre o sistema) de
  **autorização de acesso a terceiros** (o token que o sistema guarda para ler a
  agenda de alguém). A segunda é credencial e cai no tema 10.

### 6. Integrações

- **Pergunta:** com que sistemas conversa? Há API? Com que limites, preço e termos?
- **Ponto de partida:** integrar antes de construir; preferir API oficial a raspagem
  de página.
- **O que decide:** as fronteiras do PRD ("integra em vez de construir").
- **Vira ADR:** uma por integração de mão única (a que guarda dado ou credencial).
- **Atenção:** cada integração tem três perguntas que pedem prova: a API faz o que
  o requisito precisa? qual o limite de uso? os termos permitem o uso pretendido
  (pessoal, comercial)?

### 7. Escala

- **Pergunta:** quantas pessoas ao mesmo tempo? Há pico previsível?
- **Ponto de partida:** dimensionar pelo RNF, não pela expectativa.
- **O que decide:** o RNF de usuários simultâneos e de volume.
- **Vira ADR:** só na G, ou quando um RNF exigir algo fora do ponto de partida.
- **Atenção:** "pode virar produto" não é RNF. Projete para o que o G1 aprovou e
  registre o que mudaria se virar produto.

### 8. Custo

- **Pergunta:** quanto custa por mês? Na trilha G, com 10, 100 e 1.000 usuários.
- **Ponto de partida:** estimar antes de decidir, com página de preço e data.
- **O que decide:** o teto do PRD e a estimativa do G1.
- **Vira ADR:** na M, dentro do ADR de hospedagem; na G, no `architecture.md`.
- **Atenção:** em sistema com IA, o custo que muda a ordem de grandeza costuma ser o
  de tokens, não o de servidor.

### 9. Continuidade

- **Pergunta:** quanto dado pode ser perdido (RPO)? Em quanto tempo precisa voltar
  (RTO)?
- **Ponto de partida:** RPO e RTO por escrito, com o mecanismo que os cumpre (cópia
  diária, cópia antes de atualizar).
- **O que decide:** o RNF de perda aceitável e de disponibilidade.
- **Vira ADR:** na M quando houver dado que não se regenera; sempre na G.
- **Atenção:** separe o que se regenera (um resumo do dia) do que não se regenera
  (configuração, autorização, histórico). Só o segundo precisa de cópia.

### 10. Ambientes e segredos

- **Pergunta:** quais ambientes existem? Onde ficam os segredos?
- **Ponto de partida:** homologação e produção; segredo no cofre da nuvem, do GitHub
  ou do sistema operacional. Nunca no repositório, nunca em arquivo de texto aberto.
- **O que decide:** os RS de credencial do nível ASVS.
- **Vira ADR:** sempre que o sistema guardar credencial de terceiro.
- **Atenção:** no Windows, o cofre do sistema é o Gerenciador de Credenciais (DPAPI);
  no macOS, o Keychain. Em servidor, variável de ambiente injetada pelo provedor.

### 11. Monitoramento

- **Pergunta:** como vamos saber que caiu, falhou ou ficou caro?
- **Ponto de partida:** registro de erro e aviso de falha desde a fundação.
- **O que decide:** os RNF de falha e de alerta, o teto de custo.
- **Vira ADR:** na M quando houver tarefa agendada ou custo variável; sempre na G.
- **Atenção:** tarefa agendada que falha em silêncio é o defeito mais comum de
  sistema pessoal. O aviso de falha é requisito, não enfeite.

### 12. Manutenção

- **Pergunta:** quem mantém daqui a um ano? A tecnologia é conhecida?
- **Ponto de partida:** tecnologia popular, bem documentada, com versão de suporte
  longo.
- **O que decide:** quem constrói (o dono com o Claude) e o tempo de vida esperado.
- **Vira ADR:** dentro do ADR da stack.
- **Atenção:** registre como atualizar dependências e quem é avisado de falha de
  segurança (Dependabot, na trilha M e G).

## Saída da bateria

Ao final, uma tabela de uma linha por tema, para o dono conferir antes dos ADRs:

| Tema | Decisão | Origem | ADR |
|---|---|---|---|
| Plataforma | Web responsivo na rede de casa | decidido pelo dono | 0001 |
| Dados | SQLite num arquivo só | recomendado, RNF-004 | 0002 |
| … | | | |

Origem é sempre uma de três: decidido pelo dono, recomendado (com o requisito que
decide) ou premissa.
