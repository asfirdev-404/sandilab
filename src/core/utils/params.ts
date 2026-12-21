export type ParsedInt = { ok: true; value: number } | { ok: false; error: string };

/** Baca bilangan bulat dari nilai form (string atau number) dengan batas. */
export function readInt(value: unknown, min: number, max: number, label: string): ParsedInt {
  const text = typeof value === 'number' ? String(value) : String(value ?? '').trim();
  const n = Number(text);
  if (text === '' || !Number.isInteger(n) || n < min || n > max) {
    return { ok: false, error: `${label} harus bilangan bulat antara ${min} dan ${max}.` };
  }
  return { ok: true, value: n };
}

export function readText(value: unknown): string {
  return typeof value === 'string' ? value : value == null ? '' : String(value);
}
