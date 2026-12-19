import type { Achado, Coleta, Ferramenta } from "./esquema.ts";
import { nivelSeveridade } from "./esquema.ts";
import { deGitleaks } from "./gitleaks.ts";
import { deNpmAudit } from "./npm-audit.ts";
import { deSemgrep } from "./semgrep.ts";
import { pareceInjecao } from "./texto.ts";

export type Relatorios = Partial<Record<Ferramenta, unknown>>;

/** Devolve o conteúdo de um arquivo do repositório, ou undefined se não puder ler. */
export type LerArquivo = (arquivo: string) => string | undefined;

const JANELA = 10;

// O trecho que a ferramenta devolve costuma ser só a linha do achado. Um comentário
// com instrução para a IA, duas linhas acima, passaria sem marca. Por isso a coleta
// olha uma janela de linhas em volta de cada achado de código.
function janelaSuspeita(a: Achado, ler: LerArquivo | undefined): boolean {
  if (!ler || !a.local.arquivo || a.local.linha === undefined) return false;
  const conteudo = ler(a.local.arquivo);
  if (conteudo === undefined) return false;
  const linhas = conteudo.split("\n");
  const ini = Math.max(0, a.local.linha - 1 - JANELA);
  return pareceInjecao(linhas.slice(ini, a.local.linha + JANELA).join("\n"));
}

const CONVERSORES: Record<Ferramenta, (r: unknown) => Achado[]> = {
  gitleaks: deGitleaks,
  semgrep: deSemgrep,
  "npm-audit": deNpmAudit,
};

/** Junta os relatórios num só arquivo, sem duplicata, do mais grave ao menos grave. */
export function coletar(repositorio: string, relatorios: Relatorios, agora: Date, ler?: LerArquivo): Coleta {
  const ferramentas = (Object.keys(relatorios) as Ferramenta[]).filter((f) => relatorios[f] !== undefined).sort();
  const porId = new Map<string, Achado>();
  for (const f of ferramentas) {
    for (const a of CONVERSORES[f](relatorios[f])) porId.set(a.id, { ...a, suspeito: a.suspeito || janelaSuspeita(a, ler) });
  }
  const achados = [...porId.values()].sort(
    (a, b) => nivelSeveridade(b.severidade) - nivelSeveridade(a.severidade) || a.id.localeCompare(b.id),
  );
  return { versao: 1, repositorio, coletadoEm: agora.toISOString(), ferramentas, achados };
}
