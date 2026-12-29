import { Plus, Trash2, Check, Copy } from 'lucide-react';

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
      },
    ]);
  };

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h3 className="editorial-label text-ink">Deliverables Checklist</h3>
          <span className="border border-stone-rule bg-stone-paper px-2 py-0.5 text-[11px] font-medium text-ink-muted">
            {completedCount}/{deliverables.length} done
          </span>
        </div>
        <div className="flex items-center gap-1">
          {onCopy && (
            <button
              type="button"
              onClick={onCopy}
              className="btn-ghost"
              aria-label="Copy Deliverables Checklist"
            >
              {isCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-forest" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          )}
          <button type="button" onClick={addItem} className="btn-ghost">
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      {deliverables.length === 0 ? (
        <p className="border border-dashed border-stone-rule py-6 text-center text-sm text-ink-subtle">
          No deliverables yet. Click &ldquo;Add&rdquo; to add one.
        </p>
      ) : (
        <ul className="divide-y divide-stone-rule/80 border-y border-stone-rule">
          {deliverables.map((item) => (
            <li
              key={item.id}
              className={`py-3.5 transition-colors ${
                item.completed ? 'bg-lime-muted/35 px-2.5 -mx-2.5' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={Boolean(item.completed)}
                  onClick={() => updateItem(item.id, { completed: !item.completed })}
                  aria-label={`Mark ${item.title || 'deliverable'} as complete`}
                  className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center border transition-colors focus:outline-none focus:ring-2 focus:ring-forest/30 ${
                    item.completed
                      ? 'border-ink/40 bg-lime-soft text-ink'
                      : 'border-stone-rule bg-[#FBF9F4] hover:border-forest'
                  }`}
                >
                  {item.completed && <Check className="h-3 w-3" strokeWidth={2.5} />}
                </button>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateItem(item.id, { title: e.target.value })}
                      placeholder="Deliverable title"
                      className={`min-w-0 flex-1 bg-transparent text-sm font-medium focus:outline-none ${
                        item.completed ? 'text-ink-subtle line-through' : 'text-ink'
                      }`}
                    />
                    {item.needs_review && (
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(item.id, { needs_review: !item.needs_review })
                        }
                        title="Click to mark as confirmed"
                        className="shrink-0 border border-stone-rule bg-stone-deep/60 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-muted hover:border-ink/40"
                      >
                        Pending review
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    placeholder="Optional details or scope notes..."
                    className="w-full bg-transparent text-xs text-ink-muted placeholder-ink-subtle/60 focus:text-ink focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="btn-ghost p-1 text-ink-subtle hover:text-terracotta"
                  aria-label="Remove deliverable"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
