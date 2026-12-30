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
  Download,
} from 'lucide-react';
import DeliverablesChecklist from './DeliverablesChecklist';
import AutoTextarea from './AutoTextarea';
import { downloadBriefDocx } from '../services/api';
import { formatBriefAsMarkdown, formatSectionAsText } from '../utils/formatBrief';

const PRIORITY_STYLES = {
  high: 'bg-warn-soft text-warn-ink',
  medium: 'bg-cream-butter text-olive-ink',
  low: 'bg-olive-card text-cream',
};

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
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  const handleDownloadDocx = async () => {
    setIsDownloading(true);
    setDownloadError('');
    try {
      await downloadBriefDocx(brief);
    } catch (err) {
      setDownloadError(err?.message || 'Could not download the Word document.');
    } finally {
      setIsDownloading(false);
    }
  };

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
  const doneCount = brief.deliverables.filter((d) => d.completed).length;

  return (
    <div className="space-y-6">
      {/* Top Stats Summary Strip */}
      <div className="olive-surface flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-6 sm:gap-8">
          <div>
            <p className="text-[11px] font-medium text-olive-muted">Confirmed</p>
            <p className="text-2xl font-semibold text-cream">
              {brief.confirmed_requirements.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-olive-muted">Unclear</p>
            <p className="text-2xl font-semibold text-warn">
              {brief.ambiguous_requirements.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-olive-muted">Missing</p>
            <p className="text-2xl font-semibold text-cream-butter">
              {brief.missing_information.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-olive-muted">Questions</p>
            <p className="text-2xl font-semibold text-cream">
              {brief.clarification_questions.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-olive-muted">Deliverables</p>
            <p className="text-2xl font-semibold text-leaf">
              {doneCount}/{brief.deliverables.length}
            </p>
          </div>
        </div>

        {/* Action Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isRegenerating || isDownloading}
            onClick={handleDownloadDocx}
            className="btn-primary text-xs sm:text-sm"
            title="Download a formatted Microsoft Word (.docx) brief"
          >
            {isDownloading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download Brief (.docx)
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isRegenerating}
            onClick={() => copyText(formatBriefAsMarkdown(brief), 'full')}
            className="btn-secondary text-xs sm:text-sm"
          >
            {copiedKey === 'full' ? (
              <>
                <Check className="h-4 w-4 text-leaf" />
                Brief Copied!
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
            >
              <Undo2 className="h-3.5 w-3.5" />
              Reset Edits
            </button>
          )}

          <button
            type="button"
            disabled={isRegenerating}
            onClick={() => setConfirmAction('clear')}
            className="btn-secondary text-xs hover:border-warn/60 hover:text-warn-soft sm:text-sm"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Inline Confirmation Banner */}
      {confirmAction && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-warn-soft px-5 py-3.5 text-sm text-warn-ink">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-warn" />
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
              className="rounded-full bg-olive-canvas px-4 py-1.5 text-xs font-semibold text-cream hover:bg-olive-panel"
            >
              {confirmAction === 'clear' ? 'Yes, Clear Brief' : 'Yes, Reset Edits'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              className="rounded-full border border-warn/40 bg-white px-4 py-1.5 text-xs font-medium text-olive-ink hover:bg-cream"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {regenerateNotice && (
        <div className="flex items-start gap-2 rounded-2xl bg-olive-card px-4 py-3 text-xs text-cream">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf" />
          <span>{regenerateNotice}</span>
        </div>
      )}

      {(error || downloadError) && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn-ink"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
            <span>{downloadError || error}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setDownloadError('');
              onClearError();
            }}
            className="rounded-full p-1 hover:bg-white/60"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Split Layout */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* LEFT OLIVE COLUMN: Confirmed, Unclear, Missing */}
        <div className="space-y-5 lg:col-span-5">
          {/* Confirmed Requirements Card */}
          <section className="olive-card p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-cream">
                  Confirmed Requirements
                </h3>
                <span className="rounded-full bg-leaf px-2 py-0.5 text-[11px] font-semibold text-olive-ink">
                  {brief.confirmed_requirements.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyText(formatSectionAsText('confirmed', brief), 'confirmed')}
                className="rounded-full bg-olive-row px-2.5 py-1 text-[11px] font-medium text-cream/90 hover:bg-leaf hover:text-olive-ink"
              >
                {copiedKey === 'confirmed' ? 'Copied' : 'Copy'}
              </button>
            </div>

            {brief.confirmed_requirements.length === 0 ? (
              <p className="text-xs text-olive-muted">
                No confirmed requirements extracted yet.
              </p>
            ) : (
              <ul className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                {brief.confirmed_requirements.map((item) => (
                  <li
                    key={item.id}
                    className="relative rounded-2xl bg-olive-row/75 p-3.5 pl-4"
                  >
                    <span className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-leaf" />
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) =>
                          updateListItem('confirmed_requirements', item.id, {
                            category: e.target.value,
                          })
                        }
                        aria-label="Requirement category"
                        className="max-w-[140px] rounded-full bg-leaf px-2.5 py-0.5 text-center text-[10px] font-semibold text-olive-ink focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeListItem('confirmed_requirements', item.id)}
                        className="rounded-full p-1 text-olive-muted/70 hover:bg-olive-deep/50 hover:text-warn"
                        aria-label="Remove requirement"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <AutoTextarea
                      value={item.text}
                      onChange={(e) =>
                        updateListItem('confirmed_requirements', item.id, {
                          text: e.target.value,
                        })
                      }
                      placeholder="Confirmed requirement..."
                      ariaLabel="Confirmed requirement"
                      className="text-sm leading-snug text-cream"
                    />
                    {item.source_quote && (
                      <p className="mt-1.5 break-words text-[11px] italic leading-relaxed text-olive-muted">
                        &ldquo;{item.source_quote}&rdquo;
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={() =>
                updateField('confirmed_requirements', [
                  ...brief.confirmed_requirements,
                  { id: `req-${Date.now()}`, text: '', category: 'Scope', source_quote: '' },
                ])
              }
              className="btn-dashed mt-4 w-full"
            >
              <Plus className="h-4 w-4" />
              Add Requirement
            </button>
          </section>

          {/* Unclear Requirements Card */}
          <section className="olive-surface p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-cream">Unclear Requirements</h3>
                <span className="rounded-full bg-warn-soft px-2 py-0.5 text-[11px] font-semibold text-warn-ink">
                  {brief.ambiguous_requirements.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyText(formatSectionAsText('unclear', brief), 'unclear')}
                className="rounded-full bg-olive-card px-2.5 py-1 text-[11px] font-medium text-cream/90 hover:bg-olive-row"
              >
                {copiedKey === 'unclear' ? 'Copied' : 'Copy'}
              </button>
            </div>

            {brief.ambiguous_requirements.length === 0 ? (
              <p className="text-xs text-olive-muted">No ambiguous statements detected.</p>
            ) : (
              <ul className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                {brief.ambiguous_requirements.map((item) => (
                  <li
                    key={item.id}
                    className="relative rounded-2xl bg-olive-card/75 p-3.5 pl-4"
                  >
                    <span className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-warn" />
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-warn-soft px-2.5 py-0.5 text-[10px] font-semibold text-warn-ink">
                        Needs review
                      </span>
                      <button
                        type="button"
                        onClick={() => removeListItem('ambiguous_requirements', item.id)}
                        className="rounded-full p-1 text-olive-muted/70 hover:bg-olive-deep/50 hover:text-warn"
                        aria-label="Remove ambiguous item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <AutoTextarea
                      value={item.text}
                      onChange={(e) =>
                        updateListItem('ambiguous_requirements', item.id, {
                          text: e.target.value,
                        })
                      }
                      placeholder="Ambiguous statement..."
                      ariaLabel="Ambiguous statement"
                      className="text-sm font-medium leading-snug text-cream"
                    />
                    {item.isNew ? (
                      <AutoTextarea
                        value={item.reason}
                        onChange={(e) =>
                          updateListItem('ambiguous_requirements', item.id, {
                            reason: e.target.value,
                          })
                        }
                        placeholder="Why this needs clarification..."
                        ariaLabel="Reason unclear"
                        className="mt-1.5 text-xs leading-relaxed text-olive-muted focus:text-cream"
                      />
                    ) : (
                      item.reason && (
                        <p className="mt-1.5 break-words text-xs leading-relaxed text-olive-muted">
                          {item.reason}
                        </p>
                      )
                    )}
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={() =>
                updateField('ambiguous_requirements', [
                  ...brief.ambiguous_requirements,
                  {
                    id: `amb-${Date.now()}`,
                    text: '',
                    reason: '',
                    needs_human_review: true,
                    isNew: true,
                  },
                ])
              }
              className="btn-dashed mt-4 w-full"
            >
              <Plus className="h-4 w-4" />
              Add Unclear Item
            </button>
          </section>

          {/* Missing Information Card */}
          <section className="olive-surface p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-cream">Missing Information</h3>
                <span className="rounded-full bg-cream-butter px-2 py-0.5 text-[11px] font-semibold text-olive-ink">
                  {brief.missing_information.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyText(formatSectionAsText('missing', brief), 'missing')}
                className="rounded-full bg-olive-card px-2.5 py-1 text-[11px] font-medium text-cream/90 hover:bg-olive-row"
              >
                {copiedKey === 'missing' ? 'Copied' : 'Copy'}
              </button>
            </div>

            {brief.missing_information.length === 0 ? (
              <p className="text-xs text-olive-muted">No missing information identified.</p>
            ) : (
              <ul className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                {brief.missing_information.map((item) => (
                  <li key={item.id} className="rounded-2xl bg-olive-card/70 p-3.5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <select
                        value={item.priority}
                        onChange={(e) =>
                          updateListItem('missing_information', item.id, {
                            priority: e.target.value,
                          })
                        }
                        aria-label="Priority level"
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize focus:outline-none ${
                          PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.medium
                        }`}
                      >
                        <option value="high">high</option>
                        <option value="medium">medium</option>
                        <option value="low">low</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => removeListItem('missing_information', item.id)}
                        className="rounded-full p-1 text-olive-muted/70 hover:bg-olive-deep/50 hover:text-warn"
                        aria-label="Remove missing item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <AutoTextarea
                      value={item.item}
                      onChange={(e) =>
                        updateListItem('missing_information', item.id, {
                          item: e.target.value,
                        })
                      }
                      placeholder="Missing detail or decision..."
                      ariaLabel="Missing detail"
                      className="text-sm font-medium leading-snug text-cream"
                    />
                    {item.isNew ? (
                      <AutoTextarea
                        value={item.why_it_matters}
                        onChange={(e) =>
                          updateListItem('missing_information', item.id, {
                            why_it_matters: e.target.value,
                          })
                        }
                        placeholder="Impact on scope or delivery..."
                        ariaLabel="Why it matters"
                        className="mt-1.5 text-xs leading-relaxed text-olive-muted focus:text-cream"
                      />
                    ) : (
                      item.why_it_matters && (
                        <p className="mt-1.5 break-words text-xs leading-relaxed text-olive-muted">
                          {item.why_it_matters}
                        </p>
                      )
                    )}
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={() =>
                updateField('missing_information', [
                  ...brief.missing_information,
                  {
                    id: `miss-${Date.now()}`,
                    item: '',
                    why_it_matters: '',
                    priority: 'medium',
                    isNew: true,
                  },
                ])
              }
              className="btn-dashed mt-4 w-full"
            >
              <Plus className="h-4 w-4" />
              Add Missing Detail
            </button>
          </section>
        </div>

        {/* RIGHT SIGNATURE WHITE PAPER SHEET + STACKED OLIVE DELIVERABLES DRAWER */}
        <div className="relative lg:col-span-7">
          <div className="pointer-events-none absolute -left-2 bottom-40 top-12 hidden w-4 rounded-l-2xl bg-leaf lg:block" />

          <div className="overflow-hidden rounded-3xl shadow-2xl shadow-black/25">
            {/* White Document Sheet */}
            <div className="bg-cream-paper p-6 text-olive-ink sm:p-8">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-leaf px-2.5 py-0.5 font-semibold capitalize text-olive-ink">
                    Source: {brief.source_metadata?.source_type || 'text'}
                  </span>
                  {brief.source_metadata?.filename && (
                    <span className="max-w-xs truncate rounded-full bg-cream px-2.5 py-0.5 text-olive-ink/75">
                      {brief.source_metadata.filename}
                    </span>
                  )}
                  {hasEdits && (
                    <span className="rounded-full bg-warn-soft px-2.5 py-0.5 font-semibold text-warn-ink">
                      Edited
                    </span>
                  )}
                </div>
                <AutoTextarea
                  value={brief.project_title}
                  onChange={(e) => updateField('project_title', e.target.value)}
                  ariaLabel="Project title"
                  className="text-2xl font-semibold tracking-tight text-olive-ink sm:text-3xl"
                />
                <AutoTextarea
                  value={brief.summary}
                  onChange={(e) => updateField('summary', e.target.value)}
                  ariaLabel="Project summary"
                  placeholder="Brief project summary..."
                  className="text-sm leading-relaxed text-olive-ink/75"
                />
              </div>

              {/* Butter-Cream Original Client Request Box (Read-Only) */}
              <div className="mt-5 rounded-2xl bg-cream-butter p-4 sm:p-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-olive-ink">
                    Original Client Request (Read-only)
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyText(formatSectionAsText('original', brief), 'original')}
                    className="rounded-full bg-cream-paper/80 px-2.5 py-0.5 text-[11px] font-medium text-olive-ink hover:bg-white"
                  >
                    {copiedKey === 'original' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="max-h-56 overflow-y-auto whitespace-pre-wrap break-words pr-1 text-xs leading-relaxed text-olive-ink/85 sm:text-sm">
                  {brief.original_request}
                </div>
              </div>

              {/* Source Warnings & AI Notes */}
              {(sourceWarnings.length > 0 || brief.ai_notes?.length > 0) && (
                <div className="mt-4 space-y-2">
                  {sourceWarnings.map((warning, idx) => (
                    <div
                      key={`warn-${idx}`}
                      className="flex items-start gap-2 rounded-xl bg-warn-soft px-3.5 py-2 text-xs text-warn-ink"
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn" />
                      <span>{warning}</span>
                    </div>
                  ))}
                  {brief.ai_notes?.map((note, idx) => (
                    <p
                      key={`note-${idx}`}
                      className="flex items-start gap-1.5 text-[11px] text-olive-ink/60"
                    >
                      <Info className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>{note}</span>
                    </p>
                  ))}
                </div>
              )}

              {/* Clarification Questions inside White Sheet */}
              <div className="mt-6 border-t border-cream-border pt-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-olive-ink">
                    Clarification Questions ({brief.clarification_questions.length})
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(formatSectionAsText('questions', brief), 'questions')
                      }
                      className="rounded-full border border-cream-border bg-cream px-3 py-1 text-xs font-medium text-olive-ink hover:bg-cream-butter"
                    >
                      {copiedKey === 'questions' ? 'Copied' : 'Copy Questions'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateField('clarification_questions', [
                          ...brief.clarification_questions,
                          {
                            id: `q-${Date.now()}`,
                            question: '',
                            context: '',
                            priority: 'medium',
                            isNew: true,
                          },
                        ])
                      }
                      className="rounded-full border border-cream-border bg-cream px-2.5 py-1 text-xs font-medium text-olive-ink hover:bg-leaf"
                      aria-label="Add question"
                    >
                      <Plus className="inline h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {brief.clarification_questions.length === 0 ? (
                  <p className="text-xs text-olive-ink/55">
                    No clarification questions generated.
                  </p>
                ) : (
                  <ol className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                    {brief.clarification_questions.map((item, idx) => (
                      <li
                        key={item.id}
                        className="flex items-start gap-3 rounded-xl bg-cream px-3.5 py-3"
                      >
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-olive-canvas text-[11px] font-semibold text-cream">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <AutoTextarea
                            value={item.question}
                            onChange={(e) =>
                              updateListItem('clarification_questions', item.id, {
                                question: e.target.value,
                              })
                            }
                            placeholder="Question to ask the client..."
                            ariaLabel="Clarification question"
                            className="text-sm leading-snug text-olive-ink"
                          />
                          {item.isNew ? (
                            <AutoTextarea
                              value={item.context}
                              onChange={(e) =>
                                updateListItem('clarification_questions', item.id, {
                                  context: e.target.value,
                                })
                              }
                              placeholder="Context (optional)"
                              ariaLabel="Question context"
                              className="text-xs leading-relaxed text-olive-ink/60 focus:text-olive-ink"
                            />
                          ) : (
                            item.context && (
                              <p className="break-words text-xs leading-relaxed text-olive-ink/60">
                                {item.context}
                              </p>
                            )
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeListItem('clarification_questions', item.id)}
                          className="shrink-0 rounded-full p-1 text-olive-ink/45 hover:bg-warn-soft hover:text-warn-ink"
                          aria-label="Remove question"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>

            {/* Stacked Olive Deliverables Drawer */}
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
