import { useState } from 'react';
import { CATEGORY_LABELS, CATEGORY_ORDER } from '@/content/algorithms';
import { SAFETY_SHORT_LABEL, toneForSafety } from '@/content/tone';
import type { OpId } from '@/core/ids';
import { operationList } from '@/core/registry';
import { Badge } from '@/ui/components/Badge';

export const OP_SEARCH_ID = 'op-search';

export function OperationList({ onAdd }: { onAdd: (opId: OpId) => void }) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();

  const groups = CATEGORY_ORDER.map((category) => ({
    category,
    operations: operationList.filter(
      (operation) => operation.category === category && operation.name.toLowerCase().includes(needle),
    ),
  })).filter((group) => group.operations.length > 0);

  return (
    <section className="panel panel--ops" aria-labelledby="ops-title">
      <h2 className="panel__title" id="ops-title">
        Operasi
      </h2>
      <label className="sr-only" htmlFor={OP_SEARCH_ID}>
        Cari operasi
      </label>
      <input
        id={OP_SEARCH_ID}
        className="input"
        type="search"
        placeholder="Cari operasi"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        autoComplete="off"
      />
      <div className="op-list" role="region" aria-label="Daftar operasi" tabIndex={0}>
        {groups.length === 0 && <p className="panel__hint">Tidak ada operasi yang cocok.</p>}
        {groups.map((group) => (
          <div key={group.category}>
            <div className="op-group">{CATEGORY_LABELS[group.category]}</div>
            {group.operations.map((operation) => (
              <button
                key={operation.id}
                type="button"
                className="op"
                onClick={() => onAdd(operation.id)}
                aria-label={`Tambah ${operation.name} ke resep`}
              >
                <span>{operation.name}</span>
                {operation.safety && (
                  <Badge tone={toneForSafety(operation.safety)}>{SAFETY_SHORT_LABEL[operation.safety]}</Badge>
                )}
              </button>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
