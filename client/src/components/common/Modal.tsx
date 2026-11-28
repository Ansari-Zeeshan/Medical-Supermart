import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X } from 'lucide-react';
import gsap from 'gsap';
import { Button, ButtonVariant } from './Button.js';

export type ModalMaxWidth = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: ModalMaxWidth;
  footer?: React.ReactNode;
  onConfirm?: () => void;
  confirmText?: string;
  confirmVariant?: ButtonVariant;
  cancelText?: string;
  loading?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  maxWidth = '2xl',
  footer,
  onConfirm,
  confirmText = 'Confirm',
  confirmVariant = 'brand',
  cancelText = 'Cancel',
  loading = false
}) => {
  const [isRendered, setIsRendered] = useState(isOpen);
  const isClosingRef = useRef(false);
  const hasAnimatedRef = useRef(false);
  const openTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Smooth bidirectional Exit Animation
  const animateAndClose = useCallback(() => {
    if (isClosingRef.current || loading) return;
    isClosingRef.current = true;
    hasAnimatedRef.current = false;
    openTimelineRef.current?.kill();

    const backdrop = backdropRef.current;
    const dialog = dialogRef.current;

    if (backdrop && dialog) {
      gsap.killTweensOf([backdrop, dialog]);
      const tl = gsap.timeline({
        onComplete: () => {
          setIsRendered(false);
          isClosingRef.current = false;
          onClose();
        }
      });

      tl.to(dialog, {
        opacity: 0,
        scale: 0.94,
        y: 12,
        duration: 0.22,
        ease: 'power2.in'
      }, 0);

      tl.to(backdrop, {
        opacity: 0,
        duration: 0.22,
        ease: 'power2.in'
      }, 0);
    } else {
      setIsRendered(false);
      isClosingRef.current = false;
      onClose();
    }
  }, [loading, onClose]);

  // Synchronize open state
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      isClosingRef.current = false;
    } else if (isRendered && !isClosingRef.current) {
      animateAndClose();
    }
  }, [isOpen]);

  // Smooth Entrance Animation on Mount (guarded against duplicate executions)
  useEffect(() => {
    if (isRendered && !isClosingRef.current && !hasAnimatedRef.current) {
      const backdrop = backdropRef.current;
      const dialog = dialogRef.current;

      document.body.style.overflow = 'hidden';

      if (backdrop && dialog) {
        hasAnimatedRef.current = true;
        openTimelineRef.current?.kill();
        gsap.killTweensOf([backdrop, dialog]);

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        openTimelineRef.current = tl;

        // 1. Frosted Backdrop Fade-in
        tl.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.28 },
          0
        );

        // 2. Dialog spring-like pop & lift
        tl.fromTo(
          dialog,
          { opacity: 0, scale: 0.93, y: 22 },
          { opacity: 1, scale: 1, y: 0, duration: 0.36, ease: 'back.out(1.2)', clearProps: 'transform' },
          0.04
        );

        // 3. Stagger inner items slightly for a fluid feel
        const items = dialog.querySelectorAll('.modal-stagger');
        if (items.length > 0) {
          gsap.killTweensOf(items);
          tl.fromTo(
            items,
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.24, stagger: 0.03, ease: 'power2.out', clearProps: 'transform' },
            0.12
          );
        }
      }
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isRendered]);

  // Keyboard Escape Handler
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isRendered && !loading && !isClosingRef.current) {
        animateAndClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isRendered, loading, animateAndClose]);

  if (!isRendered) return null;

  const maxWidthClass: Record<ModalMaxWidth, string> = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    full: 'max-w-[96vw]'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Frosted Dark Backdrop with Blur */}
      <div aria-hidden="true"
        ref={backdropRef}
        className="fixed inset-0 bg-black/65 dark:bg-black/80 backdrop-blur-md transition-opacity cursor-pointer"
        onClick={() => !loading && animateAndClose()}
      />

      {/* Modal Dialog Card (Wharf 24px Frosted Card) */}
      <div
        ref={dialogRef}
        className={`relative w-full ${maxWidthClass[maxWidth]} rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-2xl backdrop-blur-2xl overflow-hidden z-10 flex flex-col max-h-[92vh] will-change-transform`}
        style={{
          boxShadow: '0 30px 60px -15px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.65)'
        }}
      >
        {/* Header Bar */}
        <div className="px-6 py-4.5 sm:px-8 sm:py-5.5 border-b border-[var(--edge)] flex items-center justify-between bg-white/40 dark:bg-white/[0.02] shrink-0">
          <div className="flex items-center gap-3.5 min-w-0 pr-4">
            {icon && (
              <div className="modal-stagger w-10 h-10 rounded-2xl bg-[#F4C24A]/15 text-[#F4C24A] flex items-center justify-center shrink-0 border border-[#F4C24A]/30 shadow-xs">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="modal-stagger text-base sm:text-lg font-bold font-heading text-[var(--ink)] tracking-tight truncate">
                {title}
              </h3>
              {subtitle && (
                <p className="modal-stagger text-xs text-[var(--muted)] mt-1 font-medium truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Wharf Rounded Close Pill Button */}
          <button
            type="button"
            onClick={animateAndClose}
            disabled={loading}
            className="w-8.5 h-8.5 rounded-full border border-[var(--edge)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer shrink-0 disabled:opacity-40 hover:scale-105 active:scale-95"
            title="Close dialog (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto flex-1 text-xs sm:text-sm text-[var(--ink)]">
          {children}
        </div>

        {/* Action Footer Bar */}
        {(footer || onConfirm) && (
          <div className="px-6 py-4 sm:px-8 sm:py-5 border-t border-[var(--edge)] flex items-center justify-end gap-3 bg-white/30 dark:bg-white/[0.02] shrink-0">
            {footer ? (
              footer
            ) : (
              <>
                <Button
                  variant="secondary"
                  onClick={animateAndClose}
                  disabled={loading}
                >
                  {cancelText}
                </Button>
                {onConfirm && (
                  <Button
                    variant={confirmVariant}
                    loading={loading}
                    onClick={onConfirm}
                  >
                    {confirmText}
                  </Button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
