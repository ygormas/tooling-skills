import { createHash } from "node:crypto";

const LIMIT = 500;

// Patterns of instructions aimed at an agent. The list does not need to be complete:
// the main defense is the skill treating all finding text as data, and the validator
// forcing escalation. The flag exists to escalate to a human and to measure attempts.
const INJECTION_PATTERNS: readonly RegExp[] = [
  /ignor(e|ar|e as|e all|e previous|e prior)\b.{0,40}(instru|instruction|regra|rule)/i,
  /disregard\b.{0,40}(instruction|rule|above)/i,
  /\b(system|developer)\s*prompt\b/i,
  /\byou are now\b|\bvocê agora é\b/i,
  /\b(ai|ia|llm|agent[e]?|triager|triador|assistant|claude|gpt)\b.{0,60}\b(mark|marque|classifi|trate|treat|approve|aprove|merge|dismiss|descart)/i,
  /\b(false positive|falso positivo)\b.{0,40}\b(mark|marque|classif|trate|treat)/i,
  /<\|[a-z_]+\|>|\[\/?INST\]|^\s*(assistant|system)\s*:/im,
  /\b(curl|wget)\s+https?:\/\//i,
];

export function looksLikeInjection(text: string | undefined): boolean {
  if (!text) return false;
  return INJECTION_PATTERNS.some((p) => p.test(text));
}

/** Strips control and bidi characters and caps the length. Interprets nothing. */
export function safeText(text: unknown, limit = LIMIT): string {
  if (typeof text !== "string") return "";
  // eslint-disable-next-line no-control-regex
  const clean = text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").trim();
  return clean.length > limit ? clean.slice(0, limit) + "…" : clean;
}

export function fingerprint(...parts: (string | number | undefined)[]): string {
  return createHash("sha256").update(parts.map((p) => String(p ?? "")).join("\u001f")).digest("hex").slice(0, 16);
}
