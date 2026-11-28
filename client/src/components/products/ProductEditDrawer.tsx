import React, { useState, useEffect } from 'react';
import { Product, Category, Supplier } from '../../types/index.js';
import { api } from '../../services/api.js';
import { Button, SelectDropdown, SideDrawer } from '../common/index.js';
import {
  Package,
  Tag,
  Layers,
  IndianRupee,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

export interface ProductEditDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onSaved: (updatedProduct: Product) => void;
  categories: Category[];
  suppliers: Supplier[];
}

export const ProductEditDrawer: React.FC<ProductEditDrawerProps> = ({
  isOpen,
  onClose,
  product,
  onSaved,
  categories
}) => {
  const [formData, setFormData] = useState<Partial<Product>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cachedProduct, setCachedProduct] = useState<Product | null>(product);

  useEffect(() => {
    if (product) {
      setCachedProduct(product);
      setFormData({
        ...product,
        purchasePrice: Number(product.purchasePrice ?? product.batches?.[0]?.purchaseCost ?? (product.sellingPrice * 0.75)),
        sellingPrice: Number(product.sellingPrice ?? product.mrp ?? 0),
        mrp: Number(product.mrp ?? product.sellingPrice ?? 0),
        discountPercent: Number(product.discountPercent || 0),
        stock: Number(product.stock ?? 0)
      });
      setError(null);
    }
  }, [product, isOpen]);

  const activeProduct = product || cachedProduct;
  if (!activeProduct) return null;

  const handleChange = (field: keyof Product, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };

      // Auto-recalculate discount percent when sellingPrice or mrp changes
      if (field === 'sellingPrice' || field === 'mrp') {
        const mrp = Number(field === 'mrp' ? value : updated.mrp) || 0;
        const sp = Number(field === 'sellingPrice' ? value : updated.sellingPrice) || 0;
        if (mrp > 0 && sp > 0) {
          updated.discountPercent = Number((((mrp - sp) / mrp) * 100).toFixed(1));
        }
      }
      return updated;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setError('Product formulation name is required');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const payload = {
        ...formData,
        purchasePrice: Number(formData.purchasePrice || 0),
        sellingPrice: Number(formData.sellingPrice || 0),
        mrp: Number(formData.mrp || formData.sellingPrice || 0),
        stock: Number(formData.stock || 0),
        minStockLevel: Number(formData.minStockLevel || 10)
      };

      const res = await api.updateProduct(activeProduct.id, payload as any);
      onSaved(res);
      onClose();
    } catch (err: any) {
      console.error('Failed to update product:', err);
      setError(err.message || 'Failed to update product formulation');
    } finally {
      setSaving(false);
    }
  };

  const marginPerUnit = Math.max(
    0,
    Number(formData.sellingPrice || 0) - Number(formData.purchasePrice || 0)
  );
  const marginPct =
    Number(formData.sellingPrice || 0) > 0
      ? ((marginPerUnit / Number(formData.sellingPrice || 0)) * 100).toFixed(1)
      : '0.0';

  return (
    <SideDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>Edit Product</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F4C24A]/10 text-[#F4C24A] border border-[#F4C24A]/20">
            {formData.sku || 'SKU'}
          </span>
        </div>
      }
      subtitle={activeProduct.name}
      footer={
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" size="md" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="brand"
            size="md"
            onClick={handleSave}
            disabled={saving}
            icon={saving ? undefined : <CheckCircle2 className="w-4 h-4" />}
          >
            {saving ? 'Saving changes...' : 'Save formulation'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSave} className="space-y-6">
        {error && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Top Product Summary Banner (Wharf Style) */}
        <div className="wharf-drawer-item p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#F4C24A]/10 border border-[#F4C24A]/20 flex items-center justify-center shrink-0">
            <Package className="w-6 h-6 text-[#F4C24A]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-sm text-[var(--ink)] truncate">{formData.name}</p>
            <p className="text-xs text-[var(--muted)] truncate">{formData.genericName || formData.brand}</p>
          </div>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
            formData.status === 'In Stock'
              ? 'bg-emerald-500/10 text-emerald-500'
              : formData.status === 'Low Stock'
              ? 'bg-amber-500/10 text-amber-500'
              : 'bg-red-500/10 text-red-500'
          }`}>
            {formData.status}
          </span>
        </div>

        {/* SECTION 1: BASIC INFORMATION */}
        <div className="wharf-drawer-item space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C24A] flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" />
            Formulation & Classification
          </h3>

          <div className="space-y-1.5">
            <label htmlFor="field-producteditdrawer-175" className="text-xs font-semibold text-[var(--muted)]">Product Trade Name *</label>
            <input id="field-producteditdrawer-175"
              type="text"
              value={formData.name || ''}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
              placeholder="e.g. Augmentin 625 Duo Tablet"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="field-producteditdrawer-187" className="text-xs font-semibold text-[var(--muted)]">Salt Composition / Generic Name</label>
            <input id="field-producteditdrawer-187"
              type="text"
              value={formData.genericName || ''}
              onChange={(e) => handleChange('genericName', e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
              placeholder="e.g. Amoxicillin (500mg) + Clavulanic Acid (125mg)"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="field-producteditdrawer-199" className="text-xs font-semibold text-[var(--muted)]">Manufacturer Brand</label>
              <input id="field-producteditdrawer-199"
                type="text"
                value={formData.brand || ''}
                onChange={(e) => handleChange('brand', e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
                placeholder="e.g. GlaxoSmithKline"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-producteditdrawer-210" className="text-xs font-semibold text-[var(--muted)]">Packaging Unit</label>
              <input id="field-producteditdrawer-210"
                type="text"
                value={formData.unit || ''}
                onChange={(e) => handleChange('unit', e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
                placeholder="e.g. Strip of 10 Tablets"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--muted)]">Department Category</span>
              <SelectDropdown
                size="md"
                value={formData.category || 'Prescription Medicines'}
                onChange={(val) => handleChange('category', val)}
                options={categories.map((c) => ({ value: c.name, label: c.name }))}
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--muted)]">Stock Status</span>
              <SelectDropdown
                size="md"
                value={formData.status || 'In Stock'}
                onChange={(val) => handleChange('status', val)}
                options={[
                  { value: 'In Stock', label: 'In Stock' },
                  { value: 'Low Stock', label: 'Low Stock' },
                  { value: 'Out of Stock', label: 'Out of Stock' },
                  { value: 'Coming Soon', label: 'Coming Soon' }
                ]}
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: COMMERCIALS & PRICING */}
        <div className="wharf-drawer-item space-y-4 pt-2 border-t border-[var(--edge)]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C24A] flex items-center gap-1.5">
              <IndianRupee className="w-3.5 h-3.5" />
              Commercials & Pricing
            </h3>
            <span className="text-[11px] font-mono font-bold text-emerald-500">
              Yield: +₹{marginPerUnit.toFixed(2)} ({marginPct}%)
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="field-producteditdrawer-263" className="text-xs font-semibold text-[var(--muted)]">Purchase Cost (₹)</label>
              <input id="field-producteditdrawer-263"
                type="number"
                step="0.01"
                value={formData.purchasePrice ?? ''}
                onChange={(e) => handleChange('purchasePrice', Number.parseFloat(e.target.value) || 0)}
                className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-mono text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-producteditdrawer-274" className="text-xs font-semibold text-[var(--muted)]">Selling Rate (₹)</label>
              <input id="field-producteditdrawer-274"
                type="number"
                step="0.01"
                value={formData.sellingPrice ?? ''}
                onChange={(e) => handleChange('sellingPrice', Number.parseFloat(e.target.value) || 0)}
                className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-mono font-bold text-[#F4C24A] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-producteditdrawer-285" className="text-xs font-semibold text-[var(--muted)]">Maximum MRP (₹)</label>
              <input id="field-producteditdrawer-285"
                type="number"
                step="0.01"
                value={formData.mrp ?? ''}
                onChange={(e) => handleChange('mrp', Number.parseFloat(e.target.value) || 0)}
                className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-mono text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: BATCH & INVENTORY */}
        <div className="wharf-drawer-item space-y-4 pt-2 border-t border-[var(--edge)]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4C24A] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Batch & Inventory Level
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="field-producteditdrawer-306" className="text-xs font-semibold text-[var(--muted)]">Active Batch Code</label>
              <input id="field-producteditdrawer-306"
                type="text"
                value={formData.batchNumber || ''}
                onChange={(e) => handleChange('batchNumber', e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-mono text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-producteditdrawer-316" className="text-xs font-semibold text-[var(--muted)]">Expiry Date</label>
              <input id="field-producteditdrawer-316"
                type="date"
                value={formData.expiryDate ? formData.expiryDate.substring(0, 10) : ''}
                onChange={(e) => handleChange('expiryDate', e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-mono text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="field-producteditdrawer-328" className="text-xs font-semibold text-[var(--muted)]">Current Stock Quantity</label>
              <input id="field-producteditdrawer-328"
                type="number"
                value={formData.stock ?? ''}
                onChange={(e) => handleChange('stock', Number.parseInt(e.target.value) || 0)}
                className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-mono text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-producteditdrawer-338" className="text-xs font-semibold text-[var(--muted)]">Minimum Alert Threshold</label>
              <input id="field-producteditdrawer-338"
                type="number"
                value={formData.minStockLevel ?? ''}
                onChange={(e) => handleChange('minStockLevel', Number.parseInt(e.target.value) || 10)}
                className="w-full h-10 px-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-mono text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
              />
            </div>
          </div>

          {/* Schedule H / Prescription Required Toggle */}
          <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[var(--ink)] block">Schedule H / Rx Prescription Mandate</span>
              <span className="text-[11px] text-[var(--muted)]">Blocks sale at POS unless doctor Rx is confirmed</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(formData.requiresPrescription)}
                onChange={(e) => handleChange('requiresPrescription', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-black/20 peer-focus:outline-none rounded-full peer dark:bg-white/20 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#F4C24A]"></div>
            </label>
          </div>
        </div>
      </form>
    </SideDrawer>
  );
};
