import { ArrowLeft } from 'lucide-react';

export default function Navbar({ view, onNavigate, aiConfigured }) {
  return (
    <header className="sticky top-0 z-30 border-b border-olive-line/30 bg-olive-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          {/* Minimal vertical-bar wordmark echo */}
          <span className="inline-flex h-7 items-center gap-[3px] px-1">
            <span className="h-3.5 w-[2.5px] rounded-full bg-cream" />
            <span className="h-5 w-[2.5px] rounded-full bg-leaf" />
            <span className="h-4 w-[2.5px] rounded-full bg-cream" />
            <span className="h-5 w-[2.5px] rounded-full bg-cream" />
            <span className="h-3 w-[2.5px] rounded-full bg-leaf" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-cream">
            briefready.
          </span>
        </button>

        <nav className="flex items-center gap-3 sm:gap-5">
          {view === 'home' ? (
            <>
              <a
                href="#workflow"
                className="hidden text-sm font-medium text-olive-muted transition-colors hover:text-cream sm:inline"
              >
                Workflow
              </a>
              <a
                href="#preview"
                className="hidden text-sm font-medium text-olive-muted transition-colors hover:text-cream sm:inline"
              >
                Preview
              </a>
              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="cream-pill px-4 py-2 text-xs sm:text-sm"
              >
                Create a Brief
              </button>
            </>
          ) : (
            <>
              {aiConfigured === false && (
                <span
                  className="hidden items-center gap-2 rounded-full border border-warn/60 bg-warn-soft px-3 py-1 text-xs font-medium text-warn-ink sm:inline-flex"
                  title="Set GEMINI_API_KEY in backend/.env to enable AI analysis"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-warn" />
                  API Key Missing
                </span>
              )}
              {aiConfigured === true && (
                <span className="hidden items-center gap-2 rounded-full bg-olive-panel px-3 py-1 text-xs font-medium text-olive-muted sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-leaf" />
                  AI Ready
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
