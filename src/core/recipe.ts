import type { OpId } from '@/core/ids';
import { registry } from '@/core/registry';
import type { Data, ParamValues, RecipeStep, Result } from '@/core/types';
import { fail } from '@/core/utils/result';

export type RecipeRun =
  | { ok: true; data: Data; outputs: Data[] }
  | { ok: false; failedAt: number; error: string; outputs: Data[] };

export function defaultParams(opId: OpId): ParamValues {
  return Object.fromEntries(registry[opId].params.map((spec) => [spec.key, spec.defaultValue]));
}

export function createStep(opId: OpId): RecipeStep {
  return { opId, params: defaultParams(opId) };
}

/** Jalankan langkah satu per satu; berhenti di langkah pertama yang gagal. */
export async function runRecipe(steps: readonly RecipeStep[], input: Data): Promise<RecipeRun> {
  let current = input;
  const outputs: Data[] = [];

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    let result: Result;
    try {
      result = await registry[step.opId].run(current, step.params);
    } catch (error) {
      result = fail(`Terjadi kesalahan tak terduga: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (!result.ok) return { ok: false, failedAt: i, error: result.error, outputs };
    current = result.data;
    outputs.push(current);
  }

  return { ok: true, data: current, outputs };
}
