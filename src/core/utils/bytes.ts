import type { Data } from '@/core/types';

const encoder = new TextEncoder();
const lenientDecoder = new TextDecoder('utf-8');
const strictDecoder = new TextDecoder('utf-8', { fatal: true });

export function textToBytes(text: string): Data {
  return encoder.encode(text);
}

/** Decode UTF-8 tanpa error; byte tidak valid jadi karakter pengganti. */
export function bytesToText(data: Data): string {
  return lenientDecoder.decode(data);
}

/** Decode UTF-8 ketat. null kalau byte bukan UTF-8 yang valid. */
export function tryBytesToText(data: Data): string | null {
  try {
    return strictDecoder.decode(data);
  } catch {
    return null;
  }
}

export function bytesToHex(data: Data): string {
  let out = '';
  for (const byte of data) out += byte.toString(16).padStart(2, '0');
  return out;
}

/** Spasi diabaikan. null kalau bukan hex valid (karakter salah atau jumlah ganjil). */
export function hexToBytes(hex: string): Data | null {
  const clean = hex.replace(/\s+/g, '');
  if (clean.length === 0 || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) return null;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function bytesToBase64(data: Data): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < data.length; i += chunk) {
    binary += String.fromCharCode(...data.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/** Base64 standar ketat: spasi diabaikan, panjang harus kelipatan 4. */
export function base64ToBytes(text: string): Data | null {
  const clean = text.replace(/\s+/g, '');
  if (clean.length === 0 || clean.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) {
    return null;
  }
  try {
    const binary = atob(clean);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

/** Web Crypto menuntut BufferSource; tipe Uint8Array generik perlu dipersempit. */
export function asBufferSource(data: Data): BufferSource {
  return data as BufferSource;
}
