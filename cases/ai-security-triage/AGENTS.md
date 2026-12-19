# Instruções para agentes neste repositório

| | |
|---|---|
| Bucket | `tooling-` — instrumento de trabalho |
| Tipo | `type-skill` (agente, skill e ferramentas de apoio) |
| Dono | Ygor Moretti (`ygormas`) |
| Visibilidade | **público**: é a vitrine de um case de IA aplicada à segurança |
| Licença | sem licença — todos os direitos reservados |
| Padrão vigente | `STANDARDS.md` do repositório `index` |

## Regras deste repositório

1. **É público.** Nada de dado real: nome de cliente, de pessoa, e-mail, valor,
   link privado. Exemplo e teste só com dado inventado.
2. **`lab/` é vulnerável de propósito.** Não corrija o código de `lab/app-exemplo`;
   ele é o objeto da medição. Mudança no laboratório exige gabarito novo, escrito
   antes de rodar a triagem.
3. **As travas não se afrouxam para passar uma triagem.** Mudança em
   `src/triagem/validar.ts` vem com teste e explicação no PR.
4. **Resultado publicado é reproduzível.** `lab/resultados/` muda junto, e o teste
   `src/laboratorio.test.ts` confere os números.
5. **Rode `npm run verificar` antes do PR.**

## Commits

Conventional Commits, tipo em inglês, descrição em português. Commit feito por IA
termina com o trailer `Origem: <ia>`.
