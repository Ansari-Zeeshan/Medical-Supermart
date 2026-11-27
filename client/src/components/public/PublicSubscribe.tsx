import React, { useState } from 'react';
import { Mail, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

export const PublicSubscribe: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setIsSubscribed(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="wharf-card rounded-[28px] border border-[var(--edge)] bg-gradient-to-r from-[var(--card)] via-[var(--card)] to-[#F4C24A]/10 p-8 sm:p-12 shadow-[var(--shadow)] relative overflow-hidden">
        <div className="max-w-2xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Mediseba Health Club</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)] font-heading leading-tight">
            Subscribe for New Launches, Flash Offers & Weekly Health Alerts
          </h2>

          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
            Join over 18,000+ local families. Get instant early access to new pharmaceutical launches, seasonal discount coupons, and clinical dosage guides right in your inbox.
          </p>

          {isSubscribed ? (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2.5 animate-in fade-in duration-200">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>You're subscribed! Use promo code <strong>MEDI15</strong> on your next order for 15% OFF.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2 max-w-md">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  required
                  className="w-full pl-10 pr-4 py-3 text-xs bg-[var(--card-solid)] border border-[var(--edge)] rounded-2xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A] shadow-xs"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-2xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs shadow-md shadow-[#F4C24A]/25 hover:brightness-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
              >
                <span>Subscribe</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <p className="text-[10px] text-[var(--muted)]">
            No spam guaranteed. Unsubscribe anytime with 1-click.
          </p>
        </div>
      </div>
    </div>
  );
};
