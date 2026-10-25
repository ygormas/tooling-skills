# Padrão de requisitos

## Anatomia de um requisito

Os campos centrais são doze. Os seis primeiros descrevem *o que é*; os três do meio descrevem *como se comporta*; os três últimos descrevem *quando construir*. Quatro campos complementares — `aplicaveis`, `fora_escopo`, `risco` e, no arquivo exportado, `issue` — estão em `schema-requisitos.md`.

| Campo | O que é | Erro comum |
|---|---|---|
| `id` | `RF-001`, `RNF-001` ou `RS-001` em diante, sequencial por prefixo e estável | Renumerar depois — quebra as dependências, os slices no Linear e as referências que já foram anotadas |
| `tipo` | `funcional`, `nao-funcional` ou `seguranca` | Esconder um requisito de desempenho ou de segurança dentro da regra de um RF |
| `modulo` | Módulo a que pertence | Criar módulo com um requisito só |
| `fase` | Momento do ciclo de vida em que é usado | Marcar tudo como "Transversal" |
| `titulo` | Nome curto, substantivo (`Diário de obra`, não `Permitir registrar diário`) | Título que já é a regra inteira |
| `descricao` | Uma frase: o que faz e para quem | Repetir o título com mais palavras |
| `ator` | Quem usa. Vira insumo do RBAC | "Usuário" genérico |
| `regras` | 2–4 regras de negócio | Confundir com critério de aceite |
| `criterios` | 2–3 critérios verificáveis, no formato Dado / Quando / Então | Escrever "deve funcionar bem" |
| `prioridade` | MVP, V2 ou V3 | Marcar tudo como MVP |
| `complexidade` | Baixa, Média ou Alta | Ignorar — é o que sustenta a conversa de orçamento |
| `depende_de` | IDs de que depende | Deixar em branco quando há dependência real |

## Os três tipos de requisito

**Funcional (`RF`)** — o que o sistema faz para alguém. É a maior parte do backlog e o único tipo que entra na conta de 25% a 40% de MVP.

**Não funcional (`RNF`)** — como o sistema precisa se comportar, medido em número. É o que decide a arquitetura: "500 usuários ao mesmo tempo" e "funciona sem internet" mudam a tecnologia; um RF raramente muda. Use as características da ISO/IEC 25010 como roteiro e cubra pelo menos:

- **Desempenho:** tempo de resposta sob carga (p95, com volume declarado)
- **Capacidade:** usuários simultâneos, volume de dados, crescimento em 12 meses
- **Disponibilidade:** horário de uso, tolerância a parada, janela de manutenção
- **Continuidade:** quanto dado pode ser perdido e em quanto tempo o sistema volta (RPO e RTO)
- **Compatibilidade:** navegadores, dispositivos, sistemas com que integra
- **Usabilidade e acessibilidade:** uso em campo, tela pequena, luva, sol forte, leitor de tela
- **Operação degradada:** o que acontece sem rede ou sem energia, quando há uso em campo

Um RNF sem número não é requisito, é desejo. *"O sistema deve ser rápido"* não se testa; *"com 200 usuários simultâneos, a agenda abre em menos de 2 s no p95"* se testa.

**Segurança e privacidade (`RS`)** — os controles que o sistema precisa ter, ancorados no nível do OWASP ASVS do projeto (L1 ou L2; L2 sempre que houver dado de terceiro, dinheiro ou credencial). É a mesma âncora da skill `revisao-segura-codigo`: o que a revisão verifica no fim precisa ter sido exigido aqui. Cubra pelo menos:

- Autenticação: política de senha, bloqueio por tentativas, recuperação de conta, segundo fator quando L2
- Sessão: expiração por inatividade, encerramento em todos os dispositivos
- Autorização: permissão por perfil verificada no servidor, isolamento entre clientes (multi-tenant)
- Dados sensíveis: o que é cifrado em trânsito e em repouso, o que nunca vai para log
- Arquivos: validação do tipo pelo conteúdo, limite de tamanho, armazenamento fora da raiz pública
- Registro e alerta: eventos de segurança registrados com quem, o quê, quando e de onde
- **Privacidade (LGPD):** base legal de cada dado pessoal, prazo de guarda, atendimento aos direitos do titular (acesso, correção, eliminação), comunicação de incidente à ANPD em até 3 dias úteis

O inventário de dados pessoais vai no campo `dados_pessoais` do topo do arquivo. A LGPD exige essas medidas "desde a fase de concepção do produto ou do serviço" (art. 46, § 2º) — é aqui que isso acontece.

Marque `risco: true` em todo requisito, de qualquer tipo, que toque login, permissão, upload, pagamento ou dado pessoal. Na construção, esses cards passam pela revisão segura focada.

Use o campo `aplicaveis` para ligar um RF aos RNF e RS que valem para ele. Assim o card leva junto, para quem constrói, o número que precisa bater e o controle que precisa existir.

## Regra de negócio x critério de aceite

A distinção que mais gera confusão, e a que mais economiza retrabalho quando é respeitada:

- **Regra de negócio** é uma restrição do domínio. Existe mesmo que o software não exista. *"O aprovador não pode aprovar a própria solicitação."*
- **Critério de aceite** é uma condição observável que prova que a regra foi implementada. Um testador consegue verificar sem perguntar nada a ninguém. *"Tentativa de aprovar a própria solicitação é recusada com mensagem específica."*

Se você não consegue imaginar alguém testando o critério com o produto na mão, ele ainda é regra — reescreva.

