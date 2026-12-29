import { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  MessageSquareText,
  Upload,
  X,
  Loader2,
  AlertCircle,
  Sparkles,
  FileCheck,
  RefreshCw,
  RotateCcw,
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
}) {
  const [activeTab, setActiveTab] = useState('text');
  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [localError, setLocalError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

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

  const canSubmit = !isLoading;

  return (
    <section className="card overflow-hidden">
      {/* Tab Switcher */}
      <div className="border-b border-surface-border bg-[#0d1016] px-4 pt-3 sm:px-6">
        <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Input methods">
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
                className={`relative flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition focus:outline-none ${
                  active
                    ? 'border-cyan-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-6">
        {activeTab === 'text' && (
          <div className="space-y-3">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <label htmlFor="client-request-text" className="text-sm font-medium text-slate-200">
                Client request, email, or chat messages
              </label>
              <span className="text-xs text-slate-500">{text.length.toLocaleString()} chars</span>
            </div>
            <textarea
              id="client-request-text"
              rows={8}
              value={text}
              disabled={isLoading}
              onChange={(e) => {
                setText(e.target.value);
                if (localError) setLocalError('');
              }}
              placeholder="Paste an unstructured email, WhatsApp thread, meeting notes, or rough project description..."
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
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-200">
                {activeTab === 'image'
                  ? 'Upload screenshot, email capture, or handwritten note'
                  : 'Upload client requirements document'}
              </span>
              <span className="text-xs text-slate-500">
                {activeTab === 'image' ? 'PNG, JPG, WEBP' : 'PDF, DOCX'} · Max {maxUploadSizeMb} MB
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
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition ${
                isDragging
                  ? 'border-cyan-400 bg-cyan-500/10'
                  : 'border-surface-border bg-surface-base hover:border-slate-600 hover:bg-[#0e1219]'
              } ${isLoading ? 'pointer-events-none opacity-60' : ''}`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept={activeTab === 'image' ? IMAGE_ACCEPT : DOC_ACCEPT}
                onChange={(e) => validateAndSelectFile(e.target.files?.[0], activeTab)}
              />

              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-surface-border bg-surface-elevated text-cyan-400">
                <Upload className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-slate-200">
                Click to choose a file or drag and drop
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {activeTab === 'image'
                  ? 'Readable text will be extracted using vision AI before analysis.'
                  : 'Text and tables will be extracted locally before AI analysis.'}
              </p>
            </div>

            {selectedFile && (
              <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-3.5">
                {activeTab === 'image' && imagePreviewUrl && (
                  <div className="mb-3 overflow-hidden rounded-lg border border-surface-border bg-surface-base">
                    <img
                      src={imagePreviewUrl}
                      alt={`Preview of ${selectedFile.name}`}
                      className="max-h-64 w-full object-contain"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileCheck className="h-4 w-4 shrink-0 text-cyan-400" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-100">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-400">{formatBytes(selectedFile.size)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-surface-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white disabled:opacity-50"
                    >
                      <RefreshCw className="h-3 w-3" />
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
                      className="rounded-md p-1 text-slate-400 transition hover:bg-surface-elevated hover:text-white disabled:opacity-50"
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
          <div className="space-y-2 rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-3.5 py-3">
            <div className="flex items-center justify-between text-xs text-cyan-200">
              <span className="font-medium">
                {activeTab === 'image'
                  ? 'Reading image text with vision AI, then structuring brief...'
                  : activeTab === 'document'
                    ? 'Extracting document text, then structuring brief...'
                    : 'Analyzing requirements and flagging ambiguities...'}
              </span>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-surface-elevated">
              <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
            </div>
          </div>
        )}

        {displayError && (
          <div
            role="alert"
            className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-200"
          >
            <div className="flex min-w-0 flex-1 items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <p className="leading-relaxed">{displayError}</p>
            </div>
            {!localError && error && !isLoading && (
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-rose-400/30 bg-rose-500/20 px-2.5 py-1 text-xs font-medium text-rose-100 transition hover:bg-rose-500/30"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            )}
          </div>
        )}

        <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Uncertain or missing details will be flagged explicitly for human review.
          </p>
          <button type="submit" disabled={!canSubmit} className="btn-primary px-5 py-2.5">
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {activeTab === 'text'
                  ? 'Analyzing request...'
                  : activeTab === 'image'
                    ? 'Reading image & analyzing...'
                    : 'Extracting document & analyzing...'}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Brief
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
