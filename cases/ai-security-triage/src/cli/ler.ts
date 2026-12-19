import { readFileSync } from "node:fs";

export function lerJson(caminho: string): unknown {
  return JSON.parse(readFileSync(caminho, "utf8"));
}

export function argumentos(argv: string[]): Map<string, string> {
  const m = new Map<string, string>();
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a?.startsWith("--")) m.set(a.slice(2), argv[i + 1] ?? "");
  }
  return m;
}