Critérios de aceite bons costumam ter: um número (tempo, volume, limite), um comportamento de exceção (o que acontece quando dá errado), ou um artefato observável (relatório gerado, notificação recebida, campo bloqueado).

Escreva no formato **Dado / Quando / Então**, numa frase: *"Dado uma senha errada, quando o usuário tenta entrar, então vê mensagem genérica que não revela se o e-mail existe"*. O formato não é enfeite: na construção, cada critério vira um teste automatizado escrito **antes** do código — e um critério que não cabe nesse molde quase sempre ainda é regra. Pelo menos um critério de cada RF cobre o caminho de erro.

## Prioridade

Três níveis. Resista à tentação de criar um quarto.

- **MVP** — sem isso o produto não resolve o problema central nem sustenta a primeira venda. Se o cliente conseguir operar um ciclo completo sem o requisito, ele não é MVP.
- **V2** — aumenta valor, reduz esforço manual ou diferencia da concorrência, mas o cliente sobrevive um ciclo sem.
- **V3** — depende de hardware, de escala, de integração pesada ou de uma base histórica que ainda não existe.

Calibragem: um MVP saudável costuma ficar entre 25% e 40% dos requisitos funcionais. Abaixo de 25%, provavelmente falta algo essencial e o produto não vai funcionar de ponta a ponta. Acima de 40%, a priorização não priorizou nada.

Ao classificar, verifique as **cadeias funcionais**: se RF-A depende de RF-B, os dois precisam estar na mesma fase ou B precisa vir antes. Um MVP que contém a tela mas não o fluxo que a alimenta entrega um repositório de arquivos, não um produto. Ao entregar, aponte explicitamente as duas ou três cadeias que não podem ser quebradas.

## Módulos

Agrupe por **área de responsabilidade de quem opera**, não por tela nem por entidade de banco. O teste: se existe uma pessoa (ou um cargo) que responde por aquele conjunto de requisitos, é um módulo.

Reserve sempre um módulo `M00` para a fundação da plataforma: autenticação, permissões, auditoria, notificações, arquivos, privacidade e integrações. Ele quase nunca aparece nas notas do usuário, porque ninguém pensa nisso ao descrever o próprio trabalho — e é o que sustenta todo o resto.

Faixa saudável: 8 a 20 módulos. Menos que isso e o backlog vira uma lista plana; mais que isso e a navegação por módulo deixa de ajudar.

## Fases do ciclo de vida

Toda operação tem um ciclo. Nomeie as fases com as palavras que o usuário usa, não com jargão de projeto. O que importa é que a lista cubra do início ao encerramento, incluindo as duas fases que quase sempre somem:

- **A fase zero** — concepção, viabilidade, proposta, contrato. As notas costumam começar depois da venda já fechada.
- **A fase final** — encerramento, devolução, conciliação, arquivamento, lições aprendidas. As notas costumam terminar no dia do "vai ao ar".

Requisitos que valem para todas as fases recebem `Transversal`.

## Checklist de cobertura

Antes de fechar o backlog, verifique se cada tema abaixo tem pelo menos um requisito. Estas são as lacunas que aparecem em praticamente todo levantamento inicial, porque quem descreve o próprio trabalho descreve o caminho feliz:

**Fundação**
- Autenticação, perfis e permissões granulares
- Trilha de auditoria de ações críticas
- Notificações e alertas
- Gestão de arquivos com versionamento
- Privacidade e proteção de dados pessoais (LGPD/GDPR): base legal, retenção, direitos do titular
- Operação offline ou degradada, se há uso em campo

**Antes da operação**
- Cadastro do cliente, briefing, viabilidade, proposta, contrato
- Aprovações com alçada por valor ou por hierarquia
- Cadastro e homologação de fornecedores
- Licenças, laudos, seguros e obrigações legais do domínio

**Durante a operação**
- Registro diário do que aconteceu, com evidência (foto, assinatura, carimbo de tempo)
- Ocorrências com responsável, prazo e escalonamento automático
- Checklists de liberação, com itens bloqueantes
- Contingência: o que fazer quando o sistema, a rede ou a energia caem

**Depois da operação**
- Devolução, conferência e registro de avarias
- Conciliação financeira e fechamento
- Relatório final e arquivamento
- Lições aprendidas e base histórica para o próximo ciclo

**Não funcionais** (ver *Os três tipos de requisito*)
- Desempenho e capacidade com número
- Disponibilidade e continuidade (RPO e RTO)
- Compatibilidade e operação degradada

**Segurança e privacidade**
- Requisitos do nível ASVS do projeto: autenticação, sessão, autorização, dados sensíveis, arquivos, registro
- Inventário de dados pessoais com base legal e prazo de guarda
- Direitos do titular e comunicação de incidente

**Transversais frequentemente esquecidos**
- Gestão de mudança de escopo com impacto em custo e prazo
- Matriz de riscos
- Portal ou visão para o cliente final (somente leitura, sem dados internos)
- Relatórios configuráveis e exportação
- Integrações com o que o cliente já usa

## Como escrever para durar

Prefira formulações que sobrevivem a decisões técnicas ainda não tomadas. `"A validação funciona sem conexão e sincroniza depois"` continua verdadeiro independentemente do banco escolhido; `"Grava em IndexedDB"` vira dívida na primeira mudança de stack.

Do mesmo modo, não escreva a interface dentro do requisito. `"Alerta visual e sonoro ao recusar o acesso"` é requisito; `"Botão vermelho no canto superior direito"` é design, e o designer vai discordar com razão.
