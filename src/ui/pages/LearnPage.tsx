import { algorithms, CATEGORY_LABELS, CATEGORY_ORDER, type Algorithm } from '@/content/algorithms';
import { Badge } from '@/ui/components/Badge';
import { useExampleOutput } from '@/ui/state/useExampleOutput';
import { decoderHref, learnHref } from '@/ui/router';

function AlgorithmDetail({ algorithm }: { algorithm: Algorithm }) {
  const { example } = algorithm;
  const output = useExampleOutput(example);

  return (
    <div className="col-main">
      <section className="card" aria-labelledby="learn-title">
        <div className="learn-head">
          <div className="learn-head__name">
            <h2 id="learn-title">{algorithm.name}</h2>
            <Badge tone={algorithm.badge.tone} large>
              {algorithm.badge.text}
            </Badge>
          </div>
          <a className="btn btn--primary" href={decoderHref}>
            Coba di Decoder
          </a>
        </div>
        <div className="learn-cat">{CATEGORY_LABELS[algorithm.category]}</div>
        <h3 className="card__title card__title--spaced">Apa ini?</h3>
        <p>{algorithm.what}</p>
      </section>

      <section className="card">
        <h3 className="card__title">Cara kerja singkat</h3>
        {algorithm.how.map((text, index) => (
          <div className="how" key={index}>
            <span className="step__num" aria-hidden="true">
              {index + 1}
            </span>
            <div className="how__text">
              <span className="sr-only">Langkah {index + 1}: </span>
              {text}
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <h3 className="card__title">Contoh</h3>
        <div className="example">
          <div className="example__box">
            <div className="example__label">
              Input{example.inputNote ? ` (${example.inputNote})` : ''}
            </div>
            <div className="example__value">{example.input}</div>
          </div>
          <div className="example__arrow" aria-hidden="true">
            →
          </div>
          <div className="example__box example__box--out">
            <div className="example__label">Output</div>
            <div className="example__value" aria-live="polite">
              {output}
            </div>
          </div>
        </div>
      </section>

      <div className="split">
        <section className="card">
          <h3 className="card__title">Kapan dipakai</h3>
          <p>{algorithm.use}</p>
        </section>
        <section className="card card--warn">
          <h3 className="card__title">Kelemahan dan batasan</h3>
          <p>{algorithm.weak}</p>
        </section>
      </div>
    </div>
  );
}

export function LearnPage({ id }: { id: string | null }) {
  const selected = algorithms.find((algorithm) => algorithm.id === id) ?? algorithms[0];

  return (
    <main className="page">
      <h1 className="page__title">Belajar algoritma</h1>
      <p className="page__lead">Pilih algoritma untuk melihat cara kerja, contoh, dan kapan aman dipakai.</p>

      <div className="workspace">
        <nav className="panel learn-nav" aria-label="Daftar algoritma">
          {CATEGORY_ORDER.map((category) => {
            const items = algorithms.filter((algorithm) => algorithm.category === category);
            if (items.length === 0) return null;
            return (
              <div key={category}>
                <div className="op-group">{CATEGORY_LABELS[category]}</div>
                {items.map((algorithm) => (
                  <a
                    key={algorithm.id}
                    className="learn-link"
                    href={learnHref(algorithm.id)}
                    aria-current={algorithm.id === selected.id ? 'page' : undefined}
                  >
                    {algorithm.name}
                  </a>
                ))}
              </div>
            );
          })}
        </nav>
        <AlgorithmDetail key={selected.id} algorithm={selected} />
      </div>
    </main>
  );
}
