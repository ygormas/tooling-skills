# Schema do arquivo de requisitos

Arquivo JSON, UTF-8, consumido por `scripts/gerar_planilha.py`.

```json
{
  "projeto": "Nome do produto",
  "subtitulo": "Backlog de Requisitos Funcionais — documento de trabalho para priorização do MVP",
  "fases": ["Concepção", "Pré-produção", "Execução", "Encerramento", "Transversal"],
  "modulos": [
    { "id": "M00 · Plataforma e Núcleo", "descricao": "O que este módulo cobre, em uma linha." }
  ],
  "perfis": [
    ["Nome do perfil", "Responsabilidade", "Escopo de acesso sugerido"]
  ],
  "premissas": [
    ["Rótulo curto", "Premissa assumida, em uma frase."]
  ],
  "exemplo_id": "RF-001",
  "exemplo_titulo": "Título do requisito usado no exemplo da aba Leia-me",
  "exemplo_texto": "Prioridade final: MVP   |   Observações: exemplo de anotação.",
  "requisitos": [
    {
      "id": "RF-001",
      "modulo": "M00 · Plataforma e Núcleo",
      "fase": "Transversal",
      "titulo": "Título curto",
      "descricao": "Uma frase sobre o que o requisito entrega e para quem.",
      "ator": "Perfil principal que usa",
      "regras": ["Regra de negócio 1", "Regra de negócio 2"],
      "criterios": ["Critério verificável 1", "Critério verificável 2"],
      "prioridade": "MVP",
      "complexidade": "Alta",
      "depende_de": "—"
    }
  ]
}
```

## Campos

| Campo | Obrigatório | Observação |
|---|---|---|
| `projeto` | sim | Aparece como título da aba Leia-me |
| `subtitulo` | não | Tem padrão |
| `fases` | não | Se omitido, é deduzido dos requisitos — mas aí a ordem vira alfabética, que raramente é a ordem do ciclo |
| `modulos` | sim | O `id` precisa bater **exatamente** com o campo `modulo` dos requisitos, acentos e separador incluídos |
| `perfis` | não | Lista de listas de 3 posições. Alimenta a aba Perfis |
| `premissas` | não | Lista de pares. Aparecem na aba Leia-me |
| `exemplo_*` | não | Exemplo de preenchimento na Leia-me. Se omitido, usa o primeiro requisito |
| `requisitos` | sim | Todos os campos são obrigatórios, exceto `complexidade` e `depende_de` |

`depende_de` aceita um ou vários IDs separados por vírgula, ou `—` quando não há dependência.

## Validação

O script valida antes de gerar e imprime avisos para: IDs duplicados, módulo não declarado, fase fora da lista, prioridade inválida, requisito sem regras ou sem critérios, e dependência apontando para um ID inexistente.

Aviso não interrompe a geração — mas corrija todos antes de entregar. Um `depende_de` quebrado costuma ser sintoma de requisito que foi renumerado ou removido no meio do caminho.

## Geração

```bash
python scripts/gerar_planilha.py requisitos.json "Backlog_<Projeto>.xlsx"
```

Depois de gerar, recalcule as fórmulas — a planilha sai com fórmulas sem valor em cache, e qualquer leitor que dependa de valores (inclusive uma prévia) vai ler vazio:

```bash
python /mnt/skills/public/xlsx/scripts/recalc.py "Backlog_<Projeto>.xlsx"
```

Confira que o retorno traz `"total_errors": 0` e que os totais do Resumo batem com a contagem que o script imprimiu.
