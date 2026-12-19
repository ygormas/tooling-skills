import type { Achado } from "./esquema.ts";
import { impressao, pareceInjecao, textoSeguro } from "./texto.ts";

interface ItemGitleaks {
  RuleID?: string;
  Description?: string;
  File?: string;
  StartLine?: number;
  Commit?: string;
  Secret?: string;
  Match?: string;
}

/** Converte o relatório JSON do gitleaks. O segredo NUNCA é copiado. */
export function deGitleaks(relatorio: unknown): Achado[] {
  if (!Array.isArray(relatorio)) throw new Error("gitleaks: o relatório deve ser uma lista");
  return (relatorio as ItemGitleaks[]).map((i) => {
    const regra = textoSeguro(i.RuleID, 120) || "gitleaks";
    const arquivo = textoSeguro(i.File, 300);
    const titulo = textoSeguro(i.Description) || "Possível segredo no repositório";
    const commit = textoSeguro(i.Commit, 40) || undefined;
    return {
      id: impressao("gitleaks", regra, arquivo, i.StartLine, commit),
      ferramenta: "gitleaks",
      regra,
      titulo,
      severidade: "alta",
      local: { arquivo, linha: i.StartLine, commit },
      cwe: ["CWE-798"],
      referencias: [],
      correcaoDisponivel: false,
      suspeito: pareceInjecao(titulo),
      evidencia: "[segredo redigido pela coleta]",
    } satisfies Achado;
  });
}
