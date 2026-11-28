import React, { useRef, useState } from 'react';
import {
  Upload,
  Link2,
  Image as ImageIcon,
  X,
  CheckCircle2,
  AlertCircle,
  Cloud
} from 'lucide-react';
import { uploadMediaToFirebase } from '../../services/storageUpload.js';

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (newUrl: string) => void;
  placeholder?: string;
  aspectHint?: string;
  folder?: string;
}

function isFirebaseStorageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'firebasestorage.googleapis.com' ||
        parsed.hostname.endsWith('.firebasestorage.app'))
    );
  } catch {
    return false;
  }
}

function sanitizeMediaUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/') || trimmed.startsWith('data:video/')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    // Invalid URL
  }
  return '';
}

function isVideoSource(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.startsWith('data:video/') ||
    /\.(mp4|webm|ogg|mov|m4v)(\?|$|#)/i.test(lower) ||
    lower.includes('/videos%2f') ||
    lower.includes('/videos/')
  );
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label = 'Media Source',
  value,
  onChange,
  placeholder = 'https://images.unsplash.com/... or Firebase CDN URL',
  aspectHint,
  folder = 'cms'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'url' | 'upload'>(
    value.startsWith('data:') ? 'upload' : 'url'
  );
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'processing' | 'error'>('idle');
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [warningMsg, setWarningMsg] = useState('');
  const [previewError, setPreviewError] = useState(false);

  const safeValue = sanitizeMediaUrl(value);
  const isFirebaseUrl = isFirebaseStorageUrl(safeValue);
  const isVideo = isVideoSource(safeValue);

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      setUploadStatus('error');
      setErrorMsg('Please select a valid image or video file (PNG, JPG, WebP, SVG, MP4, WebM).');
      return;
    }
    setUploadStatus('processing');
    setUploadProgress(0);
    setErrorMsg('');
    setWarningMsg('');
    setPreviewError(false);

    try {
      const result = await uploadMediaToFirebase(file, folder, pct => setUploadProgress(pct));
      onChange(result.url);
      if (result.warning) {
        setWarningMsg(result.warning);
      }
      setUploadStatus('idle');
    } catch (err: any) {
      setUploadStatus('error');
      setErrorMsg(err?.message || 'Could not upload the selected file to Firebase Storage.');
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
          {label}
          {aspectHint && (
            <span className="ml-1.5 font-normal normal-case text-[10px] opacity-80">
              ({aspectHint})
            </span>
          )}
        </label>

        {/* Source Mode Switcher */}
        <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--backdrop)] border border-[var(--hair)] text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-all cursor-pointer ${
              mode === 'url'
                ? 'bg-[#F4C24A] text-[#1F1F24] font-bold shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Link2 className="w-3 h-3" />
            <span>Direct URL</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-all cursor-pointer ${
              mode === 'upload'
                ? 'bg-[#F4C24A] text-[#1F1F24] font-bold shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Upload className="w-3 h-3" />
            <span>Local Upload</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-start">
        {/* Live Thumbnail Preview (Image or Video) */}
        <div className="relative w-full sm:w-28 h-24 rounded-xl border border-[var(--hair)] bg-[var(--backdrop)] overflow-hidden shrink-0 flex items-center justify-center">
          {safeValue && !previewError ? (
            <>
              {isVideo ? (
                <video
                  src={safeValue}
                  controls
                  muted
                  className="w-full h-full object-cover"
                  onError={() => setPreviewError(true)}
                />
              ) : (
                <img
                  src={safeValue}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={() => setPreviewError(true)}
                />
              )}
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setPreviewError(false);
                  setWarningMsg('');
                }}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Remove media"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-[var(--muted)] text-[10px] gap-1 p-2 text-center">
              <ImageIcon className="w-5 h-5 opacity-50" />
              <span>{previewError ? 'Invalid URL' : 'No Media'}</span>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="flex-1 space-y-2">
          {mode === 'url' ? (
            <div className="space-y-1.5">
              <input
                type="url"
                value={value.startsWith('data:') ? '' : value}
                onChange={e => {
                  setPreviewError(false);
                  setWarningMsg('');
                  onChange(e.target.value);
                }}
                placeholder={
                  value.startsWith('data:')
                    ? 'Local fallback active — paste a URL here to replace'
                    : placeholder
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--edge)] bg-[var(--card)] text-xs text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[#F4C24A]/50 focus:border-[#F4C24A]"
              />
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] text-[var(--muted)]">
                  Paste any HTTPS image/video URL or use <strong>Local Upload</strong> to upload directly to Firebase Cloud Storage CDN.
                </p>
                {isFirebaseUrl && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0">
                    <Cloud className="w-3 h-3" />
                    Firebase CDN
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click(); } }}
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                e.preventDefault();
                void handleFileChange(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[var(--edge)] hover:border-[#F4C24A] rounded-xl p-3.5 bg-[var(--backdrop)]/60 hover:bg-[#F4C24A]/5 transition-all cursor-pointer space-y-2"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={e => {
                  void handleFileChange(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center shrink-0">
                    <Upload className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--ink)] truncate">
                      {uploadStatus === 'processing'
                        ? `Uploading to Firebase Cloud Storage... ${uploadProgress}%`
                        : 'Click to browse or drag & drop image/video'}
                    </p>
                    <p className="text-[10px] text-[var(--muted)] truncate">
                      PNG, JPG, WebP, SVG, MP4, WebM • Saved to Firebase Cloud Storage CDN
                    </p>
                  </div>
                </div>
                {uploadStatus === 'idle' && isFirebaseUrl && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0">
                    <Cloud className="w-3 h-3" />
                    Firebase CDN
                  </span>
                )}
                {uploadStatus === 'idle' && value.startsWith('data:') && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    Local Fallback
                  </span>
                )}
              </div>

              {uploadStatus === 'processing' && (
                <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#F4C24A] transition-all duration-200"
                    style={{ width: `${Math.max(8, uploadProgress)}%` }}
                  />
                </div>
              )}
            </div>
          )}

          {warningMsg && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{warningMsg}</span>
            </p>
          )}

          {uploadStatus === 'error' && errorMsg && (
            <p className="text-[11px] text-red-500 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
