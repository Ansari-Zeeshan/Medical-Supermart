import React, { useState, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import {
  Clock,
  AlertTriangle,
  AlertOctagon,
  Eye,
  Truck,
  ShieldAlert
} from 'lucide-react';
import { api } from '../../services/api.js';
import { Product } from '../../types/index.js';
import { Button, SegmentTabs, DataTable, Tooltip, ColumnDef } from '../common/index.js';

interface ExpiryManagementViewProps {
  onOpenCreatePo: (preselectedProductId?: string) => void;
  onViewProduct: (product: Product) => void;
  onOpenAdjustment?: () => void;
}

type ExpiryFilterTab = 'all' | 'expired' | 'warning_3m' | 'alert_6m';

interface ExpiryClassifiedProduct extends Product {
  _expiryTier: 'expired' | 'warning_3m' | 'alert_6m';
  _expiryDateObj: Date;
  _daysDiff: number;
}

export const ExpiryManagementView: React.FC<ExpiryManagementViewProps> = ({
  onOpenCreatePo,
  onViewProduct,
  onOpenAdjustment
}) => {
  const [activeFilter, setActiveFilter] = useState<ExpiryFilterTab>('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const res = await api.getProducts({ limit: 200 });
      setProducts(res.products || []);
    } catch (err) {
      console.error('Failed to load expiry products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  // Classify products strictly into Expired, Next 3 Months (Warning), and Next 6 Months (Alert)
  const { allAtRisk, expiredList, warning3mList, alert6mList, atRiskValue } = useMemo(() => {
    const now = new Date();
    const threeMonthsAhead = new Date(now);
    threeMonthsAhead.setMonth(threeMonthsAhead.getMonth() + 3);
    const sixMonthsAhead = new Date(now);
    sixMonthsAhead.setMonth(sixMonthsAhead.getMonth() + 6);

    const classified: ExpiryClassifiedProduct[] = [];
    const exp: ExpiryClassifiedProduct[] = [];
    const warn: ExpiryClassifiedProduct[] = [];
    const alrt: ExpiryClassifiedProduct[] = [];
    let valueSum = 0;

    products.forEach((p) => {
      const dateStr = p.expiryDate || p.batches?.[0]?.expiryDate;
      if (!dateStr) return;

      const expDate = new Date(dateStr);
      if (Number.isNaN(expDate.getTime())) return;

      const diffMs = expDate.getTime() - now.getTime();
      const daysDiff = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      let tier: 'expired' | 'warning_3m' | 'alert_6m' | null = null;
      if (expDate <= now) {
        tier = 'expired';
      } else if (expDate <= threeMonthsAhead) {
        tier = 'warning_3m';
      } else if (expDate <= sixMonthsAhead) {
        tier = 'alert_6m';
      }

      if (!tier) return; // Exclude healthy products (> 6 months)

      const item: ExpiryClassifiedProduct = {
        ...p,
        _expiryTier: tier,
        _expiryDateObj: expDate,
        _daysDiff: daysDiff
      };

      classified.push(item);
      valueSum += (Number(p.stock || 0) * Number(p.sellingPrice || p.mrp || 0));

      if (tier === 'expired') exp.push(item);
      else if (tier === 'warning_3m') warn.push(item);
      else if (tier === 'alert_6m') alrt.push(item);
    });

    // Sort earliest expiry first
    const sortByDate = (a: ExpiryClassifiedProduct, b: ExpiryClassifiedProduct) =>
      a._expiryDateObj.getTime() - b._expiryDateObj.getTime();

    classified.sort(sortByDate);
    exp.sort(sortByDate);
    warn.sort(sortByDate);
    alrt.sort(sortByDate);

    return {
      allAtRisk: classified,
      expiredList: exp,
      warning3mList: warn,
      alert6mList: alrt,
      atRiskValue: valueSum
    };
  }, [products]);

  // Animate stat cards once
  useEffect(() => {
    if (containerRef.current && !loading && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const cards = containerRef.current.querySelectorAll('.wharf-exp-stat');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 14, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.04, ease: 'power2.out' }
        );
      }
    }
  }, [loading]);

  const displayedData = useMemo(() => {
    if (activeFilter === 'expired') return expiredList;
    if (activeFilter === 'warning_3m') return warning3mList;
    if (activeFilter === 'alert_6m') return alert6mList;
    return allAtRisk;
  }, [activeFilter, allAtRisk, expiredList, warning3mList, alert6mList]);

  const columns: ColumnDef<ExpiryClassifiedProduct>[] = [
    {
      key: 'name',
      header: 'Item Details',
      width: 'w-[230px]',
      render: (item) => {
        const fullTitle = `${item.name} (${item.brand})`;
        const truncated = item.name.length > 26 ? `${item.name.slice(0, 26)}...` : item.name;
        return (
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={item.image}
              alt={item.name}
              className="w-9 h-9 rounded-xl object-cover border border-[var(--edge)] shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=150&auto=format&fit=crop&q=80';
              }}
            />
            <div className="min-w-0 flex-1">
              <Tooltip content={fullTitle}>
                <span className="font-bold text-[var(--ink)] block truncate cursor-help leading-tight whitespace-nowrap">
                  {truncated}
                </span>
              </Tooltip>
              <span className="text-[10px] text-[var(--muted)] font-mono block mt-0.5 truncate whitespace-nowrap">
                {item.brand} • {item.sku}
              </span>
            </div>
          </div>
        );
      }
    },
    {
      key: 'category',
      header: 'Category',
      width: 'w-[155px]',
      render: (item) => (
        <span className="text-[var(--muted)] font-medium text-xs whitespace-nowrap truncate block">
          {item.category}
        </span>
      )
    },
    {
      key: 'batchNumber',
      header: 'Batch',
      width: 'w-[125px]',
      render: (item) => (
        <span className="font-mono font-bold text-[#F4C24A] text-xs whitespace-nowrap truncate block">
          {item.batchNumber || item.batches?.[0]?.batchNumber || 'BTH-2026'}
        </span>
      )
    },
    {
      key: 'expiryDate',
      header: 'Expiry Date',
      width: 'w-[115px]',
      render: (item) => {
        const dateStr = (item.expiryDate || item.batches?.[0]?.expiryDate || '').substring(0, 10);
        const colorCls =
          item._expiryTier === 'expired'
            ? 'text-red-500'
            : item._expiryTier === 'warning_3m'
            ? 'text-orange-500'
            : 'text-[#F4C24A]';
        return (
          <span className={`font-mono font-bold text-xs whitespace-nowrap ${colorCls}`}>
            {dateStr}
          </span>
        );
      }
    },
    {
      key: 'timeline',
      header: 'Timeline',
      width: 'w-[125px]',
      render: (item) => {
        const d = item._daysDiff;
        const label =
          d <= 0
            ? `Expired ${Math.abs(d)}d ago`
            : `${d} days left`;
        const colorCls =
          item._expiryTier === 'expired'
            ? 'text-red-500'
            : item._expiryTier === 'warning_3m'
            ? 'text-orange-500'
            : 'text-[#F4C24A]';
        return (
          <span className={`font-mono text-[11px] font-semibold whitespace-nowrap ${colorCls}`}>
            {label}
          </span>
        );
      }
    },
    {
      key: 'stock',
      header: 'Stock',
      width: 'w-[100px]',
      align: 'right',
      render: (item) => (
        <span className="font-mono font-bold text-xs text-[var(--ink)] whitespace-nowrap truncate block">
          {item.stock} {item.unit ? item.unit.split(' ')[0] : 'Units'}
        </span>
      )
    },
    {
      key: 'expiryStatus',
      header: 'Expiry Status',
      width: 'w-[140px]',
      align: 'center',
      render: (item) => {
        if (item._expiryTier === 'expired') {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/15 text-red-500 border border-red-500/30 whitespace-nowrap">
              <AlertOctagon className="w-3 h-3" />
              Expired
            </span>
          );
        }
        if (item._expiryTier === 'warning_3m') {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/15 text-orange-500 border border-orange-500/30 whitespace-nowrap">
              <AlertTriangle className="w-3 h-3" />
              Warning (≤3m)
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] border border-[#F4C24A]/40 whitespace-nowrap">
            <Clock className="w-3 h-3" />
            Alert (≤6m)
          </span>
        );
      }
    },
    {
      key: 'actions',
      header: 'Actions',
      width: 'w-[96px]',
      align: 'right',
      render: (item) => (
        <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); } }} className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Tooltip content="Reorder Fresh Stock" position="left">
            <button
              type="button"
              onClick={() => onOpenCreatePo(item.id)}
              aria-label="Reorder fresh stock"
              className="p-1.5 rounded-lg bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] hover:bg-[#F4C24A] hover:text-[#1F1F24] transition-colors cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5 pointer-events-none" />
            </button>
          </Tooltip>
          <Tooltip content="View Product Details" position="left">
            <button
              type="button"
              onClick={() => onViewProduct(item)}
              aria-label="View product details"
              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[#F4C24A] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 pointer-events-none" />
            </button>
          </Tooltip>
        </div>
      )
    }
  ];

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto flex flex-col min-h-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)] shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
            Expiry Management & Quarantine
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Monitor expired batches, 3-month warning windows, and 6-month upcoming expiry alerts
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenAdjustment && (
            <Button
              variant="brand"
              icon={<ShieldAlert className="w-3.5 h-3.5" />}
              onClick={onOpenAdjustment}
            >
              Quarantine Expired Stock
            </Button>
          )}
        </div>
      </div>

      {/* 4 Expiry KPI Cards (Wharf 24px Frosted Glass) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <div className="wharf-exp-stat rounded-[24px] border border-red-500/25 bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-4 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-red-500 flex items-center gap-1.5">
            <AlertOctagon className="w-3.5 h-3.5" />
            Expired (Red Mark)
          </span>
          <p className="text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight mt-2 text-red-500">
            {expiredList.length} SKUs
          </p>
        </div>

        <div className="wharf-exp-stat rounded-[24px] border border-orange-500/25 bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-4 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-orange-500 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Warning (Next 3 Months)
          </span>
          <p className="text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight mt-2 text-orange-500">
            {warning3mList.length} SKUs
          </p>
        </div>

        <div className="wharf-exp-stat rounded-[24px] border border-[#F4C24A]/30 bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-4 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-[#F4C24A] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Alert (Upcoming 6 Months)
          </span>
          <p className="text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight mt-2 text-[#F4C24A]">
            {alert6mList.length} SKUs
          </p>
        </div>

        <div className="wharf-exp-stat rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-4 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-[var(--muted)]">
            At-Risk Stock Value
          </span>
          <p className="text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight mt-2 text-[var(--ink)]">
            ₹{(atRiskValue / 1000).toFixed(1)}k
          </p>
        </div>
      </div>

      {/* Expiry Filter Tabs (No Inventory/Audit/Ledger tabs here) */}
      <div className="shrink-0">
        <SegmentTabs
          tabs={[
            { key: 'all', label: 'All Expiry Risks', icon: <ShieldAlert className="w-3.5 h-3.5" />, badge: allAtRisk.length },
            { key: 'expired', label: 'Expired', icon: <AlertOctagon className="w-3.5 h-3.5 text-red-500" />, badge: expiredList.length },
            { key: 'warning_3m', label: 'Expiring ≤ 3 Months', icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-500" />, badge: warning3mList.length },
            { key: 'alert_6m', label: 'Expiring ≤ 6 Months', icon: <Clock className="w-3.5 h-3.5 text-[#F4C24A]" />, badge: alert6mList.length }
          ]}
          activeTab={activeFilter}
          onChange={(t) => setActiveFilter(t as ExpiryFilterTab)}
        />
      </div>

      {/* Master Common DataTable */}
      <div key={activeFilter} className="flex-1 min-h-0 tab-panel-translate">
        <DataTable
          columns={columns}
          data={displayedData}
          keyExtractor={(item) => item.id}
          loading={loading && products.length === 0}
          emptyMessage="No expired or upcoming expiry products in this window."
          autoFitHeight={true}
          bottomOffset={36}
          infiniteScroll={true}
          totalCount={displayedData.length}
          onRowClick={(item) => onViewProduct(item)}
        />
      </div>
    </div>
  );
};
