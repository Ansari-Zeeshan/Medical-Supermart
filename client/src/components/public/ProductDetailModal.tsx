import React, { useState, useEffect } from 'react';
import {
  Plus,
  Minus,
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Truck,
  RotateCcw,
  Sparkles,
  Award,
  Check,
  Layers,
  Sparkle,
  Tag,
  Package,
  Bookmark
} from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { Product, ProductVariant } from '../../types/index.js';
import { PublicCartItem, getEffectiveVariants } from './types.js';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: PublicCartItem) => void;
  onSaveForLater?: (item: PublicCartItem) => void;
  cartItem?: PublicCartItem;
  initialVariantId?: string;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
  onSaveForLater,
  cartItem,
  initialVariantId
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedFlavor, setSelectedFlavor] = useState<string>('');
  const [quantity, setQuantity] = useState(cartItem?.quantity || 1);

  // Compute effective variants
  const effectiveVariants: ProductVariant[] = React.useMemo(() => {
    if (!product) return [];
    return getEffectiveVariants(product);
  }, [product]);

  // Synchronize initial selections when modal opens or product changes
  useEffect(() => {
    if (product && effectiveVariants.length > 0) {
      const defaultVariant =
        (initialVariantId && effectiveVariants.find(v => v.id === initialVariantId)) ||
        effectiveVariants.find(v => v.isDefault) ||
        effectiveVariants[0];

      setSelectedVariantId(defaultVariant.id);

      if (product.flavors && product.flavors.length > 0) {
        setSelectedFlavor(product.flavors[0]);
      } else {
        setSelectedFlavor('');
      }
      setQuantity(1);
    }
  }, [product, effectiveVariants, initialVariantId, isOpen]);

  if (!product) return null;

  const activeVariant =
    effectiveVariants.find(v => v.id === selectedVariantId) || effectiveVariants[0] || {
      id: product.id,
      name: product.name,
      sellingPrice: product.sellingPrice,
      mrp: product.mrp,
      stock: product.stock,
      discountPercent: product.discountPercent
    };

  const price = Number(activeVariant.sellingPrice || product.sellingPrice || 100);
  const mrp = Number(activeVariant.mrp || product.mrp || price * 1.2);
  const discountPercent =
    activeVariant.discountPercent ?? (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
  const inStock = (activeVariant.stock ?? product.stock ?? 1) > 0;
  const isRx =
    product.requiresPrescription ||
    product.category?.toLowerCase().includes('prescription') ||
    product.name.includes('mg');

  const handleAdd = () => {
    if (!product || !activeVariant) return;
    const variantLabel = activeVariant.packSize || activeVariant.name;
    const fullVariantName = selectedFlavor ? `${selectedFlavor} • ${variantLabel}` : variantLabel;

    onAddToCart({
      id: `${product.id}::${activeVariant.id}${selectedFlavor ? `::${selectedFlavor}` : ''}`,
      productId: product.id,
      variantId: activeVariant.id,
      variantName: fullVariantName,
      flavor: selectedFlavor || undefined,
      name: product.name,
      brand: product.brand || 'Mediseba Formulation',
      price: price,
      mrp: mrp,
      quantity: quantity,
      unit: activeVariant.packSize || product.unit || 'Pack',
      requiresPrescription: isRx,
      category: product.category || 'General',
      image: (product as any).imageUrl || product.image
    });
    onClose();
  };

  const handleSaveLater = () => {
    if (!product || !activeVariant || !onSaveForLater) return;
    const variantLabel = activeVariant.packSize || activeVariant.name;
    const fullVariantName = selectedFlavor ? `${selectedFlavor} • ${variantLabel}` : variantLabel;

    onSaveForLater({
      id: `${product.id}::${activeVariant.id}${selectedFlavor ? `::${selectedFlavor}` : ''}`,
      productId: product.id,
      variantId: activeVariant.id,
      variantName: fullVariantName,
      flavor: selectedFlavor || undefined,
      name: product.name,
      brand: product.brand || 'Mediseba Formulation',
      price: price,
      mrp: mrp,
      quantity: quantity,
      unit: activeVariant.packSize || product.unit || 'Pack',
      requiresPrescription: isRx,
      category: product.category || 'General',
      image: (product as any).imageUrl || product.image
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product.name}
      subtitle={`${product.brand || 'Mediseba'} • ${product.category || 'Pharmaceuticals'}`}
      icon={<Sparkles className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
      maxWidth="3xl"
      footer={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 w-full">
          <div className="flex items-center gap-3">
            <span className="text-xl font-extrabold text-[var(--ink)] font-mono">
              ₹{(price * quantity).toFixed(2)}
            </span>
            {mrp > price && (
              <span className="text-xs text-[var(--muted)] line-through font-mono">
                ₹{(mrp * quantity).toFixed(2)}
              </span>
            )}
            {discountPercent > 0 && (
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md">
                Save {discountPercent}% (₹{((mrp - price) * quantity).toFixed(0)})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap sm:flex-nowrap">
            {/* Quantity Stepper */}
            <div className="flex items-center p-1 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)]">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-lg bg-[var(--card)] hover:bg-[#F4C24A] hover:text-[#1F1F24] flex items-center justify-center text-xs font-bold transition-all cursor-pointer"
                title="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-9 text-center font-mono font-bold text-xs text-[var(--ink)]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-lg bg-[var(--card)] hover:bg-[#F4C24A] hover:text-[#1F1F24] flex items-center justify-center text-xs font-bold transition-all cursor-pointer"
                title="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Save For Later Button */}
            {onSaveForLater && (
              <button
                type="button"
                onClick={handleSaveLater}
                className="px-3.5 py-2.5 rounded-xl border border-[var(--edge)] hover:border-[#F4C24A] hover:bg-[#F4C24A]/10 text-[var(--ink)] hover:text-[#86600A] dark:hover:text-[#F4C24A] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                title="Save for later purchase"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Save for Later</span>
              </button>
            )}

            {/* Premium Bag Add Button with Hover Tooltip */}
            <div className="relative group/add flex-1 sm:flex-none">
              <button
                type="button"
                onClick={handleAdd}
                disabled={!inStock}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50 group-hover/add:shadow-md active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 fill-[#1F1F24]" />
                <span>Add to Bag</span>
              </button>

              {/* Floating Tooltip */}
              <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-black/90 dark:bg-white/95 text-white dark:text-black text-[10px] font-bold rounded-lg whitespace-nowrap shadow-xl opacity-0 group-hover/add:opacity-100 transition-opacity z-50">
                Add this product
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/90 dark:border-t-white/95" />
              </div>
            </div>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Prescription & Savings Notice Bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              isRx
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
            }`}
          >
            {isRx ? 'Rx Doctor Prescription Required' : 'Over-the-Counter (OTC)'}
          </span>
          {discountPercent > 0 && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] border border-[#F4C24A]/30">
              {discountPercent}% OFF
            </span>
          )}
          <span className="text-[11px] font-mono text-[var(--muted)] ml-auto">
            SKU: {activeVariant.sku || product.sku}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left Column: Image & Live Highlights */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="w-full aspect-square rounded-2xl bg-white dark:bg-neutral-900 border border-[var(--edge)] p-6 flex items-center justify-center relative overflow-hidden shadow-inner">
              <span className="text-6xl select-none">
                {product.category?.toLowerCase().includes('device')
                  ? '🩺'
                  : product.category?.toLowerCase().includes('vit')
                  ? '🍊'
                  : product.category?.toLowerCase().includes('baby')
                  ? '🍼'
                  : product.category?.toLowerCase().includes('daily')
                  ? '🧴'
                  : '💊'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[var(--muted)]">
                <span>Availability:</span>
                <span className={inStock ? 'text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1' : 'text-rose-500 font-bold'}>
                  {inStock ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      In Stock ({activeVariant.stock} units)
                    </>
                  ) : (
                    'Out of Stock'
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between text-[var(--muted)]">
                <span>Selected Pack:</span>
                <span className="text-[var(--ink)] font-semibold truncate max-w-[150px]">
                  {activeVariant.packSize || activeVariant.name}
                </span>
              </div>
              <div className="flex items-center justify-between text-[var(--muted)]">
                <span>Tax Rate:</span>
                <span className="text-[var(--ink)] font-semibold">Statutory 5% GST Included</span>
              </div>
            </div>

            {/* Quality & Cold-Chain Badges */}
            <div className="space-y-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold">
                  2-Hour Express Insulated Dispatch
                </span>
              </div>

              <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
                <span className="text-[10px] text-blue-700 dark:text-blue-300 font-bold">
                  100% Genuine DCGI Certified Batch
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Variety & Pack Switcher + Details */}
          <div className="md:col-span-7 space-y-4 text-xs">
            {/* 1. Flavor / Variety Selector (e.g. Total 10, Lemon Fresh, Neem Aloe, Amber Pure) */}
            {product.flavors && product.flavors.length > 0 && (
              <div className="space-y-1.5 p-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.02] border border-[var(--edge)]">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
                    <span>✨ Variety / Scent / Formulation</span>
                  </label>
                  <span className="text-[10px] text-[#86600A] dark:text-[#F4C24A] font-bold">
                    {selectedFlavor}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {product.flavors.map(flavor => {
                    const isSelected = selectedFlavor === flavor;
                    return (
                      <button
                        key={flavor}
                        type="button"
                        onClick={() => setSelectedFlavor(flavor)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
                            : 'bg-[var(--card)] hover:bg-black/5 dark:hover:bg-white/10 text-[var(--ink)] border border-[var(--hair)]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        <span>{flavor}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Pack Size / Count / Quantity Selector */}
            <div className="space-y-2 p-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.02] border border-[var(--edge)]">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                  <span>Choose Pack Size & Quantity</span>
                </label>
                <span className="text-[10px] text-[var(--muted)] font-medium">
                  {effectiveVariants.length} option{effectiveVariants.length > 1 ? 's' : ''} available
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {effectiveVariants.map(variant => {
                  const isSelected = activeVariant.id === variant.id;
                  const vPrice = variant.sellingPrice;
                  const vMrp = variant.mrp;
                  const vDiscount =
                    variant.discountPercent ??
                    (vMrp > vPrice ? Math.round(((vMrp - vPrice) / vMrp) * 100) : 0);

                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer relative ${
                        isSelected
                          ? 'bg-[#F4C24A]/10 dark:bg-[#F4C24A]/15 border-[#F4C24A] shadow-xs ring-1 ring-[#F4C24A]'
                          : 'bg-[var(--card)] hover:bg-black/5 dark:hover:bg-white/5 border-[var(--hair)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="font-bold text-xs text-[var(--ink)] leading-snug">
                          {variant.packSize || variant.name}
                        </span>
                        {vDiscount > 0 && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 shrink-0">
                            {vDiscount}% OFF
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-1.5 pt-1.5">
                        <span className="text-sm font-extrabold text-[var(--ink)] font-mono">
                          ₹{vPrice.toFixed(0)}
                        </span>
                        {vMrp > vPrice && (
                          <span className="text-[10px] text-[var(--muted)] line-through font-mono">
                            ₹{vMrp.toFixed(0)}
                          </span>
                        )}
                        {variant.unitPriceLabel && (
                          <span className="text-[10px] text-[var(--muted)] ml-auto font-medium">
                            {variant.unitPriceLabel}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Formulation & Salt Composition */}
            <div>
              <h4 className="text-[11px] font-bold text-[var(--muted)] uppercase tracking-wider mb-1">
                Formulation & Salt Composition
              </h4>
              <p className="text-xs text-[var(--ink)] font-medium leading-relaxed">
                {(product as any).genericName || product.name} — Formulated in strict compliance with the Indian Pharmacopoeia (IP) and WHO-GMP manufacturing norms.
              </p>
            </div>

            {/* Therapeutic Indications & Usage */}
            <div>
              <h4 className="text-[11px] font-bold text-[var(--muted)] uppercase tracking-wider mb-1">
                Therapeutic Indications & Description
              </h4>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                {(product as any).description || 'Prescribed for targeted clinical care. Store in a cool, dry place below 25°C away from direct sunlight. Keep out of reach of children.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
