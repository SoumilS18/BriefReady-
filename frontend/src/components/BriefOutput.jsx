import { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  MessageSquareQuote,
  FileWarning,
  Copy,
  Check,
  Plus,
  Trash2,
  RotateCcw,
  FileText,
  Info,
} from 'lucide-react';
import DeliverablesChecklist from './DeliverablesChecklist';
import { formatBriefAsMarkdown, formatQuestionsOnly } from '../utils/formatBrief';

const PRIORITY_STYLES = {
  high: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  low: 'border-slate-600 bg-surface-elevated text-slate-300',
};

function SectionHeader({ icon: Icon, iconColor, title, count, onAdd, addLabel }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
        <h3 className="text-base font-semibold text-white">{title}</h3>
        <span className="rounded-full border border-surface-border bg-surface-elevated px-2 py-0.5 text-xs font-medium text-slate-300">
          {count}
        </span>
      </div>
      {onAdd && (
        <button type="button" onClick={onAdd} className="btn-secondary py-1.5 text-xs">
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </button>
      )}
    </div>
  );
}

export default function BriefOutput({ brief, onChange, onReset }) {
  const [copiedType, setCopiedType] = useState(null);

  const copyText = async (content, type) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Fallback for restricted clipboard environments
      const area = document.createElement('textarea');
      area.value = content;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    }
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
    <div className="space-y-6">
      {/* Action Bar + Project Header */}
      <section className="card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-surface-border pb-5 lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="rounded-md border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 font-medium capitalize text-cyan-300">
                Source: {brief.source_metadata?.source_type || 'text'}
              </span>
              {brief.source_metadata?.filename && (
                <span className="truncate rounded-md border border-surface-border bg-surface-elevated px-2 py-0.5 text-slate-300">
                  {brief.source_metadata.filename}
                </span>
              )}
              <span className="text-slate-500">All fields are editable</span>
            </div>
            <input
              type="text"
              value={brief.project_title}
              onChange={(e) => updateField('project_title', e.target.value)}
              aria-label="Project title"
              className="w-full bg-transparent text-xl font-semibold tracking-tight text-white focus:outline-none sm:text-2xl"
            />
            <textarea
              rows={2}
              value={brief.summary}
              onChange={(e) => updateField('summary', e.target.value)}
              aria-label="Project summary"
              placeholder="Brief project summary..."
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-slate-300 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => copyText(formatQuestionsOnly(brief), 'questions')}
              className="btn-secondary text-xs sm:text-sm"
            >
              {copiedType === 'questions' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  Questions Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Questions
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => copyText(formatBriefAsMarkdown(brief), 'brief')}
              className="btn-primary text-xs sm:text-sm"
            >
              {copiedType === 'brief' ? (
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
              onClick={onReset}
              className="btn-secondary text-xs sm:text-sm"
              title="Start a new analysis"
            >
              <RotateCcw className="h-4 w-4" />
              New
            </button>
          </div>
        </div>

        {/* AI Review Notes & Extraction Warnings */}
        {(brief.ai_notes?.length > 0 || sourceWarnings.length > 0) && (
          <div className="mt-4 space-y-2">
            {sourceWarnings.map((warning, idx) => (
              <div
                key={`warn-${idx}`}
                className="flex items-start gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{warning}</span>
              </div>
            ))}
            {brief.ai_notes?.map((note, idx) => (
              <div
                key={`note-${idx}`}
                className="flex items-start gap-2 text-xs text-slate-400"
              >
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400/80" />
                <span>{note}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 1. Original Request / Extracted Content */}
      <section className="card p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FileText className="h-4.5 w-4.5 text-slate-400" />
            <h3 className="text-base font-semibold text-white">
              {brief.source_metadata?.source_type === 'image' ||
              brief.source_metadata?.source_type === 'document'
                ? 'Original Request / Extracted Content'
                : 'Original Request'}
            </h3>
          </div>
          <span className="text-xs text-slate-500">Read-only · preserved verbatim</span>
        </div>
        <div className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg border border-surface-border bg-surface-base p-4 text-sm leading-relaxed text-slate-300">
          {brief.original_request}
        </div>
      </section>

      {/* 2. Confirmed Requirements */}
      <section className="card p-5 sm:p-6">
        <SectionHeader
          icon={CheckCircle2}
          iconColor="text-emerald-400"
          title="Confirmed Requirements"
          count={brief.confirmed_requirements.length}
          addLabel="Add"
          onAdd={() =>
            updateField('confirmed_requirements', [
              ...brief.confirmed_requirements,
              { id: `req-${Date.now()}`, text: '', category: 'Scope', source_quote: '' },
            ])
          }
        />
        {brief.confirmed_requirements.length === 0 ? (
          <p className="text-sm text-slate-500">
            No requirements were stated clearly enough to mark as confirmed.
          </p>
        ) : (
          <ul className="space-y-3">
            {brief.confirmed_requirements.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-surface-border bg-surface-base p-3.5"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="text"
                    value={item.category}
                    onChange={(e) =>
                      updateListItem('confirmed_requirements', item.id, {
                        category: e.target.value,
                      })
                    }
                    className="w-24 shrink-0 rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-center text-[11px] font-medium text-emerald-300 focus:outline-none"
                    aria-label="Requirement category"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={item.text}
                      onChange={(e) =>
                        updateListItem('confirmed_requirements', item.id, {
                          text: e.target.value,
                        })
                      }
                      placeholder="Confirmed requirement..."
                      className="w-full bg-transparent text-sm text-slate-100 focus:outline-none"
                    />
                    {item.source_quote && (
                      <p className="text-xs italic text-slate-500">
                        Source: &ldquo;{item.source_quote}&rdquo;
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeListItem('confirmed_requirements', item.id)}
                    className="rounded p-1 text-slate-500 transition hover:bg-surface-elevated hover:text-rose-400"
                    aria-label="Remove requirement"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. Unclear / Ambiguous Requirements */}
      <section className="card p-5 sm:p-6">
        <SectionHeader
          icon={AlertTriangle}
          iconColor="text-amber-400"
          title="Unclear Requirements"
          count={brief.ambiguous_requirements.length}
          addLabel="Add"
          onAdd={() =>
            updateField('ambiguous_requirements', [
              ...brief.ambiguous_requirements,
              { id: `amb-${Date.now()}`, text: '', reason: '', needs_human_review: true },
            ])
          }
        />
        {brief.ambiguous_requirements.length === 0 ? (
          <p className="text-sm text-slate-500">No ambiguous statements detected.</p>
        ) : (
          <ul className="space-y-3">
            {brief.ambiguous_requirements.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-amber-500/20 bg-amber-500/[0.03] p-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1 space-y-1.5">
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
                        className="w-full flex-1 bg-transparent text-sm font-medium text-slate-100 focus:outline-none"
                      />
                      {item.needs_human_review && (
                        <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                          Human Review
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
                      className="w-full bg-transparent text-xs text-slate-400 focus:text-slate-200 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeListItem('ambiguous_requirements', item.id)}
                    className="rounded p-1 text-slate-500 transition hover:bg-surface-elevated hover:text-rose-400"
                    aria-label="Remove ambiguous item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 4. Missing Information / Decisions */}
      <section className="card p-5 sm:p-6">
        <SectionHeader
          icon={FileWarning}
          iconColor="text-rose-400"
          title="Missing Information"
          count={brief.missing_information.length}
          addLabel="Add"
          onAdd={() =>
            updateField('missing_information', [
              ...brief.missing_information,
              { id: `miss-${Date.now()}`, item: '', why_it_matters: '', priority: 'medium' },
            ])
          }
        />
        {brief.missing_information.length === 0 ? (
          <p className="text-sm text-slate-500">No missing information identified.</p>
        ) : (
          <ul className="space-y-3">
            {brief.missing_information.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-surface-border bg-surface-base p-3.5"
              >
                <div className="flex items-start gap-3">
                  <select
                    value={item.priority}
                    onChange={(e) =>
                      updateListItem('missing_information', item.id, {
                        priority: e.target.value,
                      })
                    }
                    className={`shrink-0 rounded border px-2 py-1 text-[11px] font-medium capitalize focus:outline-none ${
                      PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.medium
                    }`}
                    aria-label="Priority level"
                  >
                    <option value="high">high</option>
                    <option value="medium">medium</option>
                    <option value="low">low</option>
                  </select>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={item.item}
                      onChange={(e) =>
                        updateListItem('missing_information', item.id, {
                          item: e.target.value,
                        })
                      }
                      placeholder="Missing detail or decision..."
                      className="w-full bg-transparent text-sm font-medium text-slate-100 focus:outline-none"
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
                      className="w-full bg-transparent text-xs text-slate-400 focus:text-slate-200 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeListItem('missing_information', item.id)}
                    className="rounded p-1 text-slate-500 transition hover:bg-surface-elevated hover:text-rose-400"
                    aria-label="Remove missing item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 5. Suggested Clarification Questions */}
      <section className="card p-5 sm:p-6">
        <SectionHeader
          icon={HelpCircle}
          iconColor="text-cyan-400"
          title="Clarification Questions"
          count={brief.clarification_questions.length}
          addLabel="Add"
          onAdd={() =>
            updateField('clarification_questions', [
              ...brief.clarification_questions,
              { id: `q-${Date.now()}`, question: '', context: '', priority: 'medium' },
            ])
          }
        />
        {brief.clarification_questions.length === 0 ? (
          <p className="text-sm text-slate-500">No clarification questions generated.</p>
        ) : (
          <ol className="space-y-3">
            {brief.clarification_questions.map((item, idx) => (
              <li
                key={item.id}
                className="rounded-lg border border-surface-border bg-surface-base p-3.5"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 text-[11px] font-semibold text-cyan-300">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={item.question}
                      onChange={(e) =>
                        updateListItem('clarification_questions', item.id, {
                          question: e.target.value,
                        })
                      }
                      placeholder="Question to ask the client..."
                      className="w-full bg-transparent text-sm text-slate-100 focus:outline-none"
                    />
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MessageSquareQuote className="h-3 w-3 shrink-0" />
                      <input
                        type="text"
                        value={item.context}
                        onChange={(e) =>
                          updateListItem('clarification_questions', item.id, {
                            context: e.target.value,
                          })
                        }
                        placeholder="Context (optional)"
                        className="w-full bg-transparent text-xs text-slate-400 focus:text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeListItem('clarification_questions', item.id)}
                    className="rounded p-1 text-slate-500 transition hover:bg-surface-elevated hover:text-rose-400"
                    aria-label="Remove question"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* 6. Deliverables Checklist */}
      <DeliverablesChecklist
        deliverables={brief.deliverables}
        onChange={(next) => updateField('deliverables', next)}
      />
    </div>
  );
}
