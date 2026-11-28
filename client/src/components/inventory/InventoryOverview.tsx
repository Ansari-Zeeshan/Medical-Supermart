import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  Layers,
  AlertTriangle,
  Sliders,
  Truck,
  History,
  Eye
} from 'lucide-react';
import { api } from '../../services/api.js';
import { Product, StockAdjustment, InventoryMovement } from '../../types/index.js';
import { Button, SegmentTabs, DataTable, Tooltip, ColumnDef } from '../common/index.js';

interface InventoryOverviewProps {
  initialTab?: 'overview' | 'low_stock' | 'out_of_stock' | 'expiry' | 'upcoming' | 'adjustments' | 'movements';
  onOpenAdjustment: () => void;
  onOpenCreatePo: (preselectedProductId?: string) => void;
  onViewProduct: (product: Product) => void;
}

export const InventoryOverview: React.FC<InventoryOverviewProps> = ({
  initialTab = 'overview',
  onOpenAdjustment,
  onOpenCreatePo,
  onViewProduct
}) => {
  // Normalize initialTab to our standard 4 inventory filters:
  // (expiry, out_of_stock, and upcoming are handled in their own dedicated components)
  const normalizedInitial =
    initialTab === 'adjustments' || initialTab === 'movements' || initialTab === 'low_stock'
      ? initialTab
      : 'overview';

  const [activeTab, setActiveTab] = useState<'overview' | 'low_stock' | 'adjustments' | 'movements'>(normalizedInitial);
  const [overview, setOverview] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ovRes, prodRes, adjRes, movRes] = await Promise.all([
        api.getInventoryOverview(),
        api.getProducts({ limit: 120 }),
        api.getStockAdjustments(),
        api.getInventoryMovements()
      ]);
      setOverview(ovRes);
      setProducts(prodRes.products || []);
      setAdjustments(adjRes || []);
      setMovements(movRes || []);
    } catch (err) {
      console.error('Failed to load inventory data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
    if (initialTab === 'adjustments' || initialTab === 'movements' || initialTab === 'low_stock') {
      setActiveTab(initialTab);
    } else {
      setActiveTab('overview');
    }
  }, [initialTab]);

  // Animate stat cards ONCE on initial overview load
  useEffect(() => {
    if (containerRef.current && overview && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const cards = containerRef.current.querySelectorAll('.wharf-inv-stat');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 14, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.04, ease: 'power2.out' }
        );
      }
    }
  }, [overview]);

  // Filter products for overview or low stock
  const displayProducts = activeTab === 'low_stock'
    ? products.filter(p => p.stock > 0 && p.stock <= p.minStockLevel)
    : products;

  // 1. Column Definitions for Products Table (All Inventory & Low Stock)
  const productColumns: ColumnDef<Product>[] = [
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
      width: 'w-[130px]',
      render: (item) => (
        <span className="font-mono font-bold text-[#F4C24A] text-xs whitespace-nowrap truncate block">
          {item.batchNumber || item.batches?.[0]?.batchNumber || 'BTH-2026'}
        </span>
      )
    },
    {
      key: 'expiryDate',
      header: 'Expiry Date',
      width: 'w-[110px]',
      render: (item) => {
        const dateStr = item.expiryDate || item.batches?.[0]?.expiryDate;
        const isExp = dateStr ? new Date(dateStr) <= new Date() : false;
        return (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold whitespace-nowrap inline-block ${
            isExp ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'
          }`}>
            {dateStr ? dateStr.substring(0, 10) : '2028-12-31'}
          </span>
        );
      }
    },
    {
      key: 'stock',
      header: 'Stock',
      width: 'w-[115px]',
      align: 'right',
      render: (item) => (
        <span className={`font-mono font-bold text-xs whitespace-nowrap truncate block ${
          item.stock <= 0
            ? 'text-red-500'
            : item.stock <= item.minStockLevel
            ? 'text-amber-500'
            : 'text-[var(--ink)]'
        }`}>
          {item.stock} {item.unit ? item.unit.split(' ')[0] : 'Units'}
        </span>
      )
    },
    {
      key: 'threshold',
      header: 'Threshold',
      width: 'w-[110px]',
      align: 'right',
      render: (item) => (
        <span className="font-mono text-xs text-[var(--muted)] whitespace-nowrap truncate block">
          {item.minStockLevel || 10} {item.unit ? item.unit.split(' ')[0] : 'Units'}
        </span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[110px]',
      align: 'center',
      render: (item) => (
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap inline-block ${
          item.status === 'In Stock'
            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
            : item.status === 'Low Stock'
            ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
            : 'bg-red-500/10 text-red-500 border border-red-500/20'
        }`}>
          {item.status}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      width: 'w-[96px]',
      align: 'right',
      render: (item) => (
        <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); } }} className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          {item.stock <= item.minStockLevel && (
            <Tooltip content="Reorder Purchase Order" position="left">
              <button
                type="button"
                onClick={() => onOpenCreatePo(item.id)}
                aria-label="Reorder Purchase Order"
                className="p-1.5 rounded-lg bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] hover:bg-[#F4C24A] hover:text-[#1F1F24] transition-colors cursor-pointer"
              >
                <Truck className="w-3.5 h-3.5 pointer-events-none" />
              </button>
            </Tooltip>
          )}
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

  // 2. Column Definitions for Movement Ledger Table
  const movementColumns: ColumnDef<InventoryMovement>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      width: 'w-36',
      render: (mov) => {
        const d = new Date(mov.timestamp);
        return (
          <span className="text-[var(--muted)] font-mono text-[11px] whitespace-nowrap">
            {d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        );
      }
    },
    {
      key: 'type',
      header: 'Type',
      width: 'w-36',
      render: (mov) => {
        const colorClass =
          mov.type === 'SALE'
            ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
            : mov.type === 'PURCHASE_RECEIPT'
            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
            : mov.type === 'RETURN_RESTOCK'
            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20';

        return (
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${colorClass}`}>
            {mov.type}
          </span>
        );
      }
    },
    {
      key: 'productName',
      header: 'Product & SKU',
      width: 'w-56',
      render: (mov) => {
        const truncated = mov.productName.length > 30 ? `${mov.productName.slice(0, 30)}...` : mov.productName;
        return (
          <div className="min-w-0">
            <Tooltip content={mov.productName}>
              <span className="font-semibold text-[var(--ink)] block truncate cursor-help whitespace-nowrap">
                {truncated}
              </span>
            </Tooltip>
            <span className="text-[10px] text-[var(--muted)] font-mono block whitespace-nowrap">
              {mov.sku}
            </span>
          </div>
        );
      }
    },
    {
      key: 'batchNumber',
      header: 'Batch',
      width: 'w-28',
      render: (mov) => (
        <span className="font-mono font-bold text-[#F4C24A] text-xs whitespace-nowrap">
          {mov.batchNumber || '—'}
        </span>
      )
    },
    {
      key: 'quantityDelta',
      header: 'Delta',
      width: 'w-20',
      align: 'center',
      render: (mov) => {
        const isPos = mov.quantityDelta > 0;
        return (
          <span className={`font-mono font-bold text-xs whitespace-nowrap ${isPos ? 'text-emerald-500' : 'text-red-500'}`}>
            {isPos ? `+${mov.quantityDelta}` : mov.quantityDelta}
          </span>
        );
      }
    },
    {
      key: 'balance',
      header: 'Before → After',
      width: 'w-28',
      align: 'center',
      render: (mov) => (
        <span className="font-mono text-xs text-[var(--muted)] whitespace-nowrap">
          {mov.quantityBefore} → <strong className="text-[var(--ink)]">{mov.quantityAfter}</strong>
        </span>
      )
    },
    {
      key: 'reason',
      header: 'Reason / Ref #',
      render: (mov) => {
        const truncated = mov.reason.length > 30 ? `${mov.reason.slice(0, 30)}...` : mov.reason;
        return (
          <Tooltip content={mov.reason}>
            <span className="text-[var(--muted)] font-sans text-xs truncate block cursor-help max-w-xs whitespace-nowrap">
              {truncated}
            </span>
          </Tooltip>
        );
      }
    },
    {
      key: 'actor',
      header: 'Actor',
      width: 'w-32',
      render: (mov) => (
        <span className="text-[var(--muted)] font-sans text-xs whitespace-nowrap block truncate">
          {mov.actor}
        </span>
      )
    }
  ];

  // 3. Column Definitions for Manual Stock Adjustments Audit Table
  const adjustmentColumns: ColumnDef<StockAdjustment>[] = [
    {
      key: 'date',
      header: 'Date & Time',
      width: 'w-36',
      render: (adj) => {
        const d = new Date(adj.date);
        return (
          <span className="text-[var(--muted)] font-mono text-[11px] whitespace-nowrap">
            {d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        );
      }
    },
    {
      key: 'productName',
      header: 'Product & SKU',
      width: 'w-56',
      render: (adj) => {
        const truncated = adj.productName.length > 30 ? `${adj.productName.slice(0, 30)}...` : adj.productName;
        return (
          <div className="min-w-0">
            <Tooltip content={adj.productName}>
              <span className="font-semibold text-[var(--ink)] block truncate cursor-help whitespace-nowrap">
                {truncated}
              </span>
            </Tooltip>
            <span className="text-[10px] text-[var(--muted)] font-mono block whitespace-nowrap">
              {adj.sku}
            </span>
          </div>
        );
      }
    },
    {
      key: 'reason',
      header: 'Reason',
      width: 'w-40',
      render: (adj) => (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F4C24A]/20 text-[#86600A] dark:text-[#FBE4A6] whitespace-nowrap border border-[#F4C24A]/30">
          {adj.reason}
        </span>
      )
    },
    {
      key: 'quantityBefore',
      header: 'Qty Before',
      width: 'w-24',
      align: 'center',
      render: (adj) => (
        <span className="font-mono text-xs text-[var(--muted)] whitespace-nowrap">
          {adj.quantityBefore}
        </span>
      )
    },
    {
      key: 'quantityChanged',
      header: 'Adjustment',
      width: 'w-24',
      align: 'center',
      render: (adj) => (
        <span className={`font-mono font-bold text-xs whitespace-nowrap ${
          adj.quantityChanged >= 0 ? 'text-emerald-500' : 'text-red-500'
        }`}>
          {adj.quantityChanged > 0 ? `+${adj.quantityChanged}` : adj.quantityChanged}
        </span>
      )
    },
    {
      key: 'quantityAfter',
      header: 'Qty After',
      width: 'w-24',
      align: 'center',
      render: (adj) => (
        <span className="font-mono font-bold text-xs text-[#F4C24A] whitespace-nowrap">
          {adj.quantityAfter}
        </span>
      )
    },
    {
      key: 'staffName',
      header: 'Audited By',
      width: 'w-36',
      render: (adj) => (
        <span className="text-[var(--muted)] font-sans text-xs whitespace-nowrap block truncate">
          {adj.staffName}
        </span>
      )
    },
    {
      key: 'notes',
      header: 'Remarks',
      render: (adj) => {
        const fullNotes = adj.notes || '—';
        const truncated = fullNotes.length > 30 ? `${fullNotes.slice(0, 30)}...` : fullNotes;
        return (
          <Tooltip content={fullNotes}>
            <span className="text-[var(--muted)] font-sans text-xs truncate block cursor-help max-w-xs whitespace-nowrap">
              {truncated}
            </span>
          </Tooltip>
        );
      }
    }
  ];

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto flex flex-col min-h-0">
      {/* Title & Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)] shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
            Inventory Control & Batch Management
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Real-time stock valuation, FIFO batch tracking, low stock alerts, and immutable movements ledger
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            icon={<Truck className="w-3.5 h-3.5" />}
            onClick={() => onOpenCreatePo()}
          >
            Create Purchase Order
          </Button>
          <Button
            variant="brand"
            icon={<Sliders className="w-3.5 h-3.5" />}
            onClick={onOpenAdjustment}
          >
            Record Stock Adjustment
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards (Wharf 24px Frosted Glass) */}
      {overview && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 shrink-0">
          {[
            { label: 'Inventory Cost', value: `₹${(overview.totalValue / 1000).toFixed(1)}k`, color: 'text-[var(--ink)]' },
            { label: 'Retail Valuation', value: `₹${(overview.retailValue / 1000).toFixed(1)}k`, color: 'text-[#F4C24A]' },
            { label: 'Available Items', value: `${overview.availableCount} SKUs`, color: 'text-[#10B981]' },
            { label: 'Low Stock', value: `${overview.lowStockCount} items`, color: 'text-[#F59E0B]' },
            { label: 'Out of Stock', value: `${overview.outOfStockCount} items`, color: 'text-[#EF4444]' },
            { label: 'Expiring (≤60d)', value: `${overview.expiring60Count} batches`, color: 'text-[#F97316]' },
          ].map((stat, i) => (
            <div
              key={i}
              className="wharf-inv-stat rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-4 flex flex-col justify-between"
            >
              <span className="text-[11px] font-semibold text-[var(--muted)]">{stat.label}</span>
              <p className={`text-xl font-bold font-['Bricolage_Grotesque'] tracking-tight mt-2 ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Navigation Sub-Tabs using Master SegmentTabs (Strictly 4 Inventory Tabs) */}
      <div className="shrink-0">
        <SegmentTabs
          tabs={[
            { key: 'overview', label: 'All Inventory Products', icon: <Layers className="w-3.5 h-3.5" />, badge: products.length },
            { key: 'low_stock', label: 'Low Stock Products', icon: <AlertTriangle className="w-3.5 h-3.5" />, badge: overview?.lowStockCount || 0 },
            { key: 'adjustments', label: 'Manual Audits', icon: <Sliders className="w-3.5 h-3.5" />, badge: adjustments.length },
            { key: 'movements', label: 'Movement Ledger', icon: <History className="w-3.5 h-3.5" />, badge: movements.length }
          ]}
          activeTab={activeTab}
          onChange={(t) => setActiveTab(t as any)}
        />
      </div>

      {/* Tab Specific Content with Master Common DataTable */}
      <div key={activeTab} className="flex-1 min-h-0 tab-panel-translate">
        {activeTab === 'movements' ? (
          <DataTable
            columns={movementColumns}
            data={movements}
            keyExtractor={(mov) => mov.id}
            loading={loading && movements.length === 0}
            emptyMessage="No inventory movements recorded in ledger yet."
            autoFitHeight={true}
            bottomOffset={36}
            infiniteScroll={true}
            totalCount={movements.length}
          />
        ) : activeTab === 'adjustments' ? (
          <DataTable
            columns={adjustmentColumns}
            data={adjustments}
            keyExtractor={(adj) => adj.id}
            loading={loading && adjustments.length === 0}
            emptyMessage="No manual stock adjustments or audits recorded."
            autoFitHeight={true}
            bottomOffset={36}
            infiniteScroll={true}
            totalCount={adjustments.length}
          />
        ) : (
          <DataTable
            columns={productColumns}
            data={displayProducts}
            keyExtractor={(item) => item.id}
            loading={loading && displayProducts.length === 0}
            emptyMessage={activeTab === 'low_stock' ? 'No products currently under low stock thresholds.' : 'No inventory products found.'}
            autoFitHeight={true}
            bottomOffset={36}
            infiniteScroll={true}
            totalCount={displayProducts.length}
            onRowClick={(item) => onViewProduct(item)}
          />
        )}
      </div>
    </div>
  );
};
