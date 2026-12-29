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
    <div className="flex min-h-screen flex-col bg-olive-canvas text-cream">
      <Navbar
        view={view}
        onNavigate={(nextView) => setView(nextView)}
        aiConfigured={health.ai_configured}
      />

      <div className="flex-1">
        {view === 'home' ? (
          <HomePage onGetStarted={() => setView('workspace')} />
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
                  />
                </div>

                {/* Olive Tips Card + Butter Cream Note */}
                <aside className="space-y-4 lg:col-span-4">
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

      <footer className="border-t border-olive-line/30 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-olive-muted sm:flex-row sm:px-6 lg:px-8">
          <span className="font-semibold text-cream">briefready.</span>
          <span>Always review AI-generated briefs before quoting or committing scope.</span>
        </div>
      </footer>
    </div>
  );
}
