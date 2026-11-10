# Schema do arquivo de requisitos

Arquivo JSON, UTF-8. É o **arquivo de trabalho** da skill até o portão G2: dele saem
a planilha de priorização e, depois da aprovação, os slices no Linear e o escopo
congelado. Depois do G2 ele não é mais editado — o trabalho vivo passa a ser os
slices no Linear (`STANDARDS.md` §13).

Os nomes de campo continuam em português por compatibilidade com os arquivos da
versão 1. Arquivo da versão 1 (sem `tipo`) continua aceito: o tipo é inferido pelo
prefixo do ID, com aviso.

```json
{
  "projeto": "Nome do produto",
  "subtitulo": "Backlog de Requisitos — documento de trabalho para priorização do MVP",
  "id_projeto": "2026-001",
  "repositorio": "ygormas/product-nome",
  "trilha": "G",
  "nivel_asvs": "L2",
  "pasta_drive": "https://drive.google.com/drive/folders/...",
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
  "dados_pessoais": [
    ["Dado", "Finalidade", "Base legal (LGPD art. 7º)", "Prazo de guarda"]
  ],
  "requisitos": [
    {
      "id": "RF-001",
      "tipo": "funcional",
      "modulo": "M00 · Plataforma e Núcleo",
      "fase": "Transversal",
      "titulo": "Título curto",
      "descricao": "Uma frase sobre o que o requisito entrega e para quem.",
      "ator": "Perfil principal que usa",
      "regras": ["Regra de negócio 1", "Regra de negócio 2"],
      "criterios": [
        "Dado <contexto>, quando <ação>, então <resultado observável>",
        "Dado <contexto de erro>, quando <ação>, então <comportamento esperado>"
      ],
      "prioridade": "MVP",
      "complexidade": "Alta",
      "depende_de": "RF-004, RF-007",
      "aplicaveis": ["RNF-002", "RS-003"],
      "fora_escopo": ["O que este requisito deliberadamente não faz"],
      "risco": true
    }
  ]
}
```

## Campos do topo

| Campo | Obrigatório | Observação |
|---|---|---|
| `projeto` | sim | Título da aba Leia-me |
| `modulos` | sim | O `id` precisa bater **exatamente** com o campo `modulo` dos requisitos. Dois módulos não podem gerar a mesma etiqueta (`module:m03-cenografia`) |
| `requisitos` | sim | Ver abaixo |
| `fases` | recomendado | Se omitido, a ordem vira a de aparição — raramente a do ciclo |
| `repositorio` | na importação | `dono/repositorio`; também é passado por `--repo` |
| `trilha` | recomendado | P, M ou G (processo de projetos). Na G, menos de 80 RF gera aviso |
| `nivel_asvs` | recomendado | L1 ou L2 — define quais requisitos de segurança são obrigatórios |
| `id_projeto`, `pasta_drive` | não | ID do portfólio (`AAAA-NNN`) e link da pasta do projeto no Drive |
| `perfis` | não | Lista de 3 posições. Alimenta a aba Perfis |
| `premissas` | não | Lista de pares. Aparecem na aba Leia-me |
| `dados_pessoais` | na trilha M e G | Inventário LGPD: dado, finalidade, base legal, prazo de guarda |
| `subtitulo`, `exemplo_*` | não | Textos da aba Leia-me |

## Campos de cada requisito

| Campo | Obrigatório | Observação |
|---|---|---|
| `id` | sim | `RF-NNN`, `RNF-NNN` ou `RS-NNN`, conforme o tipo. Sequencial por prefixo, nunca renumerado |
| `tipo` | sim | `funcional`, `nao-funcional` ou `seguranca` |
| `modulo`, `fase`, `titulo`, `descricao`, `prioridade` | sim | Prioridade: MVP, V2 ou V3 — vira o marco da Issue |
| `criterios` | sim | No RF, de 2 a 3, no formato Dado / Quando / Então |
| `ator`, `regras` | sim no RF | No RNF e no RS são opcionais |
| `complexidade` | recomendado | Baixa, Média ou Alta — vira `size:s`, `size:m`, `size:l` |
| `depende_de` | não | IDs separados por vírgula, ou `—` |
| `aplicaveis` | não | RNF e RS que valem para este requisito |
| `fora_escopo` | não | O que o requisito deliberadamente não faz |
| `risco` | quando aplicável | `true` quando toca login, permissão, upload, pagamento ou dado pessoal — vira `risk:security` e exige revisão segura |

Campos que só aparecem no arquivo **exportado** das Issues, em repositório legado
sem projeto no Linear: `issue` (número) e `situacao` (`aberta`, `pronta`,
`fechada`, `descartada`).

## Validação

```bash
python scripts/backlog_github.py validar requisitos.json
```

**Erro bloqueia a importação:** campo obrigatório vazio, ID fora do padrão do tipo,
ID duplicado, módulo ou fase não declarados, prioridade ou complexidade inválidas,
RF sem ator, sem regras ou sem critérios, referência a ID inexistente, dependência
circular, e cadeia quebrada — um MVP que depende de V2 ou V3.

**Aviso não bloqueia, mas precisa ser resolvido ou justificado no resumo:** MVP
fora da faixa de 25% a 40% dos RF, nenhum RNF, nenhum RS, critério fora do formato
Dado / Quando / Então, requisito que menciona tema sensível sem `risco`, título
com mais de 70 caracteres, trilha G com menos de 80 RF.

## Geração da planilha

```bash
python scripts/gerar_planilha.py requisitos.json "Backlog_<Projeto>.xlsx"
python /mnt/skills/public/xlsx/scripts/recalc.py "Backlog_<Projeto>.xlsx"
```

O recálculo é obrigatório — a planilha sai com fórmulas sem valor em cache. Confira
`"total_errors": 0` e que os totais do Resumo batem com os do script. O caminho do
`recalc.py` pode variar; procure-o na pasta de skills da sessão se não estiver ali.

O `recalc.py` só existe no Claude. Em outra plataforma, a planilha recalcula quando o
dono a abre: confira os totais do Resumo contra os do script e avise que ela saiu sem
recálculo.

A planilha tem as colunas M (prioridade final, com lista suspensa) e N
(observações) reservadas ao usuário. Gerada a partir de um arquivo exportado das
Issues, ganha também as colunas Issue e Situação.

## Importação, escopo congelado e exportação

Em projeto com Linear, o corte dos slices e o escopo congelado estão na etapa 6 do
`SKILL.md`. A importação e a exportação das Issues valem só para repositório
legado: ver `references/github-issues.md`.
