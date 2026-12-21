import { useEffect, useState } from 'react';
import type { AlgorithmExample } from '@/content/algorithms';
import { runRecipe } from '@/core/recipe';
import { textToBytes } from '@/core/utils/bytes';
import { formatOutput } from '@/core/utils/format';

/**
 * Contoh dijalankan lewat operasi asli, jadi selalu sama dengan perilaku
 * aplikasi. Dipakai halaman Belajar dan kartu di Beranda.
 */
export function useExampleOutput(example: AlgorithmExample): string {
  const [output, setOutput] = useState('');

  useEffect(() => {
    let cancelled = false;
    if (example.staticOutput !== undefined) {
      setOutput(example.staticOutput);
      return;
    }
    setOutput('…');
    void runRecipe([{ opId: example.opId, params: example.params ?? {} }], textToBytes(example.input)).then((run) => {
      if (cancelled) return;
      setOutput(run.ok ? formatOutput(run.data).text : `Gagal: ${run.error}`);
    });
    return () => {
      cancelled = true;
    };
  }, [example]);

  return output;
}
