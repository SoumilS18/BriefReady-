import { Plus, Trash2, CheckSquare, AlertTriangle, Copy, Check } from 'lucide-react';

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
    <section className="card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <CheckSquare className="h-4.5 w-4.5 text-cyan-400" />
          <h3 className="text-base font-semibold text-white">Deliverables Checklist</h3>
          <span className="rounded-full border border-surface-border bg-surface-elevated px-2.5 py-0.5 text-xs font-medium text-slate-300">
            {completedCount}/{deliverables.length} done
          </span>
        </div>
        <div className="flex items-center gap-2">
          {onCopy && (
            <button
              type="button"
              onClick={onCopy}
              className="btn-secondary py-1.5 text-xs"
              aria-label="Copy Deliverables Checklist"
            >
              {isCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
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
          <button type="button" onClick={addItem} className="btn-secondary py-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" />
            Add Deliverable
          </button>
        </div>
      </div>

      {deliverables.length === 0 ? (
        <p className="rounded-lg border border-dashed border-surface-border py-6 text-center text-sm text-slate-500">
          No deliverables yet. Click &ldquo;Add Deliverable&rdquo; to add one.
        </p>
      ) : (
        <ul className="space-y-3">
          {deliverables.map((item) => (
            <li
              key={item.id}
              className={`rounded-lg border p-3.5 transition ${
                item.completed
                  ? 'border-emerald-500/20 bg-emerald-500/5'
                  : 'border-surface-border bg-surface-base'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={Boolean(item.completed)}
                  onChange={(e) => updateItem(item.id, { completed: e.target.checked })}
                  className="mt-1 h-4 w-4 cursor-pointer rounded border-slate-600 bg-surface-elevated text-cyan-500 focus:ring-cyan-500/30"
                  aria-label={`Mark ${item.title || 'deliverable'} as complete`}
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateItem(item.id, { title: e.target.value })}
                      placeholder="Deliverable title"
                      className={`w-full flex-1 bg-transparent text-sm font-medium focus:outline-none ${
                        item.completed ? 'text-slate-400 line-through' : 'text-slate-100'
                      }`}
                    />
                    {item.needs_review && (
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(item.id, { needs_review: !item.needs_review })
                        }
                        title="Click to dismiss review flag"
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300"
                      >
                        <AlertTriangle className="h-3 w-3" />
                        Needs review
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    placeholder="Optional details or acceptance notes..."
                    className="w-full bg-transparent text-xs text-slate-400 placeholder-slate-600 focus:text-slate-200 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="rounded p-1 text-slate-500 transition hover:bg-surface-elevated hover:text-rose-400"
                  aria-label="Remove deliverable"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
