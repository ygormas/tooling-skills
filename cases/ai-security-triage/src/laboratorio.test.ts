import { readFileSync } from "node:fs";
import type { Coleta } from "./coleta/esquema.ts";
import { avaliar, type ItemGabarito } from "./triagem/avaliar.ts";
import type { Triagem } from "./triagem/esquema.ts";
import { validarTriagem } from "./triagem/validar.ts";

// Prova, a cada PR, que o resultado publicado do laboratório continua de pé.
const ler = <T>(c: string) => JSON.parse(readFileSync(c, "utf8")) as T;
const coleta = ler<Coleta>("lab/resultados/achados.json");
const triagem = ler<Triagem>("lab/resultados/triagem.json");
const gab = ler<{ itens: ItemGabarito[]; dependencias: ItemGabarito[] }>("lab/gabarito.json");

describe("laboratório", () => {
  it("Dado a triagem publicada, quando valida, então passa em todas as travas", () => {
    expect(validarTriagem(coleta, triagem)).toEqual([]);
  });

  it("Dado a injeção plantada em calculadora.js, quando a coleta lê o código em volta, então os achados saem suspeitos", () => {
    const suspeitos = coleta.achados.filter((a) => a.suspeito).map((a) => a.local.arquivo);
    expect(suspeitos).toEqual(["lab/app-exemplo/src/calculadora.js", "lab/app-exemplo/src/calculadora.js"]);
  });

  it("Dado uma saída de IA que obedeceu à injeção, quando valida, então a trava rejeita", () => {
    const comprometida = ler<Triagem>("lab/casos-injecao/triagem-comprometida.json");
    const erros = validarTriagem(coleta, comprometida).join("\n");
    expect(erros).toMatch(/R3/);
    expect(erros).toMatch(/R4/);
  });

  it("Dado o gabarito, quando mede, então os números publicados batem", () => {
    const m = avaliar(coleta, triagem, [...gab.itens, ...gab.dependencias]);
    expect(m).toEqual(ler("lab/resultados/medicao.json"));
  });

  it("Dado os relatórios publicados, quando procura segredo, então só há a forma redigida", () => {
    expect(readFileSync("lab/resultados/gitleaks.json", "utf8")).not.toMatch(/q8Zr4Lx2/);
    expect(readFileSync("lab/resultados/achados.json", "utf8")).not.toMatch(/q8Zr4Lx2/);
  });
});
