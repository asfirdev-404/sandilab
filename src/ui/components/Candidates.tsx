import type { Candidate } from '@/core/detect/autoDetect';
import { formatOutput } from '@/core/utils/format';
import type { DetectState } from '@/ui/state/useAutoDetect';

interface Props {
  detect: DetectState;
  hasInput: boolean;
  selected: number | null;
  onSelect: (index: number) => void;
}

const PREVIEW_CHARS = 100;

function previewOf(candidate: Candidate): string {
  const { text } = formatOutput(candidate.output);
  const chars = Array.from(text);
  return chars.length > PREVIEW_CHARS ? `${chars.slice(0, PREVIEW_CHARS).join('')}…` : text;
}

export function Candidates({ detect, hasInput, selected, onSelect }: Props) {
  const result = detect.result;

  return (
    <section className="panel" aria-labelledby="cand-title">
      <div className="panel__head">
        <h2 className="panel__title" id="cand-title">
          Tebakan otomatis
        </h2>
        <span className="chip">Auto-detect</span>
      </div>
      <p className="panel__hint">Aplikasi mencoba beberapa decoder, lalu mengurutkan hasilnya dari yang paling mudah dibaca.</p>

      <div aria-live="polite">
        {!hasInput && <p className="notice">Tempel teks di kotak Input untuk melihat tebakan.</p>}
        {hasInput && detect.status === 'running' && !result && <p className="notice">Mencoba decoder…</p>}
        {detect.status === 'error' && (
          <p className="output-error" role="alert">
            Auto-detect gagal: {detect.error}
          </p>
        )}
        {hasInput && result && result.candidates.length === 0 && detect.status !== 'error' && (
          <p className="notice">Belum ada tebakan yang cocok. Coba pilih operasi secara manual dari daftar.</p>
        )}
      </div>

      {hasInput && result && result.candidates.length > 0 && (
        <div className="candidates">
          {result.candidates.map((candidate, index) => {
            const isSelected = selected === index;
            return (
              <button
                key={`${index}-${candidate.labels.join('>')}`}
                type="button"
                className={`candidate${isSelected ? ' candidate--selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onSelect(index)}
              >
                <span className="candidate__top">
                  <span>
                    {index + 1}. {candidate.labels.join(' → ')}
                  </span>
                  <span className="candidate__score">{candidate.score}%</span>
                </span>
                <progress value={candidate.score} max={100} aria-label="Skor keterbacaan" />
                <span className="candidate__preview">{previewOf(candidate)}</span>
              </button>
            );
          })}
        </div>
      )}

      {hasInput && result && result.hints.length > 0 && (
        <ul className="hints">
          {result.hints.map((hint, index) => (
            <li key={index} className="hint">
              {hint.message}
            </li>
          ))}
        </ul>
      )}

      {hasInput && result && result.rejected.length > 0 && (
        <details className="rejected">
          <summary>Decoder yang tidak cocok ({result.rejected.length})</summary>
          <ul>
            {result.rejected.map((item) => (
              <li key={item.label}>
                {item.label}: {item.reason}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
