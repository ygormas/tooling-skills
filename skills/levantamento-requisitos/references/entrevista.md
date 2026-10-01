# Entrevista de descoberta

O objetivo desta etapa não é coletar funcionalidades. É entender a operação bem o suficiente para *deduzir* funcionalidades que o usuário não pediu — e para cortar as que ele pediu por hábito, não por necessidade.

## Antes de perguntar qualquer coisa

**Procure a Ficha da Ideia.** No processo de projetos, toda ideia aprovada no portão G1 tem uma — documento Google na pasta do projeto no Drive (`Projetos/<ID> <Nome>/`), com problema, quem sofre, como é resolvido hoje, meta de sucesso, restrições, trilha e o dado que o sistema trata. O que estiver lá **não se pergunta de novo**: parta dela, confirme em uma linha e vá direto ao que ela deixou em aberto. Se não houver ficha, siga normalmente — e registre a trilha (P, M ou G) e o nível ASVS como premissas.

Leia também tudo o que o usuário já entregou: notas, documentos, listas preliminares, prints, conversas anteriores. Perguntar o que já está escrito queima a paciência dele e a sua credibilidade.

Depois de ler, monte mentalmente uma primeira hipótese: qual é o ciclo de vida da operação, quais são os módulos prováveis, quem são os atores. Você vai usar essa hipótese para fazer perguntas específicas em vez de genéricas. Uma pergunta específica que erra ("entendi que a aprovação passa pelo diretor — é isso?") gera mais informação do que uma pergunta genérica que acerta ("como funciona a aprovação?").

## As perguntas que mudam o resultado

Não faça todas. Escolha as que a leitura deixou em aberto, e prefira apresentá-las em blocos pequenos, com opções, em vez de um questionário longo.

**Negócio**
- É produto interno ou vai ser vendido a terceiros? Isso decide se existe multi-tenant, planos, personalização por cliente — dezenas de requisitos dependem dessa resposta.
- Quem paga e quem usa são a mesma pessoa? Quando não são, o backlog precisa de um portal para quem paga.
- Como o produto ganha dinheiro: assinatura, por uso, por projeto?

**Operação**
- Descreva um ciclo completo, do primeiro contato até o encerramento. Onde começa e onde termina a sua responsabilidade?
- O que hoje é feito em planilha, WhatsApp ou papel? É aí que está o valor imediato do produto.
- O que já deu errado e custou caro? Incidente real é a melhor fonte de requisito não óbvio.
- Quem são as pessoas envolvidas e o que cada uma responde? Vira a lista de atores e o desenho de permissões.

**Restrições**
- Orçamento e prazo até o primeiro uso real.
- O que já existe e vai continuar existindo? Nunca reescreva o que o mercado já resolve — integre.
- Alguém usa isso em campo, sem sinal? Se sim, operação offline deixa de ser detalhe e vira arquitetura.
- Que dado sensível circula por aqui? Documento pessoal, saúde, localização de pessoa e dado financeiro mudam o desenho e o risco.

**Comportamento e números** — viram os requisitos não funcionais
- Quantas pessoas usam ao mesmo tempo no pico, e quanto isso cresce em um ano?
- O que acontece com a operação se o sistema ficar fora do ar por uma hora? E por um dia? A resposta define disponibilidade e recuperação.
- Quanto dado pode ser perdido sem prejuízo real: nenhum, uma hora, um dia?
- Em que aparelho e em que condição o sistema é usado: escritório, celular em campo, tablet sob sol, rede ruim?

**Risco**
- Se o sistema falhar, quem responde? A resposta define disclaimers, trilha de auditoria e onde a decisão precisa continuar sendo humana.
- Existe fiscalização, norma ou órgão regulador envolvido? Se existe, há um módulo inteiro de conformidade escondido aí.

## Como conduzir

Pergunte em blocos de até três, com alternativas objetivas sempre que possível — é mais rápido para o usuário responder do que redigir texto livre. Entre um bloco e outro, devolva o que entendeu. A correção que o usuário faz na sua síntese vale mais do que a resposta original.

Quando a resposta for vaga ("preciso controlar os fornecedores"), não registre a vaguidão. Ofereça duas leituras concretas e deixe ele escolher: *"controlar no sentido de homologar documentos antes de contratar, ou no sentido de acompanhar entregas depois de contratado?"*

## Quando parar

Pare quando conseguir descrever o ciclo de vida completo em voz alta sem lacunas, nomear os atores e apontar onde está a dor cara. Detalhe que falta você preenche com hipótese explícita, marcada como premissa no documento — é mais barato o usuário corrigir uma premissa escrita do que responder a mais uma rodada de perguntas.

O que **não** vale a pena perguntar nesta fase: preferência de banco de dados, framework, provedor de nuvem, nome dos campos de tela. Isso não muda o backlog funcional e desvia a conversa para onde o usuário costuma ter menos convicção.
