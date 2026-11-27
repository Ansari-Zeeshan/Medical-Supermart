import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
  delay?: number;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = 'top',
  className = '',
  delay = 0
}) => {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; actualPosition: 'top' | 'bottom' | 'left' | 'right' }>({
    top: 0,
    left: 0,
    actualPosition: position
  });
  const triggerRef = useRef<HTMLSpanElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateCoords = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    let actualPos = position;

    // Flip top <-> bottom if too close to viewport edge
    if (actualPos === 'top' && rect.top < 48) {
      actualPos = 'bottom';
    } else if (actualPos === 'bottom' && window.innerHeight - rect.bottom < 48) {
      actualPos = 'top';
    }

    let top = 0;
    let left = 0;

    switch (actualPos) {
      case 'bottom':
        top = rect.bottom + 8;
        left = rect.left + rect.width / 2;
        break;
      case 'left':
        top = rect.top + rect.height / 2;
        left = rect.left - 8;
        break;
      case 'right':
        top = rect.top + rect.height / 2;
        left = rect.right + 8;
        break;
      case 'top':
      default:
        top = rect.top - 8;
        left = rect.left + rect.width / 2;
        break;
    }

    setCoords({ top, left, actualPosition: actualPos });
  };

  const handleMouseEnter = () => {
    updateCoords();
    timeoutRef.current = setTimeout(() => {
      updateCoords();
      setVisible(true);
    }, delay);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setVisible(false);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const getTransformClass = () => {
    switch (coords.actualPosition) {
      case 'bottom':
        return '-translate-x-1/2';
      case 'left':
        return '-translate-x-full -translate-y-1/2';
      case 'right':
        return '-translate-y-1/2';
      case 'top':
      default:
        return '-translate-x-1/2 -translate-y-full';
    }
  };

  const tooltipBubble =
    visible && content && typeof document !== 'undefined'
      ? createPortal(
          <span
            role="tooltip"
            style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
            className={`fixed z-[99999] pointer-events-none px-3 py-1.5 rounded-xl text-xs font-sans font-medium text-[var(--ink,#fff)] bg-[var(--surface,#1E1F24)] dark:bg-[#25262F] border border-[var(--edge)] shadow-xl whitespace-nowrap animate-in fade-in zoom-in-95 duration-150 ${getTransformClass()}`}
          >
            {content}
            <span
              className={`absolute w-2 h-2 bg-[var(--surface,#1E1F24)] dark:bg-[#25262F] border-[var(--edge)] rotate-45 pointer-events-none ${
                coords.actualPosition === 'bottom'
                  ? '-top-1 left-1/2 -translate-x-1/2 border-t border-l'
                  : coords.actualPosition === 'left'
                  ? '-right-1 top-1/2 -translate-y-1/2 border-t border-r'
                  : coords.actualPosition === 'right'
                  ? '-left-1 top-1/2 -translate-y-1/2 border-b border-l'
                  : '-bottom-1 left-1/2 -translate-x-1/2 border-b border-r'
              }`}
            />
          </span>,
          document.body
        )
      : null;

  return (
    <span
      ref={triggerRef}
      className={`relative inline-flex items-center max-w-full ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
    >
      {children}
      {tooltipBubble}
    </span>
  );
};
