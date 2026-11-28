import React, { useState, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  AlertOctagon,
  Clock,
  Eye,
  Truck,
  Layers,
  Filter
} from 'lucide-react';
import { api } from '../../services/api.js';
import { Product, Category, Supplier, InventoryMovement } from '../../types/index.js';
import {
  Button,
  SegmentTabs,
  SelectDropdown,
  SearchInput,
  useDebouncedValue,
  DataTable,
  Tooltip,
  ColumnDef
} from '../common/index.js';

interface StockAlertsViewProps {
  initialFilter?: 'all' | 'out_of_stock' | 'low_stock' | 'oos_le_1m' | 'oos_gt_1m';
  onOpenCreatePo: (preselectedProductId?: string) => void;
  onViewProduct: (product: Product) => void;
  onOpenAdjustment?: () => void;
}

type StockAlertTab = 'all' | 'out_of_stock' | 'low_stock' | 'oos_le_1m' | 'oos_gt_1m';

interface EnrichedAlertProduct extends Product {
  _alertType: 'out_of_stock' | 'low_stock';
  _daysOutOfStock: number;
  _supplierName: string;
}

export const StockAlertsView: React.FC<StockAlertsViewProps> = ({
  initialFilter = 'all',
  onOpenCreatePo,
  onViewProduct,
  onOpenAdjustment
}) => {
  const [activeTab, setActiveTab] = useState<StockAlertTab>(initialFilter);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);

  // Toolbar filters
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 100);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSupplier, setSelectedSupplier] = useState('All');
  const [rxFilter, setRxFilter] = useState<'All' | 'rx' | 'otc'>('All');

  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    setActiveTab(initialFilter);
  }, [initialFilter]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes, supRes, movRes] = await Promise.all([
          api.getProducts({ limit: 250 }),
          api.getCategories(),
          api.getSuppliers(),
          api.getInventoryMovements()
        ]);
        setProducts(prodRes.products || []);
        setCategories(catRes || []);
        setSuppliers(supRes || []);
        setMovements(movRes || []);
      } catch (err) {
        console.error('Failed to load stock alerts data:', err);
      } finally {
        setLoading(false);
      }
    };
    void loadData();
  }, []);

  // Build map of supplier names and last movement timestamp per product
  const supplierMap = useMemo(() => {
    const map: Record<string, string> = {};
    suppliers.forEach(s => {
      map[s.id] = s.company || s.name;
    });
    return map;
  }, [suppliers]);

  const lastMovementMap = useMemo(() => {
    const map: Record<string, number> = {};
    movements.forEach(m => {
      const ts = new Date(m.timestamp).getTime();
      if (!Number.isNaN(ts) && (!map[m.productId] || ts > map[m.productId])) {
        map[m.productId] = ts;
      }
    });
    return map;
  }, [movements]);

  // Classify all Out of Stock and Low Stock products
  const { allAlerts, oosList, lowList, oosLe1mList, oosGt1mList } = useMemo(() => {
    const now = Date.now();
    const all: EnrichedAlertProduct[] = [];
    const oos: EnrichedAlertProduct[] = [];
    const low: EnrichedAlertProduct[] = [];
    const oosLe1m: EnrichedAlertProduct[] = [];
    const oosGt1m: EnrichedAlertProduct[] = [];

    products.forEach(p => {
      // Coming Soon products are handled in Upcoming Products view
      if (p.status === 'Coming Soon') return;

      const isOut = p.stock <= 0 || p.status === 'Out of Stock';
      const isLow = !isOut && (p.stock <= p.minStockLevel || p.status === 'Low Stock');

      if (!isOut && !isLow) return;

      const refTs =
        lastMovementMap[p.id] ||
        ((p as any).updatedAt ? new Date((p as any).updatedAt).getTime() : 0) ||
        (p.createdAt ? new Date(p.createdAt).getTime() : now);

      const daysSince = Math.max(0, Math.floor((now - refTs) / (1000 * 60 * 60 * 24)));

      const enriched: EnrichedAlertProduct = {
        ...p,
        _alertType: isOut ? 'out_of_stock' : 'low_stock',
        _daysOutOfStock: isOut ? daysSince : 0,
        _supplierName: supplierMap[p.supplierId] || p.manufacturer || p.brand || 'Authorized Vendor'
      };

      all.push(enriched);
      if (isOut) {
        oos.push(enriched);
        if (daysSince <= 30) {
          oosLe1m.push(enriched);
        } else {
          oosGt1m.push(enriched);
        }
      } else {
        low.push(enriched);
      }
    });

    // Sort: Out of stock first (by longest/shortest), then low stock by lowest remaining ratio
    all.sort((a, b) => {
      if (a._alertType !== b._alertType) return a._alertType === 'out_of_stock' ? -1 : 1;
      return a.stock - b.stock;
    });

    return {
      allAlerts: all,
      oosList: oos,
      lowList: low,
      oosLe1mList: oosLe1m,
      oosGt1mList: oosGt1m
    };
  }, [products, lastMovementMap, supplierMap]);

  // Animate KPI cards once
  useEffect(() => {
    if (containerRef.current && !loading && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const cards = containerRef.current.querySelectorAll('.wharf-alert-stat');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 14, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.04, ease: 'power2.out' }
        );
      }
    }
  }, [loading]);

  // Apply active segment tab + Category + Supplier + Rx + Search filters
  const filteredData = useMemo(() => {
    let base = allAlerts;
    if (activeTab === 'out_of_stock') base = oosList;
    else if (activeTab === 'low_stock') base = lowList;
    else if (activeTab === 'oos_le_1m') base = oosLe1mList;
    else if (activeTab === 'oos_gt_1m') base = oosGt1mList;

    return base.filter(item => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedSupplier !== 'All' && item.supplierId !== selectedSupplier) return false;
      if (rxFilter === 'rx' && !item.requiresPrescription) return false;
      if (rxFilter === 'otc' && item.requiresPrescription) return false;

      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        const match =
          item.name.toLowerCase().includes(q) ||
          item.sku.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [activeTab, allAlerts, oosList, lowList, oosLe1mList, oosGt1mList, selectedCategory, selectedSupplier, rxFilter, debouncedSearch]);

  const columns: ColumnDef<EnrichedAlertProduct>[] = [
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
              <div className="flex items-center gap-1.5">
                <Tooltip content={fullTitle}>
                  <span className="font-bold text-[var(--ink)] block truncate cursor-help leading-tight whitespace-nowrap">
                    {truncated}
                  </span>
                </Tooltip>
                {item.requiresPrescription && (
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-red-500/15 text-red-500 uppercase whitespace-nowrap shrink-0">
                    Rx
                  </span>
                )}
              </div>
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
      key: 'supplier',
      header: 'Supplier',
      width: 'w-[140px]',
      render: (item) => (
        <Tooltip content={item._supplierName}>
          <span className="text-[var(--muted)] text-xs whitespace-nowrap truncate block cursor-help">
            {item._supplierName}
          </span>
        </Tooltip>
      )
    },
    {
      key: 'stock',
      header: 'Current Stock',
      width: 'w-[115px]',
      align: 'right',
      render: (item) => (
        <span className={`font-mono font-bold text-xs whitespace-nowrap truncate block ${
          item._alertType === 'out_of_stock' ? 'text-red-500' : 'text-amber-500'
        }`}>
          {item.stock} {item.unit ? item.unit.split(' ')[0] : 'Units'}
        </span>
      )
    },
    {
      key: 'threshold',
      header: 'Min Threshold',
      width: 'w-[110px]',
      align: 'right',
      render: (item) => (
        <span className="font-mono text-xs text-[var(--muted)] whitespace-nowrap truncate block">
          {item.minStockLevel || 10} {item.unit ? item.unit.split(' ')[0] : 'Units'}
        </span>
      )
    },
    {
      key: 'duration',
      header: 'Stockout Age',
      width: 'w-[115px]',
      align: 'center',
      render: (item) => {
        if (item._alertType === 'low_stock') {
          return (
            <span className="font-mono text-[11px] text-amber-500 font-semibold whitespace-nowrap">
              {item.minStockLevel - item.stock} short
            </span>
          );
        }
        return (
          <span className={`font-mono text-[11px] font-semibold whitespace-nowrap ${
            item._daysOutOfStock > 30 ? 'text-rose-500' : 'text-orange-500'
          }`}>
            {item._daysOutOfStock}d out
          </span>
        );
      }
    },
    {
      key: 'status',
      header: 'Alert Status',
      width: 'w-[135px]',
      align: 'center',
      render: (item) => {
        if (item._alertType === 'out_of_stock') {
          const isChronic = item._daysOutOfStock > 30;
          return (
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap border ${
              isChronic
                ? 'bg-rose-500/15 text-rose-500 border-rose-500/30'
                : 'bg-red-500/15 text-red-500 border-red-500/30'
            }`}>
              <AlertOctagon className="w-3 h-3" />
              {isChronic ? 'OOS > 1m' : 'Out of Stock'}
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-500 border border-amber-500/30 whitespace-nowrap">
            <AlertTriangle className="w-3 h-3" />
            Low Stock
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
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl mx-auto flex flex-col min-h-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)] shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
            Stock Alerts & Out of Stock
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Track depleted SKUs, low-stock threshold breaches, and stockout aging for rapid vendor reordering
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="brand"
            icon={<Truck className="w-3.5 h-3.5" />}
            onClick={() => onOpenCreatePo(filteredData[0]?.id)}
          >
            Create Bulk PO
          </Button>
          {onOpenAdjustment && (
            <Button
              variant="secondary"
              onClick={onOpenAdjustment}
            >
              Stock Adjustment
            </Button>
          )}
        </div>
      </div>

      {/* 4 KPI Summary Cards (Wharf 24px Frosted Glass) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <div className="wharf-alert-stat rounded-[24px] border border-red-500/25 bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-4 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-red-500 flex items-center gap-1.5">
            <AlertOctagon className="w-3.5 h-3.5" />
            Out of Stock
          </span>
          <p className="text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight mt-2 text-red-500">
            {oosList.length} SKUs
          </p>
        </div>

        <div className="wharf-alert-stat rounded-[24px] border border-amber-500/25 bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-4 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-amber-500 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Low Stock Products
          </span>
          <p className="text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight mt-2 text-amber-500">
            {lowList.length} SKUs
          </p>
        </div>

        <div className="wharf-alert-stat rounded-[24px] border border-orange-500/25 bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-4 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-orange-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Out of Stock ≤ 1 Month
          </span>
          <p className="text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight mt-2 text-orange-500">
            {oosLe1mList.length} SKUs
          </p>
        </div>

        <div className="wharf-alert-stat rounded-[24px] border border-rose-500/25 bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-4 flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-rose-500 flex items-center gap-1.5">
            <AlertOctagon className="w-3.5 h-3.5" />
            Out of Stock &gt; 1 Month
          </span>
          <p className="text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight mt-2 text-rose-500">
            {oosGt1mList.length} SKUs
          </p>
        </div>
      </div>

      {/* Sub-Tabs Filter Bar (Out of Stock, Low Stock, OOS <= 1m, OOS > 1m) */}
      <div className="shrink-0">
        <SegmentTabs
          tabs={[
            { key: 'all', label: 'All Alerts', icon: <Layers className="w-3.5 h-3.5" />, badge: allAlerts.length },
            { key: 'out_of_stock', label: 'Out of Stock', icon: <AlertOctagon className="w-3.5 h-3.5 text-red-500" />, badge: oosList.length },
            { key: 'low_stock', label: 'Low Stock Products', icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />, badge: lowList.length },
            { key: 'oos_le_1m', label: 'Out of Stock ≤ 1 Month', icon: <Clock className="w-3.5 h-3.5 text-orange-500" />, badge: oosLe1mList.length },
            { key: 'oos_gt_1m', label: 'Out of Stock > 1 Month', icon: <AlertOctagon className="w-3.5 h-3.5 text-rose-500" />, badge: oosGt1mList.length }
          ]}
          activeTab={activeTab}
          onChange={(t) => setActiveTab(t as StockAlertTab)}
        />
      </div>

      {/* Search + Category + Supplier + Rx Filters Toolbar */}
      <div className="wharf-card p-3.5 relative z-30 shrink-0">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <SearchInput
            size="md"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search alert products by name, brand, or SKU..."
            containerClassName="w-full sm:w-[280px] max-w-[300px]"
          />

          {/* Products Category Dropdown */}
          <div className="w-full sm:w-48 shrink-0">
            <SelectDropdown
              size="md"
              className="w-full"
              align="left"
              searchable={categories.length > 5}
              value={selectedCategory}
              onChange={val => setSelectedCategory(val)}
              options={[
                { value: 'All', label: 'All Categories' },
                ...categories.map(c => ({ value: c.name, label: c.name }))
              ]}
            />
          </div>

          {/* Supplier / Vendor Dropdown */}
          <div className="w-full sm:w-48 shrink-0">
            <SelectDropdown
              size="md"
              className="w-full"
              align="left"
              searchable={suppliers.length > 5}
              value={selectedSupplier}
              onChange={val => setSelectedSupplier(val)}
              options={[
                { value: 'All', label: 'All Suppliers' },
                ...suppliers.map(s => ({ value: s.id, label: s.company || s.name }))
              ]}
            />
          </div>

          {/* Rx / OTC Priority Dropdown */}
          <div className="w-full sm:w-40 shrink-0">
            <SelectDropdown
              size="md"
              className="w-full"
              align="right"
              icon={<Filter className="w-3.5 h-3.5" />}
              value={rxFilter}
              onChange={val => setRxFilter(val as any)}
              options={[
                { value: 'All', label: 'All Types (Rx/OTC)' },
                { value: 'rx', label: 'Rx / Schedule H' },
                { value: 'otc', label: 'Standard OTC' }
              ]}
            />
          </div>
        </div>
      </div>

      {/* Master Common DataTable */}
      <div key={activeTab} className="flex-1 min-h-0 tab-panel-translate">
        <DataTable
          columns={columns}
          data={filteredData}
          keyExtractor={(item) => item.id}
          loading={loading && products.length === 0}
          emptyMessage="No low stock or out-of-stock products match the selected filters."
          autoFitHeight={true}
          bottomOffset={36}
          infiniteScroll={true}
          totalCount={filteredData.length}
          onRowClick={(item) => onViewProduct(item)}
        />
      </div>
    </div>
  );
};
