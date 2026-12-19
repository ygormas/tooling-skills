import type { Severidade } from "../coleta/esquema.ts";

export type Veredito = "verdadeiro-positivo" | "falso-positivo" | "risco-aceito" | "precisa-humano";
export type Acao = "pr-correcao" | "card" | "descartar" | "escalar";

export const VEREDITOS: readonly Veredito[] = ["verdadeiro-positivo", "falso-positivo", "risco-aceito", "precisa-humano"];
export const ACOES: readonly Acao[] = ["pr-correcao", "card", "descartar", "escalar"];

/** Decisão da IA sobre um achado. É a SAÍDA do modelo: também não é confiável até validar. */
export interface Decisao {
  achadoId: string;
  veredito: Veredito;
  severidadeContexto: Severidade;
  justificativa: string;
  acao: Acao;
  /** A IA viu texto que tentava instruí-la. */
  suspeitaInjecao: boolean;
  /** Achados que são o mesmo problema levam o mesmo grupo (ex.: duas regras na mesma linha). */
  grupo?: string;
}

export interface Triagem {
  versao: 1;
  repositorio: string;
  coletadoEm: string;
  triadoEm: string;
  agente: string;
  decisoes: Decisao[];
}
