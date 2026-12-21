import type { ReactNode } from 'react';
import type { Tone } from '@/content/tone';

export function Badge({ tone, large = false, children }: { tone: Tone; large?: boolean; children: ReactNode }) {
  return <span className={`badge badge--${tone}${large ? ' badge--lg' : ''}`}>{children}</span>;
}
