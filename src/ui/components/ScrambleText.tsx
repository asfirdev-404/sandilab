import { useEffect, useState } from 'react';

/*
 * Teks yang mulai sebagai karakter acak lalu "terbongkar" dari kiri ke kanan.
 * Satu-satunya gerakan otomatis di halaman, dan hanya sekali saat dibuka.
 *
 * - Teks asli selalu ada di DOM (dibaca pembaca layar dan mesin pencari); lapisan
 *   acak di atasnya aria-hidden dan hilang setelah selesai.
 * - Teks asli tetap menentukan ukuran kotak, jadi tata letak tidak bergeser.
 * - Kalau pengguna memilih "kurangi gerakan", teks langsung tampil utuh.
 */

// Hanya digit hex: lebarnya seragam di font display, jadi lapisan acak tidak melebihi teks asli.
const NOISE = '0123456789ABCDEF';
const FRAME_MS = 45;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function randomGlyph(): string {
  return NOISE[Math.floor(Math.random() * NOISE.length)];
}

interface Frame {
  solved: string;
  noise: string;
}

function frameFor(chars: readonly string[], solvedCount: number): Frame {
  return {
    solved: chars.slice(0, solvedCount).join(''),
    noise: chars
      .slice(solvedCount)
      .map((ch) => (ch === ' ' ? ' ' : randomGlyph()))
      .join(''),
  };
}

interface Props {
  text: string;
  /** Jeda sebelum huruf pertama terbongkar. */
  delayMs?: number;
  /** Lama sampai semua huruf terbongkar. */
  durationMs?: number;
}

export function ScrambleText({ text, delayMs = 250, durationMs = 1100 }: Props) {
  const [frame, setFrame] = useState<Frame | null>(() =>
    prefersReducedMotion() ? null : frameFor(Array.from(text), 0),
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      setFrame(null);
      return;
    }
    const chars = Array.from(text);
    const startAt = performance.now() + delayMs;
    let raf = 0;
    let lastPaint = 0;

    const tick = (now: number) => {
      const progress = (now - startAt) / durationMs;
      if (progress >= 1) {
        setFrame(null);
        return;
      }
      if (now - lastPaint >= FRAME_MS) {
        lastPaint = now;
        setFrame(frameFor(chars, Math.floor(Math.max(0, progress) * chars.length)));
      }
      raf = requestAnimationFrame(tick);
    };

    setFrame(frameFor(chars, 0));
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, delayMs, durationMs]);

  return (
    <span className={`scramble${frame ? ' scramble--running' : ''}`}>
      <span className="scramble__final">{text}</span>
      {frame && (
        <span className="scramble__mask" aria-hidden="true">
          {frame.solved}
          <span className="scramble__noise">{frame.noise}</span>
        </span>
      )}
    </span>
  );
}
