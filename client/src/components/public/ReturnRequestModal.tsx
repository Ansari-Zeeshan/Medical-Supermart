import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  Camera,
  X,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  ImagePlus
} from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { SelectDropdown } from '../common/SelectDropdown.js';

export const RETURN_REASONS = [
  'Damaged or broken packaging / bottle',
  'Wrong product or wrong medicine strength delivered',
  'Product expired or near-expiry (< 3 months shelf life)',
  'Missing items or incomplete pack quantity',
  'Tampered or broken safety seal',
  'Leaking liquid, syrup, or ointment tube',
  'Cold-chain / temperature-sensitive item arrived warm',
  'Batch number or label mismatch with invoice',
  'Allergic reaction / physician advised discontinuation',
  'Defective medical device / non-functional instrument',
  'Other (Specify custom reason)'
] as const;

interface ReturnRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  itemsSummary: string;
  deliveredDate: string;
  onSubmitReturn: (payload: {
    orderId: string;
    reason: string;
    photos: string[];
    notes?: string;
  }) => void;
}

export const ReturnRequestModal: React.FC<ReturnRequestModalProps> = ({
  isOpen,
  onClose,
  orderId,
  itemsSummary,
  deliveredDate,
  onSubmitReturn
}) => {
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [customReason, setCustomReason] = useState('');
  const [photos, setPhotos] = useState<{ name: string; url: string }[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setSelectedReason('');
      setCustomReason('');
      setPhotos([]);
      setError('');
    }
  }, [isOpen]);

  const isOtherSelected = selectedReason === 'Other (Specify custom reason)';

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newPhotos = files.map(file => ({
      name: file.name,
      url: URL.createObjectURL(file)
    }));

    setPhotos(prev => [...prev, ...newPhotos].slice(0, 6));
    setError('');
    e.target.value = '';
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReason) {
      setError('Please select a return reason.');
      return;
    }
    if (isOtherSelected && customReason.trim().length < 8) {
      setError('Please describe your custom return reason (minimum 8 characters).');
      return;
    }
    if (photos.length < 2) {
      setError('At least 2 clear product photos showing the defect or mismatch are mandatory.');
      return;
    }

    const finalReason = isOtherSelected ? customReason.trim() : selectedReason;
    onSubmitReturn({
      orderId,
      reason: finalReason,
      photos: photos.map(p => p.url),
      notes: isOtherSelected ? customReason.trim() : undefined
    });
    onClose();
  };

  const canSubmit =
    !!selectedReason &&
    (!isOtherSelected || customReason.trim().length >= 8) &&
    photos.length >= 2;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Raise Product Return Request"
      subtitle={`Order ${orderId} • Delivered ${deliveredDate} • 5-Day Return Policy Eligible`}
      icon={<RotateCcw className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Order & Policy Notice */}
        <div className="p-3.5 rounded-2xl bg-[#F4C24A]/10 border border-[#F4C24A]/30 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--ink)]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#86600A] dark:text-[#F4C24A]" />
              5-Day Defect &amp; Mismatch Return Guarantee
            </span>
            <span className="font-mono text-[11px] text-[#86600A] dark:text-[#F4C24A]">{orderId}</span>
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Items: <strong className="text-[var(--ink)]">{itemsSummary}</strong>
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Select Return Reason (10 Common Reasons + Other) */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-[var(--ink)] block">
            Select Reason for Return *
          </span>
          <SelectDropdown
            value={selectedReason}
            onChange={val => {
              setSelectedReason(val);
              setError('');
            }}
            placeholder="Choose from 10 common reasons or Other..."
            options={RETURN_REASONS.map(reason => ({
              value: reason,
              label: reason
            }))}
            className="w-full"
          />
        </div>

        {/* Custom Reason Textarea if "Other" is selected */}
        {isOtherSelected && (
          <div className="space-y-1.5 animate-in fade-in duration-200">
            <label htmlFor="field-returnrequestmodal-168" className="text-xs font-bold text-[var(--ink)] block">
              Custom Return Reason *
            </label>
            <textarea id="field-returnrequestmodal-168"
              rows={3}
              value={customReason}
              onChange={e => {
                setCustomReason(e.target.value);
                setError('');
              }}
              placeholder="Describe the defect, mismatch, or issue in detail..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] placeholder-[var(--muted)] focus:outline-hidden focus:border-[#F4C24A]"
            />
          </div>
        )}

        {/* 2. Mandatory Product Photos Upload (Minimum 2 Photos) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
              <span>Upload Product Photos (Minimum 2 Photos Mandatory) *</span>
            </label>
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                photos.length >= 2
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
              }`}
            >
              {photos.length} / 2 minimum uploaded {photos.length >= 2 ? '✓' : ''}
            </span>
          </div>

          <label className="border-2 border-dashed border-[var(--edge)] hover:border-[#F4C24A] rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-black/[0.02] dark:bg-white/[0.02] group">
            <ImagePlus className="w-7 h-7 text-[var(--muted)] group-hover:text-[#F4C24A] transition-colors mb-1.5" />
            <span className="text-xs font-bold text-[var(--ink)]">
              Click to Upload Product &amp; Packaging Photos
            </span>
            <span className="text-[10px] text-[var(--muted)] mt-0.5">
              Upload at least 2 clear photos (e.g., outer seal/label + defect/mismatch). Max 6 photos.
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>

          {/* Uploaded Thumbnails */}
          {photos.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-1">
              {photos.map((photo, idx) => (
                <div
                  key={`${photo.name}-${idx}`}
                  className="relative aspect-square rounded-xl overflow-hidden border border-[var(--edge)] bg-black/5 dark:bg-white/5 group"
                >
                  <img
                    src={photo.url}
                    alt={`Return proof ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(idx)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-rose-500 transition-colors cursor-pointer"
                    title="Remove photo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <span className="absolute bottom-1 left-1 px-1 py-0.2 rounded bg-black/65 text-white text-[9px] font-mono">
                    #{idx + 1}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--hair)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--edge)] text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="px-5 py-2.5 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] disabled:opacity-50 text-[#1F1F24] font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Submit Return Request</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
