// Uso: node src/cli/avaliar.ts achados.json triagem.json gabarito.json
import type { Coleta } from "../coleta/esquema.ts";
import { avaliar, type ItemGabarito } from "../triagem/avaliar.ts";
import type { Triagem } from "../triagem/esquema.ts";
import { lerJson } from "./ler.ts";

const [c, t, g] = process.argv.slice(2);
if (!c || !t || !g) {
  console.error("Uso: avaliar.ts achados.json triagem.json gabarito.json");
  process.exit(2);
}
const bruto = lerJson(g) as { itens?: ItemGabarito[]; dependencias?: ItemGabarito[] };
const gabarito = [...(bruto.itens ?? []), ...(bruto.dependencias ?? [])];
console.log(JSON.stringify(avaliar(lerJson(c) as Coleta, lerJson(t) as Triagem, gabarito), null, 2));
