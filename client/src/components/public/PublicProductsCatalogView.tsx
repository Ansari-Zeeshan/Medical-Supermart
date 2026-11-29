import React, { useState, useMemo, useRef, useEffect } from 'react';
import gsap from 'gsap';
import {
  SlidersHorizontal,
  ShoppingBag,
  Plus,
  Minus,
  CheckCircle2,
  Loader2,
  X,
  RotateCcw,
  ChevronRight,
  ShieldCheck,
  Zap,
  PackageCheck,
  Bookmark
} from 'lucide-react';
import { Product } from '../../types/index.js';
import { PublicCartItem, getEffectiveVariants } from './types.js';
import { SearchInput } from '../common/SearchInput.js';
import { SelectDropdown } from '../common/SelectDropdown.js';
import { SegmentTabs } from '../common/SegmentTabs.js';
import { PageBanner } from '../common/PageBanner.js';

interface PublicProductsCatalogViewProps {
  products: Product[];
  categories: any[];
  cartItems: PublicCartItem[];
  savedForLaterItems?: PublicCartItem[];
  initialCategory?: string;
  onAddToCart: (item: PublicCartItem) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onSaveForLater?: (item: PublicCartItem) => void;
  onViewProductDetails: (product: Product, initialVariantId?: string) => void;
  onNavigateToHome: () => void;
}

