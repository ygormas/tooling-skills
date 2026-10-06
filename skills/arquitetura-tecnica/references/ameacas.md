# Modelo de ameaças (STRIDE)

Responde: **o que pode dar errado neste sistema, e o que fizemos a respeito?** É o
item SCR-065 do checklist de segurança ("existe modelo de ameaça registrado para o
fluxo crítico"), e alimenta os RS do backlog.

Arquivo: `docs/threat-model.md`. Curto na trilha M, completo na G (`STANDARDS.md`
§13). Na P, não se exige.

## Passo a passo

### 1. Escolher o fluxo crítico

É o caminho do dado que mais dói se der errado. Escolha pela ordem:

1. o que guarda ou usa credencial (token de acesso a conta de terceiro, chave de API);
2. o que escreve em sistema de terceiro (cria compromisso, envia mensagem, cobra);
3. o que trata dado pessoal de quem não é o usuário;
4. o que movimenta dinheiro.

Na M, um fluxo só, o primeiro da lista que o sistema tiver. Na G, um fluxo por item
da lista que existir.

### 2. Desenhar o fluxo de dados

Diagrama em Mermaid (`references/diagramas.md`) com quatro tipos de elemento:

- **pessoas e sistemas externos** (quem usa, as APIs);
- **processos** (o que roda: o servidor do painel, a tarefa agendada);
- **depósitos de dados** (banco, arquivos, cofre de credenciais);
- **limites de confiança**, como `subgraph`: onde o dado atravessa de uma zona para
  outra (internet para a rede de casa, rede de casa para o notebook, o programa para
  o cofre do sistema).

Cada seta tem o que passa por ela ("token", "compromisso novo", "resumo"). É nas
setas que cruzam um limite que as ameaças moram (SCR-067).

### 3. Aplicar STRIDE em cada travessia

| Letra | Ameaça | Pergunta |
|---|---|---|
| S | Falsificação de identidade | Alguém consegue se passar por usuário, aparelho ou serviço? |
| T | Adulteração | Alguém consegue alterar o dado no caminho ou no depósito? |
| R | Repúdio | Uma ação importante fica sem registro de quem fez e quando? |
| I | Vazamento de informação | O dado chega a quem não devia: tela, log, cópia, repositório? |
| D | Negação de serviço | Algo impede o sistema de funcionar ou gasta recurso sem limite? |
| E | Elevação de privilégio | Alguém consegue fazer mais do que o papel dele permite? |

Nem toda letra se aplica a toda travessia. Escreva só o que tem cenário concreto.

### 4. Decidir o que fazer com cada ameaça

| Situação | Quando |
|---|---|
| **mitigada** | Há controle, e ele vira RS no backlog (ou já é um) |
| **aceita** | O dono decidiu conviver com ela, com o motivo, por escrito |
| **aberta** | Sem decisão. Ameaça aberta de severidade alta bloqueia o G2 |

Cada mitigação aponta o RS do backlog e o item do checklist (`SCR-…`) que a
verificam. Mitigação sem RS não será construída nem testada.

## Modelo do arquivo

```markdown
# Modelo de ameaças — <projeto>

- Data:
- Trilha e nível ASVS:
- Fluxo crítico: <uma frase>

## Fluxo de dados

<diagrama Mermaid>

## Ameaças

| # | Onde | STRIDE | Cenário | Situação | Mitigação | RS | Checklist |
|---|---|---|---|---|---|---|---|
| A1 | Rede da casa → painel | S | Visitante no Wi-Fi abre o painel e cria compromisso | mitigada | Criação só aceita pedido vindo do próprio notebook | RS-004 | SCR-001 |
| A2 | Painel → navegador | I | Visitante no Wi-Fi lê a agenda | aceita | Decisão do dono na V0 (sem login); visitantes na rede de convidados | — | SCR-066 |

## Riscos aceitos

Uma linha por ameaça aceita: o que é, por que foi aceita, quem aceitou, quando, e em
que condição a decisão deve ser revista.

## Fora deste modelo

O que não foi analisado e por quê (outros fluxos, na trilha M).
```

## Curto e completo

| | Trilha M (curto) | Trilha G (completo) |
|---|---|---|
| Fluxos | Um, o crítico | Todos os que tocam credencial, dado pessoal, dinheiro ou escrita em terceiro |
| Tamanho | Uma página, de 6 a 12 ameaças | O que os fluxos pedirem |
| Diagrama | Um, com os limites de confiança | Um por fluxo, mais o C4 do `architecture.md` |
| Riscos aceitos | Assinados pelo dono no PR | Idem, revistos a cada release |

## Itens do checklist que este documento atende ou alimenta

- **SCR-065:** modelo de ameaça registrado para o fluxo crítico.
- **SCR-066:** superfície de exposição mínima, cada ponto de entrada justificado.
- **SCR-067:** limite de confiança explícito, com validação na travessia.
- **SCR-037:** dado sensível cifrado em repouso quando o modelo de ameaça exige.

A revisão segura de código (`revisao-segura-codigo`) usa este arquivo para saber o
que procurar: cada ameaça mitigada é um ponto a conferir no código.

## Sinais de modelo fraco

- Ameaças genéricas ("ataque de hacker", "vazamento de dados") sem elemento nem
  cenário.
- Nenhuma ameaça aceita: todo sistema real convive com alguma.
- Mitigação sem RS correspondente.
- Diagrama sem limite de confiança.
