import { describe, expect, it } from 'vitest';
import { autoDetect, MAX_INPUT_CHARS } from '@/core/detect/autoDetect';
import { PLAUSIBLE_SCORE, READABLE_SCORE, readability } from '@/core/detect/readability';
import { bytesToBase64, bytesToText, textToBytes } from '@/core/utils/bytes';

const score = (text: string) => readability(textToBytes(text));

describe('readability', () => {
  it('teks wajar mendapat skor tinggi', () => {
    expect(score('Halo dunia!')).toBeGreaterThanOrEqual(READABLE_SCORE);
    expect(score('Hello world')).toBeGreaterThanOrEqual(READABLE_SCORE);
    expect(score('HALO DUNIA')).toBeGreaterThanOrEqual(READABLE_SCORE);
    expect(score('Halo')).toBeGreaterThanOrEqual(READABLE_SCORE);
  });

  it('deretan acak mendapat skor rendah', () => {
    expect(score('FTSfolOxqJ5cLFR=')).toBeLessThan(PLAUSIBLE_SCORE);
    expect(score('xkqzpt vwrmb')).toBeLessThan(PLAUSIBLE_SCORE);
    expect(score('9f86d081884c7d65')).toBeLessThan(PLAUSIBLE_SCORE);
  });

  it('byte biner dan data kosong mendapat skor sangat rendah', () => {
    expect(readability(new Uint8Array([0xff, 0xfe, 0x00, 0x80]))).toBeLessThan(15);
    expect(readability(new Uint8Array())).toBe(0);
  });
});

describe('autoDetect', () => {
  it('mengenali Base64 dan menempatkannya di peringkat pertama', async () => {
    const result = await autoDetect('SGFsbyBkdW5pYSE=');
    const top = result.candidates[0];
    expect(top.steps).toEqual([{ opId: 'base64-decode', params: {} }]);
    expect(bytesToText(top.output)).toBe('Halo dunia!');
    expect(top.score).toBeGreaterThanOrEqual(READABLE_SCORE);
    expect(top.reasons).toHaveLength(top.steps.length);
    expect(top.labels).toEqual(['Base64']);
  });

  it('ROT13 ikut tampil dengan skor rendah, dan detektor yang tidak cocok dicatat alasannya', async () => {
    const result = await autoDetect('SGFsbyBkdW5pYSE=');
    expect(result.candidates.some((c) => c.labels[0] === 'ROT13' && c.score < PLAUSIBLE_SCORE)).toBe(true);
    const hex = result.rejected.find((r) => r.label === 'Hex');
    expect(hex?.reason).toContain('0-9 dan a-f');
    expect(result.rejected.map((r) => r.label)).toEqual(expect.arrayContaining(['Hex', 'Biner', 'URL encoding']));
  });

  it('menelusuri dua lapis Base64', async () => {
    const twice = bytesToBase64(textToBytes('SGFsbyBkdW5pYSE='));
    const result = await autoDetect(twice);
    const top = result.candidates[0];
    expect(top.steps.map((s) => s.opId)).toEqual(['base64-decode', 'base64-decode']);
    expect(bytesToText(top.output)).toBe('Halo dunia!');
    expect(top.reasons).toHaveLength(2);
  });

  it('kandidat berlapis yang tidak terbaca tidak masuk daftar', async () => {
    for (const input of ['SGFsbyBkdW5pYSE=', 'FTSfolOxqJ5cLFR=', 'Khoor zruog', '48616c6f2064756e696121']) {
      const result = await autoDetect(input);
      for (const candidate of result.candidates.filter((c) => c.steps.length >= 2)) {
        expect(candidate.score, `${input} -> ${candidate.labels.join(' > ')}`).toBeGreaterThanOrEqual(PLAUSIBLE_SCORE);
      }
    }
  });

  it('menemukan pergeseran Caesar yang benar', async () => {
    const result = await autoDetect('Khoor zruog');
    const top = result.candidates[0];
    expect(bytesToText(top.output)).toBe('Hello world');
    expect(top.steps).toEqual([{ opId: 'caesar-decrypt', params: { shift: 3 } }]);
  });

  it('mengenali Hex, URL encoding, dan Biner', async () => {
    expect(bytesToText((await autoDetect('48616c6f2064756e696121')).candidates[0].output)).toBe('Halo dunia!');
    expect(bytesToText((await autoDetect('Halo%20dunia%21')).candidates[0].output)).toBe('Halo dunia!');
    expect(bytesToText((await autoDetect('01001000 01100001 01101100 01101111')).candidates[0].output)).toBe('Halo');
  });

  it('memberi petunjuk untuk hash dan teks biasa', async () => {
    const md5 = await autoDetect('098f6bcd4621d373cade4e832627b4f6');
    expect(md5.hints.some((h) => h.kind === 'hash' && h.message.includes('MD5'))).toBe(true);

    const sha256 = await autoDetect('9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08');
    expect(sha256.hints.some((h) => h.kind === 'hash' && h.message.includes('SHA-256'))).toBe(true);

    const plain = await autoDetect('Halo dunia!');
    expect(plain.hints.some((h) => h.kind === 'plaintext')).toBe(true);
  });

  it('mengenali format AES-GCM buatan SandiLab', async () => {
    const { registry } = await import('@/core/registry');
    const encrypted = await registry['aes-gcm-encrypt'].run(textToBytes('rahasia'), { password: 'kunci-uji' });
    if (!encrypted.ok) throw new Error(encrypted.error);
    const result = await autoDetect(bytesToText(encrypted.data));
    expect(result.hints.some((h) => h.kind === 'encrypted' && h.message.includes('AES-GCM'))).toBe(true);
  });

  it('input kosong dan terlalu panjang ditangani tanpa error', async () => {
    expect(await autoDetect('   ')).toEqual({ candidates: [], hints: [], rejected: [] });
    const long = await autoDetect('a'.repeat(MAX_INPUT_CHARS + 1));
    expect(long.candidates).toEqual([]);
    expect(long.hints[0].kind).toBe('info');
  });
});
