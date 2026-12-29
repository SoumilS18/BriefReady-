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
        if (previousMeta?.source_type === 'image' || previousMeta?.source_type === 'document') {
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
    <div className="flex min-h-screen flex-col">
      <Navbar
        view={view}
        onNavigate={(nextView) => setView(nextView)}
        aiConfigured={health.ai_configured}
      />

      <div className="flex-1">
        {view === 'home' ? (
          <HomePage onGetStarted={() => setView('workspace')} />
        ) : (
          <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                Project Brief Workspace
              </h1>
              <p className="text-sm text-slate-400">
                Paste text, upload a screenshot, or attach a PDF/DOCX to generate an
                editable, grounded project brief.
              </p>
            </div>

            {!brief ? (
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

      <footer className="border-t border-surface-border/70 py-5 text-center text-xs text-slate-500">
        BriefReady · Built for freelancers, developers, and small teams. Always review
        AI-generated briefs before quoting.
      </footer>
    </div>
  );
}
