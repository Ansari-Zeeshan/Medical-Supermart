import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export type DropdownSize = 'xs' | 'sm' | 'md' | 'lg';

export interface SelectDropdownProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  icon?: React.ReactNode;
  align?: 'left' | 'right';
  size?: DropdownSize;
  disabled?: boolean;
  searchable?: boolean;
  minWidth?: string;
}

export const SelectDropdown: React.FC<SelectDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select option...',
  className = '',
  icon,
  align = 'right',
  size = 'md',
  disabled = false,
  searchable,
  minWidth = '190px'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top?: number; bottom?: number; left?: number; right?: number; width: number }>({
    width: 190
  });
  const [searchFilter, setSearchFilter] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find(o => o.value === value);

  const updateMenuPosition = () => {
    if (!dropdownRef.current) return;
    const rect = dropdownRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const shouldOpenUpward = spaceBelow < 260 && rect.top > 260;
    setOpenUpward(shouldOpenUpward);

    const parsedMinWidth = Number.parseInt(minWidth, 10) || 190;
    const targetWidth = Math.max(rect.width, parsedMinWidth);

    const pos: { top?: number; bottom?: number; left?: number; right?: number; width: number } = {
      width: targetWidth
    };

    if (shouldOpenUpward) {
      pos.bottom = window.innerHeight - rect.top + 6;
    } else {
      pos.top = rect.bottom + 6;
    }

    if (align === 'right') {
      pos.right = Math.max(8, window.innerWidth - rect.right);
    } else {
      pos.left = Math.max(8, Math.min(rect.left, window.innerWidth - targetWidth - 8));
    }

    setMenuPos(pos);
  };

  // Automatically detect if menu should pop upwards if close to window bottom
  const handleToggle = () => {
    if (!isOpen) {
      updateMenuPosition();
    }
    setIsOpen(!isOpen);
  };

  // Automatically enable search if options > 8 and not explicitly disabled
  const showSearch = searchable !== undefined ? searchable : options.length > 8;

  const filteredOptions = useMemo(() => {
    if (!searchFilter.trim()) return options;
    const q = searchFilter.toLowerCase();
    return options.filter(o => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q));
  }, [options, searchFilter]);

  // Focus search input when opened and reposition on scroll/resize
  useEffect(() => {
    if (isOpen) {
      updateMenuPosition();
      if (showSearch && searchInputRef.current) {
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
      const handleReposition = () => updateMenuPosition();
      window.addEventListener('resize', handleReposition);
      window.addEventListener('scroll', handleReposition, true);
      return () => {
        window.removeEventListener('resize', handleReposition);
        window.removeEventListener('scroll', handleReposition, true);
      };
    } else {
      setSearchFilter('');
    }
  }, [isOpen, showSearch]);

  // Close on outside click (check both trigger container and portal menu)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = dropdownRef.current?.contains(target);
      const inMenu = menuRef.current?.contains(target);
      if (!inTrigger && !inMenu) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const sizeClasses: Record<DropdownSize, string> = {
    xs: 'h-8 px-2.5 text-xs',
    sm: 'h-9 px-3.5 text-xs',
    md: 'h-10 px-4 text-xs sm:text-sm',
    lg: 'h-11 px-4.5 text-sm sm:text-base'
  };

  const menuContent =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: menuPos.top !== undefined ? `${menuPos.top}px` : undefined,
              bottom: menuPos.bottom !== undefined ? `${menuPos.bottom}px` : undefined,
              left: menuPos.left !== undefined ? `${menuPos.left}px` : undefined,
              right: menuPos.right !== undefined ? `${menuPos.right}px` : undefined,
              minWidth: `${menuPos.width}px`
            }}
            className={`z-[99999] py-1.5 rounded-2xl bg-white dark:bg-[#1B1C25] border border-slate-200 dark:border-white/15 shadow-2xl shadow-slate-900/15 dark:shadow-black/60 animate-in fade-in zoom-in-95 duration-150 ${
              align === 'right'
                ? (openUpward ? 'origin-bottom-right' : 'origin-top-right')
                : (openUpward ? 'origin-bottom-left' : 'origin-top-left')
            }`}
          >
            {/* Quick Search inside Dropdown if long list */}
            {showSearch && (
              <div className="p-2 border-b border-slate-200 dark:border-white/10 mb-1">
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 text-[var(--muted)] pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchFilter}
                    onChange={e => setSearchFilter(e.target.value)}
                    placeholder="Filter options..."
                    className="w-full pl-8 pr-2 py-1 text-xs bg-black/[0.03] dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-[var(--ink)] placeholder-[var(--muted)] focus:outline-hidden"
                  />
                </div>
              </div>
            )}

            <div className="max-h-60 overflow-y-auto custom-scrollbar px-1 space-y-0.5">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-2 text-xs text-center text-[var(--muted)]">
                  No matches found
                </div>
              ) : (
                filteredOptions.map(option => {
                  const isSelected = option.value === value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        onChange(option.value);
                        setIsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-xl text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] font-extrabold'
                          : 'text-slate-800 dark:text-slate-200 hover:text-black dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        {option.icon && <span className="shrink-0">{option.icon}</span>}
                        <span className="truncate">{option.label}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        {option.badge !== undefined && (
                          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-black/5 dark:bg-white/10 text-[var(--muted)]">
                            {option.badge}
                          </span>
                        )}
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  const isFullWidth = className.includes('w-full');

  return (
    <div
      ref={dropdownRef}
      className={`relative ${isFullWidth ? 'block w-full' : 'inline-block'} text-left ${isOpen ? 'z-50' : 'z-10'} ${className}`}
    >
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        className={`w-full inline-flex items-center justify-between gap-2 text-xs bg-[var(--card-solid)] hover:bg-black/[0.03] dark:hover:bg-white/[0.06] border border-[var(--edge)] rounded-xl shadow-2xs hover:border-[#F4C24A] focus:outline-hidden focus:border-[#F4C24A] transition-all cursor-pointer select-none disabled:opacity-50 disabled:pointer-events-none ${sizeClasses[size]}`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {icon && <span className="text-[var(--muted)] shrink-0">{icon}</span>}
          {selectedOption?.icon && <span className="shrink-0">{selectedOption.icon}</span>}
          <span
            className={`truncate ${
              selectedOption
                ? 'font-semibold text-[var(--ink)] tracking-normal'
                : 'font-normal text-[var(--muted)]/70'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--muted)] transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-[#86600A] dark:text-[#F4C24A]' : ''
          }`}
        />
      </button>

      {menuContent}
    </div>
  );
};
