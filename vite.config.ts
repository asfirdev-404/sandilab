import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Semua aset (termasuk font) jadi file terpisah supaya CSP bisa ketat (tanpa data:).
    assetsInlineLimit: 0,
  },
  worker: { format: 'es' },
  test: {
    include: ['tests/**/*.test.ts'],
    // AES memakai PBKDF2 600.000 iterasi, jadi beberapa tes butuh waktu lebih lama.
    testTimeout: 30_000,
  },
});
