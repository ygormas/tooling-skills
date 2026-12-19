import type { Achado, Severidade } from "./esquema.ts";
import { impressao, pareceInjecao, textoSeguro } from "./texto.ts";

interface Aviso {
  source?: number;
  name?: string;
  title?: string;
  url?: string;
  severity?: string;
  cwe?: string[];
  range?: string;
}

interface Vulnerabilidade {
  name?: string;
  severity?: string;
  via?: (Aviso | string)[];
  fixAvailable?: boolean | object;
  range?: string;
}

const SEVERIDADE: Record<string, Severidade> = {
  critical: "critica",
  high: "alta",
  moderate: "media",
  low: "baixa",
  info: "info",
};

/**
 * Converte o JSON do `npm audit --json` (formato 2). Um achado por aviso (GHSA),
 * no pacote em que o aviso nasce; as entradas que só repassam o aviso de outro
 * pacote (via em texto) não geram achado novo.
 */
export function deNpmAudit(relatorio: unknown): Achado[] {
  const vulns = (relatorio as { vulnerabilities?: Record<string, Vulnerabilidade> })?.vulnerabilities;
  if (!vulns || typeof vulns !== "object") throw new Error("npm audit: falta o objeto vulnerabilities");
  const achados = new Map<string, Achado>();
  for (const [nome, v] of Object.entries(vulns)) {
    for (const via of v.via ?? []) {
      if (typeof via === "string") continue;
      const url = textoSeguro(via.url, 300);
      const regra = /GHSA-[\w-]+/.exec(url)?.[0] ?? `npm-${via.source ?? "aviso"}`;
      const pacote = textoSeguro(via.name ?? nome, 200);
      const id = impressao("npm-audit", regra, pacote);
      if (achados.has(id)) continue;
      const titulo = textoSeguro(via.title);
      achados.set(id, {
        id,
        ferramenta: "npm-audit",
        regra,
        titulo,
        severidade: SEVERIDADE[String(via.severity ?? v.severity)] ?? "media",
        local: { pacote, versao: textoSeguro(via.range ?? v.range, 100) },
        cwe: (via.cwe ?? []).filter((c) => /^CWE-\d+$/.test(c)),
        referencias: /^https:\/\//.test(url) ? [url] : [],
        correcaoDisponivel: v.fixAvailable !== false && v.fixAvailable !== undefined,
        suspeito: pareceInjecao(titulo),
      });
    }
  }
  return [...achados.values()];
}
