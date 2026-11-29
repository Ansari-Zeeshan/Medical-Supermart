import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Plus,
  Minus,
  Eye
} from 'lucide-react';
import { Product } from '../../types/index.js';
import { PublicCartItem } from './types.js';
import { SelectDropdown } from '../common/SelectDropdown.js';

interface PublicProductGridProps {
  products: Product[];
  categories: any[];
  cartItems: PublicCartItem[];
  onAddToCart: (item: PublicCartItem) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onViewProductDetails: (product: Product) => void;
  searchQuery: string;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
}

export const PublicProductGrid: React.FC<PublicProductGridProps> = ({
  products,
  cartItems,
  onAddToCart,
  onUpdateCartQty,
  onViewProductDetails,
  searchQuery,
  selectedCategory,
  onSelectCategory
}) => {
  const [rxFilter, setRxFilter] = useState<'all' | 'otc' | 'rx'>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'name'>('popular');

  // Category filters
  const categoryFilters = [
    { label: 'All Products', key: 'All' },
    { label: 'Prescription Medicines', key: 'Medicines' },
    { label: 'Daily Supermart Goods', key: 'Daily Goods' },
    { label: 'Vitamins & Immunity', key: 'Vitamins' },
    { label: 'Baby & Mom Care', key: 'Baby Care' },
    { label: 'Personal Care', key: 'Personal Care' },
    { label: 'Devices & First Aid', key: 'Devices' }
  ];

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesBrand = (p.brand || '').toLowerCase().includes(q);
        const matchesCat = (p.category || '').toLowerCase().includes(q);
        const matchesSku = (p.sku || '').toLowerCase().includes(q);
        if (!matchesName && !matchesBrand && !matchesCat && !matchesSku) return false;
      }

      // Category
      if (selectedCategory !== 'All') {
        const cat = selectedCategory.toLowerCase();
        const prodCat = (p.category || '').toLowerCase();
        if (cat === 'medicines' && !prodCat.includes('anti') && !prodCat.includes('pain') && !prodCat.includes('cardio') && !prodCat.includes('diabet') && !prodCat.includes('presc') && !p.name.includes('mg')) {
          return false;
        } else if (cat === 'daily goods' && (prodCat.includes('presc') || p.name.includes('mg'))) {
          return false;
        } else if (cat !== 'medicines' && cat !== 'daily goods' && !prodCat.includes(cat)) {
          return false;
        }
      }

      // Rx filter
      const isRx = p.requiresPrescription || p.category?.toLowerCase().includes('prescription') || p.name.includes('mg');
      if (rxFilter === 'otc' && isRx) return false;
      if (rxFilter === 'rx' && !isRx) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return (a.sellingPrice || 0) - (b.sellingPrice || 0);
      if (sortBy === 'price-desc') return (b.sellingPrice || 0) - (a.sellingPrice || 0);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return (b.stock || 0) - (a.stock || 0);
    });
  }, [products, searchQuery, selectedCategory, rxFilter, sortBy]);

  const getCartItem = (productId: string) => {
    return cartItems.find(item => item.productId === productId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Category Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categoryFilters.map(tab => (
          <button
            key={tab.key}
            onClick={() => onSelectCategory(tab.key)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === tab.key
                ? 'bg-[#F4C24A] text-[#1F1F24] shadow-md shadow-[#F4C24A]/20 scale-102'
                : 'bg-[var(--card)] text-[var(--muted)] hover:text-[var(--ink)] border border-[var(--edge)] hover:border-[#F4C24A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Toolbar: Filter & Sort Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[var(--card)] border border-[var(--edge)] backdrop-blur-xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[var(--ink)]">
            Showing <strong className="text-[#86600A] dark:text-[#F4C24A]">{filteredProducts.length}</strong> items
          </span>
          {searchQuery && (
            <span className="text-xs text-[var(--muted)]">for "{searchQuery}"</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Rx / OTC Filter Chips */}
          <div className="flex items-center p-1 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)]">
            <button
              onClick={() => setRxFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                rxFilter === 'all' ? 'bg-[var(--card-solid)] text-[var(--ink)] shadow-xs' : 'text-[var(--muted)]'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setRxFilter('otc')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                rxFilter === 'otc' ? 'bg-[var(--card-solid)] text-emerald-600 dark:text-emerald-400 shadow-xs' : 'text-[var(--muted)]'
              }`}
            >
              OTC Only
            </button>
            <button
              onClick={() => setRxFilter('rx')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                rxFilter === 'rx' ? 'bg-[var(--card-solid)] text-rose-500 shadow-xs' : 'text-[var(--muted)]'
              }`}
            >
              Rx Only
            </button>
          </div>

          {/* Common Module: SelectDropdown */}
          <SelectDropdown
            value={sortBy}
            onChange={val => setSortBy(val as any)}
            options={[
              { value: 'popular', label: 'Sort: Most Popular' },
              { value: 'price-asc', label: 'Price: Low to High' },
              { value: 'price-desc', label: 'Price: High to Low' },
              { value: 'name', label: 'Name: A to Z' }
            ]}
            size="sm"
          />
        </div>
      </div>

      {/* Product Cards Grid */}
      {filteredProducts.length === 0 ? (
        <div className="p-16 text-center rounded-[24px] bg-[var(--card)] border border-[var(--edge)] space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-black/5 dark:bg-white/5 text-[var(--muted)] flex items-center justify-center mx-auto text-xl">
            🔍
          </div>
          <h3 className="text-base font-bold text-[var(--ink)]">No matching products found</h3>
          <p className="text-xs text-[var(--muted)] max-w-sm mx-auto">
            Try adjusting your search query or selecting a different healthcare category.
          </p>
          <button
            onClick={() => {
              onSelectCategory('All');
              setRxFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs cursor-pointer shadow-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {filteredProducts.map(product => {
            const price = Number(product.sellingPrice || product.mrp || 100);
            const mrp = Number(product.mrp || (price * 1.25));
            const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 10;
            const isRx = product.requiresPrescription || product.category?.toLowerCase().includes('prescription') || product.name.includes('mg');
            const inStock = (product.stock ?? 1) > 0;
            const cartItem = getCartItem(product.id);

            return (
              <div
                key={product.id}
                className="group relative rounded-2xl sm:rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] p-2.5 sm:p-4 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-[#F4C24A] hover:shadow-xl backdrop-blur-xs min-w-0"
              >
                {/* Top Tags */}
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                      isRx
                        ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    }`}
                  >
                    {isRx ? 'Rx Required' : 'OTC Item'}
                  </span>

                  {discount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#F4C24A]/25 text-[#86600A] dark:text-[#F4C24A]">
                      {discount}% OFF
                    </span>
                  )}
                </div>

                {/* Product Image Box */}
                <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onViewProductDetails(product); } }}
                  onClick={() => onViewProductDetails(product)}
                  className="w-full aspect-[4/3] rounded-2xl bg-white dark:bg-neutral-900 border border-[var(--hair)] p-4 flex flex-col items-center justify-center relative cursor-pointer overflow-hidden group-hover:bg-[#F4C24A]/5 transition-colors"
                >
                  <div className="text-4xl group-hover:scale-110 transition-transform duration-300">
                    {isRx ? '💊' : '🧴'}
                  </div>
                  <span className="text-[10px] text-[var(--muted)] font-mono mt-1 opacity-60">
                    {product.brand || 'Mediseba'}
                  </span>

                  {/* Quick Inspect Hover Overlay Button */}
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-2xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-3 py-1.5 rounded-xl bg-white text-neutral-900 text-[11px] font-bold flex items-center gap-1.5 shadow-md">
                      <Eye className="w-3.5 h-3.5" /> Quick View
                    </span>
                  </div>
                </div>

                {/* Product Details */}
                <div className="pt-3 flex-1 flex flex-col justify-between space-y-2">
                  <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onViewProductDetails(product); } }}
                    onClick={() => onViewProductDetails(product)}
                    className="cursor-pointer space-y-1"
                  >
                    <p className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">
                      {product.category || 'General Health'}
                    </p>
                    <h3 className="text-xs sm:text-sm font-bold text-[var(--ink)] line-clamp-2 leading-snug group-hover:text-[#86600A] dark:group-hover:text-[#F4C24A] transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-[11px] text-[var(--muted)] line-clamp-1">
                      {product.unit || 'Strip of 10 tablets'}
                    </p>
                  </div>

                  {/* Price & Action Row */}
                  <div className="pt-2 border-t border-[var(--hair)] flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-extrabold text-[var(--ink)] font-heading">
                          ₹{price.toFixed(2)}
                        </span>
                        {mrp > price && (
                          <span className="text-[10px] text-[var(--muted)] line-through">
                            ₹{mrp.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold block">
                        Save ₹{(mrp - price).toFixed(0)}
                      </span>
                    </div>

                    {/* Add to Cart Stepper */}
                    {cartItem ? (
                      <div className="flex items-center gap-1 bg-[#F4C24A] text-[#1F1F24] rounded-xl p-1 shadow-xs">
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(product.id, -1)}
                          className="w-6 h-6 rounded-lg bg-white/40 hover:bg-white text-xs font-bold flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-extrabold">
                          {cartItem.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(product.id, 1)}
                          className="w-6 h-6 rounded-lg bg-white/40 hover:bg-white text-xs font-bold flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="relative group/add shrink-0">
                        <button
                          type="button"
                          disabled={!inStock}
                          onClick={() =>
                            onAddToCart({
                              productId: product.id,
                              name: product.name,
                              brand: product.brand || 'Mediseba Formulation',
                              price: price,
                              mrp: mrp,
                              quantity: 1,
                              unit: product.unit || 'strip',
                              requiresPrescription: isRx,
                              category: product.category || 'General'
                            })
                          }
                          aria-label="Add to Cart"
                          className="w-8 h-8 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] active:scale-95 text-[#1F1F24] flex items-center justify-center shadow-xs transition-all cursor-pointer disabled:opacity-40 border border-[#d6a536]"
                        >
                          <ShoppingBag className="w-4 h-4 fill-[#1F1F24]/15 stroke-[2.2]" />
                        </button>

                        {/* Floating Tooltip */}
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
