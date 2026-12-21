import { useEffect, useMemo, useState } from 'react';
import { runRecipe } from '@/core/recipe';
import type { RecipeStep } from '@/core/types';
import { textToBytes } from '@/core/utils/bytes';
import { formatOutput } from '@/core/utils/format';
import { useDebounced } from '@/ui/state/useDebounced';

export interface OutputState {
  status: 'running' | 'ok' | 'error';
  text: string;
  kind: 'text' | 'bytes';
  error?: string;
  /** Indeks langkah yang gagal, kalau status error. */
  failedAt?: number;
}

const DEBOUNCE_MS = 250;

const INITIAL: OutputState = { status: 'running', text: '', kind: 'text' };

/** Menjalankan resep untuk input saat ini. Output lama dipertahankan sampai yang baru siap. */
export function useRecipeOutput(input: string, steps: readonly RecipeStep[]): OutputState {
  const job = useMemo(() => ({ input, steps }), [input, steps]);
  const debounced = useDebounced(job, DEBOUNCE_MS);
  const [state, setState] = useState<OutputState>(INITIAL);

  useEffect(() => {
    let cancelled = false;
    setState((previous) => ({ ...previous, status: 'running' }));

    void runRecipe(debounced.steps, textToBytes(debounced.input)).then((run) => {
      if (cancelled) return;
      if (run.ok) {
        const display = formatOutput(run.data);
        setState({ status: 'ok', text: display.text, kind: display.kind });
      } else {
        setState((previous) => ({
          status: 'error',
          text: previous.text,
          kind: previous.kind,
          error: run.error,
          failedAt: run.failedAt,
        }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [debounced]);

  // Selama menunggu jeda debounce, output di layar milik resep/input sebelumnya.
  const waiting = debounced !== job;
  return waiting && state.status !== 'running' ? { ...state, status: 'running' } : state;
}
