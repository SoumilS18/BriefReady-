import { FileCheck2, ArrowLeft, Sparkles } from 'lucide-react';

export default function Navbar({ view, onNavigate, aiConfigured }) {
  return (
    <header className="sticky top-0 z-30 border-b border-surface-border bg-[#0a0c10]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 text-slate-950 shadow-sm">
            <FileCheck2 className="h-4.5 w-4.5" strokeWidth={2.25} />
          </div>
          <span className="text-base font-semibold tracking-tight text-white">
            Brief<span className="text-cyan-400">Ready</span>
          </span>
        </button>

        <nav className="flex items-center gap-3">
          {view === 'workspace' && aiConfigured === false && (
            <span
              className="hidden items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300 sm:inline-flex"
              title="Set GEMINI_API_KEY in backend/.env to enable AI analysis"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              API Key Required
            </span>
          )}
          {view === 'workspace' && aiConfigured === true && (
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              AI Ready
            </span>
          )}

          {view === 'home' ? (
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="btn-primary py-2 text-xs sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Open Workspace
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="btn-secondary py-1.5 text-xs sm:text-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
