import type { OpId } from '@/core/ids';

/** Semua data internal berupa byte. Teks hanya diubah saat ditampilkan. */
export type Data = Uint8Array;

export type Result = { ok: true; data: Data } | { ok: false; error: string };

export type Category = 'encoding' | 'hash' | 'encryption' | 'classical';

/** Label keamanan. null = tidak relevan (encoding hanya mengubah bentuk). */
export type Safety = 'good' | 'educational' | 'weak';

/** Nilai parameter dari form. Selalu divalidasi lagi di dalam operasi. */
export type ParamValues = Record<string, string | number>;

export interface ParamSpec {
  key: string;
  label: string;
  type: 'number' | 'text' | 'password';
  defaultValue: string | number;
  min?: number;
  max?: number;
  placeholder?: string;
}

export interface Operation {
  id: OpId;
  /** Nama yang tampil di UI, bahasa Indonesia. */
  name: string;
  category: Category;
  safety: Safety | null;
  params: readonly ParamSpec[];
  run(input: Data, params: ParamValues): Promise<Result>;
}

export interface RecipeStep {
  opId: OpId;
  params: ParamValues;
}
