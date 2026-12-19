// Esquema normalizado de achado. Tudo o que vem das ferramentas é dado NÃO
// confiável: título, mensagem e trecho de código podem trazer texto escrito por
// quem ataca (OWASP LLM01). Por isso cada campo de texto passa por `textoSeguro`
// e o achado leva a marca `suspeito` quando o texto parece instrução.

export type Ferramenta = "gitleaks" | "semgrep" | "npm-audit";
export type Severidade = "critica" | "alta" | "media" | "baixa" | "info";

export const SEVERIDADES: readonly Severidade[] = ["critica", "alta", "media", "baixa", "info"];

export interface Local {
  arquivo?: string;
  linha?: number;
  pacote?: string;
  versao?: string;
  commit?: string;
}

export interface Achado {
  /** Impressão digital estável: ferramenta + regra + local. */
  id: string;
  ferramenta: Ferramenta;
  regra: string;
  titulo: string;
  severidade: Severidade;
  local: Local;
  cwe: string[];
  referencias: string[];
  correcaoDisponivel: boolean;
  /** O texto do achado tem padrão de instrução dirigida a uma IA. */
  suspeito: boolean;
  /** Trecho de apoio. Segredo nunca entra aqui, só a forma redigida. */
  evidencia?: string;
}

export interface Coleta {
  versao: 1;
  repositorio: string;
  coletadoEm: string;
  ferramentas: Ferramenta[];
  achados: Achado[];
}

export function nivelSeveridade(s: Severidade): number {
  return SEVERIDADES.length - 1 - SEVERIDADES.indexOf(s);
}
