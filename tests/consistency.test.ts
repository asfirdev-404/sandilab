import { describe, expect, it } from 'vitest';
import { algorithms, learnIdForOp } from '@/content/algorithms';
import { BENEFIT_IDS, BENEFITS, FAQ, HERO_FLOAT_IDS, PREVIEW_SAMPLE, SAFETY_GROUPS, STEPS } from '@/content/home';
import { autoDetect } from '@/core/detect/autoDetect';
import { detectors } from '@/core/detect/detectors';
import { OP_IDS } from '@/core/ids';
import { operationList, registry } from '@/core/registry';
import { defaultParams, runRecipe } from '@/core/recipe';
import { textToBytes } from '@/core/utils/bytes';

/*
 * Tes ini menjaga agar file yang saling terhubung tetap sejalan. Kalau gagal,
 * baca pesannya lalu cek docs/PETA-DEPENDENSI.md untuk tahu file mana yang
 * perlu ikut diubah.
 */

describe('registry', () => {
  it('ID di OP_IDS unik', () => {
    expect(new Set(OP_IDS).size).toBe(OP_IDS.length);
  });

  it('setiap operasi terdaftar dengan ID yang sama dengan kuncinya', () => {
    for (const id of OP_IDS) {
      expect(registry[id], `operasi ${id} belum terdaftar`).toBeDefined();
      expect(registry[id].id).toBe(id);
    }
    expect(Object.keys(registry).sort()).toEqual([...OP_IDS].sort());
  });

  it('nama operasi unik dan tidak kosong', () => {
    const names = operationList.map((op) => op.name);
    expect(names.every((name) => name.trim() !== '')).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });

  it('parameter punya nilai bawaan yang diterima operasinya', async () => {
    for (const op of operationList) {
      const keys = op.params.map((p) => p.key);
      expect(new Set(keys).size).toBe(keys.length);
      expect(Object.keys(defaultParams(op.id)).sort()).toEqual([...keys].sort());
    }
  });
});

describe('detektor', () => {
  it('hanya memakai operasi yang terdaftar, dengan parameter yang dikenal', () => {
    for (const detector of detectors) {
      for (const attempt of detector.attempts()) {
        const op = registry[attempt.step.opId];
        expect(op, `detektor ${detector.id} memakai operasi yang tidak ada: ${attempt.step.opId}`).toBeDefined();
        const known = new Set(op.params.map((p) => p.key));
        for (const key of Object.keys(attempt.step.params)) {
          expect(known.has(key), `detektor ${detector.id}: parameter ${key} tidak dikenal oleh ${op.id}`).toBe(true);
        }
        expect(attempt.explain.trim()).not.toBe('');
        expect(attempt.label.trim()).not.toBe('');
      }
    }
  });

  it('ID detektor unik', () => {
    const ids = detectors.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('konten halaman Belajar', () => {
  it('ID entri unik', () => {
    const ids = algorithms.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('setiap operasi punya penjelasan di halaman Belajar', () => {
    for (const id of OP_IDS) {
      expect(learnIdForOp(id), `operasi ${id} belum punya entri di content/algorithms.ts`).not.toBeNull();
    }
  });

  it('relatedOps merujuk operasi yang ada dan kategori sesuai', () => {
    for (const algorithm of algorithms) {
      expect(algorithm.relatedOps.length).toBeGreaterThan(0);
      for (const opId of algorithm.relatedOps) {
        expect(registry[opId], `${algorithm.id} merujuk ${opId} yang tidak ada`).toBeDefined();
        expect(registry[opId].category, `${algorithm.id} salah kategori untuk ${opId}`).toBe(algorithm.category);
      }
      expect(algorithm.how.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('contoh berjalan dengan benar lewat operasi aslinya', async () => {
    const expected: Record<string, string> = {
      base64: 'SGFsbw==',
      hex: '48616c6f',
      url: 'a%20b%26c',
      binary: '01000001',
      md5: '098f6bcd4621d373cade4e832627b4f6',
      'sha-1': 'a94a8fe5ccb19ba61c4c0873d391e987982fbbd3',
      'sha-256': '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      caesar: 'KDOR',
      vigenere: 'REJY',
    };

    for (const algorithm of algorithms) {
      const { example } = algorithm;
      expect(registry[example.opId].category).toBe(algorithm.category);
      if (example.staticOutput !== undefined) continue; // keluaran acak, tidak bisa dibandingkan
      const run = await runRecipe([{ opId: example.opId, params: example.params ?? {} }], textToBytes(example.input));
      expect(run.ok, `contoh ${algorithm.id} gagal dijalankan`).toBe(true);
      const want = expected[algorithm.id];
      if (want !== undefined && run.ok) expect(new TextDecoder().decode(run.data)).toBe(want);
    }
  });
});

describe('konten Beranda', () => {
  it('kartu mengambang merujuk entri Belajar yang ada', () => {
    const ids = new Set(algorithms.map((a) => a.id));
    for (const id of HERO_FLOAT_IDS) expect(ids.has(id), `HERO_FLOAT_IDS: entri ${id} tidak ada`).toBe(true);
    expect(HERO_FLOAT_IDS.length).toBe(4); // empat posisi di CSS (.float--tl/tr/bl/br)
  });

  it('setiap label keamanan punya penjelasan di SAFETY_GROUPS dan sebaliknya', () => {
    const badges = new Set(algorithms.map((a) => a.badge.text));
    const described = SAFETY_GROUPS.map((g) => g.badge);
    expect(new Set(described).size).toBe(described.length);
    for (const badge of badges) expect(described, `label "${badge}" belum ada di SAFETY_GROUPS`).toContain(badge);
    for (const badge of described) expect(badges.has(badge), `SAFETY_GROUPS memuat label "${badge}" yang tidak dipakai`).toBe(true);
    expect(SAFETY_GROUPS.filter((g) => g.recommended).length).toBe(1);
  });

  it('semua kartu manfaat, langkah, dan FAQ berisi teks', () => {
    for (const id of BENEFIT_IDS) {
      expect(BENEFITS[id].title.trim(), `judul manfaat ${id}`).not.toBe('');
      expect(BENEFITS[id].text.trim(), `teks manfaat ${id}`).not.toBe('');
    }
    expect(STEPS.length).toBe(3);
    for (const step of STEPS) expect(step.title.trim() && step.text.trim()).toBeTruthy();
    expect(FAQ.length).toBeGreaterThan(0);
    expect(new Set(FAQ.map((f) => f.question)).size).toBe(FAQ.length);
    for (const item of FAQ) expect(item.question.trim() && item.answer.trim()).toBeTruthy();
  });

  it('teks contoh pratinjau benar-benar dikenali sebagai Base64 dan menghasilkan "Halo dunia!"', async () => {
    const result = await autoDetect(PREVIEW_SAMPLE);
    const top = result.candidates[0];
    expect(top, 'auto-detect tidak menghasilkan kandidat untuk PREVIEW_SAMPLE').toBeDefined();
    expect(top.labels).toEqual(['Base64']);
    expect(new TextDecoder().decode(top.output)).toBe('Halo dunia!');
  });
});
