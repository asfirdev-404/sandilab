import type { ReactNode } from 'react';
import { explainCandidate } from '@/ai/explain';
import { algorithms, type Algorithm } from '@/content/algorithms';
import {
  BENEFIT_IDS,
  BENEFITS,
  FAQ,
  HERO_FLOAT_IDS,
  PREVIEW_SAMPLE,
  SAFETY_GROUPS,
  STEPS,
  type BenefitId,
} from '@/content/home';
import type { Tone } from '@/content/tone';
import type { AutoDetectResult } from '@/core/detect/autoDetect';
import { registry } from '@/core/registry';
import { formatOutput } from '@/core/utils/format';
import { Badge } from '@/ui/components/Badge';
import { BookIcon, ChainIcon, LogoMark, ShieldIcon, SparkIcon } from '@/ui/components/icons';
import { ScrambleText } from '@/ui/components/ScrambleText';
import { decoderHref, learnHref } from '@/ui/router';
import { useExampleOutput } from '@/ui/state/useExampleOutput';
import { useSampleDetect } from '@/ui/state/useSampleDetect';

/* ---------- Hero ---------- */

const FLOAT_POSITIONS = ['float--tl', 'float--tr', 'float--bl', 'float--br'] as const;

/** Kartu mengambang: contoh nyata dari halaman Belajar, dijalankan lewat operasi aslinya. */
function FloatCard({ algorithm, position }: { algorithm: Algorithm; position: string }) {
  const output = useExampleOutput(algorithm.example);
  const { example } = algorithm;
  return (
    <div className={`float ${position}`} aria-hidden="true">
      <div className="float__head">
        <span className="float__name">{algorithm.name}</span>
        <Badge tone={algorithm.badge.tone}>{algorithm.badge.text}</Badge>
      </div>
      <div className="float__row">
        <span className="float__label">Input{example.inputNote ? ` (${example.inputNote})` : ''}</span>
        <span className="float__value">{example.input}</span>
      </div>
      <div className="float__row float__row--out">
        <span className="float__label">Hasil</span>
        <span className="float__value">{output}</span>
      </div>
    </div>
  );
}

