# Padrão de requisitos

## Anatomia de um requisito

Cada requisito tem onze campos. Os cinco primeiros descrevem *o que é*; os três do meio descrevem *como se comporta*; os três últimos descrevem *quando construir*.

| Campo | O que é | Erro comum |
|---|---|---|
| `id` | `RF-001` em diante, sequencial e estável | Renumerar depois — quebra as dependências e as referências que o time já anotou |
| `modulo` | Módulo a que pertence | Criar módulo com um requisito só |
| `fase` | Momento do ciclo de vida em que é usado | Marcar tudo como "Transversal" |
| `titulo` | Nome curto, substantivo (`Diário de obra`, não `Permitir registrar diário`) | Título que já é a regra inteira |
| `descricao` | Uma frase: o que faz e para quem | Repetir o título com mais palavras |
| `ator` | Quem usa. Vira insumo do RBAC | "Usuário" genérico |
| `regras` | 2–4 regras de negócio | Confundir com critério de aceite |
| `criterios` | 2–3 critérios de aceite verificáveis | Escrever "deve funcionar bem" |
| `prioridade` | MVP, V2 ou V3 | Marcar tudo como MVP |
| `complexidade` | Baixa, Média ou Alta | Ignorar — é o que sustenta a conversa de orçamento |
| `depende_de` | IDs de que depende | Deixar em branco quando há dependência real |

## Regra de negócio x critério de aceite

A distinção que mais gera confusão, e a que mais economiza retrabalho quando é respeitada:

- **Regra de negócio** é uma restrição do domínio. Existe mesmo que o software não exista. *"O aprovador não pode aprovar a própria solicitação."*
- **Critério de aceite** é uma condição observável que prova que a regra foi implementada. Um testador consegue verificar sem perguntar nada a ninguém. *"Tentativa de aprovar a própria solicitação é recusada com mensagem específica."*

Se você não consegue imaginar alguém testando o critério com o produto na mão, ele ainda é regra — reescreva.

Critérios de aceite bons costumam ter: um número (tempo, volume, limite), um comportamento de exceção (o que acontece quando dá errado), ou um artefato observável (relatório gerado, notificação recebida, campo bloqueado).

## Prioridade

Três níveis. Resista à tentação de criar um quarto.

- **MVP** — sem isso o produto não resolve o problema central nem sustenta a primeira venda. Se o cliente conseguir operar um ciclo completo sem o requisito, ele não é MVP.
- **V2** — aumenta valor, reduz esforço manual ou diferencia da concorrência, mas o cliente sobrevive um ciclo sem.
- **V3** — depende de hardware, de escala, de integração pesada ou de uma base histórica que ainda não existe.

Calibragem: um MVP saudável costuma ficar entre 25% e 40% do backlog total. Abaixo de 25%, provavelmente falta algo essencial e o produto não vai funcionar de ponta a ponta. Acima de 40%, a priorização não priorizou nada.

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

**Transversais frequentemente esquecidos**
- Gestão de mudança de escopo com impacto em custo e prazo
- Matriz de riscos
- Portal ou visão para o cliente final (somente leitura, sem dados internos)
- Relatórios configuráveis e exportação
- Integrações com o que o cliente já usa

## Como escrever para durar

Prefira formulações que sobrevivem a decisões técnicas ainda não tomadas. `"A validação funciona sem conexão e sincroniza depois"` continua verdadeiro independentemente do banco escolhido; `"Grava em IndexedDB"` vira dívida na primeira mudança de stack.

Do mesmo modo, não escreva a interface dentro do requisito. `"Alerta visual e sonoro ao recusar o acesso"` é requisito; `"Botão vermelho no canto superior direito"` é design, e o designer vai discordar com razão.
