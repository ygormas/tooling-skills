# Diagramas em Mermaid

Os diagramas ficam em blocos ` ```mermaid ` dentro do próprio Markdown. O GitHub
desenha na página, e cada mudança aparece como texto no diff do PR, o que permite
revisar um diagrama como se revisa código (`STANDARDS.md` §13).

Use `flowchart`. A sintaxe `C4Context` do Mermaid existe, mas é experimental e
diagrama mal no GitHub; o `flowchart` com rótulos no estilo C4 dá o mesmo resultado
com layout previsível.

Regras para todos:

- rótulo em português, curto, com o papel entre parênteses quando ajudar;
- toda seta tem rótulo: o que passa por ela;
- identificadores sem acento e sem espaço (`painel`, `cofre`), rótulo livre entre aspas;
- no máximo uns 12 elementos por diagrama; passou disso, divida.

Confira o desenho no GitHub depois do push, abrindo o arquivo pelo PR: diagrama com
erro de sintaxe aparece como caixa de erro no lugar do desenho. Peça ao dono essa
conferência no corpo do PR. Na sessão não dá para renderizar: o pacote do Mermaid é
bloqueado no repositório de pacotes, e o CDN, no navegador da sessão (verificado em
2026-10-03). Por isso, fique na sintaxe dos exemplos abaixo, que é a mais estável.

## Fluxo de dados (modelo de ameaças)

Pessoas e sistemas externos como retângulo arredondado, processos como retângulo,
depósitos de dados como cilindro, limites de confiança como `subgraph`. Exemplo com um
caso inventado, um sistema de agendamento de uma clínica veterinária:

```mermaid
flowchart LR
    tutor(["Tutor do animal"])
    pagamento(["Provedor de pagamento"])

    subgraph internet["Internet"]
        site["Página de agendamento"]
    end

    subgraph nuvem["Servidor da clínica"]
        api["API de agendamento"]
        banco[("Banco de dados")]
        cofre[("Cofre de segredos")]
    end

    tutor -- "nome, telefone, horário" --> site
    site -- "pedido de horário" --> api
    api -- "consulta marcada" --> banco
    api -- "chave da API de pagamento" --> cofre
    api -- "cobrança do sinal" --> pagamento
```

Cada seta que sai de um `subgraph` para outro é uma travessia de limite de confiança
e recebe a análise STRIDE (`references/ameacas.md`).

## C4 nível 1: contexto (trilha G)

O sistema como uma caixa só, com as pessoas que o usam e os sistemas com que conversa.

```mermaid
flowchart TB
    recep(["Recepção da clínica<br/>(agenda e confirma)"])
    tutor(["Tutor<br/>(marca horário)"])
    sistema["Sistema de agendamento<br/>(marca, confirma e cobra o sinal)"]
    pagamento(["Provedor de pagamento"])
    whatsapp(["API de mensagens"])

    tutor -- "marca horário" --> sistema
    recep -- "confirma e remarca" --> sistema
    sistema -- "cobra o sinal" --> pagamento
    sistema -- "envia lembrete" --> whatsapp
```

## C4 nível 2: contêineres (trilha G)

A caixa do sistema aberta nas partes que rodam separadas, com a tecnologia de cada uma.

```mermaid
flowchart TB
    tutor(["Tutor"])
    recep(["Recepção"])

    subgraph sistema["Sistema de agendamento"]
        web["Aplicação web<br/>(Python, FastAPI)"]
        tarefa["Tarefa agendada<br/>(lembretes às 8h)"]
        banco[("PostgreSQL<br/>(consultas, tutores)")]
    end

    pagamento(["Provedor de pagamento"])
    whatsapp(["API de mensagens"])

    tutor -- "HTTPS" --> web
    recep -- "HTTPS, login" --> web
    web -- "SQL" --> banco
    tarefa -- "SQL" --> banco
    web -- "API de cobrança" --> pagamento
    tarefa -- "API de mensagens" --> whatsapp
```

O nível 3 (componentes dentro de cada contêiner) não se desenha: o código e os
módulos do backlog já cumprem esse papel.
