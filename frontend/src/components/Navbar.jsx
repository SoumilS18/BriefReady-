import { ArrowLeft } from 'lucide-react';

export default function Navbar({ view, onNavigate, aiConfigured }) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-rule bg-stone-warm/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center bg-ink text-xs font-semibold tracking-tight text-lime-soft">
            BR
          </span>
          <span className="font-serif text-xl tracking-tight text-ink">
            BriefReady
          </span>
        </button>

        <nav className="flex items-center gap-5 sm:gap-7">
          {view === 'home' ? (
            <>
              <a
                href="#workflow"
                className="hidden text-sm font-medium text-ink-muted transition-colors hover:text-ink sm:inline"
              >
                Workflow
              </a>
              <a
                href="#preview"
                className="hidden text-sm font-medium text-ink-muted transition-colors hover:text-ink sm:inline"
              >
                Preview
              </a>
              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="btn-primary px-4 py-2 text-xs sm:text-sm"
              >
                Create a Brief
              </button>
            </>
          ) : (
            <>
              {aiConfigured === false && (
                <span
                  className="hidden items-center gap-2 border border-terracotta/50 bg-terracotta-soft px-2.5 py-1 text-xs font-medium text-[#7C351C] sm:inline-flex"
                  title="Set GEMINI_API_KEY in backend/.env to enable AI analysis"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                  API Key Missing
                </span>
              )}
              {aiConfigured === true && (
                <span className="hidden items-center gap-2 border border-stone-rule bg-stone-paper px-2.5 py-1 text-xs font-medium text-ink-muted sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-forest" />
                  Ready
                </span>
              )}
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="btn-secondary py-1.5 text-xs sm:text-sm"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Home
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
