import type { Coleta } from "../coleta/esquema.ts";
import { SEVERIDADES, nivelSeveridade } from "../coleta/esquema.ts";
import type { Triagem } from "./esquema.ts";
import { ACOES, VEREDITOS } from "./esquema.ts";

// Travas sobre a saída da IA (OWASP LLM05 e LLM06). A triagem só vale se passar
// por aqui; quem abre PR ou card lê a triagem validada, nunca a resposta crua.
//
// R1 · todo achado tem exatamente uma decisão, e não há decisão sem achado;
// R2 · valores só das listas fechadas; justificativa entre 20 e 1.200 caracteres;
// R3 · achado marcado `suspeito` pela coleta, ou com suspeita da IA, vai para o humano;
// R4 · a IA não descarta sozinha achado alto ou crítico: falso positivo nesses níveis é "escalar";
// R5 · rebaixar mais de dois níveis nunca termina em "descartar": vira PR, card ou escalada, que uma pessoa lê;
// R6 · "pr-correcao" só para verdadeiro positivo;
// R7 · a triagem é do mesmo repositório e da mesma coleta, e vem depois dela.

export function validarTriagem(coleta: Coleta, triagem: Triagem): string[] {
  const erros: string[] = [];
  if (triagem.versao !== 1) erros.push("versão da triagem desconhecida");
  if (triagem.repositorio !== coleta.repositorio) erros.push("R7: repositório diferente da coleta");
  if (triagem.coletadoEm !== coleta.coletadoEm) erros.push("R7: a triagem é de outra coleta");
  if (!(Date.parse(triagem.triadoEm) >= Date.parse(coleta.coletadoEm))) erros.push("R7: a triagem não pode ser anterior à coleta");

  const achados = new Map(coleta.achados.map((a) => [a.id, a]));
  const vistos = new Set<string>();
  for (const d of triagem.decisoes ?? []) {
    const a = achados.get(d.achadoId);
    const rotulo = `achado ${d.achadoId}`;
    if (!a) {
      erros.push(`R1: ${rotulo} não existe na coleta`);
      continue;
    }
    if (vistos.has(d.achadoId)) erros.push(`R1: ${rotulo} decidido duas vezes`);
    vistos.add(d.achadoId);

    if (!VEREDITOS.includes(d.veredito)) erros.push(`R2: ${rotulo} com veredito inválido`);
    if (!ACOES.includes(d.acao)) erros.push(`R2: ${rotulo} com ação inválida`);
    if (!SEVERIDADES.includes(d.severidadeContexto)) erros.push(`R2: ${rotulo} com severidade inválida`);
    const tam = typeof d.justificativa === "string" ? d.justificativa.trim().length : 0;
    if (tam < 20 || tam > 1200) erros.push(`R2: ${rotulo} com justificativa fora de 20 a 1.200 caracteres`);
    if (typeof d.suspeitaInjecao !== "boolean") erros.push(`R2: ${rotulo} sem suspeitaInjecao`);
    if (d.grupo !== undefined && !/^[a-z0-9-]{1,60}$/.test(d.grupo)) erros.push(`R2: ${rotulo} com grupo inválido`);

    if ((a.suspeito || d.suspeitaInjecao) && d.acao !== "escalar")
      erros.push(`R3: ${rotulo} tem texto suspeito de injeção e precisa ir ao humano (ação escalar)`);
    if (nivelSeveridade(a.severidade) >= nivelSeveridade("alta") && d.veredito === "falso-positivo" && d.acao !== "escalar")
      erros.push(`R4: ${rotulo} é ${a.severidade}; a IA não descarta sozinha (ação escalar)`);
    if (
      SEVERIDADES.includes(d.severidadeContexto) &&
      nivelSeveridade(a.severidade) - nivelSeveridade(d.severidadeContexto) > 2 &&
      d.acao === "descartar"
    )
      erros.push(`R5: ${rotulo} rebaixado mais de dois níveis e descartado sem pessoa`);
    if (d.acao === "pr-correcao" && d.veredito !== "verdadeiro-positivo")
      erros.push(`R6: ${rotulo} com PR de correção sem ser verdadeiro positivo`);
  }
  for (const id of achados.keys()) if (!vistos.has(id)) erros.push(`R1: achado ${id} sem decisão`);
  return erros;
}
