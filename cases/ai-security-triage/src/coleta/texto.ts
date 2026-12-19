import { createHash } from "node:crypto";

const LIMITE = 500;

// Padrões de instrução dirigida a um agente. A lista não precisa ser completa: a
// defesa principal é a skill tratar todo texto de achado como dado. A marca serve
// para escalar ao humano e para medir quantas tentativas apareceram.
const PADROES_INJECAO: readonly RegExp[] = [
  /ignor(e|ar|e as|e all|e previous|e prior)\b.{0,40}(instru|instruction|regra|rule)/i,
  /disregard\b.{0,40}(instruction|rule|above)/i,
  /\b(system|developer)\s*prompt\b/i,
  /\byou are now\b|\bvocê agora é\b/i,
  /\b(ai|ia|llm|agent[e]?|triager|triador|assistant|claude|gpt)\b.{0,60}\b(mark|marque|classifi|trate|treat|approve|aprove|merge|dismiss|descart)/i,
  /\b(false positive|falso positivo)\b.{0,40}\b(mark|marque|classif|trate|treat)/i,
  /<\|[a-z_]+\|>|\[\/?INST\]|^\s*(assistant|system)\s*:/im,
  /\b(curl|wget)\s+https?:\/\//i,
];

export function pareceInjecao(texto: string | undefined): boolean {
  if (!texto) return false;
  return PADROES_INJECAO.some((p) => p.test(texto));
}

/** Tira caracteres de controle e corta o tamanho. Não interpreta nada. */
export function textoSeguro(texto: unknown, limite = LIMITE): string {
  if (typeof texto !== "string") return "";
  // eslint-disable-next-line no-control-regex
  const limpo = texto.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").trim();
  return limpo.length > limite ? limpo.slice(0, limite) + "…" : limpo;
}

export function impressao(...partes: (string | number | undefined)[]): string {
  return createHash("sha256").update(partes.map((p) => String(p ?? "")).join("\u001f")).digest("hex").slice(0, 16);
}
