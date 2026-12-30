import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import InputPanel from './components/InputPanel';
import BriefOutput from './components/BriefOutput';
import LegalPage from './components/LegalPage';
import { DEMO_CASE_TEXT } from './components/SamplePrompts';
import {
  analyzeDocument,
  analyzeImage,
  analyzeText,
  fetchHealth,
} from './services/api';

const STORAGE_KEY = 'briefready_latest_brief_v1';
const ORIGINAL_STORAGE_KEY = 'briefready_original_brief_v1';

function readStoredJson(key) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [view, setView] = useState('home');
  const [health, setHealth] = useState({
    ai_configured: null,
    max_upload_size_mb: 10,
  });
  const [brief, setBrief] = useState(null);
  const [originalBrief, setOriginalBrief] = useState(null);
  const [savedBrief, setSavedBrief] = useState(() => readStoredJson(STORAGE_KEY));
  const [savedOriginalBrief, setSavedOriginalBrief] = useState(
    () => readStoredJson(ORIGINAL_STORAGE_KEY) || readStoredJson(STORAGE_KEY)
  );
  const [lastInput, setLastInput] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState('');
  const [regenerateNotice, setRegenerateNotice] = useState('');
  const [demoTrigger, setDemoTrigger] = useState(null);

  useEffect(() => {
    let active = true;
    fetchHealth()
      .then((data) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        // Keep defaults if backend isn't reachable yet.
      });
    return () => {
      active = false;
    };
  }, [view]);

  useEffect(() => {
    try {
      if (brief) {
        setSavedBrief(brief);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(brief));
      }
      if (originalBrief) {
        setSavedOriginalBrief(originalBrief);
        localStorage.setItem(ORIGINAL_STORAGE_KEY, JSON.stringify(originalBrief));
      }
    } catch {
      // Ignore storage quota errors.
    }
  }, [brief, originalBrief]);

  const runAnalysis = async (fn, inputRef) => {
    setIsLoading(true);
    setError('');
    setRegenerateNotice('');
    try {
      const result = await fn();
      setBrief(result);
      setOriginalBrief(result);
      setLastInput(inputRef);
    } catch (err) {
      setError(err?.message || 'Something went wrong while generating the brief.');
    } finally {
      setIsLoading(false);
    }
  };

  const canReprocessOriginalFile =
    lastInput?.type === 'image' || lastInput?.type === 'document';

  const handleRegenerate = async () => {
    if (!brief?.original_request) return;
    setIsRegenerating(true);
    setError('');
    setRegenerateNotice('');
    try {
      if (lastInput?.type === 'image' && lastInput.file) {
        const result = await analyzeImage(lastInput.file);
        setBrief(result);
        setOriginalBrief(result);
        setRegenerateNotice('Regenerated from the original uploaded image.');
      } else if (lastInput?.type === 'document' && lastInput.file) {
        const result = await analyzeDocument(lastInput.file);
        setBrief(result);
        setOriginalBrief(result);
        setRegenerateNotice('Regenerated from the original uploaded document.');
      } else {
        const previousMeta = brief.source_metadata;
        const result = await analyzeText(brief.original_request);
        const merged = {
          ...result,
          source_metadata: previousMeta || result.source_metadata,
        };
        setBrief(merged);
        setOriginalBrief(merged);
        if (
          previousMeta?.source_type === 'image' ||
          previousMeta?.source_type === 'document'
        ) {
          setRegenerateNotice(
            'Regenerated using previously extracted text (original file is not stored across page refreshes).'
          );
        }
      }
    } catch (err) {
      setError(err?.message || 'Could not regenerate the brief. Please try again.');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleResetEdits = () => {
    if (originalBrief) {
      setBrief(structuredClone(originalBrief));
      setError('');
    }
  };

  const handleClearBrief = () => {
    setBrief(null);
    setOriginalBrief(null);
    setSavedBrief(null);
    setSavedOriginalBrief(null);
    setLastInput(null);
    setError('');
    setRegenerateNotice('');
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ORIGINAL_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleResumeLastBrief = () => {
    if (!savedBrief) return;
    setBrief(savedBrief);
    setOriginalBrief(savedOriginalBrief || savedBrief);
    setError('');
    setRegenerateNotice('');
  };

  const hasEdits =
    Boolean(brief && originalBrief) &&
    JSON.stringify(brief) !== JSON.stringify(originalBrief);

  const navigateTo = (nextView) => {
    if (nextView === 'workspace' && view === 'home') {
      // Opening "Create a Brief" from Home starts clean; previous brief stays resumable.
      setBrief(null);
      setOriginalBrief(null);
      setLastInput(null);
      setError('');
      setRegenerateNotice('');
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-olive-canvas text-cream">
      <Navbar
        view={view}
        onNavigate={navigateTo}
        aiConfigured={health.ai_configured}
      />

      <div className="flex-1">
        {view === 'home' ? (
          <HomePage onGetStarted={() => navigateTo('workspace')} />
        ) : view === 'privacy' || view === 'terms' ? (
          <LegalPage
            type={view}
            onBack={() => navigateTo('home')}
            onSwitch={(nextType) => navigateTo(nextType)}
            onOpenWorkspace={() => navigateTo('workspace')}
          />
        ) : (
          <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-cream sm:text-3xl">
                  {brief ? 'Review Your ' : 'Create Your '}
                  <span className="text-leaf">Project Brief</span>
                </h1>
                <p className="mt-1 text-sm text-olive-muted">
                  {brief
                    ? 'Edit any requirement, check off deliverables, and copy your finished brief.'
                    : 'Paste text, upload a screenshot, or attach a PDF/DOCX to get started.'}
                </p>
              </div>
              {!brief && savedBrief && (
                <button
                  type="button"
                  onClick={handleResumeLastBrief}
                  className="btn-secondary text-xs sm:text-sm"
                  title={`Resume "${savedBrief.project_title || 'Previous brief'}"`}
                >
                  Resume last brief
                </button>
              )}
            </div>

            {!brief ? (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <InputPanel
                    onAnalyzeText={(text) =>
                      runAnalysis(() => analyzeText(text), { type: 'text' })
                    }
                    onAnalyzeImage={(file) =>
                      runAnalysis(() => analyzeImage(file), { type: 'image', file })
                    }
                    onAnalyzeDocument={(file) =>
                      runAnalysis(() => analyzeDocument(file), { type: 'document', file })
                    }
                    isLoading={isLoading}
                    maxUploadSizeMb={health.max_upload_size_mb || 10}
                    error={error}
                    onClearError={() => setError('')}
                    demoTrigger={demoTrigger}
                  />
                </div>

                {/* Demo Case + Olive Tips Card + Butter Cream Note */}
                <aside className="space-y-4 lg:col-span-4">
                  {/* Demo Case Loader (High-contrast cream card so it stands out immediately) */}
                  <div className="rounded-3xl bg-cream-paper p-5 text-olive-ink shadow-lg shadow-black/20">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-olive-ink">Try a Demo Case</p>
                      <span className="rounded-full bg-cream-butter px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-olive-ink">
                        Quick Demo
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-olive-ink/75">
                      Load a realistic, incomplete client email with confirmed features,
                      vague wording, and missing decisions to see BriefReady in action.
                    </p>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        setDemoTrigger({ id: Date.now(), text: DEMO_CASE_TEXT });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="btn-primary mt-4 w-full text-xs sm:text-sm"
                    >
                      Load Demo Case
                    </button>
                  </div>

                  <div className="olive-surface p-5">
                    <p className="text-sm font-semibold text-cream">What gets extracted</p>
                    <ul className="mt-4 space-y-3 text-xs text-olive-muted">
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-leaf" />
                        <span>
                          <strong className="font-medium text-cream">Confirmed</strong>{' '}
                          requirements with verbatim quotes
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-warn" />
                        <span>
                          <strong className="font-medium text-cream">Unclear</strong>{' '}
                          statements flagged for review
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cream-butter" />
                        <span>
                          <strong className="font-medium text-cream">Missing</strong>{' '}
                          decisions prioritized by impact
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cream" />
                        <span>
                          <strong className="font-medium text-cream">Questions</strong>{' '}
                          and checkable deliverables
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-3xl bg-cream-butter p-5 text-olive-ink">
                    <p className="text-sm font-semibold">Grounded by design</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-olive-ink/85">
                      BriefReady never invents features, budgets, or deadlines. Uploaded
                      files are processed in memory and not permanently stored.
                    </p>
                  </div>
                </aside>
              </div>
            ) : (
              <BriefOutput
                brief={brief}
                onChange={setBrief}
                onResetEdits={handleResetEdits}
                onClearBrief={handleClearBrief}
                onRegenerate={handleRegenerate}
                hasEdits={hasEdits}
                isRegenerating={isRegenerating}
                canReprocessOriginalFile={canReprocessOriginalFile}
                regenerateNotice={regenerateNotice}
                error={error}
                onClearError={() => setError('')}
              />
            )}
          </main>
        )}
      </div>

      <footer className="border-t border-olive-line/30 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-olive-muted sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-cream">briefready.</span>
            <span className="hidden text-olive-line sm:inline">·</span>
            <span className="hidden sm:inline">
              Always review AI-generated briefs before quoting.
            </span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo('privacy')}
              className={`transition-colors hover:text-cream ${
                view === 'privacy' ? 'font-medium text-leaf' : ''
              }`}
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigateTo('terms')}
              className={`transition-colors hover:text-cream ${
                view === 'terms' ? 'font-medium text-leaf' : ''
              }`}
            >
              Terms of Service
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
