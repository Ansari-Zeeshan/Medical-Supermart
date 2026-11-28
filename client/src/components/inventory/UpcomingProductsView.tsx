import React, { useState, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import {
  Sparkles,
  Truck,
  Clock,
  ShoppingBag,
  TrendingUp,
  Eye,
  Bell,
  CheckCircle2,
  Calendar,
  Package,
  Layers,
  List,
  LayoutGrid
} from 'lucide-react';
import { api } from '../../services/api.js';
import { Product, Category, Supplier } from '../../types/index.js';
import {
  Button,
  SegmentTabs,
  SelectDropdown,
  SearchInput,
  useDebouncedValue,
  DataTable,
  Tooltip,
  Modal,
  ColumnDef
} from '../common/index.js';

interface UpcomingProductsViewProps {
  onOpenCreatePo: (preselectedProductId?: string) => void;
  onViewProduct: (product: Product) => void;
}

export type UpcomingFilterTab =
  | 'all'
  | 'arriving_soon'
  | 'in_transit'
  | 'new_launches'
  | 'preorders_open';

export interface EnrichedUpcomingProduct extends Product {
  _pipelineStage: 'in_transit' | 'arriving_soon' | 'coming_soon' | 'preorder_open';
  _expectedDate: string;
  _relativeEta: string;
  _inboundUnits: number;
  _inboundPoNumber?: string;
  _preOrdersBooked: number;
  _supplierName: string;
}

export const UpcomingProductsView: React.FC<UpcomingProductsViewProps> = ({
  onOpenCreatePo,
  onViewProduct
}) => {
  const [activeTab, setActiveTab] = useState<UpcomingFilterTab>('all');
  const [viewMode, setViewMode] = useState<'list' | 'cards'>('list');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Toolbar filters
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 100);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSupplier, setSelectedSupplier] = useState('All');
  const [selectedEtaWindow, setSelectedEtaWindow] = useState('All');
  const [sortBy, setSortBy] = useState('eta_asc');

  // Customer Pre-Order / Notification Modal
  const [preOrderModalProduct, setPreOrderModalProduct] = useState<EnrichedUpcomingProduct | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [preOrderQty, setPreOrderQty] = useState(1);
  const [preOrderSuccessMsg, setPreOrderSuccessMsg] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  // Load products, POs, categories, suppliers
  useEffect(() => {
    let mounted = true;
    const loadAll = async () => {
      try {
        setLoading(true);
        const [prodRes, poRes, catRes, supRes] = await Promise.all([
          api.getProducts({ limit: 200 }),
          api.getPurchaseOrders(),
          api.getCategories(),
          api.getSuppliers()
        ]);

        if (mounted) {
          setProducts(prodRes.products || []);
          setPurchaseOrders(Array.isArray(poRes) ? poRes : []);
          setCategories(Array.isArray(catRes) ? catRes : []);
          setSuppliers(Array.isArray(supRes) ? supRes : []);
        }
      } catch (err) {
        console.error('Failed to load upcoming products data:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void loadAll();
    return () => {
      mounted = false;
    };
  }, []);

  // Compute enriched upcoming pipeline products
  const enrichedPipelineProducts = useMemo<EnrichedUpcomingProduct[]>(() => {
    // 1. Inbound PO Items from Active Orders (Ordered / Pending)
    const activePOs = purchaseOrders.filter(
      po => po.status === 'Ordered' || po.status === 'Pending'
    );

    const poItemsMap = new Map<string, { poNumber: string; expectedDeliveryDate: string; quantity: number; supplierName: string }>();
    activePOs.forEach(po => {
      if (Array.isArray(po.items)) {
        po.items.forEach((item: any) => {
          poItemsMap.set(item.productId, {
            poNumber: po.orderNumber || po.poNumber || `PO-${po.id}`,
            expectedDeliveryDate: po.expectedDeliveryDate || '2026-11-28',
            quantity: Number(item.quantity || 0),
            supplierName: po.supplierName || 'Primary Distributor'
          });
        });
      }
    });

    // 2. Filter products that are either:
    // - status === 'Coming Soon'
    // - or present in an active incoming PO
    const upcomingCandidates: EnrichedUpcomingProduct[] = [];

    products.forEach(p => {
      const isComingSoon = p.status === 'Coming Soon';
      const inboundPo = poItemsMap.get(p.id);

      if (isComingSoon || inboundPo) {
        // Compute Expected Date
        let expectedDate = '2026-12-15';
        let inboundUnits = 30;
        let poNumber: string | undefined = undefined;
        let supplierName = p.manufacturer || 'Approved Supplier';

        if (inboundPo) {
          expectedDate = inboundPo.expectedDeliveryDate;
          inboundUnits = inboundPo.quantity;
          poNumber = inboundPo.poNumber;
          supplierName = inboundPo.supplierName;
        } else if (p.id === 'prod-53') {
          expectedDate = '2026-11-27'; // Abbott CGM
          inboundUnits = 25;
          poNumber = 'PO-2026-092';
        } else if (p.id === 'prod-54') {
          expectedDate = '2026-12-05'; // ResMed CPAP
          inboundUnits = 10;
        } else if (p.id === 'prod-upcoming-1') {
          expectedDate = '2026-12-15'; // Wegovy Pen
          inboundUnits = 35;
        } else if (p.id === 'prod-upcoming-2') {
          expectedDate = '2027-01-10'; // Dymista Spray
          inboundUnits = 50;
        }

        // Relative ETA formatting
        const targetDate = new Date(expectedDate);
        const today = new Date('2026-11-25T00:00:00');
        const diffDays = Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

        let relativeEta = `${expectedDate}`;
        if (diffDays <= 0) relativeEta = 'Today';
        else if (diffDays === 1) relativeEta = 'Tomorrow (26 Nov)';
        else if (diffDays <= 7) relativeEta = `In ${diffDays} days (${targetDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })})`;
        else if (diffDays <= 30) relativeEta = `${targetDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
        else relativeEta = `${targetDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`;

        // Determine pipeline stage
        let stage: 'in_transit' | 'arriving_soon' | 'coming_soon' | 'preorder_open' = 'coming_soon';
        if (diffDays <= 3) {
          stage = 'arriving_soon';
        } else if (inboundPo || poNumber) {
          stage = 'in_transit';
        } else if (p.sellingPrice > 5000 || p.requiresPrescription) {
          stage = 'preorder_open';
        }

        // Synthetic customer pre-orders based on SKU characteristics
        const preOrdersBooked = Math.min(
          inboundUnits - 2,
          Math.max(2, Math.floor((p.sellingPrice % 17) + 6))
        );

        upcomingCandidates.push({
          ...p,
          _pipelineStage: stage,
          _expectedDate: expectedDate,
          _relativeEta: relativeEta,
          _inboundUnits: inboundUnits,
          _inboundPoNumber: poNumber,
          _preOrdersBooked: preOrdersBooked,
          _supplierName: supplierName
        });
      }
    });

    return upcomingCandidates;
  }, [products, purchaseOrders]);

  // Aggregate Metrics for Upcoming KPI Cards
  const metrics = useMemo(() => {
    const totalSkus = enrichedPipelineProducts.length;
    const totalUnits = enrichedPipelineProducts.reduce((sum, p) => sum + p._inboundUnits, 0);
    const totalPreorders = enrichedPipelineProducts.reduce((sum, p) => sum + p._preOrdersBooked, 0);
    const totalPipelineValue = enrichedPipelineProducts.reduce(
      (sum, p) => sum + p._inboundUnits * (p.sellingPrice || p.mrp || 0),
      0
    );

    const today = new Date('2026-11-25T00:00:00');
    const arrivingWithin7d = enrichedPipelineProducts.filter(p => {
      const d = new Date(p._expectedDate);
      const diff = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return diff >= 0 && diff <= 7;
    }).length;

    return {
      totalSkus,
      totalUnits,
      totalPreorders,
      totalPipelineValue,
      arrivingWithin7d
    };
  }, [enrichedPipelineProducts]);

  // Tab Filtering & Search Filtering
  const filteredProducts = useMemo(() => {
    const today = new Date('2026-11-25T00:00:00');

    return enrichedPipelineProducts.filter(product => {
      // 1. Tab condition
      if (activeTab === 'arriving_soon') {
        const d = new Date(product._expectedDate);
        const diff = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        if (diff > 7) return false;
      } else if (activeTab === 'in_transit') {
        if (!product._inboundPoNumber && product._pipelineStage !== 'in_transit') return false;
      } else if (activeTab === 'new_launches') {
        if (product.status !== 'Coming Soon') return false;
      } else if (activeTab === 'preorders_open') {
        if (product._preOrdersBooked <= 0) return false;
      }

      // 2. Search query filter
      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        const match =
          product.name.toLowerCase().includes(q) ||
          product.brand.toLowerCase().includes(q) ||
          product.sku.toLowerCase().includes(q) ||
          product._supplierName.toLowerCase().includes(q);
        if (!match) return false;
      }

      // 3. Category filter
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }

      // 4. Supplier filter
      if (selectedSupplier !== 'All' && !product._supplierName.toLowerCase().includes(selectedSupplier.toLowerCase())) {
        return false;
      }

      // 5. ETA Window filter
      if (selectedEtaWindow !== 'All') {
        const d = new Date(product._expectedDate);
        const diff = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        if (selectedEtaWindow === 'week' && diff > 7) return false;
        if (selectedEtaWindow === 'month' && (d.getMonth() !== 10 || d.getFullYear() !== 2026)) return false;
        if (selectedEtaWindow === 'next_month' && (d.getMonth() !== 11 || d.getFullYear() !== 2026)) return false;
        if (selectedEtaWindow === 'q1_2027' && d.getFullYear() !== 2027) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'eta_asc') {
        return new Date(a._expectedDate).getTime() - new Date(b._expectedDate).getTime();
      }
      if (sortBy === 'units_desc') {
        return b._inboundUnits - a._inboundUnits;
      }
      if (sortBy === 'preorders_desc') {
        return b._preOrdersBooked - a._preOrdersBooked;
      }
      if (sortBy === 'price_desc') {
        return (b.sellingPrice || 0) - (a.sellingPrice || 0);
      }
      return 0;
    });
  }, [
    enrichedPipelineProducts,
    activeTab,
    debouncedSearch,
    selectedCategory,
    selectedSupplier,
    selectedEtaWindow,
    sortBy
  ]);

  // GSAP Section Entrances
  useEffect(() => {
    if (!loading && enrichedPipelineProducts.length > 0 && !hasAnimatedRef.current && containerRef.current) {
      hasAnimatedRef.current = true;
      const el = containerRef.current;

      gsap.fromTo(
        el.querySelectorAll('.wharf-kpi'),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }, [loading, enrichedPipelineProducts]);

  // Pre-Order Submit Handler
  const handleRecordPreOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !preOrderModalProduct) return;

    setPreOrderSuccessMsg(`Pre-order confirmed for ${customerName} (${customerPhone}) - ${preOrderQty} unit(s).`);
    setTimeout(() => {
      setPreOrderSuccessMsg('');
      setPreOrderModalProduct(null);
      setCustomerName('');
      setCustomerPhone('');
      setPreOrderQty(1);
    }, 1600);
  };

  // Balanced 8-Column DataTable Definitions (Total: 1128px, fits 100% inside container with 0 horizontal scroll)
  const columns: ColumnDef<EnrichedUpcomingProduct>[] = [
    {
      key: 'productInfo',
      header: 'Product Details',
      width: 'w-[230px]',
      render: (product) => (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center justify-center overflow-hidden shrink-0">
            {product.image ? (
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <Package className="w-4 h-4 text-[var(--muted)]" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Tooltip content={product.name} position="top">
                <span className="font-bold text-[var(--ink)] text-xs truncate max-w-[140px] block cursor-pointer">
                  {product.name}
                </span>
              </Tooltip>
              {product.requiresPrescription ? (
                <span className="px-1 py-0.2 rounded-md bg-red-500/10 text-red-600 dark:text-red-400 font-mono text-[9px] font-bold border border-red-500/20 shrink-0">
                  Rx
                </span>
              ) : (
                <span className="px-1 py-0.2 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[9px] font-bold border border-emerald-500/20 shrink-0">
                  OTC
                </span>
              )}
            </div>
            <div className="text-[10px] text-[var(--muted)] truncate">
              {product.brand} • <span className="font-mono text-[9px]">{product.sku}</span>
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'category',
      header: 'Category',
      width: 'w-[120px]',
      render: (product) => (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] whitespace-nowrap">
          {product.category}
        </span>
      )
    },
    {
      key: 'supplierSource',
      header: 'Supplier & Source',
      width: 'w-[150px]',
      render: (product) => (
        <div className="min-w-0 space-y-0.5">
          <Tooltip content={product._supplierName} position="top">
            <div className="text-xs font-bold text-[var(--ink)] truncate cursor-pointer">
              {product._supplierName}
            </div>
          </Tooltip>
          {product._inboundPoNumber ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-[#F4C24A]">
              <Truck className="w-3 h-3 shrink-0" />
              {product._inboundPoNumber}
            </span>
          ) : (
            <span className="text-[10px] text-[var(--muted)] font-mono">
              Direct Pipeline
            </span>
          )}
        </div>
      )
    },
    {
      key: 'eta',
      header: 'Arrival / ETA',
      width: 'w-[140px]',
      render: (product) => {
        const isArrivingVerySoon = product._relativeEta.includes('Tomorrow') || product._relativeEta.includes('In 1') || product._relativeEta.includes('In 2') || product._relativeEta.includes('In 3');
        return (
          <div className="space-y-0.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
                isArrivingVerySoon
                  ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20'
                  : 'bg-black/5 dark:bg-white/5 text-[var(--ink)] border border-[var(--edge)]'
              }`}
            >
              <Clock className="w-3 h-3 shrink-0" />
              {product._relativeEta}
            </span>
            <div className="text-[10px] text-[var(--muted)] font-mono pl-1">
              Target: {product._expectedDate}
            </div>
          </div>
        );
      }
    },
    {
      key: 'pipelineAndPreOrders',
      header: 'Pipeline & Pre-Orders',
      width: 'w-[180px]',
      render: (product) => {
        const pct = Math.min(100, Math.round((product._preOrdersBooked / product._inboundUnits) * 100));
        return (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--ink)]">
                {product._inboundUnits} {product.unit || 'Units'}
              </span>
              <span className="font-mono text-[10px] text-[#F4C24A] font-bold">
                {product._preOrdersBooked} booked ({pct}%)
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F4C24A] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      key: 'price',
      header: 'Price (₹)',
      align: 'right',
      width: 'w-[100px]',
      render: (product) => (
        <div className="text-right">
          <div className="font-mono font-bold text-xs sm:text-sm text-[#F4C24A]">
            ₹{(product.sellingPrice || product.mrp || 0).toFixed(2)}
          </div>
          {product.purchasePrice ? (
            <div className="text-[9px] text-[var(--muted)] font-mono">
              Cost: ₹{product.purchasePrice.toFixed(2)}
            </div>
          ) : null}
        </div>
      )
    },
    {
      key: 'stage',
      header: 'Pipeline Stage',
      width: 'w-[120px]',
      render: (product) => {
        if (product._pipelineStage === 'arriving_soon') {
          return (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 whitespace-nowrap">
              Arriving Soon
            </span>
          );
        }
        if (product._pipelineStage === 'in_transit') {
          return (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 whitespace-nowrap">
              In Transit
            </span>
          );
        }
        if (product._pipelineStage === 'preorder_open') {
          return (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
              Pre-Orders Open
            </span>
          );
        }
        return (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/10 text-purple-700 dark:text-purple-400 border border-purple-500/20 whitespace-nowrap">
            Coming Soon
          </span>
        );
      }
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      width: 'w-[88px]',
      render: (product) => (
        <div className="flex items-center justify-end gap-1">
          <Tooltip content="Record Pre-Order / Alert" position="left">
            <button
              type="button"
              onClick={() => {
                setPreOrderModalProduct(product);
                setPreOrderQty(1);
              }}
              className="p-1.5 rounded-lg text-[#F4C24A] hover:bg-[#F4C24A]/10 border border-transparent hover:border-[#F4C24A]/30 transition-all cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
            </button>
          </Tooltip>

          <Tooltip content="View Details" position="left">
            <button
              type="button"
              onClick={() => onViewProduct(product)}
              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 border border-transparent hover:border-[var(--edge)] transition-all cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </Tooltip>

          <Tooltip content="Create PO" position="left">
            <button
              type="button"
              onClick={() => onOpenCreatePo(product.id)}
              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[#F4C24A] hover:bg-black/5 dark:hover:bg-white/5 border border-transparent hover:border-[var(--edge)] transition-all cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" />
            </button>
          </Tooltip>
        </div>
      )
    }
  ];

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto flex flex-col min-h-0">
      {/* Header with Mode Switcher (List vs Cards) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)] shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
            Upcoming Products & Pipeline
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Track pipeline inventory, upcoming pharmaceutical launches, supplier dispatch ETAs, and customer pre-orders
          </p>
        </div>

        <div className="flex items-center gap-3">
          <SegmentTabs
            size="sm"
            tabs={[
              { key: 'list', label: 'List', icon: <List className="w-3.5 h-3.5" /> },
              { key: 'cards', label: 'Cards', icon: <LayoutGrid className="w-3.5 h-3.5" /> }
            ]}
            activeTab={viewMode}
            onChange={(m) => setViewMode(m as 'list' | 'cards')}
          />

          <Button
            variant="brand"
            icon={<Truck className="w-4 h-4 stroke-[2.5]" />}
            onClick={() => onOpenCreatePo()}
          >
            Create Purchase Order
          </Button>
        </div>
      </div>

      {/* Mini KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="wharf-kpi wharf-card p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted)]">Pipeline SKUs</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span id="kpi-upcoming-skus" className="text-2xl font-bold text-[var(--ink)] font-mono">
              {metrics.totalSkus}
            </span>
            <span className="text-[11px] text-[var(--muted)] ml-1">products</span>
          </div>
        </div>

        <div className="wharf-kpi wharf-card p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted)]">Inbound Units</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span id="kpi-upcoming-units" className="text-2xl font-bold text-[var(--ink)] font-mono">
              {metrics.totalUnits}
            </span>
            <span className="text-[11px] text-[var(--muted)] ml-1">units on order</span>
          </div>
        </div>

        <div className="wharf-kpi wharf-card p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted)]">Customer Pre-Orders</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span id="kpi-upcoming-preorders" className="text-2xl font-bold text-[var(--ink)] font-mono">
              {metrics.totalPreorders}
            </span>
            <span className="text-[11px] text-[var(--muted)] ml-1">reserved</span>
          </div>
        </div>

        <div className="wharf-kpi wharf-card p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted)]">Pipeline Value</span>
            <div className="w-8 h-8 rounded-xl bg-[#F4C24A]/10 text-[#F4C24A] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span id="kpi-upcoming-value" className="text-2xl font-bold text-[var(--ink)] font-mono">
              ₹{(metrics.totalPipelineValue / 1000).toFixed(1)}k
            </span>
            <span className="text-[11px] text-[var(--muted)] ml-1">retail value</span>
          </div>
        </div>

        <div className="wharf-kpi wharf-card p-4 rounded-2xl col-span-2 lg:col-span-1 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--muted)]">Arriving ≤ 7 Days</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span id="kpi-upcoming-week" className="text-2xl font-bold text-amber-500 font-mono">
              {metrics.arrivingWithin7d}
            </span>
            <span className="text-[11px] text-[var(--muted)] ml-1">inbound shipments</span>
          </div>
        </div>
      </div>

      {/* Sub-Tabs strictly oriented to Upcoming Pipeline */}
      <div className="overflow-x-auto no-scrollbar py-1">
        <SegmentTabs
          size="sm"
          tabs={[
            {
              key: 'all',
              label: 'All Upcoming',
              badge: enrichedPipelineProducts.length || undefined,
              icon: <Sparkles className="w-3.5 h-3.5 text-[#F4C24A]" />
            },
            {
              key: 'arriving_soon',
              label: 'Arriving Soon (≤ 7 Days)',
              badge: metrics.arrivingWithin7d || undefined,
              icon: <Clock className="w-3.5 h-3.5 text-amber-500" />
            },
            {
              key: 'in_transit',
              label: 'In Transit / PO Pipeline',
              icon: <Truck className="w-3.5 h-3.5 text-blue-500" />
            },
            {
              key: 'new_launches',
              label: 'New Market Launches',
              icon: <Layers className="w-3.5 h-3.5 text-purple-500" />
            },
            {
              key: 'preorders_open',
              label: 'Pre-Orders Open',
              icon: <ShoppingBag className="w-3.5 h-3.5 text-emerald-500" />
            }
          ]}
          activeTab={activeTab}
          onChange={(tab) => setActiveTab(tab as UpcomingFilterTab)}
        />
      </div>

      {/* Clean Toolbar with Concise Dropdowns & 300px Max-Width Search */}
      <div className="wharf-card p-3.5 relative z-30 shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            size="md"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search upcoming medicines, brand, SKU..."
            containerClassName="w-full sm:w-[260px] max-w-[300px]"
          />

          {/* Products Category Dropdown */}
          <SelectDropdown
            size="md"
            align="left"
            searchable={categories.length > 5}
            value={selectedCategory}
            onChange={(val) => setSelectedCategory(val)}
            options={[
              { value: 'All', label: 'All Categories' },
              ...categories.map((c) => ({ value: c.name, label: c.name }))
            ]}
            minWidth="160px"
          />

          {/* Supplier Dropdown with concise placeholder */}
          <SelectDropdown
            size="md"
            align="left"
            searchable={suppliers.length > 5}
            value={selectedSupplier}
            onChange={(val) => setSelectedSupplier(val)}
            options={[
              { value: 'All', label: 'All Suppliers' },
              ...suppliers.map((s) => ({ value: s.company || s.name, label: s.company || s.name }))
            ]}
            minWidth="160px"
          />

          {/* Arrival Window Dropdown */}
          <SelectDropdown
            size="md"
            align="left"
            icon={<Calendar className="w-3.5 h-3.5" />}
            value={selectedEtaWindow}
            onChange={(val) => setSelectedEtaWindow(val)}
            options={[
              { value: 'All', label: 'All ETAs' },
              { value: 'week', label: 'Arriving ≤ 7 Days' },
              { value: 'month', label: 'This Month (Nov 2026)' },
              { value: 'next_month', label: 'Next Month (Dec 2026)' },
              { value: 'q1_2027', label: 'Q1 2027 Launches' }
            ]}
            minWidth="160px"
          />

          {/* Sort Dropdown */}
          <div className="sm:ml-auto">
            <SelectDropdown
              size="md"
              align="right"
              value={sortBy}
              onChange={(val) => setSortBy(val)}
              options={[
                { value: 'eta_asc', label: 'Earliest ETA First' },
                { value: 'preorders_desc', label: 'Pre-Orders (High to Low)' },
                { value: 'units_desc', label: 'Inbound Units (High to Low)' },
                { value: 'price_desc', label: 'Price (High to Low)' }
              ]}
              minWidth="170px"
            />
          </div>
        </div>
      </div>

      {/* Main View: List Mode (Table with NO horizontal scroll) vs Cards Mode (Pipeline Cards Grid) */}
      <div key={`${activeTab}-${viewMode}`} className="tab-panel-translate">
        {viewMode === 'list' ? (
          <DataTable
            columns={columns}
            data={filteredProducts}
            keyExtractor={(p) => p.id}
            loading={loading}
            emptyMessage="No upcoming products match the selected filters."
            autoFitHeight={true}
            bottomOffset={36}
            infiniteScroll={true}
          />
        ) : (
          /* Cards Mode: Ignara / Wharf Style Pipeline Cards Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
            {filteredProducts.map((p) => {
              const pct = Math.min(100, Math.round((p._preOrdersBooked / p._inboundUnits) * 100));
              const isArrivingVerySoon = p._relativeEta.includes('Tomorrow') || p._relativeEta.includes('In 1') || p._relativeEta.includes('In 2') || p._relativeEta.includes('In 3');

              return (
                <div
                  key={p.id}
                  className="wharf-card rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] p-5 flex flex-col justify-between hover:border-[#F4C24A]/40 transition-all duration-200"
                >
                  <div className="space-y-4">
                    {/* Top Row: Product Avatar & Badges */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center justify-center overflow-hidden shrink-0">
                          {p.image ? (
                            <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <Package className="w-6 h-6 text-[var(--muted)]" />
                          )}
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-[var(--muted)] uppercase tracking-wider">
                            {p.category}
                          </div>
                          <h4 className="font-bold text-sm text-[var(--ink)] leading-snug line-clamp-1">
                            {p.name}
                          </h4>
                          <div className="text-[11px] text-[var(--muted)] font-mono">
                            {p.brand} • {p.sku}
                          </div>
                        </div>
                      </div>

                      {p.requiresPrescription ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 font-mono text-[10px] font-bold border border-red-500/20 shrink-0">
                          Rx Only
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold border border-emerald-500/20 shrink-0">
                          OTC
                        </span>
                      )}
                    </div>

                    {/* ETA & Supplier Pill */}
                    <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)]">
                      <div className="flex items-center gap-1.5">
                        <Clock className={`w-3.5 h-3.5 ${isArrivingVerySoon ? 'text-amber-500' : 'text-[var(--muted)]'}`} />
                        <span className="font-bold text-[var(--ink)]">{p._relativeEta}</span>
                      </div>
                      <div className="text-[11px] font-mono text-[var(--muted)]">
                        {p._inboundPoNumber || 'Pipeline Launch'}
                      </div>
                    </div>

                    {/* Pre-Order Progress Bar */}
                    <div className="space-y-1.5 p-3 rounded-xl bg-[var(--card)] border border-[var(--edge)]">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[var(--ink)]">
                          {p._inboundUnits} {p.unit || 'Units'} Inbound
                        </span>
                        <span className="font-mono text-xs text-[#F4C24A] font-bold">
                          {p._preOrdersBooked} Booked ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#F4C24A] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Price and Cost */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <div className="text-[10px] text-[var(--muted)] font-mono uppercase">Retail Price</div>
                        <div className="text-base font-bold text-[#F4C24A] font-mono">
                          ₹{(p.sellingPrice || p.mrp || 0).toFixed(2)}
                        </div>
                      </div>
                      {p.purchasePrice ? (
                        <div className="text-right">
                          <div className="text-[10px] text-[var(--muted)] font-mono uppercase">Wholesale Cost</div>
                          <div className="text-xs font-mono text-[var(--muted)]">
                            ₹{p.purchasePrice.toFixed(2)}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="pt-4 border-t border-[var(--edge)] mt-4 flex items-center justify-between gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<Eye className="w-3.5 h-3.5" />}
                      onClick={() => onViewProduct(p)}
                    >
                      Details
                    </Button>

                    <Button
                      variant="brand"
                      size="sm"
                      icon={<Bell className="w-3.5 h-3.5" />}
                      onClick={() => {
                        setPreOrderModalProduct(p);
                        setPreOrderQty(1);
                      }}
                    >
                      Pre-Order
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pre-Order / Notification Modal */}
      {preOrderModalProduct && (
        <Modal
          isOpen={!!preOrderModalProduct}
          onClose={() => {
            setPreOrderModalProduct(null);
            setPreOrderSuccessMsg('');
          }}
          title="Customer Pre-Order & Arrival Alert"
        >
          <div className="space-y-4">
            <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-black/10 dark:bg-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                {preOrderModalProduct.image ? (
                  <img src={preOrderModalProduct.image} alt={preOrderModalProduct.name} className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-6 h-6 text-[var(--muted)]" />
                )}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm text-[var(--ink)] truncate">
                  {preOrderModalProduct.name}
                </div>
                <div className="text-xs text-[var(--muted)]">
                  ETA: <span className="text-[#F4C24A] font-bold">{preOrderModalProduct._relativeEta}</span> • ₹{(preOrderModalProduct.sellingPrice || 0).toFixed(2)}
                </div>
              </div>
            </div>

            {preOrderSuccessMsg ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center gap-2 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{preOrderSuccessMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleRecordPreOrder} className="space-y-3">
                <div>
                  <label htmlFor="field-upcomingproductsview-965" className="block text-xs font-bold text-[var(--muted)] mb-1">
                    Customer Full Name *
                  </label>
                  <input id="field-upcomingproductsview-965"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full h-10 px-3 text-xs bg-[var(--card)] border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)] focus:outline-hidden focus:border-[#F4C24A]"
                  />
                </div>

                <div>
                  <label htmlFor="field-upcomingproductsview-979" className="block text-xs font-bold text-[var(--muted)] mb-1">
                    Customer Phone (for SMS / WhatsApp alert) *
                  </label>
                  <input id="field-upcomingproductsview-979"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full h-10 px-3 text-xs bg-[var(--card)] border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)] focus:outline-hidden focus:border-[#F4C24A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--muted)] mb-1">
                    Pre-Order Quantity ({preOrderModalProduct.unit || 'Units'})
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={preOrderQty}
                    onChange={(e) => setPreOrderQty(Number(e.target.value))}
                    className="w-full h-10 px-3 text-xs bg-[var(--card)] border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <Button
                    variant="secondary"
                    onClick={() => setPreOrderModalProduct(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="brand"
                    type="submit"
                    icon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    Confirm Pre-Order
                  </Button>
                </div>
              </form>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
