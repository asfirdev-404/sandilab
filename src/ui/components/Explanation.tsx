import { explainCandidate, explainManualRecipe } from '@/ai/explain';
import { learnIdForOp } from '@/content/algorithms';
import type { Candidate } from '@/core/detect/autoDetect';
import type { RecipeStep } from '@/core/types';
import { learnHref } from '@/ui/router';

interface Props {
  candidate: Candidate | null;
  steps: readonly RecipeStep[];
}

export function Explanation({ candidate, steps }: Props) {
  const text = candidate ? explainCandidate(candidate) : explainManualRecipe(steps.length);
  const firstOp = steps[0]?.opId;
  const href = learnHref(firstOp ? learnIdForOp(firstOp) : null);

  return (
    <section className="panel panel--tint" aria-labelledby="explain-title">
      <div className="panel__head">
        <h2 className="panel__title" id="explain-title">
          Kenapa hasilnya begini?
        </h2>
        <span className="chip chip--white">Dari aturan deteksi</span>
      </div>
      <p className="explain__text">{text}</p>
      <div className="explain__foot">
        <a href={href}>Pelajari algoritma ini di halaman Belajar</a>
      </div>
    </section>
  );
}
