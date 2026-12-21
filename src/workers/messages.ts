import type { AutoDetectResult } from '@/core/detect/autoDetect';

export interface DetectRequest {
  id: number;
  input: string;
}

export type DetectResponse =
  | { id: number; ok: true; result: AutoDetectResult }
  | { id: number; ok: false; error: string };
