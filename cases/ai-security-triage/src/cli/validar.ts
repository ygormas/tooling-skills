// Uso: node src/cli/validar.ts achados.json triagem.json
import type { Coleta } from "../coleta/esquema.ts";
import type { Triagem } from "../triagem/esquema.ts";
import { validarTriagem } from "../triagem/validar.ts";
import { lerJson } from "./ler.ts";

const [coletaArq, triagemArq] = process.argv.slice(2);
if (!coletaArq || !triagemArq) {
  console.error("Uso: validar.ts achados.json triagem.json");
  process.exit(2);
}
const erros = validarTriagem(lerJson(coletaArq) as Coleta, lerJson(triagemArq) as Triagem);
if (erros.length) {
  console.error(`Triagem REJEITADA (${erros.length}):\n- ` + erros.join("\n- "));
  process.exit(1);
}
console.log("Triagem válida.");
