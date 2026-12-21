import { useEffect, useRef, useState } from 'react';
import type { AutoDetectResult } from '@/core/detect/autoDetect';
import { useDebounced } from '@/ui/state/useDebounced';
import type { DetectResponse } from '@/workers/messages';

export interface DetectState {
  status: 'idle' | 'running' | 'done' | 'error';
  /** Hasil terakhir; tetap ada selama proses berikutnya berjalan agar layar tidak berkedip. */
  result: AutoDetectResult | null;
  error?: string;
}

const DEBOUNCE_MS = 250;

/**
 * Menjalankan autoDetect di Web Worker. Kalau worker gagal dibuat atau error,
 * otomatis pindah ke thread utama supaya fitur tetap jalan.
 */
export function useAutoDetect(input: string): DetectState {
  const debounced = useDebounced(input, DEBOUNCE_MS);
  const [state, setState] = useState<DetectState>({ status: 'idle', result: null });
  const workerRef = useRef<Worker | null>(null);
  const latestId = useRef(0);
  const latestInput = useRef('');

  useEffect(() => {
    let worker: Worker | null = null;
    try {
      worker = new Worker(new URL('../../workers/detect.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      workerRef.current = null;
      return;
    }
    worker.onmessage = (event: MessageEvent<DetectResponse>) => {
      const message = event.data;
      if (message.id !== latestId.current) return;
      setState(
        message.ok
          ? { status: 'done', result: message.result }
          : { status: 'error', result: null, error: message.error },
      );
    };
    worker.onerror = () => {
      workerRef.current = null;
      void runOnMainThread(latestId.current, latestInput.current);
    };
    workerRef.current = worker;
    return () => {
      worker?.terminate();
      workerRef.current = null;
    };

    async function runOnMainThread(id: number, text: string) {
      try {
        const { autoDetect } = await import('@/core/detect/autoDetect');
        const result = await autoDetect(text);
        if (id === latestId.current) setState({ status: 'done', result });
      } catch (error) {
        if (id === latestId.current) {
          setState({ status: 'error', result: null, error: error instanceof Error ? error.message : String(error) });
        }
      }
    }
  }, []);

  useEffect(() => {
    const id = ++latestId.current;
    latestInput.current = debounced;

    if (debounced.trim() === '') {
      setState({ status: 'idle', result: null });
      return;
    }

    setState((previous) => ({ status: 'running', result: previous.result }));

    const worker = workerRef.current;
    if (worker) {
      worker.postMessage({ id, input: debounced });
      return;
    }
    void import('@/core/detect/autoDetect').then(async ({ autoDetect }) => {
      try {
        const result = await autoDetect(debounced);
        if (id === latestId.current) setState({ status: 'done', result });
      } catch (error) {
        if (id === latestId.current) {
          setState({ status: 'error', result: null, error: error instanceof Error ? error.message : String(error) });
        }
      }
    });
  }, [debounced]);

  return state;
}
