# Backlog nas Issues do GitHub

> **Legado.** Desde o `STANDARDS.md` 3.0 o trabalho vivo mora no Linear, e na 3.1
> o Linear passou a ser o registro de ações de toda frente. Este arquivo vale só
> para repositório antigo sem projeto no Linear. Não use em projeto novo.

Regra do `STANDARDS.md` v2.0, §13: **o backlog vivo mora nas Issues do repositório
do projeto.** O arquivo JSON da skill é o veículo até o G2 e, depois, o registro
congelado do que foi aprovado. Não existe uma segunda lista viva.

## Quando cada coisa acontece

| Momento | O que existe | Onde |
|---|---|---|
| Etapa 5, antes do G2 | `requisitos.json` (arquivo de trabalho) e a planilha de priorização | sessão; a planilha vai para `02 Definição` no Drive |
| Portão G2 aprovado | Issues, etiquetas, marcos e `docs/baseline/scope-v1.json` | repositório do projeto |
| Depois do G2 | Só as Issues são editadas. Mudança de escopo = Issue `type:scope-change` | repositório do projeto |
| Portão G4, a cada release | `docs/snapshots/backlog-vX.Y.Z.json` exportado das Issues | repositório do projeto |

**Nunca importe antes de o usuário aprovar o escopo.** A importação cria dezenas ou
centenas de Issues; desfazer é manual.

## Etiquetas e marcos

O script cria os que faltam e não mexe nos que existem.

| Etiqueta | Vem de |
|---|---|
| `type:functional` · `type:non-functional` · `type:security` | campo `tipo` |
| `module:<slug>` | campo `modulo` — `M03 · Cenografia` vira `module:m03-cenografia`; a descrição da etiqueta guarda o nome exato e a descrição do módulo |
| `size:s` · `size:m` · `size:l` | campo `complexidade` |
| `risk:security` | campo `risco` |
| `type:task`, `type:bug`, `type:scope-change`, `type:release`, `status:ready` | criadas vazias, para uso no dia a dia |

Marcos `MVP`, `V2` e `V3` — são **a** prioridade. Não existe etiqueta de prioridade.

## Formato da Issue

- Título: `RF-012 · Diário de obra`
- Primeira linha do corpo: `<!-- req-id: RF-012 -->` — o marcador que torna a
  importação idempotente e a exportação possível. **Não apague.**
- Depois, quatro linhas de metadado (`- **Módulo:**`, `- **Fase:**`, `- **Ator:**`,
  `- **Depende de:**`) e as seções, nesta ordem: Descrição · Regras de negócio ·
  Critérios de aceite · Requisitos não funcionais e de segurança aplicáveis · Fora
  do escopo · Pronto para começar (DoR).

Quem edita uma Issue depois do G2 mantém essa estrutura: a exportação lê o corpo
pelas seções. Item novo vira linha `- ` dentro da seção certa.

As dependências saem com o número da Issue (`RF-004 (#5)`), porque o script cria
as Issues em ordem topológica — cada uma nasce depois das que ela cita.

## Comandos

```bash
# 1. validar — sempre antes de qualquer outra coisa
python scripts/backlog_github.py validar requisitos.json

# 2. simular — mostra quantas etiquetas, marcos e Issues seriam criados e uma amostra
python scripts/backlog_github.py importar requisitos.json --repo ygormas/product-nome

# 3. aplicar — só depois de o usuário ver a simulação e confirmar
python scripts/backlog_github.py importar requisitos.json --repo ygormas/product-nome \
       --aplicar --baseline docs/baseline/scope-v1.json

# 4. exportar — retrato do backlog, para planilha ou para o release
python scripts/backlog_github.py exportar docs/snapshots/backlog-v1.0.0.json \
       --repo ygormas/product-nome --base docs/baseline/scope-v1.json
```

O `--base` faz a exportação herdar do escopo congelado o que não mora nas Issues:
ordem das fases, descrição dos módulos, perfis, premissas, inventário LGPD.

A importação pausa 1 segundo entre criações, para respeitar o limite da API (80
criações por minuto, 500 por hora). Um backlog de 200 requisitos leva uns 4
minutos. Acima de 450 criações o script avisa; não interrompa.

Rodar a importação de novo é seguro: requisito que já tem Issue é pulado e não é
alterado. Isso também resolve importação interrompida no meio — basta repetir.

## Depois da importação

1. O `scope-v1.json` gerado entra no `main` do repositório do projeto por **PR
   próprio**, com o assunto `docs(backlog): congela escopo aprovado no G2`.
2. Avise o usuário dos passos manuais: criar o quadro no GitHub Projects, se ele
   quiser visualização, com as automações nativas ligadas (adicionar itens do
   repositório, Issue fechada → Done). O Claude não acessa o Projects.
3. A partir daqui, qualquer pedido de mudança no backlog vai direto nas Issues.

## Mudança de escopo depois do G2

1. Abra uma Issue `type:scope-change` descrevendo a mudança, o motivo e o impacto
   em prazo e custo. Em projeto de cliente, esse impacto vai para aprovação dele.
2. Aprovada, crie o requisito novo com o próximo ID do prefixo, no formato acima,
   e feche a `type:scope-change` citando a Issue criada.
3. Requisito que sai do escopo é fechado como *not planned*, com o motivo — nunca
   apagado, nunca renumerado.

## Requisito grande demais para um PR

Vira cards filhos: Issues `type:task` com título `RF-012.1 · ...`, corpo começando
por `Parte de #<número do pai>`, e o pai lista os filhos como tarefas
(`- [ ] #45`). Os filhos não levam o marcador `req-id` — não são requisito, são
trabalho.

## Sem acesso à API do GitHub

Fora das sessões que alcançam a API (por exemplo, numa conversa sem o GitHub
integrado), entregue o `requisitos.json` validado e a planilha, e diga que a
importação precisa de uma sessão com o repositório do projeto anexado. Não tente
criar Issue por outro caminho.
