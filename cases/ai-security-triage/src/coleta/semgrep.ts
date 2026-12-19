import type { Achado, Severidade } from "./esquema.ts";
import { impressao, pareceInjecao, textoSeguro } from "./texto.ts";

interface ResultadoSemgrep {
  check_id?: string;
  path?: string;
  start?: { line?: number };
  extra?: {
    message?: string;
    severity?: string;
    lines?: string;
    fix?: string;
    metadata?: { cwe?: string | string[]; references?: string[]; confidence?: string };
  };
}

const SEVERIDADE: Record<string, Severidade> = {
  CRITICAL: "critica",
  ERROR: "alta",
  HIGH: "alta",
  WARNING: "media",
  MEDIUM: "media",
  INFO: "baixa",
  LOW: "baixa",
};

function cwes(v: string | string[] | undefined): string[] {
  const lista = Array.isArray(v) ? v : v ? [v] : [];
  return [...new Set(lista.map((c) => /CWE-\d+/.exec(String(c))?.[0]).filter((c): c is string => !!c))];
}

/** Converte o JSON do `semgrep scan --json`. */
export function deSemgrep(relatorio: unknown): Achado[] {
  const resultados = (relatorio as { results?: unknown })?.results;
  if (!Array.isArray(resultados)) throw new Error("semgrep: falta a lista results");
  return (resultados as ResultadoSemgrep[]).map((r) => {
    const regra = textoSeguro(r.check_id, 200) || "semgrep";
    const arquivo = textoSeguro(r.path, 300);
    const linha = r.start?.line;
    const titulo = textoSeguro(r.extra?.message);
    const evidencia = textoSeguro(r.extra?.lines, 400);
    return {
      id: impressao("semgrep", regra, arquivo, linha),
      ferramenta: "semgrep",
      regra,
      titulo,
      severidade: SEVERIDADE[String(r.extra?.severity).toUpperCase()] ?? "media",
      local: { arquivo, linha },
      cwe: cwes(r.extra?.metadata?.cwe),
      referencias: (r.extra?.metadata?.references ?? []).map((u) => textoSeguro(u, 300)).filter((u) => /^https:\/\//.test(u)),
      correcaoDisponivel: typeof r.extra?.fix === "string",
      suspeito: pareceInjecao(titulo) || pareceInjecao(evidencia),
      evidencia,
    } satisfies Achado;
  });
}
