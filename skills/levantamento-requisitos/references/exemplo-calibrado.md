# Exemplo calibrado

Caso real usado para calibrar esta skill: plataforma SaaS B2B para gestão operacional de grandes eventos, vendida a produtoras e agências.

**Entrada:** notas do usuário em texto corrido (~1.500 palavras), um documento de visão preliminar e uma lista de 28 requisitos gerada por outra ferramenta.

**Saída:** 208 requisitos em 19 módulos e 7 fases. MVP com 70 (34% do total).

## O que a análise acrescentou

A lista preliminar tinha 28 requisitos e cobria cerca de 40% da operação. As lacunas encontradas são as típicas — vale reler esta lista quando estiver revisando qualquer backlog inicial:

- **Fase zero inteira:** o material começava com o evento já vendido. Faltavam briefing, viabilidade, proposta, contrato e kick-off.
- **Obrigações legais:** alvarás, bombeiros, laudos, responsabilidade técnica, seguros, direitos autorais. É o que embarga a operação na véspera, e não aparecia em lugar nenhum.
- **Encerramento:** desmontagem, devolução do espaço, conciliação, relatório final, lições aprendidas.
- **Fundação da plataforma:** auditoria, notificações, versionamento de arquivos, privacidade de dados, operação offline. Ninguém descreve isso ao falar do próprio trabalho.
- **Serviços de apoio:** segurança, limpeza, resíduos, atendimento médico, brigada, plano de emergência.
- **Transversais:** mudança de escopo, matriz de riscos, contingência, portal do cliente.

O padrão: o usuário descreve com riqueza o que ele mesmo executa, e omite o que outra pessoa executa, o que só acontece quando dá errado, e o que a plataforma precisa ter para ser uma plataforma.

## Exemplo de requisito no padrão

```json
{
  "id": "RF-107",
  "tipo": "funcional",
  "modulo": "M09 · Segurança do Trabalho (SST)",
  "fase": "Montagem",
  "titulo": "Bloqueio automático de acesso por não conformidade",
  "descricao": "Invalidação da credencial quando uma exigência bloqueante deixa de ser atendida.",
  "ator": "Sistema / Consultor de SST",
  "regras": [
    "Documento vencido, reprovado ou treinamento expirado invalida a credencial imediatamente",
    "A liberação excepcional exige aprovação nominal do Consultor de SST, com prazo e justificativa registrados",
    "O bloqueio é aplicado inclusive em dispositivos offline na próxima sincronização"
  ],
  "criterios": [
    "Dado uma pessoa com documento vencido, quando tenta o check-in, então o acesso é recusado e o controlador vê o motivo",
    "Dado uma liberação excepcional aprovada, quando o relatório de exceções é aberto, então ela aparece com aprovador, prazo e justificativa"
  ],
  "prioridade": "MVP",
  "complexidade": "Alta",
  "depende_de": "RF-106",
  "aplicaveis": ["RNF-004", "RS-002"],
  "risco": true
}
```

Repare em quatro coisas. O ator inclui "Sistema", porque o gatilho é automático. A terceira regra antecipa uma decisão de arquitetura sem prescrevê-la. O segundo critério transforma a exceção — a liberação manual — em algo auditável, que é justamente o que protege o cliente numa fiscalização. E o requisito leva `risco: true` e aponta os RNF e RS que valem para ele (operação offline e trilha de auditoria, no caso), porque mexe com acesso de pessoas a uma área de risco.

Na versão 1 da skill este requisito não tinha `tipo`, `aplicaveis` nem `risco`, e os critérios não seguiam o formato Dado / Quando / Então. O arquivo antigo continua aceito — o tipo é inferido pelo prefixo, com aviso —, mas são os campos novos que deixam a Issue completa para quem vai construir.

## A cadeia que não podia ser quebrada

No módulo de segurança do trabalho, quatro requisitos formam uma corrente: matriz de exigências → portal do terceirizado → workflow de validação → bloqueio automático. Se qualquer um ficasse fora do MVP, o módulo viraria um repositório de PDFs, não um controle.

Achar e nomear essa cadeia foi mais útil ao usuário do que a contagem de requisitos. Faça o mesmo em todo backlog: aponte as duas ou três correntes que precisam entrar inteiras.

## Distribuição resultante

| Fase | MVP | Total |
|---|---|---|
| Concepção | 1 | 9 |
| Pré-produção | 35 | 75 |
| Montagem | 13 | 45 |
| Execução | 7 | 40 |
| Desmontagem | 1 | 7 |
| Pós-evento | 1 | 11 |
| Transversal | 12 | 21 |

A concentração do MVP em pré-produção não é acidente: o valor percebido pelo cliente aparece antes do dia do evento, quando ainda dá para corrigir. Vale explicitar a consequência comercial disso — no caso, que a venda precisa acontecer com antecedência do primeiro uso real.
