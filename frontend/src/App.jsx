import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import InputPanel from './components/InputPanel';
import BriefOutput from './components/BriefOutput';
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
  const [brief, setBrief] = useState(() => readStoredJson(STORAGE_KEY));
  const [originalBrief, setOriginalBrief] = useState(
    () => readStoredJson(ORIGINAL_STORAGE_KEY) || readStoredJson(STORAGE_KEY)
  );
  // Kept strictly in memory (never written to disk or localStorage) so Regenerate
  // can reprocess the original image/document during the current session only.
  const [lastInput, setLastInput] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState('');
  const [regenerateNotice, setRegenerateNotice] = useState('');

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
        localStorage.setItem(STORAGE_KEY, JSON.stringify(brief));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
      if (originalBrief) {
        localStorage.setItem(ORIGINAL_STORAGE_KEY, JSON.stringify(originalBrief));
      } else {
        localStorage.removeItem(ORIGINAL_STORAGE_KEY);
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
    setLastInput(null);
    setError('');
    setRegenerateNotice('');
  };

  const hasEdits =
    Boolean(brief && originalBrief) &&
    JSON.stringify(brief) !== JSON.stringify(originalBrief);

  return (
    <div className="flex min-h-screen flex-col bg-stone-warm text-ink">
      <Navbar
        view={view}
        onNavigate={(nextView) => setView(nextView)}
        aiConfigured={health.ai_configured}
      />

      <div className="flex-1">
        {view === 'home' ? (
          <HomePage onGetStarted={() => setView('workspace')} />
        ) : (
          <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <div className="mb-8 border-b border-stone-rule pb-6">
              <p className="editorial-label mb-1.5 text-forest">Workspace</p>
              <h1 className="font-serif text-3xl text-ink sm:text-4xl">
                {brief ? 'Project Brief Review' : 'New Project Brief'}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-ink-muted">
                {brief
                  ? 'Review each section below, edit inline, check off deliverables, and copy your finished brief.'
                  : 'Provide a client email, chat screenshot, PDF, or Word document to generate a structured, editable brief.'}
              </p>
            </div>

            {!brief ? (
              <div className="grid gap-8 lg:grid-cols-12">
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
                  />
                </div>

                {/* Editorial Side Guide */}
                <aside className="space-y-6 border-t border-stone-rule pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <div>
                    <p className="editorial-label mb-3 text-ink">What you will receive</p>
                    <ul className="space-y-3 text-sm text-ink-muted">
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-lime-soft ring-1 ring-ink/30" />
                        <span>
                          <strong className="font-medium text-ink">Confirmed</strong>{' '}
                          requirements backed by verbatim quotes.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-terracotta" />
                        <span>
                          <strong className="font-medium text-ink">Unclear</strong> phrasing
                          flagged for human review.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-forest" />
                        <span>
                          <strong className="font-medium text-ink">Missing</strong>{' '}
                          decisions prioritized by scope impact.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full border border-ink/40 bg-stone-paper" />
                        <span>
                          <strong className="font-medium text-ink">Questions</strong> and an
                          editable deliverables checklist.
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="border-t border-stone-rule pt-5">
                    <p className="editorial-label mb-2 text-ink">Grounding Note</p>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      BriefReady never invents features, budgets, or deadlines. Uploaded
                      files are processed in memory and are not permanently stored.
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

      <footer className="border-t border-stone-rule py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-ink-subtle sm:flex-row sm:px-6 lg:px-8">
          <span className="font-serif text-sm text-ink">BriefReady</span>
          <span>
            Editorial requirements workspace · Always verify AI-generated briefs before
            quoting.
          </span>
        </div>
      </footer>
    </div>
  );
}
