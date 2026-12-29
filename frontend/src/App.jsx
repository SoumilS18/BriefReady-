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

export default function App() {
  const [view, setView] = useState('home');
  const [health, setHealth] = useState({
    ai_configured: null,
    max_upload_size_mb: 10,
  });
  const [brief, setBrief] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchHealth()
      .then((data) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        // Keep defaults if backend isn't running yet.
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
    } catch {
      // Ignore storage quota errors.
    }
  }, [brief]);

  const runAnalysis = async (fn) => {
    setIsLoading(true);
    setError('');
    try {
      const result = await fn();
      setBrief(result);
    } catch (err) {
      setError(err?.message || 'Something went wrong while generating the brief.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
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
                onAnalyzeText={(text) => runAnalysis(() => analyzeText(text))}
                onAnalyzeImage={(file) => runAnalysis(() => analyzeImage(file))}
                onAnalyzeDocument={(file) => runAnalysis(() => analyzeDocument(file))}
                isLoading={isLoading}
                maxUploadSizeMb={health.max_upload_size_mb || 10}
                error={error}
                onClearError={() => setError('')}
              />
            ) : (
              <BriefOutput
                brief={brief}
                onChange={setBrief}
                onReset={() => {
                  setBrief(null);
                  setError('');
                }}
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
