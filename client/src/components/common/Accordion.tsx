import React, { useState, createContext, useContext } from 'react';
import { ChevronDown } from 'lucide-react';

export type AccordionVariant = 'flush' | 'card' | 'bordered';

export interface AccordionItemData {
  id: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  icon?: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  /** Custom render override for the header */
  renderHeader?: (item: AccordionItemData, isOpen: boolean, toggle: () => void) => React.ReactNode;
}

export interface AccordionProps {
  /** Dynamic data-driven items array */
  items?: AccordionItemData[];
  /** Or declarative children components */
  children?: React.ReactNode;
  /** Whether multiple items can be expanded simultaneously (default: false) */
  allowMultiple?: boolean;
  /** Initial expanded item ID(s) */
  defaultExpanded?: string | string[];
  /** Controlled expanded item ID(s) */
  expandedIds?: string[];
  /** Callback fired when expanded items change */
  onChange?: (expandedIds: string[]) => void;
  /** Visual variant: 'flush' (divider separated), 'card' (individual frosted cards), 'bordered' */
  variant?: AccordionVariant;
  /** Custom className for the accordion container */
  className?: string;
}

interface AccordionContextType {
  isItemExpanded: (id: string) => boolean;
  toggleItem: (id: string) => void;
  variant: AccordionVariant;
}

const AccordionContext = createContext<AccordionContextType | null>(null);

export const useAccordionContext = () => {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error('Accordion subcomponents must be used within an Accordion component');
  }
  return context;
};

export interface AccordionItemProps {
  id: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  renderHeader?: (isOpen: boolean, toggle: () => void) => React.ReactNode;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({
  id,
  title,
  subtitle,
  badge,
  icon,
  disabled = false,
  children,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  renderHeader
}) => {
  const { isItemExpanded, toggleItem, variant } = useAccordionContext();
  const isOpen = isItemExpanded(id);

  const handleToggle = () => {
    if (!disabled) {
      toggleItem(id);
    }
  };

  const variantItemClasses = {
    flush: 'border-t border-[var(--edge)]/50 first:border-t-0',
    card: 'wharf-card rounded-[22px] border border-[var(--edge)] transition-all overflow-hidden mb-3 last:mb-0',
    bordered: 'border border-[var(--edge)] rounded-2xl mb-2 last:mb-0 overflow-hidden'
  }[variant];

  return (
    <div className={`${variantItemClasses} ${className}`}>
      {renderHeader ? (
        renderHeader(isOpen, handleToggle)
      ) : (
        <button
          type="button"
          onClick={handleToggle}
          disabled={disabled}
          aria-expanded={isOpen}
          className={`w-full flex items-center justify-between gap-4 text-left py-3.5 px-3 rounded-xl transition-colors select-none group cursor-pointer ${
            disabled ? 'opacity-40 cursor-not-allowed' : 'hover:bg-black/5 dark:hover:bg-white/5'
          } ${headerClassName}`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {icon && <span className="shrink-0">{icon}</span>}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs sm:text-sm font-medium transition-colors leading-snug ${
                    isOpen ? 'text-[#F4C24A] font-bold' : 'text-[var(--ink)] group-hover:text-[#F4C24A]'
                  }`}
                >
                  {title}
                </span>
                {badge && <span className="shrink-0">{badge}</span>}
              </div>
              {subtitle && (
                <p className="text-xs text-[var(--muted)] mt-0.5 truncate max-w-2xl leading-normal">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="w-5 h-5 flex items-center justify-center text-[var(--muted)] group-hover:text-[var(--ink)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)'
              }}
            >
              <ChevronDown className="w-4 h-4 stroke-[2.2]" />
            </div>
          </div>
        </button>
      )}

      {/* Smooth GPU Hardware-Accelerated Expansion Body (0fr -> 1fr + translateY) */}
      <div
        className="grid transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          gridTemplateRows: isOpen ? '1fr' : '0fr',
          opacity: isOpen ? 1 : 0
        }}
      >
        <div className="overflow-hidden">
          <div
            className={`px-3 pb-4 pt-1 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${bodyClassName}`}
            style={{
              transform: isOpen ? 'translateY(0)' : 'translateY(-6px)'
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Accordion: React.FC<AccordionProps> = ({
  items,
  children,
  allowMultiple = false,
  defaultExpanded,
  expandedIds: controlledExpandedIds,
  onChange,
  variant = 'flush',
  className = ''
}) => {
  // Internal state when uncontrolled
  const [uncontrolledIds, setUncontrolledIds] = useState<string[]>(() => {
    if (!defaultExpanded) return [];
    return Array.isArray(defaultExpanded) ? defaultExpanded : [defaultExpanded];
  });

  const isControlled = controlledExpandedIds !== undefined;
  const currentExpanded = isControlled ? controlledExpandedIds : uncontrolledIds;

  const isItemExpanded = (id: string): boolean => {
    return currentExpanded.includes(id);
  };

  const toggleItem = (id: string) => {
    let next: string[];
    if (allowMultiple) {
      if (currentExpanded.includes(id)) {
        next = currentExpanded.filter(i => i !== id);
      } else {
        next = [...currentExpanded, id];
      }
    } else {
      if (currentExpanded.includes(id)) {
        next = [];
      } else {
        next = [id];
      }
    }

    if (!isControlled) {
      setUncontrolledIds(next);
    }
    onChange?.(next);
  };

  const containerVariantClasses = {
    flush: 'divide-y divide-[var(--edge)]/50',
    card: 'space-y-3',
    bordered: 'border border-[var(--edge)] rounded-2xl overflow-hidden divide-y divide-[var(--edge)]/50'
  }[variant];

  return (
    <AccordionContext.Provider value={{ isItemExpanded, toggleItem, variant }}>
      <div className={`${containerVariantClasses} ${className}`}>
        {/* Render data-driven items if provided */}
        {items ? (
          items.map(item => (
            <AccordionItem
              key={item.id}
              id={item.id}
              title={item.title}
              subtitle={item.subtitle}
              badge={item.badge}
              icon={item.icon}
              disabled={item.disabled}
              className={item.className}
              headerClassName={item.headerClassName}
              bodyClassName={item.bodyClassName}
              renderHeader={
                item.renderHeader
                  ? (isOpen, toggle) => item.renderHeader!(item, isOpen, toggle)
                  : undefined
              }
            >
              {item.content}
            </AccordionItem>
          ))
        ) : (
          /* Or render declarative children */
          children
        )}
      </div>
    </AccordionContext.Provider>
  );
};

export default Accordion;

