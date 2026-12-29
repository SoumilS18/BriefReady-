import { useState } from 'react';
import {
  Copy,
  Check,
  Plus,
  Trash2,
  RotateCcw,
  RefreshCw,
  Info,
  Loader2,
  AlertCircle,
  Undo2,
  X,
  AlertTriangle,
} from 'lucide-react';
import DeliverablesChecklist from './DeliverablesChecklist';
import { formatBriefAsMarkdown, formatSectionAsText } from '../utils/formatBrief';

const PRIORITY_STYLES = {
  high: 'border-terracotta/50 bg-terracotta-soft text-[#7C351C]',
  medium: 'border-forest/35 bg-forest-soft text-forest',
  low: 'border-stone-rule bg-stone-deep/60 text-ink-muted',
};

function SectionHeader({
  dotClass,
  title,
  count,
  onAdd,
  addLabel,
  onCopy,
  isCopied,
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        {dotClass && <span className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} />}
        <h3 className="editorial-label text-ink">{title}</h3>
        {typeof count === 'number' && (
          <span className="border border-stone-rule bg-stone-paper px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
            {count}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="btn-ghost"
            aria-label={`Copy ${title}`}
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
        {onAdd && (
          <button type="button" onClick={onAdd} className="btn-ghost">
            <Plus className="h-3.5 w-3.5" />
            {addLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export default function BriefOutput({
  brief,
  onChange,
  onResetEdits,
  onClearBrief,
  onRegenerate,
  hasEdits,
  isRegenerating,
  canReprocessOriginalFile,
  regenerateNotice,
  error,
  onClearError,
}) {
  const [copiedKey, setCopiedKey] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // 'clear' | 'reset' | null

  const copyText = async (content, key) => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const area = document.createElement('textarea');
      area.value = content;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 2200);
  };

  const updateField = (key, value) => {
    onChange({ ...brief, [key]: value });
  };

  const updateListItem = (listKey, id, patch) => {
    updateField(
      listKey,
      brief[listKey].map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const removeListItem = (listKey, id) => {
    updateField(
      listKey,
      brief[listKey].filter((item) => item.id !== id)
    );
  };

  const sourceWarnings = brief.source_metadata?.extraction_warnings || [];

  return (
    <div className="editorial-panel overflow-hidden">
      {/* Top Action & Title Strip */}
      <div className="border-b border-stone-rule bg-[#FBF9F4] p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="border border-stone-rule bg-stone-paper px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-forest">
                Source: {brief.source_metadata?.source_type || 'text'}
              </span>
              {brief.source_metadata?.filename && (
                <span className="max-w-xs truncate border border-stone-rule bg-stone-paper px-2 py-0.5 text-[11px] text-ink-muted">
                  {brief.source_metadata.filename}
                </span>
              )}
              {hasEdits ? (
                <span className="border border-terracotta/40 bg-terracotta-soft px-2 py-0.5 text-[11px] font-medium text-[#7C351C]">
                  Edited
                </span>
              ) : (
                <span className="text-[11px] text-ink-subtle">
                  Click any text below to edit
                </span>
              )}
            </div>

            <input
              type="text"
              value={brief.project_title}
              onChange={(e) => updateField('project_title', e.target.value)}
              aria-label="Project title"
              className="w-full bg-transparent font-serif text-3xl tracking-tight text-ink focus:outline-none sm:text-4xl"
            />
            <textarea
              rows={2}
              value={brief.summary}
              onChange={(e) => updateField('summary', e.target.value)}
              aria-label="Project summary"
              placeholder="Brief project summary..."
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-ink-muted focus:text-ink focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
            <button
              type="button"
              disabled={isRegenerating}
              onClick={() => copyText(formatBriefAsMarkdown(brief), 'full')}
              className="btn-primary text-xs sm:text-sm"
            >
              {copiedKey === 'full' ? (
                <>
                  <Check className="h-4 w-4" />
                  Brief Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Full Brief
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isRegenerating}
              onClick={onRegenerate}
              className="btn-secondary text-xs sm:text-sm"
              title={
                canReprocessOriginalFile
                  ? 'Re-process the original uploaded file'
                  : brief.source_metadata?.source_type === 'image' ||
                      brief.source_metadata?.source_type === 'document'
                    ? 'Re-analyze previously extracted text (original file is not stored across refreshes)'
                    : 'Re-run AI analysis on the original request'
              }
            >
              {isRegenerating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Regenerating...
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Regenerate
                </>
              )}
            </button>

            {hasEdits && (
              <button
                type="button"
                disabled={isRegenerating}
                onClick={() => setConfirmAction('reset')}
                className="btn-secondary text-xs sm:text-sm"
                title="Discard manual edits and restore original AI output"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Reset Edits
              </button>
            )}

            <button
              type="button"
              disabled={isRegenerating}
              onClick={() => setConfirmAction('clear')}
              className="btn-secondary text-xs text-[#7C351C] hover:border-terracotta hover:bg-terracotta-soft sm:text-sm"
              title="Clear current brief and start over"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>

        {/* Inline Confirmation Banner */}
        {confirmAction && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-l-2 border-terracotta bg-terracotta-soft px-4 py-3 text-sm text-[#6E2D16]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-terracotta" />
              <span>
                {confirmAction === 'clear'
                  ? 'Clear the current brief and return to the input screen?'
                  : 'Discard all manual edits and restore the original AI output?'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const action = confirmAction;
                  setConfirmAction(null);
                  if (action === 'clear') onClearBrief();
                  if (action === 'reset') onResetEdits();
                }}
                className="bg-ink px-3 py-1.5 text-xs font-medium text-lime-soft transition-colors hover:bg-forest"
              >
                {confirmAction === 'clear' ? 'Yes, Clear Brief' : 'Yes, Reset Edits'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="border border-stone-rule bg-[#FBF9F4] px-3 py-1.5 text-xs font-medium text-ink hover:border-ink/40"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Regenerate Notice */}
        {regenerateNotice && (
          <div className="mt-4 flex items-start gap-2 border-l-2 border-forest bg-forest-soft px-3.5 py-2.5 text-xs text-forest">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{regenerateNotice}</span>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start justify-between gap-3 border-l-2 border-terracotta bg-terracotta-soft px-4 py-3 text-sm text-[#6E2D16]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={onClearError}
              className="btn-ghost p-1 text-[#6E2D16]"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Warnings & AI Notes */}
        {(sourceWarnings.length > 0 || brief.ai_notes?.length > 0) && (
          <div className="mt-4 space-y-2 border-t border-stone-rule/70 pt-4">
            {sourceWarnings.map((warning, idx) => (
              <div
                key={`warn-${idx}`}
                className="flex items-start gap-2 border-l-2 border-terracotta bg-terracotta-soft/70 px-3 py-2 text-xs text-[#6E2D16]"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta" />
                <span>{warning}</span>
              </div>
            ))}
            {brief.ai_notes?.map((note, idx) => (
              <div
                key={`note-${idx}`}
                className="flex items-start gap-2 text-xs text-ink-subtle"
              >
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                <span>{note}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Editorial Split Layout */}
      <div className="grid divide-y divide-stone-rule lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left Column: Original, Confirmed, Unclear, Missing */}
        <div className="divide-y divide-stone-rule lg:col-span-7">
          {/* 1. Original Request */}
          <section className="p-5 sm:p-7">
            <SectionHeader
              title="Original Request"
              onCopy={() => copyText(formatSectionAsText('original', brief), 'original')}
              isCopied={copiedKey === 'original'}
            />
            <p className="mb-2.5 text-xs text-ink-subtle">
              Read-only source preserved verbatim.
            </p>
            <div className="max-h-56 overflow-y-auto whitespace-pre-wrap border-l-2 border-stone-rule bg-[#FBF9F4] py-3 pl-4 pr-3 text-sm leading-relaxed text-ink-muted">
              {brief.original_request}
            </div>
          </section>

          {/* 2. Confirmed Requirements */}
          <section className="p-5 sm:p-7">
            <SectionHeader
              dotClass="bg-lime-soft ring-1 ring-ink/30"
              title="Confirmed Requirements"
              count={brief.confirmed_requirements.length}
              onCopy={() => copyText(formatSectionAsText('confirmed', brief), 'confirmed')}
              isCopied={copiedKey === 'confirmed'}
              addLabel="Add"
              onAdd={() =>
                updateField('confirmed_requirements', [
                  ...brief.confirmed_requirements,
                  {
                    id: `req-${Date.now()}`,
                    text: '',
                    category: 'Scope',
                    source_quote: '',
                  },
                ])
              }
            />
            {brief.confirmed_requirements.length === 0 ? (
              <p className="text-sm text-ink-subtle">
                No requirements were stated clearly enough to mark as confirmed.
              </p>
            ) : (
              <ul className="space-y-3">
                {brief.confirmed_requirements.map((item) => (
                  <li
                    key={item.id}
                    className="border-l-2 border-lime-soft bg-[#FBF9F4] py-2.5 pl-3.5 pr-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) =>
                          updateListItem('confirmed_requirements', item.id, {
                            category: e.target.value,
                          })
                        }
                        className="w-20 shrink-0 border border-ink/20 bg-lime-muted/60 px-1.5 py-0.5 text-center text-[10px] font-semibold uppercase tracking-wider text-ink focus:outline-none"
                        aria-label="Requirement category"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <input
                          type="text"
                          value={item.text}
                          onChange={(e) =>
                            updateListItem('confirmed_requirements', item.id, {
                              text: e.target.value,
                            })
                          }
                          placeholder="Confirmed requirement..."
                          className="w-full bg-transparent text-sm text-ink focus:outline-none"
                        />
                        {item.source_quote && (
                          <p className="text-xs italic text-ink-subtle">
                            &ldquo;{item.source_quote}&rdquo;
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeListItem('confirmed_requirements', item.id)}
                        className="btn-ghost p-1 text-ink-subtle hover:text-terracotta"
                        aria-label="Remove requirement"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 3. Unclear Requirements */}
          <section className="p-5 sm:p-7">
            <SectionHeader
              dotClass="bg-terracotta"
              title="Unclear Requirements"
              count={brief.ambiguous_requirements.length}
              onCopy={() => copyText(formatSectionAsText('unclear', brief), 'unclear')}
              isCopied={copiedKey === 'unclear'}
              addLabel="Add"
              onAdd={() =>
                updateField('ambiguous_requirements', [
                  ...brief.ambiguous_requirements,
                  {
                    id: `amb-${Date.now()}`,
                    text: '',
                    reason: '',
                    needs_human_review: true,
                  },
                ])
              }
            />
            {brief.ambiguous_requirements.length === 0 ? (
              <p className="text-sm text-ink-subtle">No ambiguous statements detected.</p>
            ) : (
              <ul className="space-y-3">
                {brief.ambiguous_requirements.map((item) => (
                  <li
                    key={item.id}
                    className="border-l-2 border-terracotta bg-terracotta-soft/50 py-2.5 pl-3.5 pr-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={item.text}
                            onChange={(e) =>
                              updateListItem('ambiguous_requirements', item.id, {
                                text: e.target.value,
                              })
                            }
                            placeholder="Ambiguous statement..."
                            className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink focus:outline-none"
                          />
                          {item.needs_human_review && (
                            <span className="border border-terracotta/40 bg-[#FBF9F4] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#7C351C]">
                              Needs review
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          value={item.reason}
                          onChange={(e) =>
                            updateListItem('ambiguous_requirements', item.id, {
                              reason: e.target.value,
                            })
                          }
                          placeholder="Why this needs clarification..."
                          className="w-full bg-transparent text-xs text-[#6E2D16] focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeListItem('ambiguous_requirements', item.id)}
                        className="btn-ghost p-1 text-ink-subtle hover:text-terracotta"
                        aria-label="Remove ambiguous item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 4. Missing Information */}
          <section className="p-5 sm:p-7">
            <SectionHeader
              dotClass="bg-forest"
              title="Missing Information"
              count={brief.missing_information.length}
              onCopy={() => copyText(formatSectionAsText('missing', brief), 'missing')}
              isCopied={copiedKey === 'missing'}
              addLabel="Add"
              onAdd={() =>
                updateField('missing_information', [
                  ...brief.missing_information,
                  {
                    id: `miss-${Date.now()}`,
                    item: '',
                    why_it_matters: '',
                    priority: 'medium',
                  },
                ])
              }
            />
            {brief.missing_information.length === 0 ? (
              <p className="text-sm text-ink-subtle">No missing information identified.</p>
            ) : (
              <ul className="divide-y divide-stone-rule/80 border-y border-stone-rule">
                {brief.missing_information.map((item) => (
                  <li key={item.id} className="py-3">
                    <div className="flex items-start gap-3">
                      <select
                        value={item.priority}
                        onChange={(e) =>
                          updateListItem('missing_information', item.id, {
                            priority: e.target.value,
                          })
                        }
                        className={`shrink-0 border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider focus:outline-none ${
                          PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.medium
                        }`}
                        aria-label="Priority level"
                      >
                        <option value="high">high</option>
                        <option value="medium">medium</option>
                        <option value="low">low</option>
                      </select>
                      <div className="min-w-0 flex-1 space-y-1">
                        <input
                          type="text"
                          value={item.item}
                          onChange={(e) =>
                            updateListItem('missing_information', item.id, {
                              item: e.target.value,
                            })
                          }
                          placeholder="Missing detail or decision..."
                          className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none"
                        />
                        <input
                          type="text"
                          value={item.why_it_matters}
                          onChange={(e) =>
                            updateListItem('missing_information', item.id, {
                              why_it_matters: e.target.value,
                            })
                          }
                          placeholder="Why this matters for scope or delivery..."
                          className="w-full bg-transparent text-xs text-ink-muted focus:text-ink focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeListItem('missing_information', item.id)}
                        className="btn-ghost p-1 text-ink-subtle hover:text-terracotta"
                        aria-label="Remove missing item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column: Clarification Questions & Deliverables Checklist */}
        <div className="divide-y divide-stone-rule bg-stone-paper/70 lg:col-span-5">
          {/* 5. Clarification Questions */}
          <section className="p-5 sm:p-7">
            <SectionHeader
              title="Clarification Questions"
              count={brief.clarification_questions.length}
              onCopy={() => copyText(formatSectionAsText('questions', brief), 'questions')}
              isCopied={copiedKey === 'questions'}
              addLabel="Add"
              onAdd={() =>
                updateField('clarification_questions', [
                  ...brief.clarification_questions,
                  { id: `q-${Date.now()}`, question: '', context: '', priority: 'medium' },
                ])
              }
            />
            {brief.clarification_questions.length === 0 ? (
              <p className="text-sm text-ink-subtle">
                No clarification questions generated.
              </p>
            ) : (
              <ol className="divide-y divide-stone-rule/80 border-y border-stone-rule">
                {brief.clarification_questions.map((item, idx) => (
                  <li key={item.id} className="py-3.5">
                    <div className="flex items-start gap-3">
                      <span className="font-serif text-base leading-5 text-forest">
                        {idx + 1}.
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <input
                          type="text"
                          value={item.question}
                          onChange={(e) =>
                            updateListItem('clarification_questions', item.id, {
                              question: e.target.value,
                            })
                          }
                          placeholder="Question to ask the client..."
                          className="w-full bg-transparent text-sm leading-snug text-ink focus:outline-none"
                        />
                        <input
                          type="text"
                          value={item.context}
                          onChange={(e) =>
                            updateListItem('clarification_questions', item.id, {
                              context: e.target.value,
                            })
                          }
                          placeholder="Context (optional)"
                          className="w-full bg-transparent text-xs text-ink-subtle focus:text-ink focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeListItem('clarification_questions', item.id)}
                        className="btn-ghost p-1 text-ink-subtle hover:text-terracotta"
                        aria-label="Remove question"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* 6. Deliverables Checklist */}
          <div className="p-5 sm:p-7">
            <DeliverablesChecklist
              deliverables={brief.deliverables}
              onChange={(next) => updateField('deliverables', next)}
              onCopy={() =>
                copyText(formatSectionAsText('deliverables', brief), 'deliverables')
              }
              isCopied={copiedKey === 'deliverables'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
