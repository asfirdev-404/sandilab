import { registry } from '@/core/registry';
import type { RecipeStep } from '@/core/types';
import { OP_SEARCH_ID } from '@/ui/components/OperationList';
import type { Mode } from '@/ui/state/useDecoder';

interface Props {
  steps: readonly RecipeStep[];
  mode: Mode;
  /** Mode auto sedang menunggu hasil deteksi, jadi resep kosong hanya sementara. */
  pending: boolean;
  failedAt?: number;
  onParamChange: (index: number, key: string, value: string) => void;
  onRemove: (index: number) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onResetAuto: () => void;
}

export function RecipePanel({ steps, mode, pending, failedAt, onParamChange, onRemove, onMove, onResetAuto }: Props) {
  return (
    <section className="panel panel--recipe" aria-labelledby="recipe-title">
      <h2 className="panel__title" id="recipe-title">
        Resep
      </h2>
      <p className="panel__hint">Urutan operasi yang dijalankan, dari atas ke bawah.</p>

      {steps.length === 0 && (
        <p className="notice">
          {pending
            ? 'Mencari tebakan otomatis…'
            : 'Belum ada langkah. Klik operasi di daftar, atau pilih salah satu tebakan otomatis.'}
        </p>
      )}

      <ol className="steps">
        {steps.map((step, index) => {
          const operation = registry[step.opId];
          const failed = failedAt === index;
          return (
            <li key={index} className={`step${failed ? ' step--error' : ''}`}>
              <span className="step__num" aria-hidden="true">
                {index + 1}
              </span>
              <div className="step__body">
                <div className="step__name">
                  <span className="sr-only">Langkah {index + 1}: </span>
                  {operation.name}
                </div>
                {operation.params.map((spec) => (
                  <label className="field" key={spec.key}>
                    <span className="field__label">{spec.label}</span>
                    <input
                      className="input"
                      type={spec.type}
                      value={String(step.params[spec.key] ?? spec.defaultValue)}
                      min={spec.min}
                      max={spec.max}
                      placeholder={spec.placeholder}
                      autoComplete="off"
                      onChange={(event) => onParamChange(index, spec.key, event.target.value)}
                    />
                  </label>
                ))}
              </div>
              <div className="step__actions">
                <button
                  type="button"
                  className="btn btn--icon"
                  aria-label={`Naikkan langkah ${index + 1}`}
                  disabled={index === 0}
                  onClick={() => onMove(index, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn btn--icon"
                  aria-label={`Turunkan langkah ${index + 1}`}
                  disabled={index === steps.length - 1}
                  onClick={() => onMove(index, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="btn btn--icon"
                  aria-label={`Hapus langkah ${index + 1}`}
                  onClick={() => onRemove(index)}
                >
                  ×
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        className="btn btn--dashed"
        onClick={() => document.getElementById(OP_SEARCH_ID)?.focus()}
      >
        + Tambah operasi
      </button>

      {mode === 'manual' ? (
        <p className="notice">
          Kamu sedang memakai resep manual.{' '}
          <button type="button" className="btn btn--accent" onClick={onResetAuto}>
            Kembali ke mode otomatis
          </button>
        </p>
      ) : (
        <p className="panel__hint">
          Sambung beberapa operasi, misalnya Base64 lalu AES, untuk membuat resep sendiri.
        </p>
      )}
    </section>
  );
}
