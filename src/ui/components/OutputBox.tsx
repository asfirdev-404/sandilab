import { useEffect, useRef, useState } from 'react';
import { registry } from '@/core/registry';
import type { RecipeStep } from '@/core/types';
import type { OutputState } from '@/ui/state/useRecipeOutput';

interface Props {
  output: OutputState;
  steps: readonly RecipeStep[];
  /** Menunggu hasil auto-detect baru, jadi teks yang tampil mungkin usang. */
  pending: boolean;
  onUseAsInput: () => void;
}

export function OutputBox({ output, steps, pending, onUseAsInput }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const failed = output.status === 'error';
  const canUse = !failed && output.text !== '';
  const stale = pending || output.status === 'running';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output.text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const failedStep = failed && output.failedAt !== undefined ? steps[output.failedAt] : undefined;

  return (
    <section className="panel" aria-labelledby="out-title">
      <div className="panel__head">
        <h2 className="panel__title" id="out-title">
          Output
        </h2>
        <div className="actions">
          <button type="button" className="btn" disabled={!canUse} onClick={copy}>
            {copied ? 'Tersalin' : 'Salin'}
          </button>
          <button type="button" className="btn" disabled={!canUse} onClick={onUseAsInput}>
            Jadikan input
          </button>
        </div>
      </div>

      <div aria-live="polite" aria-busy={stale}>
        {failed ? (
          <div className="output-error" role="alert">
            Resep berhenti di langkah {(output.failedAt ?? 0) + 1}
            {failedStep ? ` (${registry[failedStep.opId].name})` : ''}: {output.error}
          </div>
        ) : (
          <div className={`output${stale ? ' is-stale' : ''}`}>{output.text}</div>
        )}
        {!failed && output.kind === 'bytes' && (
          <p className="panel__hint">Hasilnya berupa byte biner, jadi ditampilkan sebagai Hex.</p>
        )}
      </div>
    </section>
  );
}
