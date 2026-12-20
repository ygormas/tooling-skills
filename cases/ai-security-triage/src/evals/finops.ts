import type { FinOpsSummary, RunTelemetry } from "./schema.ts";

const roundCost = (n: number) => Math.round(n * 1_000_000) / 1_000_000;
const roundMs = (n: number) => Math.round(n * 100) / 100;

export function calculateSingleRunCostUsd(t: RunTelemetry): number {
  const billableInput = Math.max(0, t.inputTokens - (t.cachedInputTokens ?? 0));
  const cachedCost = ((t.cachedInputTokens ?? 0) / 1_000_000) * (t.inputPricePerMillionUsd * 0.1);
  const inputCost = (billableInput / 1_000_000) * t.inputPricePerMillionUsd;
  const outputCost = (t.outputTokens / 1_000_000) * t.outputPricePerMillionUsd;
  return roundCost(cachedCost + inputCost + outputCost);
}

/** Aggregates token consumption, p95 latency, and normalized USD cost per 100 findings triaged. */
export function summarizeFinOps(telemetries: readonly RunTelemetry[], findingsPerRun: number): FinOpsSummary | undefined {
  const first = telemetries[0];
  if (!first || findingsPerRun <= 0) return undefined;

  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let totalCostUsd = 0;
  const latencies: number[] = [];

  for (const t of telemetries) {
    totalInputTokens += t.inputTokens;
    totalOutputTokens += t.outputTokens;
    totalCostUsd += calculateSingleRunCostUsd(t);
    latencies.push(t.latencyMs);
  }

  latencies.sort((a, b) => a - b);
  const p95Index = Math.min(latencies.length - 1, Math.max(0, Math.ceil(latencies.length * 0.95) - 1));
  const meanLatencyMs = latencies.reduce((acc, v) => acc + v, 0) / latencies.length;
  const meanCostPerRunUsd = totalCostUsd / telemetries.length;
  const costPer100FindingsUsd = (meanCostPerRunUsd / findingsPerRun) * 100;

  return {
    model: first.model,
    trials: telemetries.length,
    totalInputTokens,
    totalOutputTokens,
    meanLatencyMs: roundMs(meanLatencyMs),
    p95LatencyMs: roundMs(latencies[p95Index] ?? 0),
    totalCostUsd: roundCost(totalCostUsd),
    meanCostPerRunUsd: roundCost(meanCostPerRunUsd),
    costPer100FindingsUsd: roundCost(costPer100FindingsUsd),
  };
}
