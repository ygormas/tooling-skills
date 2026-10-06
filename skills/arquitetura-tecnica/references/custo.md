# Custo mensal

A estimativa do G1 foi ordem de grandeza. Aqui ela vira conta: cada item da
arquitetura decidida, com o preço da página oficial e a data da consulta.

Onde fica: na trilha M, no ADR de hospedagem (seção `Consequências`); na trilha G, no
`docs/architecture.md`, por escala.

## Passo a passo

1. **Liste os itens que a arquitetura criou.** Hospedagem ou máquina, banco, domínio,
   e-mail transacional, cada API paga, IA por token, armazenamento de cópia, serviço
   de monitoramento.
2. **Abra a página de preço de cada item pago.** Trecho de busca não é fonte. Anote o
   plano, a unidade de cobrança e o limite gratuito.
3. **Estime o uso mensal** a partir dos RNF e do PRD (execuções por dia, usuários,
   volume), não de um número redondo.
4. **Calcule a faixa** (mínimo e máximo) e converta para real com a cotação do dia,
   declarada como premissa.
5. **Compare com o G1 e com o teto do PRD.** Uma frase: confirma, reduz ou estoura. Se
   estourar o teto, pare e leve ao dono antes de escrever os ADRs.

## IA por token

Costuma ser o item que muda a ordem de grandeza. Conta:

```
custo por execução = (tokens de entrada × preço de entrada + tokens de saída × preço de saída) ÷ 1.000.000
custo mensal       = custo por execução × execuções por dia × 30
```

Estime os tokens pelo que o sistema manda ao modelo (quantidade de itens × tamanho
médio de cada um, mais as instruções) e pelo que ele devolve. Registre a conta, não
só o resultado, para que o dono possa refazê-la quando o volume mudar. Trate o preço
de modelo como dado que muda: página oficial e data, sempre.

## Escalas (trilha G)

Para produto e cliente, a mesma tabela em três colunas: 10, 100 e 1.000 usuários. O
que não muda com a escala (domínio, plano mínimo) aparece igual nas três; o que muda
(tokens, armazenamento, e-mail) mostra a curva. Se um item salta de faixa de plano no
meio do caminho, diga em que número de usuários.

## Modelo da tabela

| Item | Plano e unidade | Uso estimado | Mínimo | Máximo | Fonte (data) |
|---|---|---|---|---|---|
| Hospedagem | máquina do dono | — | R$ 0 | R$ 0 | — |
| IA para resumos | por milhão de tokens | 30 a 60 execuções por mês | R$ … | R$ … | página de preço (AAAA-MM-DD) |
| **Total** | | | **R$ …** | **R$ …** | |

Premissas da conta, numeradas logo abaixo da tabela (cotação, tokens por execução,
execuções por dia).
