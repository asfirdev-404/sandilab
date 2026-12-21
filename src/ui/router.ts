import { useEffect, useState } from 'react';

export type Route = { page: 'home' } | { page: 'decoder' } | { page: 'learn'; id: string | null };

/**
 * '#/' (atau kosong) = Beranda, '#/decoder' = Decoder, '#/belajar' atau
 * '#/belajar/sha-256' = Belajar. Alamat yang tidak dikenal kembali ke Beranda.
 * Memakai hash supaya hosting statis (Vercel) tidak butuh aturan rewrite.
 */
export function parseHash(hash: string): Route {
  const segments = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (segments[0] === 'decoder') return { page: 'decoder' };
  if (segments[0] === 'belajar') return { page: 'learn', id: segments[1] ?? null };
  return { page: 'home' };
}

export const homeHref = '#/';
export const decoderHref = '#/decoder';

export function learnHref(id?: string | null): string {
  return id ? `#/belajar/${id}` : '#/belajar';
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