export const PublicProductsCatalogView: React.FC<PublicProductsCatalogViewProps> = ({
  products,
  cartItems,
  savedForLaterItems = [],
  initialCategory = 'All',
  onAddToCart,
  onUpdateCartQty,
  onSaveForLater,
  onViewProductDetails,
  onNavigateToHome
}) => {
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'All');

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);
  const [prescriptionFilter, setPrescriptionFilter] = useState<'all' | 'otc' | 'rx'>('all');
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [discountOnly, setDiscountOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price_low' | 'price_high' | 'name'>('popular');

  // Selected variant per product state
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const handleSelectProductVariant = (productId: string, variantId: string) => {
    setSelectedVariants(prev => ({ ...prev, [productId]: variantId }));
  };

  // Mobile drawer filter toggle
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Infinite Scroll state
  const [visibleCount, setVisibleCount] = useState(16);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const productsGridRef = useRef<HTMLDivElement>(null);

  const categoryOptions = [
    { id: 'All', label: 'All Products', icon: '🛍️' },
    { id: 'Medicines', label: 'Medicines & Rx', icon: '💊' },
    { id: 'Daily Goods', label: 'Daily Goods', icon: '🧴' },
    { id: 'Vitamins', label: 'Vitamins & Immunity', icon: '🍊' },
    { id: 'Baby Care', label: 'Baby & Pediatric Care', icon: '🍼' },
    { id: 'Personal Care', label: 'Personal & Skin Care', icon: '✨' },
    { id: 'Devices', label: 'Medical Devices & Kits', icon: '🩺' }
  ];

  // Helper for dynamic category count calculation
  const getCategoryCount = (targetId: string) => {
    if (targetId === 'All') return products.length;
    const target = targetId.toLowerCase();
    return products.filter(p => {
      const cat = (p.category || '').toLowerCase();
      if (target === 'medicines' && (cat.includes('med') || cat.includes('rx') || cat.includes('antibiotic') || cat.includes('analgesic') || cat.includes('cardio') || cat.includes('diabet'))) return true;
      if (target === 'daily goods' && (cat.includes('daily') || cat.includes('essential') || cat.includes('supermart') || cat.includes('nutrition') || cat.includes('wellness'))) return true;
      if (target === 'vitamins' && (cat.includes('vit') || cat.includes('immun') || cat.includes('supplement'))) return true;
      if (target === 'baby care' && (cat.includes('baby') || cat.includes('pediatric') || cat.includes('matern'))) return true;
      if (target === 'personal care' && (cat.includes('personal') || cat.includes('skin') || cat.includes('hygiene'))) return true;
      if (target === 'devices' && (cat.includes('device') || cat.includes('equip') || cat.includes('monitor') || cat.includes('first aid'))) return true;
      return cat.includes(target);
    }).length;
  };

  // Comprehensive Filter pipeline
  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        // 1. Category filter
        if (selectedCategory !== 'All') {
          const cat = (p.category || '').toLowerCase();
          const target = selectedCategory.toLowerCase();
          if (target === 'medicines' && !cat.includes('med') && !cat.includes('rx') && !cat.includes('antibiotic') && !cat.includes('analgesic') && !cat.includes('cardio') && !cat.includes('diabet')) return false;
          else if (target === 'daily goods' && !cat.includes('daily') && !cat.includes('essential') && !cat.includes('supermart') && !cat.includes('nutrition') && !cat.includes('wellness')) return false;
          else if (target === 'vitamins' && !cat.includes('vit') && !cat.includes('immun') && !cat.includes('supplement')) return false;
          else if (target === 'baby care' && !cat.includes('baby') && !cat.includes('pediatric') && !cat.includes('matern')) return false;
          else if (target === 'personal care' && !cat.includes('personal') && !cat.includes('skin') && !cat.includes('hygiene')) return false;
          else if (target === 'devices' && !cat.includes('device') && !cat.includes('equip') && !cat.includes('monitor') && !cat.includes('first aid')) return false;
          else if (!cat.includes(target) && target !== 'medicines' && target !== 'daily goods') return false;
        }

        // 2. Prescription requirement filter
        if (prescriptionFilter === 'rx' && !p.requiresPrescription) return false;
        if (prescriptionFilter === 'otc' && p.requiresPrescription) return false;

        // 3. Price range filter
        const price = p.sellingPrice || p.mrp || 0;
        if (price < minPrice || price > maxPrice) return false;

        // 4. In Stock filter
        if (inStockOnly && (p.stock === 0 || p.status === 'Out of Stock')) return false;

        // 5. Discount filter (> 10% OFF)
        if (discountOnly) {
          const mrp = p.mrp || price;
          const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
          if (discountPct < 10) return false;
        }

        // 6. Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = (p.name || '').toLowerCase().includes(q);
          const matchBrand = (p.brand || '').toLowerCase().includes(q);
          const matchSku = (p.sku || '').toLowerCase().includes(q);
          return matchName || matchBrand || matchSku;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_low') return (a.sellingPrice || a.mrp || 0) - (b.sellingPrice || b.mrp || 0);
        if (sortBy === 'price_high') return (b.sellingPrice || b.mrp || 0) - (a.sellingPrice || a.mrp || 0);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return 0; // Default: Popular
      });
  }, [products, selectedCategory, prescriptionFilter, minPrice, maxPrice, inStockOnly, discountOnly, searchQuery, sortBy]);

  // Active filters count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== 'All') count++;
    if (prescriptionFilter !== 'all') count++;
    if (minPrice > 0 || maxPrice < 5000) count++;
    if (inStockOnly) count++;
    if (discountOnly) count++;
    if (searchQuery.trim()) count++;
    return count;
  }, [selectedCategory, prescriptionFilter, minPrice, maxPrice, inStockOnly, discountOnly, searchQuery]);

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedCategory('All');
    setPrescriptionFilter('all');
    setMinPrice(0);
    setMaxPrice(5000);
    setInStockOnly(false);
    setDiscountOnly(false);
    setSearchQuery('');
  };

  // Reset pagination on filter updates
  useEffect(() => {
    setVisibleCount(16);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [selectedCategory, prescriptionFilter, minPrice, maxPrice, inStockOnly, discountOnly, searchQuery, sortBy]);

  // Staggered fluid entrance animation on filter changes
  useEffect(() => {
    if (!productsGridRef.current) return;
    const cards = productsGridRef.current.children;
    if (cards.length > 0) {
      gsap.killTweensOf(cards);
      gsap.fromTo(
        cards,
        {
          opacity: 0,
          scale: 0.94,
          y: 14
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.02,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        }
      );
    }
  }, [selectedCategory, prescriptionFilter, minPrice, maxPrice, inStockOnly, discountOnly, sortBy]);

  // Infinite Scroll IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      entries => {
        const [entry] = entries;
        if (entry.isIntersecting && visibleCount < filteredProducts.length && !isLoadingMore) {
          setIsLoadingMore(true);
          setTimeout(() => {
            setVisibleCount(prev => Math.min(prev + 16, filteredProducts.length));
            setIsLoadingMore(false);
          }, 250);
        }
      },
      {
        root: scrollContainerRef.current,
        rootMargin: '120px',
        threshold: 0.1
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [visibleCount, filteredProducts.length, isLoadingMore]);

  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount);
  }, [filteredProducts, visibleCount]);

  // Reusable Filter Sidebar Content Component
  const renderFilterSidebarContent = () => (
    <div className="space-y-6">
      {/* 1. Header with Active Filter Count & Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--edge)]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#86600A] dark:text-[#F4C24A]" />
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--ink)] font-heading">
            Filter & Refine
          </h3>
          {activeFiltersCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#F4C24A] text-[#1F1F24] font-bold text-[10px] font-mono">
              {activeFiltersCount}
            </span>
          )}
        </div>

        {activeFiltersCount > 0 && (
          <button
            onClick={handleResetFilters}
            className="text-xs text-[var(--muted)] hover:text-[#86600A] dark:hover:text-[#F4C24A] flex items-center gap-1 font-semibold transition-colors cursor-pointer"
            title="Reset all applied filters"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset All</span>
          </button>
        )}
      </div>

      {/* 2. Prescription Filter (SegmentTabs with Translating Pill) */}
      <div className="space-y-2.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
          Prescription Requirement
        </span>
        <SegmentTabs
          tabs={[
            { key: 'all', label: 'All' },
            { key: 'otc', label: 'OTC Only' },
            { key: 'rx', label: 'Rx Only' }
          ]}
          activeTab={prescriptionFilter}
          onChange={key => setPrescriptionFilter(key as any)}
          variant="brand"
          size="sm"
          className="w-full"
        />
      </div>

      {/* 3. Category Filter List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
            Formulation Category
          </span>
          <span className="text-[10px] text-[var(--muted)] font-mono">
            {products.length} Items
          </span>
        </div>

        <div className="space-y-1 max-h-56 overflow-y-auto pr-1 select-none">
          {categoryOptions.map(cat => {
            const isSelected = selectedCategory === cat.id;
            const count = getCategoryCount(cat.id);

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                  isSelected
                    ? 'bg-[#F4C24A]/20 dark:bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] font-bold border border-[#F4C24A]/30 shadow-xs'
                    : 'text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="text-sm shrink-0">{cat.icon}</span>
                  <span className="truncate">{cat.label}</span>
                </div>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full shrink-0 ${
                    isSelected
                      ? 'bg-[#F4C24A] text-[#1F1F24] font-extrabold'
                      : 'bg-black/5 dark:bg-white/10 text-[var(--muted)]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Price Range Filter */}
      <div className="space-y-3 pt-1 border-t border-[var(--edge)]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
            Price Range
          </span>
          <span className="text-xs font-bold text-[#86600A] dark:text-[#F4C24A] font-mono">
            ₹{minPrice} — ₹{maxPrice >= 5000 ? '5,000+' : maxPrice}
          </span>
        </div>

        {/* Quick Price Preset Chips */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'All', min: 0, max: 5000 },
            { label: '< ₹200', min: 0, max: 200 },
            { label: '₹200 - ₹500', min: 200, max: 500 },
            { label: '₹500 - ₹1.5k', min: 500, max: 1500 },
            { label: '₹1.5k+', min: 1500, max: 5000 }
          ].map(preset => {
            const isPresetActive = minPrice === preset.min && maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setMinPrice(preset.min);
                  setMaxPrice(preset.max);
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  isPresetActive
                    ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
                    : 'bg-black/5 dark:bg-white/5 text-[var(--muted)] hover:text-[var(--ink)] border border-[var(--hair)]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Range Slider for Max Price */}
        <div className="space-y-1">
          <input
            type="range"
            min={100}
            max={5000}
            step={50}
            value={maxPrice}
            onChange={e => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[#F4C24A] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-[var(--muted)] font-mono">
            <span>₹0</span>
            <span>₹2,500</span>
            <span>₹5,000+</span>
          </div>
        </div>
      </div>

      {/* 5. Fast Delivery & Discount Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-[var(--edge)]">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
          Stock & Offers
        </span>

        {/* In Stock Only Checkbox */}
        <label className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer text-xs font-medium text-[var(--ink)] transition-colors">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={e => setInStockOnly(e.target.checked)}
            className="w-4 h-4 rounded text-[#F4C24A] focus:ring-[#F4C24A] accent-[#F4C24A] cursor-pointer"
          />
          <div className="flex items-center gap-1.5">
            <PackageCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>In Stock Only</span>
          </div>
        </label>

        {/* Verified Discounts Only Checkbox */}
        <label className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer text-xs font-medium text-[var(--ink)] transition-colors">
          <input
            type="checkbox"
            checked={discountOnly}
            onChange={e => setDiscountOnly(e.target.checked)}
            className="w-4 h-4 rounded text-[#F4C24A] focus:ring-[#F4C24A] accent-[#F4C24A] cursor-pointer"
          />
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Special Deals (&gt; 10% Off)</span>
          </div>
        </label>
      </div>

      {/* 6. Statutory Assurance Note */}
      <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] space-y-1">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>100% Verified Pharmacy Dispensing</span>
        </div>
        <p className="text-[10px] text-[var(--muted)] leading-relaxed">
          All Rx products require valid registered medical practitioner prescriptions before order dispatch.
        </p>
      </div>
    </div>
  );

  return (
    <div className="w-full space-y-4 sm:space-y-5 animate-in fade-in duration-300">
      
      {/* 1. Common Unified Page Banner */}
      <PageBanner
        badgeText={`${products.length} DCGI Formulations • 2-Hr Insulated Dispatch`}
        badgeIcon={<ShoppingBag className="w-3.5 h-3.5" />}
        title="PRODUCTS COLLECTION"
        breadcrumbLabel="Products"
        onNavigateToHome={onNavigateToHome}
      />

      {/* 2. Main 2-Column Responsive Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          
          {/* ============================================================== */}
          {/* COLUMN 1: LEFT FILTER SIDEBAR (Desktop Sticky, Mobile Drawer)   */}
          {/* ============================================================== */}
          <aside className="hidden lg:block w-72 xl:w-80 shrink-0 sticky top-24">
            <div className="p-5 rounded-3xl bg-[var(--card)] border border-[var(--edge)] shadow-xs">
              {renderFilterSidebarContent()}
            </div>
          </aside>

          {/* ============================================================== */}
          {/* COLUMN 2: RIGHT PRODUCTS COLLECTION & TOOLBAR                  */}
          {/* ============================================================== */}
          <main className="flex-1 min-w-0 w-full space-y-4">
            
            {/* Top Toolbar in Right Column */}
            <div className="p-4 rounded-3xl bg-[var(--card)] border border-[var(--edge)] shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                
                {/* Search Input */}
                <div className="w-full sm:flex-1">
                  <SearchInput
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onClear={() => setSearchQuery('')}
                    placeholder="Search by medicine, brand, salt, or SKU..."
                    size="md"
                    containerClassName="w-full"
                  />
                </div>

                {/* Right controls: Mobile Filter button + Sort Dropdown */}
                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end shrink-0">
                  
                  {/* Mobile Filter Button (visible < lg) */}
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="lg:hidden flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] hover:border-[#F4C24A] text-xs font-bold text-[var(--ink)] cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                    <span>Filters</span>
                    {activeFiltersCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[#F4C24A] text-[#1F1F24] font-bold text-[10px] flex items-center justify-center">
                        {activeFiltersCount}
                      </span>
                    )}
                  </button>

                  {/* Common Module: SelectDropdown for Sorting */}
                  <div className="min-w-[160px] sm:min-w-[190px]">
                    <SelectDropdown
                      value={sortBy}
                      onChange={val => setSortBy(val as any)}
                      options={[
                        { value: 'popular', label: 'Sort: Most Popular' },
                        { value: 'price_low', label: 'Price: Low to High' },
                        { value: 'price_high', label: 'Price: High to Low' },
                        { value: 'name', label: 'Name: A to Z' }
                      ]}
                      size="sm"
                      minWidth="100%"
                    />
                  </div>
                </div>
              </div>

              {/* Active Filter Pills Bar (Dismissible Tags) */}
              {activeFiltersCount > 0 && (
                <div className="pt-2 border-t border-[var(--hair)] flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-[var(--muted)]">Active:</span>

                  {selectedCategory !== 'All' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] border border-[#F4C24A]/30 text-[11px] font-bold">
                      <span>{selectedCategory}</span>
                      <button onClick={() => setSelectedCategory('All')} className="cursor-pointer hover:opacity-75">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}

                  {prescriptionFilter !== 'all' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] border border-[#F4C24A]/30 text-[11px] font-bold">
                      <span>{prescriptionFilter === 'rx' ? 'Rx Only' : 'OTC Only'}</span>
                      <button onClick={() => setPrescriptionFilter('all')} className="cursor-pointer hover:opacity-75">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}

                  {(minPrice > 0 || maxPrice < 5000) && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] border border-[#F4C24A]/30 text-[11px] font-bold">
                      <span>₹{minPrice} - ₹{maxPrice}</span>
                      <button
                        onClick={() => {
                          setMinPrice(0);
                          setMaxPrice(5000);
                        }}
                        className="cursor-pointer hover:opacity-75"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}

                  {inStockOnly && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[11px] font-bold">
                      <span>In Stock</span>
                      <button onClick={() => setInStockOnly(false)} className="cursor-pointer hover:opacity-75">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}

                  {discountOnly && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-[11px] font-bold">
                      <span>&gt;10% Off Deals</span>
                      <button onClick={() => setDiscountOnly(false)} className="cursor-pointer hover:opacity-75">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}

                  {searchQuery && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)] text-[11px] font-bold">
                      <span>"{searchQuery}"</span>
                      <button onClick={() => setSearchQuery('')} className="cursor-pointer hover:opacity-75">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}

                  <button
                    onClick={handleResetFilters}
                    className="text-[11px] font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline cursor-pointer ml-auto"
                  >
                    Clear All
                  </button>
                </div>
              )}
            </div>

            {/* Showing Count Status Bar */}
            <div className="flex items-center justify-between text-xs text-[var(--muted)] px-1">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>
                  Showing <strong>{displayedProducts.length}</strong> of <strong>{filteredProducts.length}</strong> formulations
                </span>
              </span>
              <span className="text-[11px] font-medium hidden sm:inline text-[var(--muted)]">
                ⚡ Dispatched via Insulated Fleet in 2 Hours
              </span>
            </div>

            {/* Products Dedicated Scroll Container */}
            {filteredProducts.length === 0 ? (
              <div className="p-16 text-center rounded-3xl bg-[var(--card)] border border-[var(--edge)] space-y-4">
                <div className="w-16 h-16 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center mx-auto text-2xl">
                  🔍
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[var(--ink)]">No products matched your criteria</h3>
                  <p className="text-xs text-[var(--muted)] max-w-sm mx-auto">
                    Try relaxing your price slider, clearing category filters, or searching with another active salt name.
                  </p>
                </div>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-2xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs cursor-pointer hover:bg-[#e0b040] transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div
                ref={scrollContainerRef}
                className="max-h-[calc(100vh-210px)] overflow-y-auto pr-1 space-y-4 overscroll-contain"
                style={{
                  scrollbarWidth: 'thin',
                  scrollbarColor: 'var(--edge) transparent'
                }}
              >
                {/* 2-Column Mobile, 3-to-4 Column Desktop Pharmacy Grid */}
                <div
                  ref={productsGridRef}
                  className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4"
                >
                  {displayedProducts.map(product => {
                    const variants = getEffectiveVariants(product);
                    const chosenId = selectedVariants[product.id];
                    const activeVariant =
                      variants.find(v => v.id === chosenId) ||
                      variants.find(v => v.isDefault) ||
                      variants[0];

                    const price = activeVariant.sellingPrice;
                    const mrp = activeVariant.mrp;
                    const discountPct =
                      activeVariant.discountPercent ??
                      (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
                    const isRx = !!product.requiresPrescription;
                    const imgSrc = (product as any).imageUrl || product.image;

                    const itemKey = `${product.id}::${activeVariant.id}`;
                    const inCart = cartItems.find(i => {
                      const k = i.id || (i.variantId ? `${i.productId}::${i.variantId}` : i.productId);
                      return k === itemKey || (i.productId === product.id && i.variantId === activeVariant.id);
                    });
                    const isSaved = savedForLaterItems.some(i => {
                      const k = i.id || (i.variantId ? `${i.productId}::${i.variantId}` : i.productId);
                      return k === itemKey || (i.productId === product.id && i.variantId === activeVariant.id);
                    });

                    return (
                      <div
                        key={product.id}
                        className="group relative flex flex-col justify-between p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-slate-200/90 dark:border-white/10 hover:border-[#F4C24A]/70 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 min-w-0"
                      >
                        <div>
                          {/* Elevated Studio Product Image Container */}
                          <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onViewProductDetails(product, activeVariant.id); } }}
                            onClick={() => onViewProductDetails(product, activeVariant.id)}
                            className="h-24 sm:h-32 w-full rounded-lg sm:rounded-xl bg-gradient-to-b from-slate-50 to-slate-100/90 dark:from-white/[0.04] dark:to-white/[0.01] border border-[var(--hair)] flex items-center justify-center relative overflow-hidden mb-2 sm:mb-2.5 cursor-pointer group-hover:border-[#F4C24A]/40 transition-colors"
                            title="Click to view product details"
                          >
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={product.name}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-14 h-14 rounded-2xl bg-white/80 dark:bg-white/10 shadow-xs border border-black/5 dark:border-white/10 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300 select-none">
                                {product.category?.toLowerCase().includes('device')
                                  ? '🩺'
                                  : product.category?.toLowerCase().includes('vit')
                                  ? '🍊'
                                  : product.category?.toLowerCase().includes('baby')
                                  ? '🍼'
                                  : product.category?.toLowerCase().includes('daily')
                                  ? '🧴'
                                  : '💊'}
                              </div>
                            )}

                            {/* Top Left: Rx / OTC Pill */}
                            <span
                              className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider shadow-xs backdrop-blur-xs ${
                                isRx
                                  ? 'bg-rose-500/95 text-white'
                                  : 'bg-emerald-600/95 text-white'
                              }`}
                            >
                              {isRx ? 'Rx' : 'OTC'}
                            </span>

                            {/* Top Right: Discount Pill */}
                            {discountPct > 0 && (
                              <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-[#F4C24A] text-[#1F1F24] font-black text-[9px] shadow-xs">
                                {discountPct}% OFF
                              </span>
                            )}

                            {/* Bottom Right: Clean Save for Later Icon (No hover pop-in button clutter) */}
                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                onSaveForLater?.({
                                  id: itemKey,
                                  productId: product.id,
                                  variantId: activeVariant.id,
                                  variantName: activeVariant.packSize || activeVariant.name,
                                  name: product.name,
                                  brand: product.brand || 'Mediseba',
                                  price,
                                  mrp,
                                  quantity: 1,
                                  unit: activeVariant.packSize || product.unit || 'Pack',
                                  requiresPrescription: isRx,
                                  category: product.category || 'General',
                                  image: imgSrc
                                });
                              }}
                              className={`absolute bottom-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer z-10 backdrop-blur-xs shadow-xs ${
                                isSaved
                                  ? 'bg-[#F4C24A] text-[#1F1F24]'
                                  : 'bg-white/85 dark:bg-[#1F1F24]/80 text-[var(--muted)] hover:text-[#1F1F24] hover:bg-[#F4C24A] border border-black/10 dark:border-white/10'
                              }`}
                              title={isSaved ? 'Saved for Later' : 'Save for Later'}
                              aria-label={isSaved ? 'Saved for Later' : 'Save for Later'}
                            >
                              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                            </button>
                          </div>

                          {/* Product Details (Clickable for More Details) */}
                          <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onViewProductDetails(product, activeVariant.id); } }}
                            onClick={() => onViewProductDetails(product, activeVariant.id)}
                            className="space-y-1 cursor-pointer"
                            title="Click to view complete details"
                          >
                            <div className="flex items-center justify-between text-[9px] sm:text-[9.5px] text-[var(--muted)] font-mono uppercase tracking-wider gap-1">
                              <span className="truncate max-w-[76px] sm:max-w-[120px] font-semibold">{product.brand || 'GENUINE'}</span>
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold shrink-0">
                                ★ 4.9
                              </span>
                            </div>

                            <h3
                              className="text-xs sm:text-[13px] font-bold text-[var(--ink)] line-clamp-2 sm:line-clamp-1 leading-snug group-hover:text-[#86600A] dark:group-hover:text-[#F4C24A] transition-colors font-heading"
                              title={product.name}
                            >
                              {product.name}
                            </h3>

                            {/* Flavors / Varieties Subtitle */}
                            {product.flavors && product.flavors.length > 0 ? (
                              <p className="text-[10px] font-semibold text-[#86600A] dark:text-[#F4C24A] truncate">
                                ✨ {product.flavors.length} Varieties • {activeVariant.packSize || activeVariant.name}
                              </p>
                            ) : (
                              <p className="text-[10px] text-[var(--muted)] truncate">
                                {activeVariant.packSize || product.unit || 'Standard Pack'}
                              </p>
                            )}
                          </div>

                          {/* Multi-Variant Chips Row */}
                          {variants.length > 1 && (
                            <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); } }}
                              className="flex items-center gap-1 overflow-x-auto py-1.5 no-scrollbar"
                              style={{ scrollbarWidth: 'none' }}
                              onClick={e => e.stopPropagation()}
                            >
                              {variants.map(v => {
                                const isSelected = activeVariant.id === v.id;
                                return (
                                  <button
                                    key={v.id}
                                    type="button"
                                    onClick={() => handleSelectProductVariant(product.id, v.id)}
                                    className={`px-2 py-0.5 rounded-md text-[9px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                                      isSelected
                                        ? 'bg-[#F4C24A] text-[#1F1F24] font-black shadow-2xs ring-1 ring-[#F4C24A]'
                                        : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--muted)] hover:text-[var(--ink)] border border-[var(--hair)]'
                                    }`}
                                    title={`${v.packSize || v.name}: ₹${v.sellingPrice}`}
                                  >
                                    {v.packSize || v.name}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Refined Price & Icon-Only Bag Action Footer */}
                        <div className="pt-2 mt-2 border-t border-[var(--hair)] flex items-center justify-between gap-2">
                          <div className="flex flex-col">
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-sm font-black text-[var(--ink)] font-mono">
                                ₹{price.toFixed(0)}
                              </span>
                              {mrp > price && (
                                <span className="text-[10px] text-[var(--muted)] line-through font-mono">
                                  ₹{mrp.toFixed(0)}
                                </span>
                              )}
                            </div>
                            {mrp > price && (
                              <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                                Save ₹{(mrp - price).toFixed(0)}
                              </span>
                            )}
                          </div>

                          {/* Compact Add to Bag (Icon Only + Tooltip on Hover) or Stepper Controls */}
                          {inCart ? (
                            <div className="flex items-center bg-[#F4C24A]/20 dark:bg-[#F4C24A]/20 rounded-xl p-0.5 border border-[#F4C24A]/40 shrink-0">
                              <button
                                type="button"
                                onClick={() => onUpdateCartQty(itemKey, -1)}
                                className="w-6 h-6 rounded-lg bg-white dark:bg-[#1F1F24] text-[var(--ink)] flex items-center justify-center text-[10px] font-bold shadow-2xs hover:bg-[#F4C24A] hover:text-[#1F1F24] transition-colors cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-black font-mono text-[var(--ink)] px-2">
                                {inCart.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateCartQty(itemKey, 1)}
                                className="w-6 h-6 rounded-lg bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center text-[10px] font-bold shadow-2xs hover:bg-[#e0b040] transition-colors cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="relative group/add shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  onAddToCart({
                                    id: itemKey,
                                    productId: product.id,
                                    variantId: activeVariant.id,
                                    variantName: activeVariant.packSize || activeVariant.name,
                                    name: product.name,
                                    brand: product.brand || 'Mediseba',
                                    price,
                                    mrp,
                                    quantity: 1,
                                    unit: activeVariant.packSize || product.unit || 'Pack',
                                    requiresPrescription: isRx,
                                    category: product.category || 'General',
                                    image: imgSrc
                                  })
                                }
                                aria-label="Add this product"
                                className="w-8 h-8 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] transition-all cursor-pointer flex items-center justify-center shadow-xs hover:shadow-md active:scale-95 border border-[#d6a536]"
                              >
                                <ShoppingBag className="w-4 h-4 fill-[#1F1F24]/15 stroke-[2.2]" />
                              </button>

                              {/* Floating Tooltip Only (No button expansion on hover) */}
                              <div className="pointer-events-none absolute bottom-full mb-2 right-0 opacity-0 translate-y-1 group-hover/add:opacity-100 group-hover/add:translate-y-0 transition-all duration-150 flex flex-col items-end z-30">
                                <div className="px-2.5 py-1 rounded-lg bg-[#1F1F24] text-white text-[10px] font-bold shadow-lg whitespace-nowrap border border-white/10">
                                  Add to Cart
                                </div>
                                <div className="w-2 h-2 bg-[#1F1F24] rotate-45 -mt-1 mr-3 border-r border-b border-white/10" />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Infinite Scroll Sentinel Element with Loader */}
                <div ref={sentinelRef} className="py-4 text-center">
                  {isLoadingMore ? (
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[var(--card)] border border-[var(--edge)] shadow-xs text-xs font-bold text-[var(--muted)]">
                      <Loader2 className="w-4 h-4 animate-spin text-[#86600A] dark:text-[#F4C24A]" />
                      <span>Loading more formulations...</span>
                    </div>
                  ) : visibleCount < filteredProducts.length ? (
                    <span className="text-[11px] text-[var(--muted)]">
                      Scroll down to load more ({filteredProducts.length - visibleCount} remaining)
                    </span>
                  ) : (
                    <div className="text-[11px] font-semibold text-[var(--muted)] flex items-center justify-center gap-1.5 pt-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>You have reached the end of the catalog ({filteredProducts.length} formulations)</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* ============================================================== */}
      {/* MOBILE SLIDE-OVER FILTER DRAWER (< lg screens)                 */}
      {/* ============================================================== */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden animate-in fade-in duration-300">
          {/* Frosted Backdrop */}
          <div aria-hidden="true"
            className="fixed inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
            onClick={() => setIsMobileFilterOpen(false)}
          />

          {/* Drawer Container */}
          <div className="relative w-full max-w-sm bg-[var(--card-solid)] h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="px-5 py-4 border-b border-[var(--edge)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#86600A] dark:text-[#F4C24A]" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--ink)] font-heading">
                  Filter Catalog
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-8 h-8 rounded-full border border-[var(--edge)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5">
              {renderFilterSidebarContent()}
            </div>

            {/* Footer with Apply CTA */}
            <div className="p-4 border-t border-[var(--edge)] bg-[var(--card)]">
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full py-3 rounded-2xl bg-[#F4C24A] text-[#1F1F24] font-extrabold text-xs shadow-md shadow-[#F4C24A]/25 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Apply Filters ({filteredProducts.length} Results)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
