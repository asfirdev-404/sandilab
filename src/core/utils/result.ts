import type { Data, Result } from '@/core/types';

export const ok = (data: Data): Result => ({ ok: true, data });
export const fail = (error: string): Result => ({ ok: false, error });