/** Pratinjau Decoder. Tebakan dan outputnya hasil auto-detect sungguhan pada PREVIEW_SAMPLE. */
function DecoderPreview({ detect }: { detect: AutoDetectResult | null }) {
  const candidates = detect?.candidates.slice(0, 3) ?? [];
  const top = candidates[0];

  return (
    <div className="preview" aria-hidden="true">
      <div className="preview__bar">
        <span className="preview__dot" />
        <span className="preview__dot" />
        <span className="preview__dot" />
        <span className="preview__title">Decoder</span>
      </div>
      <div className="preview__body">
        <div className="preview__col">
          <div className="preview__label">Input</div>
          <div className="preview__box">{PREVIEW_SAMPLE}</div>
        </div>
        <div className="preview__col">
          <div className="preview__label">Tebakan otomatis</div>
          {candidates.length === 0 && <div className="preview__box">Mencoba decoder…</div>}
          {candidates.map((candidate, index) => (
            <div
              key={`${index}-${candidate.labels.join('>')}`}
              className={`preview__cand${index === 0 ? ' preview__cand--top' : ''}`}
            >
              <div className="preview__cand-top">
                <span>
                  {index + 1}. {candidate.labels.join(' → ')}
                </span>
                <span className="preview__score">{candidate.score}%</span>
              </div>
              <progress value={candidate.score} max={100} aria-label="Skor keterbacaan" />
            </div>
          ))}
        </div>
        <div className="preview__col">
          <div className="preview__label">Output</div>
          <div className="preview__box preview__box--out">{top ? formatOutput(top.output).text : '…'}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Kartu manfaat (bento) ---------- */

interface VisualProps {
  detect: AutoDetectResult | null;
}

function toneForBadge(text: string): Tone {
  return algorithms.find((algorithm) => algorithm.badge.text === text)?.badge.tone ?? 'warn';
}

/** Record<BenefitId, ...> memaksa setiap kartu di content/home.ts punya visual. */
const VISUALS: Record<BenefitId, (props: VisualProps) => ReactNode> = {
  auto: ({ detect }) => {
    const candidates = detect?.candidates.slice(0, 3) ?? [];
    return (
      <div className="mini-list">
        {candidates.length === 0 && <div className="mini-row">Mencoba decoder…</div>}
        {candidates.map((candidate, index) => (
          <div key={`${index}-${candidate.labels.join('>')}`} className="mini-row">
            <span className="mini-row__name">{candidate.labels.join(' → ')}</span>
            <progress value={candidate.score} max={100} aria-label="Skor keterbacaan" />
            <span className="mini-row__score">{candidate.score}%</span>
          </div>
        ))}
      </div>
    );
  },
  chain: () => (
    <ol className="mini-chain">
      <li className="mini-step">
        <span className="step__num" aria-hidden="true">
          1
        </span>
        {registry['base64-encode'].name}
      </li>
      <li className="mini-step">
        <span className="step__num" aria-hidden="true">
          2
        </span>
        {registry['aes-gcm-encrypt'].name}
      </li>
    </ol>
  ),
  explain: ({ detect }) => {
    const top = detect?.candidates[0];
    return <p className="mini-quote">{top ? explainCandidate(top) : '…'}</p>;
  },
  safety: () => (
    <div className="mini-badges">
      {SAFETY_GROUPS.filter((group) => group.badge !== 'Bukan enkripsi').map((group) => (
        <Badge key={group.badge} tone={toneForBadge(group.badge)} large>
          {group.badge}
        </Badge>
      ))}
    </div>
  ),
  private: () => (
    <div className="mini-lock">
      <span className="mini-lock__ring">
        <LogoMark size={34} />
      </span>
      <span className="mini-lock__text">Tanpa akun, tanpa unggahan</span>
    </div>
  ),
};

const BENEFIT_ICONS: Record<BenefitId, ReactNode> = {
  auto: <SparkIcon />,
  chain: <ChainIcon />,
  explain: <BookIcon />,
  safety: <ShieldIcon />,
  private: <LogoMark size={20} />,
};

/* ---------- Halaman ---------- */

export function HomePage() {
  const detect = useSampleDetect(PREVIEW_SAMPLE);
  const floatAlgorithms = HERO_FLOAT_IDS.map((id) => algorithms.find((algorithm) => algorithm.id === id));

  return (
    <main className="home">
      <header className="hero">
        <div className="hero__inner">
          <p className="pill">Gratis dan berjalan di browser kamu</p>
          <h1 className="hero__title">
            <ScrambleText text="Bongkar sandi," />{' '}
            <ScrambleText text="pahami caranya." delayMs={450} />
          </h1>
          <p className="hero__lead">
            Tempel teks yang tampak acak. SandiLab menebak jenisnya, mendekodenya, lalu menjelaskan kenapa hasilnya
            begitu.
          </p>
          <div className="hero__cta">
            <a className="btn btn--light" href={decoderHref}>
              Buka Decoder
            </a>
            <a className="btn btn--ghost" href={learnHref()}>
              Mulai belajar
            </a>
          </div>
          <p className="hero__note">Tanpa akun. Teks yang kamu tempel tidak dikirim ke server.</p>
        </div>

        <div className="hero__floats">
          {floatAlgorithms.map((algorithm, index) =>
            algorithm ? <FloatCard key={algorithm.id} algorithm={algorithm} position={FLOAT_POSITIONS[index]} /> : null,
          )}
        </div>

        <DecoderPreview detect={detect} />
      </header>

      <section className="strip" aria-labelledby="strip-title">
        <h2 className="strip__title" id="strip-title">
          Algoritma yang bisa kamu coba dan pelajari
        </h2>
        <ul className="strip__list">
          {algorithms.map((algorithm) => (
            <li key={algorithm.id}>
              <a className="strip__chip" href={learnHref(algorithm.id)}>
                <span className={`dot dot--${algorithm.badge.tone}`} aria-hidden="true" />
                {algorithm.name}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="benefit-title">
        <h2 className="home-title" id="benefit-title">
          Dibuat supaya kamu paham, bukan cuma dapat hasil
        </h2>
        <p className="home-lead">Setiap hasil datang bersama alasannya.</p>
        <ul className="bento">
          {BENEFIT_IDS.map((id) => {
            const Visual = VISUALS[id];
            return (
              <li key={id} className={`bento__card bento__card--${id}`}>
                <div className="bento__visual" aria-hidden="true">
                  <Visual detect={detect} />
                </div>
                <div className="bento__text">
                  <h3>
                    <span className="bento__icon">{BENEFIT_ICONS[id]}</span>
                    {BENEFITS[id].title}
                  </h3>
                  <p>{BENEFITS[id].text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="steps-title">
        <h2 className="home-title" id="steps-title">
          Tiga langkah, tanpa pengaturan
        </h2>
        <ol className="steps-home">
          {STEPS.map((step, index) => (
            <li key={step.title} className="steps-home__item">
              <span className="steps-home__num" aria-hidden="true">
                {index + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-section" aria-labelledby="compare-title">
        <h2 className="home-title" id="compare-title">
          Pilih algoritma yang tepat untuk tujuanmu
        </h2>
        <p className="home-lead">Tidak semua yang terlihat rumit itu aman, dan tidak semua yang lama itu buruk.</p>
        <div className="compare">
          {SAFETY_GROUPS.map((group) => {
            const items = algorithms.filter((algorithm) => algorithm.badge.text === group.badge);
            return (
              <article
                key={group.badge}
                className={`compare__card${group.recommended ? ' compare__card--recommended' : ''}`}
              >
                <div className="compare__head">
                  <Badge tone={toneForBadge(group.badge)} large>
                    {group.badge}
                  </Badge>
                  {group.recommended && <span className="compare__tag">Untuk melindungi data</span>}
                </div>
                <p>{group.summary}</p>
                <ul className="compare__list">
                  {items.map((algorithm) => (
                    <li key={algorithm.id}>
                      <a href={learnHref(algorithm.id)}>{algorithm.name}</a>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section className="home-section" aria-labelledby="faq-title">
        <h2 className="home-title" id="faq-title">
          Pertanyaan yang sering muncul
        </h2>
        <div className="faq">
          {FAQ.map((item) => (
            <details key={item.question} className="faq__item">
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="home-section home-section--last" aria-labelledby="cta-title">
        <div className="cta-card">
          <h2 className="home-title" id="cta-title">
            Punya teks yang tampak acak?
          </h2>
          <p className="home-lead">Tempel di Decoder dan lihat tebakan pertamanya.</p>
          <div className="hero__cta">
            <a className="btn btn--light" href={decoderHref}>
              Buka Decoder
            </a>
            <a className="btn btn--ghost" href={learnHref()}>
              Baca penjelasan algoritma
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
