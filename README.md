# tooling-skills

**How I ship software with AI agents without handing them the decisions.**
These are the agent skills I use to take an idea to reviewed, accepted code.
Software projects pass through gates: G1 (worth doing?), G2 (ready to build?), G3 (is
this slice done?) and G4 (safe to publish?). AI agents execute, a different agent or a person
reviews, and a human decides on scope, merge and release.
See it applied to security in the [AI alert triage case study](https://github.com/ygormas/tooling-ai-security-triage/blob/main/docs/case-study.md).

The rest of this repository is in Portuguese. Start with the
[process summary](docs/processo.md).

## O que é

As skills que levam uma ideia até o código revisado e aceito, no formato aberto Agent
Skills. A mesma pasta roda no Claude e no ChatGPT/Codex; como cada plataforma instala e
que ferramenta entrega cada capacidade está em [`PLATAFORMAS.md`](PLATAFORMAS.md).

Este repositório é a fonte e o histórico. Cada IA tem só uma cópia instalada, e cópia
instalada não guarda versão anterior.

Só entram skills **próprias**. As que a plataforma distribui, como `docx`, `pdf` e
`xlsx`, ficam de fora.

## Para quem

- **Para quem lidera segurança ou engenharia** e quer ver um processo de entrega com IA
  que tem portões, evidência e revisão independente: comece pelo
  [resumo do processo](docs/processo.md).
- **Para quem escreve skills:** cada pasta em `skills/` é um exemplo completo, com
  referências, modelos e scripts.

São os instrumentos de trabalho de Ygor Moretti, publicados como referência. O
repositório não tem licença de reuso: todos os direitos reservados.

## Estado atual

Seis skills versionadas.

| Skill | O que faz | Arquivos |
|---|---|---|
| `levantamento-requisitos` | Levantamento de requisitos do zero: entrevista a partir da Ficha da Ideia, PRD e backlog com requisitos funcionais, não funcionais e de segurança, critérios Dado/Quando/Então e corte de MVP. Entrega planilha priorizável e resumo e, no G2, corta os slices e os cria no Linear, com escopo congelado | 9 |
| `arquitetura-tecnica` | Etapa 6 do processo de projetos: percorre a bateria de doze temas a partir do PRD e dos requisitos, recomenda e registra cada decisão em ADR, faz as provas técnicas possíveis na sessão, escreve o modelo de ameaças STRIDE do fluxo crítico, os diagramas em Mermaid e o custo mensal | 6 |
| `concepcao-ideia` | Fase 1 do processo de projetos: captura da ideia (conversa, formulário Google para o cliente ou material de reunião), registro no portfólio e na pasta do Drive, trilha e nível ASVS, pesquisa leve, estimativa e parecer do G1 | 6 |
| `cenografia-briefing` | Briefing de abertura de projeto cenográfico: classifica porte, identifica gatilho de risco estrutural e decide o pacote documental que o projeto exige | 5 |
| `validacao-funcional` | Aceite por critério Dado/Quando/Então com dados fictícios e registro no Linear antes do merge | 1 |
| `revisao-segura-codigo` | Revisão completa ou focada no diff do slice com checklist ancorado em ASVS 5.0 nível 2, OWASP Top 10:2025 e CWE Top 25 | 1 |

## Como usar

Cada IA instala as skills a partir da tag deste repositório, pelo caminho descrito
em [`PLATAFORMAS.md`](PLATAFORMAS.md). Instaladas, disparam sozinhas quando o
assunto aparece na conversa — ou por nome, como `/levantamento-requisitos`.

Este repositório serve para quatro coisas:

1. **Instalar** a mesma skill em mais de uma IA, sem versões divergentes.
2. **Recuperar** uma skill apagada ou quebrada, reenviando o conteúdo a partir
   daqui.
3. **Comparar** o que está instalado hoje com o que foi versionado, e descobrir
   alteração feita e não registrada.
4. **Evoluir** a skill com histórico: o que mudou, quando e por quê.

## Estrutura

```
skills/<nome>/SKILL.md          o que define a skill
skills/<nome>/references/       material que a skill lê durante a execução
skills/<nome>/scripts/          o que a skill executa
skills/<nome>/assets/           modelos que a skill entrega preenchidos
docs/processo.md                resumo público do processo que as skills seguem
```

## Um caso especial: revisao-segura-codigo

Esta skill tem **duas versões vivas, de propósito**, e é importante não confundir:

| Onde | Qual versão | Para que |
|---|---|---|
| `tooling-security-checklist` (repositório privado) | Lê os itens de `checklist/items.csv` | Fonte da verdade do checklist; é onde os itens evoluem |
| Aqui, em `skills/revisao-segura-codigo/` | Itens embutidos no próprio `SKILL.md` | É a versão instalada na conta, que funciona quando o repositório do checklist não está disponível na sessão |

A versão instalada carrega um retrato dos itens. Quando o checklist mudar, ela
precisa ser reproposta — senão a cópia embutida envelhece em silêncio. Está
registrado no `CLAUDE.md`.
