import { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  MessageSquareText,
  Upload,
  X,
  Loader2,
  AlertCircle,
  FileCheck,
  RefreshCw,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import SamplePrompts from './SamplePrompts';

const TABS = [
  { id: 'text', label: 'Paste Text', icon: MessageSquareText },
  { id: 'image', label: 'Image Upload', icon: ImageIcon },
  { id: 'document', label: 'Document Upload', icon: FileText },
];

const IMAGE_ACCEPT = '.png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp';
const DOC_ACCEPT =
  '.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp'];
const DOC_EXTENSIONS = ['pdf', 'docx'];

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function InputPanel({
  onAnalyzeText,
  onAnalyzeImage,
  onAnalyzeDocument,
  isLoading,
  maxUploadSizeMb = 10,
  error,
  onClearError,
  demoTrigger,
}) {
  const [activeTab, setActiveTab] = useState('text');
  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [localError, setLocalError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (demoTrigger?.text) {
      setActiveTab('text');
      setText(demoTrigger.text);
      setSelectedFile(null);
      setLocalError('');
      onClearError?.();
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [demoTrigger]);

  useEffect(() => {
    if (activeTab === 'image' && selectedFile) {
      const url = URL.createObjectURL(selectedFile);
      setImagePreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setImagePreviewUrl(null);
    return undefined;
  }, [activeTab, selectedFile]);

  const maxBytes = maxUploadSizeMb * 1024 * 1024;
  const displayError = localError || error;

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setSelectedFile(null);
    setLocalError('');
    onClearError?.();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validateAndSelectFile = (file, kind) => {
    setLocalError('');
    onClearError?.();
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const allowed = kind === 'image' ? IMAGE_EXTENSIONS : DOC_EXTENSIONS;

    if (!allowed.includes(ext)) {
      setSelectedFile(null);
      setLocalError(
        kind === 'image'
          ? `Unsupported file type ".${ext || 'unknown'}". Please upload a PNG, JPG, JPEG, or WEBP image.`
          : `Unsupported file type ".${ext || 'unknown'}". Please upload a PDF or DOCX document.`
      );
      return;
    }

    if (file.size === 0) {
      setSelectedFile(null);
      setLocalError('The selected file is empty. Please choose a valid file.');
      return;
    }

    if (file.size > maxBytes) {
      setSelectedFile(null);
      setLocalError(
        `File "${file.name}" is ${formatBytes(file.size)}, which exceeds the ${maxUploadSizeMb} MB limit.`
      );
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (activeTab === 'text' || isLoading) return;
    const file = e.dataTransfer.files?.[0];
    validateAndSelectFile(file, activeTab);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    onClearError?.();

    if (activeTab === 'text') {
      const trimmed = text.trim();
      if (!trimmed) {
        setLocalError('Please paste a client request before generating a brief.');
        return;
      }
      if (trimmed.length < 10) {
        setLocalError('Please paste at least 10 characters of client requirements.');
        return;
      }
      onAnalyzeText(trimmed);
    } else if (activeTab === 'image') {
      if (!selectedFile) {
        setLocalError('Please upload an image before analyzing.');
        return;
      }
      onAnalyzeImage(selectedFile);
    } else if (activeTab === 'document') {
      if (!selectedFile) {
        setLocalError('Please upload a PDF or DOCX document before analyzing.');
        return;
      }
      onAnalyzeDocument(selectedFile);
    }
  };

  return (
    <section className="olive-surface p-4 sm:p-6">
      {/* Cream Pill Method Switcher */}
      <div
        className="mb-5 flex flex-wrap gap-2 rounded-full bg-olive-deep/65 p-1.5"
        role="tablist"
        aria-label="Input methods"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={isLoading}
              onClick={() => switchTab(id)}
              className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors focus:outline-none sm:text-sm ${
                active
                  ? 'bg-cream text-olive-ink shadow-sm'
                  : 'text-olive-muted hover:text-cream'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {activeTab === 'text' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <label
                htmlFor="client-request-text"
                className="text-sm font-medium text-cream"
              >
                Client message, email, or notes
              </label>
              <span className="text-xs text-olive-muted">
                {text.length.toLocaleString()} chars
              </span>
            </div>
            <textarea
              id="client-request-text"
              rows={9}
              value={text}
              disabled={isLoading}
              onChange={(e) => {
                setText(e.target.value);
                if (localError) setLocalError('');
              }}
              placeholder="Paste an unstructured email, WhatsApp thread, meeting notes, or project description..."
              className="input-field resize-y leading-relaxed"
            />
            <SamplePrompts
              disabled={isLoading}
              onSelect={(sampleText) => {
                setText(sampleText);
                setLocalError('');
                onClearError?.();
              }}
            />
          </div>
        )}

        {(activeTab === 'image' || activeTab === 'document') && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="text-sm font-medium text-cream">
                {activeTab === 'image'
                  ? 'Upload screenshot, email capture, or handwritten note'
                  : 'Upload client requirements document'}
              </span>
              <span className="rounded-full bg-olive-card px-2.5 py-0.5 text-[11px] text-olive-muted">
                {activeTab === 'image' ? 'PNG, JPG, WEBP' : 'PDF, DOCX'} · Max{' '}
                {maxUploadSizeMb} MB
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => !isLoading && fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed px-6 py-12 text-center transition-colors ${
                isDragging
                  ? 'border-leaf bg-leaf/15'
                  : 'border-olive-muted/55 bg-olive-deep/45 hover:border-leaf hover:bg-olive-deep/65'
              } ${isLoading ? 'pointer-events-none opacity-60' : ''}`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept={activeTab === 'image' ? IMAGE_ACCEPT : DOC_ACCEPT}
                onChange={(e) => validateAndSelectFile(e.target.files?.[0], activeTab)}
              />
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-olive-card text-leaf">
                <Upload className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-cream">
                Click to choose a file or drag and drop
              </p>
              <p className="mt-1 text-xs text-olive-muted">
                {activeTab === 'image'
                  ? 'Readable text is extracted via vision AI before analysis.'
                  : 'Paragraphs, tables, and page order are extracted before analysis.'}
              </p>
            </div>

            {selectedFile && (
              <div className="rounded-2xl bg-cream-paper p-4 text-olive-ink">
                {activeTab === 'image' && imagePreviewUrl && (
                  <div className="mb-3 overflow-hidden rounded-xl border border-cream-border bg-cream">
                    <img
                      src={imagePreviewUrl}
                      alt={`Preview of ${selectedFile.name}`}
                      className="max-h-64 w-full object-contain"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileCheck className="h-4 w-4 shrink-0 text-olive-canvas" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-olive-ink">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-olive-ink/60">
                        {formatBytes(selectedFile.size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="rounded-full border border-cream-border bg-cream px-3 py-1 text-xs font-medium text-olive-ink transition-colors hover:bg-cream-butter"
                    >
                      <RefreshCw className="mr-1 inline h-3 w-3" />
                      Replace
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                        setLocalError('');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="rounded-full p-1.5 text-olive-ink/60 hover:bg-cream hover:text-olive-ink"
                      aria-label="Remove selected file"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {isLoading && (
          <div className="space-y-2 rounded-2xl bg-olive-card px-4 py-3">
            <div className="flex items-center justify-between text-xs font-medium text-cream">
              <span>
                {activeTab === 'image'
                  ? 'Reading image text and structuring brief...'
                  : activeTab === 'document'
                    ? 'Extracting document text and structuring brief...'
                    : 'Analysing requirements and flagging gaps...'}
              </span>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-leaf" />
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-olive-deep/60">
              <div className="h-full w-2/3 animate-pulse rounded-full bg-leaf" />
            </div>
          </div>
        )}

        {displayError && (
          <div
            role="alert"
            className="flex flex-wrap items-start justify-between gap-3 rounded-2xl bg-warn-soft px-4 py-3 text-sm text-warn-ink"
          >
            <div className="flex min-w-0 flex-1 items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
              <p className="leading-relaxed">{displayError}</p>
            </div>
            {!localError && error && !isLoading && (
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-olive-canvas px-3 py-1 text-xs font-medium text-cream hover:bg-olive-panel"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            )}
          </div>
        )}

        <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center">
          <p className="text-xs text-olive-muted">
            Uncertain or missing details are flagged explicitly for review.
          </p>
          <button type="submit" disabled={isLoading} className="btn-primary px-6 py-2.5">
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analysing...
              </>
            ) : (
              <>
                Generate Brief
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
