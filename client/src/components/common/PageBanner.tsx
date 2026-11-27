import React from 'react';

export interface PageBannerProps {
  badgeText: string;
  badgeIcon?: React.ReactNode;
  title: string;
  breadcrumbLabel: string;
  onNavigateToHome?: () => void;
}

export const PageBanner: React.FC<PageBannerProps> = ({
  badgeText,
  badgeIcon,
  title,
  breadcrumbLabel,
  onNavigateToHome
}) => {
  return (
    <section className="relative w-full bg-[#111216] text-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-white/10 overflow-hidden">
      {/* Subtle decorative mesh background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-[#F4C24A]/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto text-center space-y-3.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F4C24A]/20 text-[#F4C24A] text-[11px] font-bold uppercase tracking-wider border border-[#F4C24A]/30">
          {badgeIcon}
          <span>{badgeText}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight font-heading text-white">
          {title}
        </h1>

        {/* Breadcrumb Navigation */}
        <nav className="flex items-center justify-center gap-2 text-xs font-semibold text-gray-400 pt-0.5">
          {onNavigateToHome ? (
            <button
              type="button"
              onClick={onNavigateToHome}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
          ) : (
            <span>Home</span>
          )}
          <span>/</span>
          <span className="text-[#F4C24A] font-bold">{breadcrumbLabel}</span>
        </nav>
      </div>
    </section>
  );
};
