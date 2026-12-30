import { Plus, Trash2, Check, Copy } from 'lucide-react';
import AutoTextarea from './AutoTextarea';

export default function DeliverablesChecklist({
  deliverables,
  onChange,
  onCopy,
  isCopied,
}) {
  const completedCount = deliverables.filter((d) => d.completed).length;

  const updateItem = (id, patch) => {
    onChange(deliverables.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeItem = (id) => {
    onChange(deliverables.filter((item) => item.id !== id));
  };

  const addItem = () => {
    onChange([
      ...deliverables,
      {
        id: `del-${Date.now()}`,
        title: '',
        description: '',
        completed: false,
        needs_review: true,
        isNew: true,
      },
    ]);
  };

  return (
    <section className="rounded-b-3xl bg-olive-panel p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h3 className="text-sm font-semibold text-cream">Deliverables Checklist</h3>
          <span className="rounded-full bg-olive-card px-2.5 py-0.5 text-[11px] font-medium text-leaf">
            {completedCount}/{deliverables.length} done
          </span>
        </div>
        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="rounded-full bg-olive-card px-3 py-1 text-xs font-medium text-olive-muted transition-colors hover:bg-olive-row hover:text-cream"
            aria-label="Copy Deliverables Checklist"
          >
            {isCopied ? (
              <>
                <Check className="mr-1 inline h-3.5 w-3.5 text-leaf" />
                Copied
              </>
            ) : (
              <>
                <Copy className="mr-1 inline h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        )}
      </div>

      {deliverables.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-olive-muted/45 py-6 text-center text-xs text-olive-muted">
          No deliverables yet. Click below to add one.
        </p>
      ) : (
        <ul className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
          {deliverables.map((item, idx) => (
            <li
              key={item.id}
              className={`rounded-2xl px-4 py-3.5 transition-colors ${
                idx % 2 === 0 ? 'bg-olive-card/85' : 'bg-olive-card/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={Boolean(item.completed)}
                  onClick={() => updateItem(item.id, { completed: !item.completed })}
                  aria-label={`Mark ${item.title || 'deliverable'} as complete`}
                  className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-leaf/60 ${
                    item.completed
                      ? 'border-leaf bg-leaf text-olive-ink'
                      : 'border-olive-muted/60 bg-olive-deep/40 hover:border-leaf'
                  }`}
                >
                  {item.completed && <Check className="h-3 w-3" strokeWidth={2.75} />}
                </button>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <AutoTextarea
                      value={item.title}
                      onChange={(e) => updateItem(item.id, { title: e.target.value })}
                      placeholder="Deliverable title"
                      ariaLabel="Deliverable title"
                      className={`text-sm font-medium leading-snug ${
                        item.completed ? 'text-olive-muted line-through' : 'text-cream'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="shrink-0 rounded-full p-1 text-olive-muted/70 transition-colors hover:bg-olive-deep/50 hover:text-warn"
                      aria-label="Remove deliverable"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {item.needs_review && (
                    <button
                      type="button"
                      onClick={() =>
                        updateItem(item.id, { needs_review: !item.needs_review })
                      }
                      title="Click to dismiss review flag"
                      className="inline-flex rounded-full bg-warn-soft px-2.5 py-0.5 text-[10px] font-semibold text-warn-ink"
                    >
                      Needs review
                    </button>
                  )}

                  {item.isNew ? (
                    <AutoTextarea
                      value={item.description}
                      onChange={(e) => updateItem(item.id, { description: e.target.value })}
                      placeholder="Optional details or scope notes..."
                      ariaLabel="Deliverable description"
                      className="text-xs leading-relaxed text-olive-muted placeholder-olive-muted/55 focus:text-cream"
                    />
                  ) : (
                    item.description && (
                      <p className="break-words text-xs leading-relaxed text-olive-muted">
                        {item.description}
                      </p>
                    )
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button type="button" onClick={addItem} className="btn-dashed mt-4 w-full">
        <Plus className="h-4 w-4" />
        Add Deliverable
      </button>
    </section>
  );
}
