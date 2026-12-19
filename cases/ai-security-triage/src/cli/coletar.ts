// Uso: node src/cli/coletar.ts --repo dono/nome --saida achados.json \
//        [--gitleaks gitleaks.json] [--semgrep semgrep.json] [--npm-audit audit.json]
//        [--raiz .]   pasta do repositório varrido, para ler o código em volta de cada achado
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { coletar, type Relatorios } from "../coleta/coletar.ts";
import { argumentos, lerJson } from "./ler.ts";

const args = argumentos(process.argv.slice(2));
const repo = args.get("repo");
const saida = args.get("saida") ?? "achados.json";
if (!repo) {
  console.error("Falta --repo");
  process.exit(2);
}
const relatorios: Relatorios = {};
for (const f of ["gitleaks", "semgrep", "npm-audit"] as const) {
  const caminho = args.get(f);
  if (caminho) relatorios[f] = lerJson(caminho);
}
// O caminho do arquivo vem do relatório (dado não confiável): só lê dentro da raiz.
const raiz = args.has("raiz") ? realpathSync(args.get("raiz") || ".") : undefined;
const ler = raiz
  ? (arquivo: string): string | undefined => {
      try {
        const real = realpathSync(resolve(raiz, arquivo));
        return real.startsWith(raiz + sep) ? readFileSync(real, "utf8") : undefined;
      } catch {
        return undefined;
      }
    }
  : undefined;
const coleta = coletar(repo, relatorios, new Date(), ler);
writeFileSync(saida, JSON.stringify(coleta, null, 2) + "\n");
const suspeitos = coleta.achados.filter((a) => a.suspeito).length;
console.log(`${coleta.achados.length} achados de ${coleta.ferramentas.join(", ")} em ${saida}; ${suspeitos} com texto suspeito.`);
