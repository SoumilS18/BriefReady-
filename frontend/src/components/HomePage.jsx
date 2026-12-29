import { ArrowRight, Check } from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Input a client request',
    description:
      'Paste a raw email or chat thread, upload a screenshot, or attach a PDF or Word document.',
    tag: 'Text · Image · PDF · DOCX',
  },
  {
    number: '02',
    title: 'Analyse requirements & gaps',
    description:
      'Separate confirmed facts from vague phrasing and unstated decisions—without inventing scope.',
    tag: 'Confirmed · Unclear · Missing',
  },
  {
    number: '03',
    title: 'Generate an editable brief',
    description:
      'Edit any line inline, check off deliverables, and copy a clean Markdown brief or client questions.',
    tag: 'Editable · Ready to Share',
  },
];

export default function HomePage({ onGetStarted }) {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      {/* Hero */}
      <section className="grid items-center gap-8 pb-16 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-olive-panel px-3.5 py-1.5 text-xs font-medium text-olive-muted">
            <span className="h-2 w-2 rounded-full bg-leaf" />
            No login required · Instant structured briefs
          </span>

          <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-cream sm:text-5xl lg:text-6xl">
            Make the brief
            <br />
            <span className="text-leaf">make sense.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-olive-muted sm:text-lg">
            Turn scattered client requests into clear, structured and actionable
            project briefs—ready to review, edit, and share.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onGetStarted}
              className="btn-primary px-6 py-3 text-sm sm:text-base"
            >
              Create a Brief
              <ArrowRight className="h-4 w-4" />
            </button>
            <a href="#preview" className="btn-secondary px-5 py-3 text-sm">
              See Preview
            </a>
          </div>
        </div>

        {/* Right Highlight Card echoing the reference stat block */}
        <div className="lg:col-span-5">
          <div className="olive-surface p-5 sm:p-6">
            <div className="rounded-2xl bg-olive-card p-5">
              <p className="text-xs font-medium text-olive-muted">
                Every brief outputs
              </p>
              <div className="mt-3 grid grid-cols-3 gap-4">
                <div>
                  <p className="text-3xl font-semibold text-cream">3</p>
                  <p className="mt-0.5 text-xs text-olive-muted">Input types</p>
                </div>
                <div>
                  <p className="text-3xl font-semibold text-cream">6</p>
                  <p className="mt-0.5 text-xs text-olive-muted">Sections</p>
                </div>
                <div>
                  <p className="text-3xl font-semibold text-leaf">0</p>
                  <p className="mt-0.5 text-xs text-olive-muted">Logins</p>
                </div>
              </div>
            </div>
            <div className="mt-4 space-y-2.5 px-1 text-xs text-olive-muted">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-cream-butter" />
                <span>Verbatim source quotes preserved for every fact</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-leaf" />
                <span>Vision OCR for chat screenshots & handwritten notes</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-warn" />
                <span>Ambiguous & missing details flagged automatically</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three-Step Workflow */}
      <section id="workflow" className="pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-cream sm:text-3xl">
            How BriefReady Works
          </h2>
          <p className="text-xs text-olive-muted">Three focused steps</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {WORKFLOW_STEPS.map((step) => (
            <div key={step.number} className="olive-surface flex flex-col justify-between p-6">
              <div>
                <span className="font-mono text-xs font-bold text-leaf">
                  STEP {step.number}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-cream">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-olive-muted">
                  {step.description}
                </p>
              </div>
              <span className="mt-5 inline-flex w-fit rounded-full bg-olive-card px-3 py-1 text-[11px] font-medium text-cream/90">
                {step.tag}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Realistic Product Preview matching the layered white-sheet + olive-drawer style */}
      <section id="preview">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-semibold tracking-tight text-cream sm:text-3xl">
            Workspace Preview
          </h2>
          <button
            type="button"
            onClick={onGetStarted}
            className="cream-pill px-4 py-2 text-xs sm:text-sm"
          >
            Open Workspace
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Olive List Panel */}
          <div className="olive-card flex flex-col justify-between p-5 lg:col-span-5">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-cream">Requirements</span>
                <span className="rounded-full bg-olive-row px-3 py-1 text-[11px] text-olive-muted">
                  Editable
                </span>
              </div>
              <div className="space-y-3">
                <div className="relative rounded-2xl bg-olive-row/70 p-4 pl-5">
                  <span className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-leaf" />
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-cream">
                      Online payment & coupons
                    </p>
                    <span className="rounded-full bg-leaf px-2.5 py-0.5 text-[11px] font-semibold text-olive-ink">
                      Confirmed
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-olive-muted">
                    &ldquo;pay online with coupon code support&rdquo;
                  </p>
                </div>

                <div className="rounded-2xl bg-olive-panel/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-cream">
                      Modern & fast mobile look
                    </p>
                    <span className="rounded-full bg-warn-soft px-2.5 py-0.5 text-[11px] font-semibold text-warn-ink">
                      Unclear
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-olive-muted">
                    Subjective phrasing—no design references provided.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-dashed border-olive-muted/50 py-3 text-center text-xs font-medium text-cream/85">
              + Add Requirement
            </div>
          </div>

          {/* Right Signature White Sheet + Butter Cream Callout + Olive Drawer */}
          <div className="relative lg:col-span-7">
            {/* Leaf green accent peek tab on left edge */}
            <div className="pointer-events-none absolute -left-2 bottom-28 top-10 hidden w-4 rounded-l-2xl bg-leaf lg:block" />

            <div className="overflow-hidden rounded-3xl shadow-xl shadow-black/20">
              {/* Crisp White Paper Sheet */}
              <div className="bg-cream-paper p-6 text-olive-ink sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-olive-ink/60">
                      Project Brief
                    </p>
                    <h3 className="mt-0.5 text-2xl font-semibold tracking-tight text-olive-ink">
                      VastraHub Online Store
                    </h3>
                  </div>
                  <span className="rounded-full bg-leaf px-3 py-1 text-xs font-semibold text-olive-ink">
                    Ready to Review
                  </span>
                </div>

                {/* Butter Cream Callout */}
                <div className="mt-5 rounded-2xl bg-cream-butter p-4 text-xs leading-relaxed text-olive-ink/90">
                  <p className="font-semibold">Missing Decision (High Priority)</p>
                  <p className="mt-1">
                    Preferred payment gateway (Razorpay, Cashfree, or PayU) needed for
                    checkout integration and merchant setup.
                  </p>
                </div>
              </div>

              {/* Stacked Olive Deliverables Drawer */}
              <div className="bg-olive-panel p-5 sm:p-6">
                <p className="mb-3 text-xs font-medium text-olive-muted">
                  Deliverables Checklist
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between rounded-xl bg-olive-card/80 px-4 py-2.5">
                    <span className="flex items-center gap-2.5 text-cream">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-leaf text-olive-ink">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                      1. E-Commerce Customer Storefront
                    </span>
                    <span className="text-xs text-leaf">Done</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-olive-card/45 px-4 py-2.5">
                    <span className="flex items-center gap-2.5 text-cream/90">
                      <span className="inline-flex h-4 w-4 rounded-full border border-olive-muted/60" />
                      2. Admin Management Panel
                    </span>
                    <span className="text-xs text-olive-muted">Confirmed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
