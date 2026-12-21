import { useCallback, useEffect, useRef, useState } from 'react';
import type { Candidate } from '@/core/detect/autoDetect';
import type { OpId } from '@/core/ids';
import { createStep } from '@/core/recipe';
import { PLAUSIBLE_SCORE } from '@/core/detect/readability';
import type { RecipeStep } from '@/core/types';
import { useAutoDetect } from '@/ui/state/useAutoDetect';
import { useRecipeOutput } from '@/ui/state/useRecipeOutput';

export const DEFAULT_INPUT = 'SGFsbyBkdW5pYSE=';

export type Mode = 'auto' | 'manual';

/**
 * Menggabungkan input, resep, tebakan otomatis, dan output.
 *
 * Mode 'auto': resep mengikuti kandidat terpilih (awalnya yang teratas).
 * Mode 'manual': pengguna mengubah resep sendiri; hasil auto-detect tetap
 * tampil sebagai saran tapi tidak menimpa resep.
 */
export function useDecoder() {
  const [input, setInput] = useState(DEFAULT_INPUT);
  const [steps, setSteps] = useState<RecipeStep[]>([]);
  const [mode, setMode] = useState<Mode>('auto');
  const [selected, setSelected] = useState<number | null>(null);

  const detect = useAutoDetect(input);
  const output = useRecipeOutput(input, steps);

  const modeRef = useRef(mode);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Hasil deteksi baru di mode auto: pilih kandidat teratas, tapi hanya kalau
  // skornya meyakinkan. Kalau tidak, resep dikosongkan dan pengguna memilih sendiri.
  useEffect(() => {
    if (modeRef.current !== 'auto' || detect.status !== 'done' || !detect.result) return;
    const top = detect.result.candidates[0];
    const usable = top !== undefined && top.score >= PLAUSIBLE_SCORE;
    setSelected(usable ? 0 : null);
    setSteps(usable ? top.steps : []);
  }, [detect.status, detect.result]);

  const candidates: Candidate[] = detect.result?.candidates ?? [];
  const selectedCandidate = selected !== null ? (candidates[selected] ?? null) : null;

  const selectCandidate = useCallback(
    (index: number) => {
      const candidate = candidates[index];
      if (!candidate) return;
      setMode('auto');
      setSelected(index);
      setSteps(candidate.steps);
    },
    [candidates],
  );

  const toManual = () => {
    setMode('manual');
    setSelected(null);
  };

  const addStep = (opId: OpId) => {
    toManual();
    setSteps((current) => [...current, createStep(opId)]);
  };

  const updateParam = (index: number, key: string, value: string) => {
    toManual();
    setSteps((current) =>
      current.map((step, i) => (i === index ? { ...step, params: { ...step.params, [key]: value } } : step)),
    );
  };

  const removeStep = (index: number) => {
    toManual();
    setSteps((current) => current.filter((_, i) => i !== index));
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    toManual();
    setSteps((current) => {
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const resetToAuto = () => {
    const top = candidates[0];
    const usable = top !== undefined && top.score >= PLAUSIBLE_SCORE;
    setMode('auto');
    setSelected(usable ? 0 : null);
    setSteps(usable ? top.steps : []);
  };

  // Di mode auto, resep selalu milik input yang sedang tampil. Begitu input
  // berubah, resep lama dikosongkan sampai hasil deteksi baru datang, supaya
  // langkah usang tidak menempel pada input baru.
  const changeInput = (value: string) => {
    setInput(value);
    if (modeRef.current === 'auto') {
      setSelected(null);
      setSteps([]);
    }
  };

  const outputToInput = () => {
    setMode('auto');
    modeRef.current = 'auto';
    changeInput(output.text);
  };

  /** Mode auto sedang menunggu hasil deteksi baru: output di layar mungkin sudah usang. */
  const pending = mode === 'auto' && detect.status === 'running';

  return {
    input,
    changeInput,
    steps,
    mode,
    selected,
    selectedCandidate,
    detect,
    output,
    pending,
    selectCandidate,
    addStep,
    updateParam,
    removeStep,
    moveStep,
    resetToAuto,
    outputToInput,
  };
}
