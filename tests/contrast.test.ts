import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Vitest mengosongkan impor .css, jadi file dibaca langsung.
const css = readFileSync(new URL('../src/ui/styles.css', import.meta.url), 'utf8');

/*
 * Menjaga kontras warna di src/ui/styles.css (variabel :root). Kalau tes ini
 * gagal setelah mengganti warna, naikkan terangnya teks atau kurangi
 * transparansi latar. Standar: WCAG 2.2, teks 4,5:1, komponen UI 3:1.
 */

type Rgb = [number, number, number];
const root = css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root')));

function variable(name: string): string {
  const match = root.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`Variabel --${name} tidak ditemukan di :root`);
  return match[1].trim();
}

function parse(value: string): { rgb: Rgb; alpha: number } {
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return { rgb: [(n >> 16) & 255, (n >> 8) & 255, n & 255], alpha: 1 };
  }
  const rgba = value.match(/^rgba?\(([^)]+)\)$/);
  if (!rgba) throw new Error(`Format warna tidak dikenal: ${value}`);
  const [r, g, b, a] = rgba[1].split(',').map((part) => Number(part.trim()));
  return { rgb: [r, g, b], alpha: a ?? 1 };
}

function over(top: string, bottom: Rgb): Rgb {
  const { rgb, alpha } = parse(top);
  return rgb.map((c, i) => Math.round(c * alpha + bottom[i] * (1 - alpha))) as Rgb;
}

function luminance([r, g, b]: Rgb): number {
  const [lr, lg, lb] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function ratio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const void_ = parse(variable('void')).rgb;
const snow = parse(variable('snow')).rgb;
const fog = parse(variable('fog')).rgb;
const mint = parse(variable('mint')).rgb;
const panel = over(variable('panel-top'), void_); // bagian kartu yang paling terang
const field = over(variable('field'), panel);
const fieldEdge = over(variable('field-edge'), panel);
// Titik terterang cahaya latar (lihat body::before di styles.css).
const glow: Rgb = over('rgba(28, 160, 134, 0.34)', void_);

function badge(fg: string, bg: string): [Rgb, Rgb] {
  return [parse(variable(fg)).rgb, over(variable(bg), panel)];
}

describe('kontras warna tema gelap', () => {
  const text: [string, Rgb, Rgb][] = [
    ['teks utama di latar', snow, void_],
    ['teks utama di kartu', snow, panel],
    ['teks redup di latar', fog, void_],
    ['teks redup di kartu', fog, panel],
    ['teks redup di titik terterang cahaya', fog, glow],
    ['aksen mint di latar', mint, void_],
    ['aksen mint di kartu bertinta mint', mint, over(variable('mint-tint'), panel)],
    ['lencana aman', ...badge('good-fg', 'good-bg')],
    ['lencana edukasi', ...badge('warn-fg', 'warn-bg')],
    ['lencana lemah', ...badge('bad-fg', 'bad-bg')],
  ];

  for (const [name, fg, bg] of text) {
    it(`${name} minimal 4,5:1`, () => {
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('garis kolom isian minimal 3:1 terhadap kartu', () => {
    expect(ratio(fieldEdge, panel)).toBeGreaterThanOrEqual(3);
  });

  it('teks di dalam kolom isian terbaca (4,5:1)', () => {
    expect(ratio(snow, field)).toBeGreaterThanOrEqual(4.5);
  });
});
