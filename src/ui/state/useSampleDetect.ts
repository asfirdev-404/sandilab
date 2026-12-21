import { useEffect, useState } from 'react';
import { autoDetect, type AutoDetectResult } from '@/core/detect/autoDetect';

/**
 * Menjalankan auto-detect sungguhan pada teks contoh (untuk pratinjau di
 * Beranda), jadi angka dan penjelasan yang tampil tidak bisa menyimpang dari
 * perilaku Decoder. Teks contoh pendek, jadi aman dijalankan di thread utama.
 */
export function useSampleDetect(sample: string): AutoDetectResult | null {
  const [result, setResult] = useState<AutoDetectResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    autoDetect(sample)
      .then((value) => {
        if (!cancelled) setResult(value);
      })
      .catch(() => {
        if (!cancelled) setResult(null);
      });
    return () => {
      cancelled = true;
    };
  }, [sample]);

  return result;
}
