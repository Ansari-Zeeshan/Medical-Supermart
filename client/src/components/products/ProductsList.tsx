import React, { useState, useEffect } from 'react';
import {
  Plus,
  Eye,
  Edit2,
  Trash2,
  Package,
  List,
  LayoutGrid
} from 'lucide-react';
import { api } from '../../services/api.js';
import { Product, Category, Supplier } from '../../types/index.js';
import {
  Button,
  SearchInput,
  useDebouncedValue,
  SelectDropdown,
  ConfirmDialog,
  DataTable,
  ColumnDef,
  Tooltip,
  SegmentTabs
} from '../common/index.js';
import { ProductEditDrawer } from './ProductEditDrawer.js';

interface ProductsListProps {
  onOpenAddProduct: () => void;
  onEditProduct?: (product: Product) => void;
  onViewProduct: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
}

export const ProductsList: React.FC<ProductsListProps> = ({
  onOpenAddProduct,
  onViewProduct
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'catalog'>('list');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 100);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedPrescription] = useState('All');
  const [sortBy, setSortBy] = useState('name_asc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);

  // Deletion modal state
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Right-side Edit Dialog (SideDrawer) state matching Wharf #customers
  const [editDrawerProduct, setEditDrawerProduct] = useState<Product | null>(null);

  const fetchProducts = async (pageNum: number = 1, append: boolean = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      const params: any = {
        search: debouncedSearch,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        status: selectedStatus !== 'All' ? selectedStatus : undefined,
        prescription: selectedPrescription !== 'All' ? (selectedPrescription === 'rx' ? 'true' : 'false') : undefined,
        sort: sortBy,
        page: pageNum,
        limit: 25
      };

      const res = await api.getProducts(params);
      const newItems = res.products || [];

      if (append) {
        setProducts((prev) => {
          const existingIds = new Set(prev.map(p => p.id));
          const uniqueNew = newItems.filter((p: Product) => !existingIds.has(p.id));
          return [...prev, ...uniqueNew];
        });
      } else {
        setProducts(newItems);
      }

      setPage(pageNum);
      setTotalPages(res.totalPages || 1);
      setTotalCount(res.total || 0);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    api.getCategories().then(setCategories).catch(console.error);
    api.getSuppliers().then(setSuppliers).catch(console.error);
  }, []);

  useEffect(() => {
    void fetchProducts(1, false);
  }, [debouncedSearch, selectedCategory, selectedStatus, selectedPrescription, sortBy]);

  const handleLoadMore = () => {
    if (page < totalPages && !loadingMore && !loading) {
      void fetchProducts(page + 1, true);
    }
  };

  const handleDelete = (id: string, name: string) => {
    setDeleteTarget({ id, name });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.deleteProduct(deleteTarget.id);
      setDeleteTarget(null);
      void fetchProducts();
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setDeleting(false);
    }
  };

  // Define dynamic Columns for the Common DataTable
  const columns: ColumnDef<Product>[] = [
    {
      key: 'productInfo',
      header: 'Product Info',
      width: 'min-w-[260px]',
      render: (product) => {
        const isLong = product.name.length > 30;
        const displayName = isLong ? `${product.name.slice(0, 30)}...` : product.name;

        return (
          <div className="flex items-center gap-3">
            <img
              src={product.image}
              alt={product.name}
              className="w-10 h-10 rounded-xl object-cover border border-[var(--edge)] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Tooltip content={product.name}>
                  <p className="font-bold text-[var(--ink)] cursor-default">
                    {displayName}
                  </p>
                </Tooltip>

                {product.requiresPrescription && (
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-[#EF4444]/15 text-[#EF4444] uppercase whitespace-nowrap">
                    Rx
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[var(--muted)] truncate max-w-[200px]">
                {product.genericName || product.description || 'Pharmaceutical formulation'}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      key: 'brandCategory',
      header: 'Brand & Category',
      width: 'min-w-[150px]',
      render: (product) => (
        <div className="space-y-0.5">
          <p className="font-semibold text-[var(--ink)] whitespace-nowrap truncate max-w-[180px]">
            {product.brand}
          </p>
          <p className="text-[10px] text-[#F4C24A] font-medium whitespace-nowrap">
            {product.category}
          </p>
        </div>
      )
    },
    {
      key: 'skuBarcode',
      header: 'SKU & Barcode',
      width: 'min-w-[120px]',
      render: (product) => (
        <div className="font-mono text-[11px] text-[var(--muted)] space-y-0.5">
          <p className="whitespace-nowrap">{product.sku}</p>
          <p className="text-[10px] whitespace-nowrap">{product.barcode}</p>
        </div>
      )
    },
    {
      key: 'batchExpiry',
      header: 'Batch & Expiry',
      width: 'min-w-[130px]',
      render: (product) => {
        const isExpiring =
          product.expiryDate &&
          new Date(product.expiryDate) < new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
        return (
          <div className="font-mono text-[11px] space-y-0.5">
            <p className="text-[var(--ink)] font-semibold whitespace-nowrap">
              {product.batchNumber || 'BTH-2026'}
            </p>
            <p
              className={`text-[10px] whitespace-nowrap ${
                isExpiring ? 'text-[#F97316] font-bold' : 'text-[var(--muted)]'
              }`}
            >
              Exp: {product.expiryDate ? product.expiryDate.substring(0, 10) : 'N/A'}
            </p>
          </div>
        );
      }
    },
    {
      key: 'cost',
      header: 'Cost (₹)',
      align: 'right',
      width: 'min-w-[90px]',
      render: (product) => {
        const purchaseCost = Number(
          product.purchasePrice ??
            product.batches?.[0]?.purchaseCost ??
            (Number(product.sellingPrice || 0) * 0.75)
        );
        return (
          <span className="font-mono text-[var(--muted)] whitespace-nowrap">
            ₹{purchaseCost.toFixed(2)}
          </span>
        );
      }
    },
    {
      key: 'price',
      header: 'Price (₹)',
      align: 'right',
      width: 'min-w-[90px]',
      render: (product) => {
        const sellingRate = Number(product.sellingPrice ?? product.mrp ?? 0);
        return (
          <span className="font-mono font-bold text-[#F4C24A] whitespace-nowrap">
            ₹{sellingRate.toFixed(2)}
          </span>
        );
      }
    },
    {
      key: 'stock',
      header: 'Stock',
      align: 'right',
      width: 'min-w-[100px]',
      render: (product) => {
        const isLow = product.stock > 0 && product.stock <= product.minStockLevel;
        const isOut = product.stock <= 0;
        return (
          <div className="font-mono font-bold">
            <span
              className={
                isOut
                  ? 'text-red-500'
                  : isLow
                  ? 'text-amber-500'
                  : 'text-[var(--ink)]'
              }
            >
              {product.stock}
            </span>
            <span className="text-[10px] text-[var(--muted)] block font-sans font-normal truncate max-w-[110px]">
              {product.unit}
            </span>
          </div>
        );
      }
    },
    {
      key: 'status',
      header: 'Status',
      align: 'center',
      width: 'min-w-[110px]',
      render: (product) => {
        const isLow = product.stock > 0 && product.stock <= product.minStockLevel;
        const isOut = product.stock <= 0;
        const statusClasses = isOut
          ? 'bg-red-500/10 text-red-500'
          : isLow
          ? 'bg-amber-500/10 text-amber-500'
          : 'bg-emerald-500/10 text-emerald-500';

        return (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap inline-block ${statusClasses}`}
          >
            {product.status}
          </span>
        );
      }
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      width: 'min-w-[110px]',
      render: (product) => (
        <div className="flex items-center justify-end gap-1">
          {/* View Details */}
          <Tooltip content="View Product Details" position="left">
            <button
              type="button"
              onClick={() => onViewProduct(product)}
              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="View product details"
            >
              <Eye className="w-3.5 h-3.5 pointer-events-none" />
            </button>
          </Tooltip>

          {/* Edit Product (Opens right side dialog) */}
          <Tooltip content="Edit Formulation" position="left">
            <button
              type="button"
              onClick={() => setEditDrawerProduct(product)}
              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[#F4C24A] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Edit product formulation"
            >
              <Edit2 className="w-3.5 h-3.5 pointer-events-none" />
            </button>
          </Tooltip>

          {/* Delete SKU */}
          <Tooltip content="Quarantine & Delete" position="left">
            <button
              type="button"
              onClick={() => handleDelete(product.id, product.name)}
              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Delete product"
            >
              <Trash2 className="w-3.5 h-3.5 pointer-events-none" />
            </button>
          </Tooltip>
        </div>
      )
    }
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Title & Actions Bar with Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
            Products
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            {totalCount} medicines on sale · {products.filter(p => p.stock > 0 && p.stock <= p.minStockLevel).length} under the reorder point
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* List vs Catalog Mode Switcher using Master SegmentTabs with Gliding Pill */}
          <SegmentTabs
            size="sm"
            tabs={[
              { key: 'list', label: 'List', icon: <List className="w-3.5 h-3.5" /> },
              { key: 'catalog', label: 'Catalog', icon: <LayoutGrid className="w-3.5 h-3.5" /> }
            ]}
            activeTab={viewMode}
            onChange={(m) => setViewMode(m as 'list' | 'catalog')}
          />

          <Button
            variant="brand"
            icon={<Plus className="w-4 h-4 stroke-[2.5]" />}
            onClick={onOpenAddProduct}
          >
            Add New Product
          </Button>
        </div>
      </div>

      {/* Mode View Container with Hardware-Accelerated Translate Animation */}
      <div key={viewMode} className="tab-panel-translate space-y-6">
        {viewMode === 'list' ? (
          <>
            {/* Filter Toolbar (List Mode) */}
            <div className="relative z-30 rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center gap-3">
                <SearchInput
                  size="md"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search products..."
                  containerClassName="w-full sm:w-[280px] max-w-[300px]"
                />

                <SelectDropdown
                  size="md"
                  align="left"
                  value={selectedCategory}
                  onChange={(val) => {
                    setSelectedCategory(val);
                    setPage(1);
                  }}
                  options={[
                    { value: 'All', label: 'All Categories' },
                    ...categories.map((c) => ({ value: c.name, label: c.name }))
                  ]}
                  minWidth="180px"
                />

                <SelectDropdown
                  size="md"
                  align="left"
                  value={selectedStatus}
                  onChange={(val) => {
                    setSelectedStatus(val);
                    setPage(1);
                  }}
                  options={[
                    { value: 'All', label: 'All Stock Statuses' },
                    { value: 'In Stock', label: 'In Stock' },
                    { value: 'Low Stock', label: 'Low Stock' },
                    { value: 'Out of Stock', label: 'Out of Stock' },
                    { value: 'Coming Soon', label: 'Coming Soon' }
                  ]}
                  minWidth="180px"
                />

                <div className="sm:ml-auto">
                  <SelectDropdown
                    size="md"
                    align="right"
                    value={sortBy}
                    onChange={(val) => setSortBy(val)}
                    options={[
                      { value: 'name_asc', label: 'Name (A-Z)' },
                      { value: 'price_asc', label: 'Price: Low to High' },
                      { value: 'price_desc', label: 'Price: High to Low' },
                      { value: 'stock_asc', label: 'Stock: Low to High' },
                      { value: 'stock_desc', label: 'Stock: Low to High' },
                      { value: 'expiry_asc', label: 'Earliest Expiry First' }
                    ]}
                    minWidth="190px"
                  />
                </div>
              </div>
            </div>

            {/* Common Master DataTable Component with Dynamic Height & Infinite Scrolling */}
            <DataTable
              columns={columns}
              data={products}
              keyExtractor={(p) => p.id}
              loading={loading}
              emptyMessage="No pharmaceutical products found matching your search criteria."
              autoFitHeight={true}
              bottomOffset={36}
              infiniteScroll={true}
              hasMore={products.length < totalCount}
              loadingMore={loadingMore}
              onLoadMore={handleLoadMore}
              totalCount={totalCount}
            />
          </>
        ) : (
          /* CATALOG MODE matching https://demo.codeandchill.store/ignara/#/products/catalog */
          <div className="space-y-6">
            {/* Category Filter Pills (Ignara style: Everything, Categories) */}
            <div className="overflow-x-auto no-scrollbar py-1">
              <SegmentTabs
                size="xs"
                tabs={[
                  { key: 'All', label: 'Everything' },
                  ...categories.map((c) => ({
                    key: c.name,
                    label: c.name,
                    badge: c.productCount || undefined
                  }))
                ]}
                activeTab={selectedCategory}
                onChange={(val) => {
                  setSelectedCategory(val);
                  setPage(1);
                }}
              />
            </div>

            {/* Compact Catalog Search & Filter Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <SearchInput
                size="md"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search catalog medicines, brands, SKUs..."
                containerClassName="w-full sm:w-[280px] max-w-[300px]"
              />

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                <SelectDropdown
                  size="md"
                  align="right"
                  value={selectedStatus}
                  onChange={(val) => {
                    setSelectedStatus(val);
                    setPage(1);
                  }}
                  options={[
                    { value: 'All', label: 'All Statuses' },
                    { value: 'In Stock', label: 'In Stock' },
                    { value: 'Low Stock', label: 'Low Stock' },
                    { value: 'Out of Stock', label: 'Out of Stock' }
                  ]}
                />

                <SelectDropdown
                  size="md"
                  align="right"
                  value={sortBy}
                  onChange={(val) => setSortBy(val)}
                  options={[
                    { value: 'name_asc', label: 'Name (A-Z)' },
                    { value: 'price_asc', label: 'Price: Low to High' },
                    { value: 'price_desc', label: 'Price: High to Low' },
                    { value: 'stock_asc', label: 'Stock: Low to High' },
                    { value: 'stock_desc', label: 'Stock: High to Low' }
                  ]}
                />
              </div>
            </div>

            {/* Product Cards Grid matching Ignara .pgrid & .ptile */}
            {loading && products.length === 0 ? (
              <div className="py-20 text-center text-[var(--muted)] flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 rounded-full border-2 border-[#F4C24A] border-t-transparent animate-spin" />
                <span className="text-xs font-semibold">Loading product catalog...</span>
              </div>
            ) : products.length === 0 ? (
              <div className="wharf-card p-12 text-center rounded-[20px] text-[var(--muted)] space-y-2">
                <Package className="w-10 h-10 mx-auto text-[var(--muted)]/50" />
                <p className="text-sm font-semibold">No medicines found matching the active filters.</p>
                <p className="text-xs">Try searching with a different term or resetting category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((product) => {
                  const purchaseCost = Number(
                    product.purchasePrice ??
                      product.batches?.[0]?.purchaseCost ??
                      (Number(product.sellingPrice || 0) * 0.75)
                  );
                  const margin =
                    product.sellingPrice > 0
                      ? Math.round(((product.sellingPrice - purchaseCost) / product.sellingPrice) * 100)
                      : 25;
                  const isLow = product.stock > 0 && product.stock <= product.minStockLevel;
                  const isOos = product.stock === 0;

                  return (
                    <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onViewProduct(product); } }}
                      key={product.id}
                      onClick={() => onViewProduct(product)}
                      className="wharf-card rounded-[20px] overflow-hidden flex flex-col group cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-xl relative select-none"
                    >
                      {/* Top Visual Art Area matching Ignara ptile__art */}
                      <div
                        className="h-32 w-full relative flex items-center justify-center p-3 overflow-hidden shrink-0"
                        style={{
                          background:
                            'radial-gradient(120% 90% at 50% 110%, rgba(244, 194, 74, 0.22), rgba(0, 0, 0, 0) 65%), rgba(35, 35, 40, 0.4)'
                        }}
                      >
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-20 h-20 object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-200"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-2xl bg-[#F4C24A]/10 border border-[#F4C24A]/25 flex items-center justify-center text-[#F4C24A] group-hover:scale-105 transition-transform">
                            <Package className="w-8 h-8" />
                          </div>
                        )}

                        {/* Rx Prescription Badge */}
                        {product.requiresPrescription && (
                          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/15 text-rose-500 border border-rose-500/25 uppercase">
                            Rx
                          </span>
                        )}

                        {/* Quick Edit Icon on hover */}
                        <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Tooltip content="Edit formulation" position="left">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditDrawerProduct(product);
                              }}
                              className="p-1.5 rounded-lg bg-[var(--card)]/90 backdrop-blur-sm text-[var(--muted)] hover:text-[#F4C24A] shadow-xs cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          </Tooltip>
                        </div>
                      </div>

                      {/* Bottom Body Area matching Ignara ptile__body */}
                      <div className="p-4 flex flex-col justify-between flex-1 space-y-2.5">
                        <div className="space-y-1">
                          <small className="text-[10px] font-bold text-[#F4C24A] uppercase tracking-wider block">
                            {product.category || 'Pharmaceutical'}
                          </small>
                          <h3
                            className="font-bold text-sm text-[var(--ink)] truncate group-hover:text-[#F4C24A] transition-colors"
                            title={product.name}
                          >
                            {product.name}
                          </h3>
                          <p className="text-[11px] text-[var(--muted)] truncate">
                            {product.genericName || product.description || product.brand}
                          </p>
                        </div>

                        {/* Price & Stock Row matching Ignara ptile__row */}
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-mono font-bold text-base text-[var(--ink)]">
                              ₹{product.sellingPrice}
                            </span>
                            {product.mrp && product.mrp > product.sellingPrice && (
                              <span className="font-mono text-[11px] text-[var(--muted)] line-through">
                                ₹{product.mrp}
                              </span>
                            )}
                          </div>

                          {/* Stock Pill */}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isOos
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25'
                                : isLow
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25'
                                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                            }`}
                          >
                            {isOos
                              ? '0 in stock'
                              : isLow
                              ? `${product.stock} left`
                              : `${product.stock} in stock`}
                          </span>
                        </div>

                        {/* Meta Row matching Ignara ptile__meta */}
                        <div className="flex items-center justify-between text-[11px] text-[var(--muted)] pt-1.5 border-t border-[var(--hair)]">
                          <span>
                            {product.totalSalesCount
                              ? `${product.totalSalesCount} sold · 30 days`
                              : `Batch ${product.batchNumber || 'BTH-2026'}`}
                          </span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {margin}% margin
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Catalog Load More Trigger */}
            {products.length < totalCount && (
              <div className="flex justify-center pt-4">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={handleLoadMore}
                  loading={loadingMore}
                >
                  Load More ({totalCount - products.length} remaining)
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Side Slide-Over Edit Dialog (Wharf #customers Style) */}
      <ProductEditDrawer
        isOpen={Boolean(editDrawerProduct)}
        onClose={() => setEditDrawerProduct(null)}
        product={editDrawerProduct}
        onSaved={(updatedProduct) => {
          setProducts((prev) =>
            prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
          );
        }}
        categories={categories}
        suppliers={suppliers}
      />

      {/* Master Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Quarantine & Delete Product"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}" from your catalog?`}
        confirmText="Delete SKU"
        type="danger"
        loading={deleting}
      />
    </div>
  );
};
