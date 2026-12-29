import {
  ArrowRight,
  FileText,
  Image as ImageIcon,
  MessageSquareText,
  AlertTriangle,
  HelpCircle,
  CheckSquare,
  ShieldCheck,
} from 'lucide-react';

const BENEFITS = [
  {
    icon: AlertTriangle,
    title: 'Spot ambiguity before you quote',
    description:
      'Automatically separates confirmed facts from vague requests like "modern", "fast", or "simple" so nothing slips through the cracks.',
  },
  {
    icon: HelpCircle,
    title: 'Ready-to-send clarification questions',
    description:
      'Generates focused questions for every missing decision—budget, timeline, integrations, or content ownership—without inventing requirements.',
  },
  {
    icon: CheckSquare,
    title: 'Editable briefs & checklists',
    description:
      'Review, edit any line inline, check off deliverables as you scope, and copy a clean Markdown brief in one click.',
  },
];

const PREVIEW_ITEMS = [
  {
    label: 'Confirmed',
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    text: 'Showcase cakes, pastries, and seasonal specials',
  },
  {
    label: 'Unclear',
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    text: '"Keep it simple and not too expensive" — no budget defined',
  },
  {
    label: 'Question',
    color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    text: 'Do custom cake orders require online payment or just an inquiry form?',
  },
];

export default function HomePage({ onGetStarted }) {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
      {/* Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-1 text-xs font-medium text-cyan-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          No login required · Instant structured briefs
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
          Turn messy client requests into{' '}
          <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
            clear project briefs
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
          BriefReady helps freelancers, developers, and small teams convert vague emails,
          chat screenshots, PDFs, and Word docs into structured, editable scopes—while
          flagging every gap and ambiguity for human review.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onGetStarted}
            className="btn-primary w-full px-6 py-3 text-base sm:w-auto"
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Supported Inputs Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <MessageSquareText className="h-3.5 w-3.5 text-cyan-400" />
            Pasted text & emails
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ImageIcon className="h-3.5 w-3.5 text-cyan-400" />
            Chat & note screenshots
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-cyan-400" />
            PDF & DOCX files
          </span>
        </div>
      </section>

      {/* Subtle Structured Preview Card */}
      <section className="mx-auto mt-14 max-w-3xl">
        <div className="card overflow-hidden border-surface-border/90 bg-surface-panel/90 shadow-2xl shadow-black/40">
          <div className="flex items-center justify-between border-b border-surface-border px-5 py-3">
            <span className="text-xs font-medium text-slate-400">
              Example Output · Sunrise Bakes Website
            </span>
            <span className="rounded bg-surface-elevated px-2 py-0.5 text-[11px] font-medium text-slate-300">
              Structured JSON → Editable UI
            </span>
          </div>
          <div className="divide-y divide-surface-border/70">
            {PREVIEW_ITEMS.map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:gap-4"
              >
                <span
                  className={`inline-flex w-fit shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium ${item.color}`}
                >
                  {item.label}
                </span>
                <p className="text-sm text-slate-200">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three Key Benefits */}
      <section className="mt-20 grid gap-5 md:grid-cols-3">
        {BENEFITS.map(({ icon: Icon, title, description }) => (
          <div key={title} className="card p-6 transition hover:border-slate-700">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-white">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
