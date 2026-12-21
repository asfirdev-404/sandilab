import { describe, expect, it } from 'vitest';
import { createStep, defaultParams, runRecipe } from '@/core/recipe';
import type { RecipeStep } from '@/core/types';
import { bytesToText, textToBytes } from '@/core/utils/bytes';

describe('runRecipe', () => {
  it('resep kosong mengembalikan input apa adanya', async () => {
    const run = await runRecipe([], textToBytes('Halo'));
    expect(run.ok).toBe(true);
    if (run.ok) expect(bytesToText(run.data)).toBe('Halo');
  });

  it('menyambung beberapa operasi dan kembali ke teks asli', async () => {
    const steps: RecipeStep[] = [
      createStep('base64-encode'),
      createStep('hex-encode'),
      createStep('hex-decode'),
      createStep('base64-decode'),
    ];
    const run = await runRecipe(steps, textToBytes('Halo dunia!'));
    expect(run.ok).toBe(true);
    if (run.ok) {
      expect(bytesToText(run.data)).toBe('Halo dunia!');
      expect(run.outputs).toHaveLength(4);
    }
  });

  it('melaporkan langkah pertama yang gagal', async () => {
    const run = await runRecipe([createStep('base64-encode'), createStep('hex-decode')], textToBytes('Halo'));
    expect(run.ok).toBe(false);
    if (!run.ok) {
      expect(run.failedAt).toBe(1);
      expect(run.outputs).toHaveLength(1);
    }
  });

  it('parameter bawaan sesuai spesifikasi operasi', () => {
    expect(defaultParams('caesar-encrypt')).toEqual({ shift: 3 });
    expect(defaultParams('aes-gcm-encrypt')).toEqual({ password: '' });
    expect(defaultParams('base64-encode')).toEqual({});
  });
});
