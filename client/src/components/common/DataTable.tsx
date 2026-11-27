import React, { useState, useEffect, useRef } from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';

export interface ColumnDef<T> {
  key: string;
  header: React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
  render: (item: T, index: number) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  keyExtractor: (item: T, index: number) => string;
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (item: T) => void;
  rowClassName?: string | ((item: T) => string);
  pagination?: React.ReactNode;
  className?: string;

  // Dynamic Height & Infinite Scrolling
  maxHeight?: string | number;
  autoFitHeight?: boolean;
  bottomOffset?: number;
  infiniteScroll?: boolean;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  loadMoreThreshold?: number;
  totalCount?: number;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  loading = false,
  emptyMessage = 'No records found',
  onRowClick,
  rowClassName = '',
  pagination,
  className = '',
  maxHeight,
  autoFitHeight = true,
  bottomOffset = 44,
  infiniteScroll = false,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  loadMoreThreshold = 140,
  totalCount
}: DataTableProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLTableRowElement>(null);
  const [computedMaxHeight, setComputedMaxHeight] = useState<string | number | undefined>(maxHeight);

  // Dynamically calculate table body container height relative to bottom of viewport
  useEffect(() => {
    if (!autoFitHeight) {
      if (maxHeight) setComputedMaxHeight(maxHeight);
      return;
    }

    const calculateHeight = () => {
      if (scrollContainerRef.current) {
        const rect = scrollContainerRef.current.getBoundingClientRect();
        const footerHeight = footerRef.current ? footerRef.current.offsetHeight : 0;
        const availableHeight = window.innerHeight - rect.top - bottomOffset - footerHeight;
        const finalHeight = Math.max(260, Math.floor(availableHeight));
        setComputedMaxHeight(`${finalHeight}px`);
      }
    };

    // Calculate immediately and after short tick for parent layout settlement
    calculateHeight();
    const timer = setTimeout(calculateHeight, 60);

    window.addEventListener('resize', calculateHeight);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', calculateHeight);
    };
  }, [autoFitHeight, maxHeight, bottomOffset, data.length]);

  // Scroll listener for infinite loading
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!infiniteScroll || !hasMore || loadingMore || loading) return;

    const target = e.currentTarget;
    const distanceToBottom = target.scrollHeight - target.scrollTop - target.clientHeight;

    if (distanceToBottom <= loadMoreThreshold) {
      onLoadMore?.();
    }
  };

  // Intersection Observer on bottom sentinel row
  useEffect(() => {
    if (!infiniteScroll || !hasMore || loadingMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore?.();
        }
      },
      {
        root: scrollContainerRef.current,
        rootMargin: '120px'
      }
    );

    const currentSentinel = sentinelRef.current;
    if (currentSentinel) {
      observer.observe(currentSentinel);
    }

    return () => {
      if (currentSentinel) observer.unobserve(currentSentinel);
    };
  }, [infiniteScroll, hasMore, loadingMore, loading, onLoadMore, data.length]);

  const getColStyle = (widthClass?: string): React.CSSProperties | undefined => {
    if (!widthClass) return undefined;
    const bracketMatch = widthClass.match(/(?:min-w-|w-)\[([^\]]+)\]/);
    if (bracketMatch) {
      return { width: bracketMatch[1] };
    }
    return undefined;
  };

  const renderColGroup = () => (
    <colgroup>
      {columns.map((col) => {
        const colStyle = getColStyle(col.width);
        const colClass = colStyle ? '' : (col.width || '');
        return <col key={col.key} className={colClass} style={colStyle} />;
      })}
    </colgroup>
  );

  return (
    <div
      ref={containerRef}
      className={`wharf-card wharf-table-card wharf-card-static rounded-[24px] overflow-hidden border border-[var(--edge)] flex flex-col ${className}`}
    >
      {/* Outer Horizontal Scroll Wrapper */}
      <div className="overflow-x-auto custom-scrollbar flex-1 flex flex-col min-h-0">
        <div className="min-w-full flex flex-col flex-1 min-h-0">
          {/* Static Table Header (Vertical scrollbar starts strictly below this header) */}
          <div className="shrink-0 bg-[var(--surface,#181920)]/95 backdrop-blur-md border-b border-[var(--edge)] shadow-2xs pr-[6px] z-20">
            <table className="w-full text-left text-xs border-collapse table-fixed">
              {renderColGroup()}
              <thead>
                <tr className="text-[var(--muted)] font-bold uppercase text-[11px] tracking-wider">
                  {columns.map((col) => {
                    const alignClass =
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left';
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        className={`py-3.5 px-3 font-heading whitespace-nowrap ${alignClass} ${col.className || ''}`}
                      >
                        {col.header}
                      </th>
                    );
                  })}
                </tr>
              </thead>
            </table>
          </div>

          {/* Scrollable Table Body Container (Scrollbar starts from tbody) */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            style={{ maxHeight: computedMaxHeight, scrollbarGutter: 'stable' }}
            className="overflow-y-auto overflow-x-hidden custom-scrollbar flex-1 relative"
          >
            <table className="w-full text-left text-xs border-collapse table-fixed">
              {renderColGroup()}
              <tbody className="divide-y divide-[var(--edge)]">
                {loading && data.length === 0 ? (
                  [...Array(6)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      {columns.map((col) => (
                        <td key={col.key} className="py-4 px-3">
                          <div className="h-4 bg-black/5 dark:bg-white/5 rounded-md" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : data.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="py-14 px-4 text-center text-[var(--muted)] font-medium"
                    >
                      {emptyMessage}
                    </td>
                  </tr>
                ) : (
                  <>
                    {data.map((item, index) => {
                      const rowKey = keyExtractor(item, index);
                      const customClass =
                        typeof rowClassName === 'function' ? rowClassName(item) : rowClassName;
                      return (
                        <tr
                          key={rowKey}
                          onClick={() => onRowClick?.(item)}
                          className={`transition-colors hover:bg-black/5 dark:hover:bg-white/5 ${
                            onRowClick ? 'cursor-pointer' : ''
                          } ${customClass}`}
                        >
                          {columns.map((col) => {
                            const alignClass =
                              col.align === 'right'
                                ? 'text-right'
                                : col.align === 'center'
                                ? 'text-center'
                                : 'text-left';
                            return (
                              <td
                                key={col.key}
                                className={`py-3 px-3 ${alignClass} ${col.className || ''}`}
                              >
                                {col.render(item, index)}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}

                    {/* Sentinel Element for Infinite Scroll */}
                    {infiniteScroll && hasMore && (
                      <tr ref={sentinelRef} className="h-4">
                        <td colSpan={columns.length} className="p-0 border-0" />
                      </tr>
                    )}
                  </>
                )}

                {/* Infinite Scroll Loading More Row */}
                {loadingMore && (
                  <tr className="bg-black/[0.02] dark:bg-white/[0.02]">
                    <td
                      colSpan={columns.length}
                      className="py-3 px-4 text-center text-xs font-semibold text-[var(--muted)]"
                    >
                      <div className="inline-flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F4C24A]" />
                        <span>Loading more formulations...</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Infinite Scroll Status Footer */}
      {infiniteScroll && typeof totalCount === 'number' && data.length > 0 && (
        <div ref={footerRef} className="border-t border-[var(--edge)] px-4 py-2.5 bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between text-[11px] text-[var(--muted)] shrink-0">
          <span>
            Showing <b className="font-mono text-[var(--ink)]">{data.length}</b> of{' '}
            <b className="font-mono text-[var(--ink)]">{totalCount}</b> items
          </span>
          {hasMore ? (
            <span className="text-[#F4C24A] font-medium animate-pulse">
              Scroll down inside table for more
            </span>
          ) : (
            <span className="text-emerald-500 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              All records loaded
            </span>
          )}
        </div>
      )}

      {/* Traditional Pagination (Fallback if provided) */}
      {!infiniteScroll && pagination && (
        <div ref={footerRef} className="border-t border-[var(--edge)] p-3 sm:p-4 bg-black/[0.01] dark:bg-white/[0.01] shrink-0">
          {pagination}
        </div>
      )}
    </div>
  );
}
