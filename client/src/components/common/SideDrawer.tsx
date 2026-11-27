import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { gsap } from 'gsap';

export interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  width?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  width = 'w-full sm:w-[480px] lg:w-[540px]',
  children,
  footer,
  className = ''
}) => {
  const [mounted, setMounted] = useState(isOpen);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);

  // Mount when isOpen becomes true
  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      isClosingRef.current = false;
    } else if (mounted && !isClosingRef.current) {
      triggerExitAnimation();
    }
  }, [isOpen]);

  const triggerExitAnimation = () => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const tl = gsap.timeline({
      onComplete: () => {
        setMounted(false);
        isClosingRef.current = false;
        onClose();
      }
    });

    if (panelRef.current) {
      tl.to(
        panelRef.current,
        {
          xPercent: 100,
          duration: 0.28,
          ease: 'power3.in'
        },
        0
      );
    }

    if (backdropRef.current) {
      tl.to(
        backdropRef.current,
        {
          opacity: 0,
          duration: 0.24,
          ease: 'power2.in'
        },
        0
      );
    }
  };

  // Entrance animation when mounted becomes true
  useEffect(() => {
    if (mounted && panelRef.current && backdropRef.current && !isClosingRef.current) {
      document.body.style.overflow = 'hidden';

      const tl = gsap.timeline();
      tl.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.32, ease: 'power2.out' }
      );
      tl.fromTo(
        panelRef.current,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.38, ease: 'power3.out' },
        0
      );

      // Stagger child items
      const items = panelRef.current.querySelectorAll('.wharf-drawer-item');
      if (items.length > 0) {
        tl.fromTo(
          items,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.3, stagger: 0.035, ease: 'power2.out' },
          0.1
        );
      }

      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [mounted]);

  // Keyboard Escape listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mounted && !isClosingRef.current) {
        triggerExitAnimation();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mounted]);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Wharf Scrim / Backdrop */}
      <div
        ref={backdropRef}
        onClick={triggerExitAnimation}
        className="fixed inset-0 bg-[#1F1F24]/50 backdrop-blur-xs transition-colors cursor-pointer"
        aria-hidden="true"
      />

      {/* Slide-over Right Panel (Wharf #panel) */}
      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <aside
          ref={panelRef}
          style={{
            boxShadow: 'rgba(0, 0, 0, 0.45) -24px 0px 60px -25px'
          }}
          className={`${width} bg-[var(--side)] text-[var(--ink)] border-l border-[var(--hair)] flex flex-col justify-between max-w-[100vw] ${className}`}
        >
          {/* Header */}
          <div className="px-6 py-4.5 border-b border-[var(--hair)] flex items-center justify-between shrink-0 bg-[var(--side)]/95 backdrop-blur-md sticky top-0 z-10">
            <div>
              <h2 className="text-lg font-bold font-display text-[var(--ink)] tracking-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs text-[var(--muted)] mt-0.5 font-medium">
                  {subtitle}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={triggerExitAnimation}
              aria-label="Close dialog"
              className="w-8 h-8 rounded-full border border-[var(--hair)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 overscroll-contain custom-scrollbar">
            {children}
          </div>

          {/* Footer (if provided) */}
          {footer && (
            <div className="px-6 py-4 border-t border-[var(--hair)] bg-[var(--side)]/95 backdrop-blur-md shrink-0 sticky bottom-0 z-10">
              {footer}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
