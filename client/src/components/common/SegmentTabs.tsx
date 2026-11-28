import React, { useRef, useEffect, useLayoutEffect, useState } from 'react';

export interface TabItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export type TabSize = 'xs' | 'sm' | 'md';
export type TabVariant = 'default' | 'brand';

export interface SegmentTabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (key: string) => void;
  size?: TabSize;
  variant?: TabVariant;
  className?: string;
}

export const SegmentTabs: React.FC<SegmentTabsProps> = ({
  tabs,
  activeTab,
  onChange,
  size = 'sm',
  variant = 'default',
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
  }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false
  });
  const hasRenderedRef = useRef(false);

  const sizeClasses: Record<TabSize, string> = {
    xs: 'h-7 px-3 text-xs',
    sm: 'h-8 px-3.5 text-xs',
    md: 'h-9 px-4 text-xs sm:text-sm'
  };

  const indicatorVariantClasses: Record<TabVariant, string> = {
    default: 'bg-[#1F1F24] text-white dark:bg-[#F1F0EA] dark:text-[#1F1F24] shadow-xs',
    brand: 'bg-[#F4C24A] text-[#1F1F24] shadow-md shadow-[#F4C24A]/25'
  };

  const updatePosition = () => {
    if (!containerRef.current) return;
    const activeBtn = containerRef.current.querySelector<HTMLElement>(`[data-tab-key="${activeTab}"]`);
    if (!activeBtn) return;

    setIndicatorStyle({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true
    });
  };

  useLayoutEffect(() => {
    updatePosition();
    const timer = setTimeout(() => {
      hasRenderedRef.current = true;
    }, 40);
    return () => clearTimeout(timer);
  }, [activeTab, tabs]);

  useEffect(() => {
    const handleResize = () => updatePosition();
    window.addEventListener('resize', handleResize);

    if (document.fonts?.ready) {
      void document.fonts.ready.then(updatePosition);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [activeTab]);

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center p-[3px] bg-black/5 dark:bg-white/5 rounded-full border border-[var(--hair)] shrink-0 max-w-full overflow-x-auto no-scrollbar select-none ${className}`}
    >
      {/* Hardware-Accelerated Smooth Translating Pill Indicator */}
      <div
        className={`absolute top-0 left-0 rounded-full pointer-events-none z-0 will-change-transform ${indicatorVariantClasses[variant]}`}
        style={{
          transform: `translate3d(${indicatorStyle.left}px, ${indicatorStyle.top}px, 0px)`,
          width: `${indicatorStyle.width}px`,
          height: `${indicatorStyle.height}px`,
          opacity: indicatorStyle.ready ? 1 : 0,
          transition: hasRenderedRef.current
            ? 'transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), width 0.32s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.15s ease'
            : 'opacity 0.15s ease'
        }}
      />

      {/* Tab Buttons */}
      {tabs.map(tab => {
        const isActive = activeTab === tab.key;
        return (
          <button
            key={tab.key}
            data-tab-key={tab.key}
            type="button"
            onClick={() => {
              if (tab.key !== activeTab) {
                onChange(tab.key);
              }
            }}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${sizeClasses[size]} ${
              isActive
                ? variant === 'brand'
                  ? 'text-[#1F1F24]'
                  : 'text-white dark:text-[#1F1F24]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== '' && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold leading-tight transition-colors duration-200 ${
                  isActive
                    ? variant === 'brand'
                      ? 'bg-black/15 text-[#1F1F24]'
                      : 'bg-white/20 text-white dark:bg-black/20 dark:text-[#1F1F24]'
                    : 'bg-black/10 dark:bg-white/10 text-[var(--muted)]'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
