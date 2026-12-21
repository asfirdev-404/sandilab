import { autoDetect } from '@/core/detect/autoDetect';
import type { DetectRequest, DetectResponse } from '@/workers/messages';

/** Auto-detect berjalan di sini supaya halaman tidak membeku saat memproses. */
const scope = globalThis as unknown as {
  onmessage: ((event: MessageEvent<DetectRequest>) => void) | null;
  postMessage(message: DetectResponse): void;
};

scope.onmessage = async (event) => {
  const { id, input } = event.data;
  try {
    scope.postMessage({ id, ok: true, result: await autoDetect(input) });
  } catch (error) {
    scope.postMessage({ id, ok: false, error: error instanceof Error ? error.message : String(error) });
  }
};
