import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

export type SearchInputSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * Reusable debounce hook with distinct-value protection (distinctUntilChanged).
 * Default debounce time is 100ms; trims strings so trailing spaces don't re-trigger searches.
 */
export function useDebouncedValue<T>(value: T, delayMs: number = 100): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(() =>
    typeof value === 'string' ? (value.trim() as unknown as T) : value
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue((prev) => {
        const nextVal = typeof value === 'string' ? (value.trim() as unknown as T) : value;
        const prevVal = typeof prev === 'string' ? (prev.trim() as unknown as T) : prev;
        return prevVal === nextVal ? prev : nextVal;
      });
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}

export interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDebouncedChange?: (debouncedValue: string) => void;
  debounceMs?: number;
  distinctOnly?: boolean;
  onClear?: () => void;
  placeholder?: string;
  shortcut?: string;
  size?: SearchInputSize;
  className?: string;
  containerClassName?: string;
  icon?: React.ReactNode;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  onDebouncedChange,
  debounceMs = 100,
  distinctOnly = true,
  onClear,
  placeholder = 'Search...',
  shortcut,
  size = 'md',
  className = '',
  containerClassName = '',
  icon,
  disabled = false,
  ...props
}) => {
  const latestCallbackRef = useRef(onDebouncedChange);
  const lastEmittedRef = useRef<string>(String(value ?? '').trim());
  const isFirstMountRef = useRef(true);

  useEffect(() => {
    latestCallbackRef.current = onDebouncedChange;
  }, [onDebouncedChange]);

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      if (!latestCallbackRef.current) return;
      const normalized = String(value ?? '').trim();
      if (distinctOnly && normalized === lastEmittedRef.current) {
        return;
      }
      lastEmittedRef.current = normalized;
      latestCallbackRef.current(normalized);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [value, debounceMs, distinctOnly]);

  const sizeClasses: Record<SearchInputSize, { input: string; icon: string; shortcut: string }> = {
    xs: {
      input: 'h-8 pl-8 pr-7 text-xs',
      icon: 'w-3.5 h-3.5 left-2.5',
      shortcut: 'right-2 text-[10px]'
    },
    sm: {
      input: 'h-9 pl-9 pr-8 text-xs',
      icon: 'w-3.5 h-3.5 left-3',
      shortcut: 'right-2.5 text-[10px]'
    },
    md: {
      input: 'h-10 pl-9 pr-10 text-xs sm:text-sm',
      icon: 'w-4 h-4 left-3',
      shortcut: 'right-3 text-[10px]'
    },
    lg: {
      input: 'h-11 pl-11 pr-12 text-sm sm:text-base',
      icon: 'w-4.5 h-4.5 left-3.5',
      shortcut: 'right-3.5 text-xs'
    }
  };

  const currentSize = sizeClasses[size];

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      const fakeEvent = {
        target: { value: '' }
      } as React.ChangeEvent<HTMLInputElement>;
      onChange(fakeEvent);
    }
  };

  return (
    <div
      className={`relative flex items-center w-full shrink-0 ${containerClassName}`}
    >
      {/* Centered Left Search Icon */}
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--muted)]">
        {icon || <Search className={currentSize.icon} />}
      </div>

      {/* Input */}
      <input
        type="text"
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        className={`w-full bg-black/[0.03] dark:bg-white/5 border border-slate-300/80 dark:border-white/15 rounded-2xl text-[var(--ink)] placeholder-[var(--muted)] hover:border-[#F4C24A] focus:outline-hidden focus:border-[#F4C24A] focus:bg-white dark:focus:bg-white/10 shadow-2xs transition-all disabled:opacity-50 ${currentSize.input} ${
          shortcut && !value ? 'pr-14' : ''
        } ${className}`}
        {...props}
      />

      {/* Right Controls: Clear button or Shortcut Badge */}
      <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center gap-1">
        {value ? (
          <button
            type="button"
            onClick={handleClear}
            className="p-1 rounded-full text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : shortcut ? (
          <kbd
            className={`hidden sm:inline-block px-1.5 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-[var(--muted)] font-mono pointer-events-none ${currentSize.shortcut}`}
          >
            {shortcut}
          </kbd>
        ) : null}
      </div>
    </div>
  );
};
