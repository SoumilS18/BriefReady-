import { ArrowRight, Check } from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Input a client request',
    description:
      'Paste a raw email or chat thread, upload a screenshot of messages or notes, or attach a PDF or Word document.',
    meta: 'Text · Image · PDF · DOCX',
  },
  {
    number: '02',
    title: 'Analyse requirements and identify gaps',
    description:
      'Separate explicitly stated facts from vague phrasing and unstated decisions—without inventing requirements.',
    meta: 'Confirmed · Unclear · Missing',
  },
  {
    number: '03',
    title: 'Generate an actionable project brief',
    description:
      'Review and edit every line inline, check off scoped deliverables, and copy a clean brief or client questions.',
    meta: 'Editable · Ready to Share',
  },
];

export default function HomePage({ onGetStarted }) {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="border-b border-stone-rule pb-16 pt-16 sm:pb-24 sm:pt-24">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="editorial-label mb-5 text-forest">
              Editorial Requirements Studio · No login required
            </p>
            <h1 className="font-serif text-5xl leading-[1.03] tracking-tight text-ink sm:text-6xl lg:text-[4.5rem]">
              Make the brief
              <br />
              make sense.
            </h1>
          </div>

          <div className="space-y-6 lg:col-span-4 lg:pb-2">
            <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
              Turn scattered client requests into clear, structured and actionable
              project briefs.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onGetStarted}
                className="btn-primary px-6 py-3 text-sm sm:text-base"
              >
                Create a Brief
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#preview"
                className="border-b border-ink/30 pb-0.5 text-sm font-medium text-ink transition-colors hover:border-forest hover:text-forest"
              >
                See output example
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Three-Step Workflow */}
      <section id="workflow" className="border-b border-stone-rule py-16 sm:py-20">
        <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-label mb-2">Process</p>
            <h2 className="font-serif text-3xl text-ink sm:text-4xl">
              From raw message to reviewed scope
            </h2>
          </div>
          <p className="max-w-sm text-sm text-ink-muted">
            Built for freelancers, developers, and creative studios who want clarity
            before quoting or kicking off work.
          </p>
        </div>

        <div className="grid divide-y divide-stone-rule border-y border-stone-rule md:grid-cols-3 md:divide-x md:divide-y-0">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.number}
              className="flex flex-col justify-between py-8 md:px-7 md:first:pl-0 md:last:pr-0"
            >
              <div>
                <span className="font-serif text-3xl text-forest">{step.number}</span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight text-ink">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  {step.description}
                </p>
              </div>
              <p className="editorial-label mt-6 pt-4 text-[10px]">{step.meta}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Realistic Product Preview */}
      <section id="preview" className="pt-16 sm:pt-20">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-label mb-2">Workspace Preview</p>
            <h2 className="font-serif text-3xl text-ink sm:text-4xl">
              Structured to read, built to edit
            </h2>
          </div>
          <button
            type="button"
            onClick={onGetStarted}
            className="btn-secondary self-start text-xs sm:self-auto sm:text-sm"
          >
            Try with your own request
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Architectural Mock of Actual BriefReady Output */}
        <div className="editorial-panel overflow-hidden">
          {/* Preview Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-rule bg-[#FBF9F4] px-5 py-4 sm:px-8">
            <div>
              <p className="editorial-label text-[10px]">
                Source: Text · Editable Brief
              </p>
              <h3 className="mt-1 font-serif text-2xl text-ink">
                VastraHub Online Store
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="border border-stone-rule bg-stone-paper px-2.5 py-1 font-medium text-ink-muted">
                Copy Questions
              </span>
              <span className="bg-forest px-2.5 py-1 font-medium text-[#F6F3EC]">
                Copy Full Brief
              </span>
            </div>
          </div>

          <div className="grid divide-y divide-stone-rule lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left Column: Requirements & Ambiguities */}
            <div className="divide-y divide-stone-rule lg:col-span-7">
              <div className="p-5 sm:p-7">
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-lime-soft ring-1 ring-ink/30" />
                  <h4 className="editorial-label text-ink">Confirmed Requirements</h4>
                </div>
                <ul className="space-y-2.5 text-sm text-ink">
                  <li className="border-l-2 border-lime-soft bg-[#FBF9F4] py-2 pl-3 pr-3">
                    Customers browse products by category, select sizes, and add to cart.
                    <span className="mt-0.5 block text-xs italic text-ink-subtle">
                      &ldquo;browse products by category, select sizes, add to cart&rdquo;
                    </span>
                  </li>
                  <li className="border-l-2 border-lime-soft bg-[#FBF9F4] py-2 pl-3 pr-3">
                    Admin panel to add products, change prices, and manage orders.
                  </li>
                </ul>
              </div>

              <div className="p-5 sm:p-7">
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-terracotta" />
                  <h4 className="editorial-label text-ink">Unclear Requirements</h4>
                </div>
                <div className="border-l-2 border-terracotta bg-terracotta-soft/60 px-3 py-2.5 text-sm text-ink">
                  &ldquo;Modern, fast, and works well on mobile.&rdquo;
                  <span className="mt-0.5 block text-xs text-[#7C351C]">
                    Subjective phrasing—no visual references or performance benchmarks given.
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-7">
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-forest" />
                  <h4 className="editorial-label text-ink">Missing Information</h4>
                </div>
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-rule/70 pb-2.5 text-sm">
                  <span className="text-ink">
                    Preferred payment gateway (Razorpay, Cashfree, PayU)
                  </span>
                  <span className="border border-forest/30 bg-forest-soft px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-forest">
                    High
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Questions & Deliverables */}
            <div className="divide-y divide-stone-rule bg-stone-paper/60 lg:col-span-5">
              <div className="p-5 sm:p-7">
                <h4 className="editorial-label mb-3 text-ink">Clarification Questions</h4>
                <ol className="space-y-2.5 text-sm text-ink-muted">
                  <li className="flex gap-2.5">
                    <span className="font-serif text-base leading-5 text-forest">1.</span>
                    <span>
                      Which payment gateway do you prefer (e.g., Razorpay, Cashfree, or
                      PayU)?
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-serif text-base leading-5 text-forest">2.</span>
                    <span>What is the exact target date for your Diwali launch?</span>
                  </li>
                </ol>
              </div>

              <div className="p-5 sm:p-7">
                <h4 className="editorial-label mb-3 text-ink">Deliverables Checklist</h4>
                <ul className="space-y-2.5 text-sm">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center border border-ink/40 bg-lime-soft text-ink">
                      <Check className="h-3 w-3" strokeWidth={2.5} />
                    </span>
                    <span className="text-ink-muted line-through">
                      E-Commerce Customer Storefront
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 border border-stone-rule bg-[#FBF9F4]" />
                    <div>
                      <span className="font-medium text-ink">Admin Management Panel</span>
                      <span className="block text-xs text-ink-subtle">
                        Add products, update prices, manage orders.
                      </span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
