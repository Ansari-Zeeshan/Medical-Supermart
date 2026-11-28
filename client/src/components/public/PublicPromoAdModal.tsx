import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Tag,
  ArrowRight,
  Copy,
  Check,
  Clock,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { StoreOffer } from './offersStore.js';

interface PublicPromoAdModalProps {
  isOpen: boolean;
  isFadingOut: boolean;
  secondsLeft: number;
  featuredOffer: StoreOffer;
  onClose: () => void;
  onShopOffer: () => void;
}

export const PublicPromoAdModal: React.FC<PublicPromoAdModalProps> = ({
  isOpen,
  isFadingOut,
  secondsLeft,
  featuredOffer,
  onClose,
  onShopOffer
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = () => {
    void navigator.clipboard?.writeText(featuredOffer.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const progressPct = Math.max(0, Math.min(100, (secondsLeft / 15) * 100));

  return (
    <div
      className={`fixed inset-0 z-[110] flex items-center justify-center p-4 transition-all duration-500 ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Special Pharmacy Offer Advertisement"
    >
      {/* Backdrop */}
      <div aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#0B0D0C]/75 backdrop-blur-sm cursor-pointer"
      />

      {/* Advertisement Card */}
      <div
        className={`relative w-full max-w-lg rounded-[30px] overflow-hidden bg-[#141519] text-white border border-[#F4C24A]/40 shadow-2xl transition-all duration-500 ${
          isFadingOut ? 'scale-95 opacity-0 translate-y-3' : 'scale-100 opacity-100 translate-y-0 animate-in zoom-in-95'
        }`}
      >
        {/* Decorative Ambient Glows */}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#F4C24A]/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />

        {/* Top Auto-Fade Countdown Progress Bar */}
        <div className="w-full h-1 bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#F4C24A] to-emerald-400 transition-all duration-1000 ease-linear"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Manual Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close advertisement"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer z-20"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Ad Hero Body */}
        <div className="relative p-6 sm:p-8 space-y-5 z-10">
          <div className="flex items-center justify-between gap-2 pr-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4C24A] text-[#1F1F24] font-black text-[10px] uppercase tracking-wider shadow-sm">
              <Zap className="w-3 h-3 fill-current" />
              <span>Limited Time {featuredOffer.category}</span>
            </span>

            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-gray-300 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
              <Clock className="w-3 h-3 text-[#F4C24A]" />
              <span>Auto-closes in {secondsLeft}s</span>
            </span>
          </div>

          {/* Big Discount Callout */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-4 h-4" />
              <span>Mediseba Supermart Exclusive</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black font-heading tracking-tight leading-tight text-white">
              <span className="text-[#F4C24A]">{featuredOffer.discountLabel}</span>{' '}
              on Your Health &amp; Wellness Order!
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              {featuredOffer.title} — {featuredOffer.description}
            </p>
          </div>

          {/* Copyable Promo Code Box */}
          <div className="p-4 rounded-2xl bg-white/5 border border-dashed border-[#F4C24A]/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F4C24A]/20 text-[#F4C24A] flex items-center justify-center shrink-0">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-gray-400 uppercase font-bold block">
                  Apply Promo Code at Checkout
                </span>
                <span className="text-base font-black font-mono tracking-widest text-[#F4C24A]">
                  {featuredOffer.code}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

          {/* Primary CTA + Dismiss */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onShopOffer();
              }}
              className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#F4C24A]/25 active:scale-98 transition-all cursor-pointer"
            >
              <span>Claim Offer &amp; Shop Now</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto py-3.5 px-5 rounded-2xl border border-white/15 hover:bg-white/10 text-gray-300 hover:text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Maybe Later
            </button>
          </div>

          <p className="text-[10px] text-center text-gray-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Valid till {featuredOffer.validTill} • 100% Genuine DCGI Formulations</span>
          </p>
        </div>
      </div>
    </div>
  );
};
