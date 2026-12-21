import type { Data } from '@/core/types';
import { bytesToHex, tryBytesToText } from '@/core/utils/bytes';

export interface DisplayOutput {
  text: string;
  /** 'bytes' berarti data bukan teks yang bisa dibaca, jadi ditampilkan sebagai Hex. */
  kind: 'text' | 'bytes';
}

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export function formatOutput(data: Data): DisplayOutput {
  const text = tryBytesToText(data);
  if (text !== null && !CONTROL_CHARS.test(text)) return { text, kind: 'text' };
  return { text: bytesToHex(data), kind: 'bytes' };
}
