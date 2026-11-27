import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Tag,
  Check,
  Truck,
  ShieldCheck,
  Lock,
  Bookmark
} from 'lucide-react';
import { PublicCartItem, calculateEarnedPoints } from './types.js';

interface PublicCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: PublicCartItem[];
  savedForLaterItems?: PublicCartItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onSaveForLater?: (item: PublicCartItem) => void;
  onMoveToCart?: (item: PublicCartItem) => void;
  onRemoveSavedItem?: (itemKey: string) => void;
  onProceedToCheckout: () => void;
  onOpenCheckoutModal?: () => void;
  appliedCoupon: string | null;
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
}

export const PublicCartDrawer: React.FC<PublicCartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  savedForLaterItems = [],
  onUpdateQty,
  onRemoveItem,
  onSaveForLater,
  onMoveToCart,
  onRemoveSavedItem,
  onProceedToCheckout,
  onOpenCheckoutModal,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const mrpTotal = cartItems.reduce((sum, item) => sum + (item.mrp * item.quantity), 0);
  const mrpSavings = Math.max(0, mrpTotal - subtotal);
  
  // Coupon calculation
  let couponDiscount = 0;
  if (appliedCoupon === 'MEDI15') {
    couponDiscount = Math.round(subtotal * 0.15);
  } else if (appliedCoupon === 'FREESHIP') {
    couponDiscount = 49;
  } else if (appliedCoupon === 'WELLNESS10') {
    couponDiscount = Math.round(subtotal * 0.10);
  }

  const freeDeliveryThreshold = 499;
  const isFreeDelivery = subtotal >= freeDeliveryThreshold || appliedCoupon === 'FREESHIP';
  const deliveryFee = isFreeDelivery || subtotal === 0 ? 0 : 49;
  const grandTotal = Math.max(0, subtotal - couponDiscount + deliveryFee);
  const progressPercent = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));
  const hasRxItem = cartItems.some(i => i.requiresPrescription);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const code = couponInput.trim().toUpperCase();
    if (code === 'MEDI15' || code === 'FREESHIP' || code === 'WELLNESS10') {
      onApplyCoupon(code);
      setCouponInput('');
    } else {
      setCouponError('Invalid code. Use MEDI15 for 15% off or FREESHIP.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your Shopping Bag"
      className={`fixed inset-0 z-[100] flex justify-end select-none transition-all duration-500 ${
        isOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
      }`}
    >
      {/* 1. Backdrop Overlay with smooth fade */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-[#0B0D0C]/75 backdrop-blur-xs transition-opacity duration-500 ease-out cursor-pointer ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* 2. Slide-Over Aside Drawer with cubic-bezier spring transition */}
      <aside
        className={`relative w-full max-w-md sm:max-w-lg bg-[var(--card-solid)] h-full shadow-[-30px_0_70px_rgba(0,0,0,0.45)] border-l border-[var(--edge)] flex flex-col z-10 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="p-5 sm:p-6 border-b border-[var(--edge)] flex items-center justify-between shrink-0 bg-[var(--card-solid)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center shadow-xs">
              <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#86600A] dark:text-[#F4C24A]">
                  Mediseba Checkout
                </span>
                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  Live
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[var(--ink)] font-heading leading-tight">
                Shopping Cart
              </h3>
              <p className="text-[11px] text-[var(--muted)]">
                {cartItems.length} {cartItems.length === 1 ? 'formulation' : 'formulations'} selected
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-2xl border border-[var(--edge)] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[#F4C24A] flex items-center justify-center cursor-pointer transition-all hover:rotate-90 duration-300"
            title="Close bag"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Delivery Progress Threshold Bar (Reference layout) */}
        <div className="px-5 sm:px-6 py-3 bg-black/5 dark:bg-white/5 border-b border-[var(--hair)] shrink-0 space-y-2 text-xs">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-emerald-500" />
              {isFreeDelivery
                ? '🎉 Free 2-Hour Express Delivery Unlocked!'
                : `Add ₹${(freeDeliveryThreshold - subtotal).toFixed(0)} more for FREE Delivery`}
            </span>
            <span className="font-bold text-[#86600A] dark:text-[#F4C24A] font-mono">
              {progressPercent}%
            </span>
          </div>

          {/* Animated Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#F4C24A] to-emerald-400 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Scrollable Cart Items Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-20 h-20 rounded-full bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center justify-center text-4xl shadow-inner">
                🛍️
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-bold text-[var(--ink)] font-heading">
                  Your Cart is Currently Empty
                </h4>
                <p className="text-xs text-[var(--muted)] max-w-xs leading-relaxed">
                  Discover genuine DCGI prescription medicines, cold-chain biologics, vitamins, and baby care essentials.
                </p>
              </div>
              <button
                onClick={onClose}
                className="px-6 py-3 rounded-2xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs uppercase tracking-wider shadow-md hover:brightness-105 transition-all cursor-pointer"
              >
                Explore Formulations
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {cartItems.map(item => {
                const itemKey = item.id || (item.variantId ? `${item.productId}::${item.variantId}` : item.productId);
                return (
                  <div
                    key={itemKey}
                    className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center gap-3.5 hover:border-[var(--muted)] transition-colors group"
                  >
                    {/* Product Icon or Image */}
                    <div className="w-14 h-14 rounded-xl bg-[var(--card)] border border-[var(--hair)] shrink-0 flex items-center justify-center text-2xl overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        '💊'
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[9px] text-[var(--muted)] font-semibold uppercase tracking-wider">
                          {item.brand}
                        </span>
                        {item.requiresPrescription && (
                          <span className="px-1.5 py-0.2 rounded text-[8px] font-bold uppercase bg-rose-500/15 text-rose-600 dark:text-rose-400">
                            Rx Required
                          </span>
                        )}
                      </div>
                      <h5 className="text-xs font-bold text-[var(--ink)] truncate font-heading">
                        {item.name}
                      </h5>
                      {item.variantName && (
                        <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] text-[9.5px] font-bold border border-[#F4C24A]/25 mt-0.5 max-w-full truncate">
                          <span>{item.variantName}</span>
                        </div>
                      )}
                      <div className="flex items-baseline gap-2 pt-0.5">
                        <span className="text-xs font-extrabold text-[var(--ink)]">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </span>
                        {item.mrp > item.price && (
                          <span className="text-[10px] text-[var(--muted)] line-through">
                            ₹{(item.mrp * item.quantity).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--card)] border border-[var(--edge)] shrink-0">
                      <button
                        onClick={() => onUpdateQty(itemKey, -1)}
                        className="w-6 h-6 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center text-[var(--ink)] transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-4 text-center text-xs font-bold text-[var(--ink)]">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQty(itemKey, 1)}
                        className="w-6 h-6 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center text-[var(--ink)] transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Item Action Buttons: Save for Later & Remove */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSaveForLater?.(item)}
                        className="p-1.5 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-[#F4C24A]/20 cursor-pointer transition-colors"
                        title="Save for later (moves to your saved list)"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => onRemoveItem(itemKey)}
                        className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-500/10 cursor-pointer transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Prescription advisory pill if applicable */}
              {hasRxItem && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                  <p className="leading-snug">
                    <strong>Schedule H items detected:</strong> A photo of your doctor's valid prescription can be uploaded during the next checkout step.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Dedicated "Saved for Later" Section */}
          {savedForLaterItems.length > 0 && (
            <div className="pt-5 mt-5 border-t border-[var(--edge)] space-y-3">
              <div className="flex items-center justify-between">
                <h6 className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5 uppercase tracking-wider font-heading">
                  <Bookmark className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                  <span>Saved for Later ({savedForLaterItems.length})</span>
                </h6>
                <span className="text-[10px] text-[var(--muted)] font-medium">
                  Not in checkout bag
                </span>
              </div>

              <div className="space-y-2.5">
                {savedForLaterItems.map(sItem => {
                  const sKey = sItem.id || (sItem.variantId ? `${sItem.productId}::${sItem.variantId}` : sItem.productId);
                  return (
                    <div
                      key={sKey}
                      className="p-3 rounded-2xl bg-black/[0.03] dark:bg-white/[0.03] border border-[var(--edge)] flex items-center gap-3 hover:border-[var(--muted)] transition-colors group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-[var(--card)] border border-[var(--hair)] shrink-0 flex items-center justify-center text-xl overflow-hidden">
                        {sItem.image ? (
                          <img src={sItem.image} alt={sItem.name} className="w-full h-full object-cover" />
                        ) : (
                          '💊'
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-[9px] text-[var(--muted)] uppercase font-semibold truncate">{sItem.brand}</p>
                        <h6 className="text-xs font-bold text-[var(--ink)] truncate font-heading">{sItem.name}</h6>
                        {sItem.variantName && (
                          <span className="text-[9.5px] font-bold text-[#86600A] dark:text-[#F4C24A] block truncate">
                            {sItem.variantName}
                          </span>
                        )}
                        <div className="text-xs font-extrabold text-[var(--ink)] font-mono pt-0.5">
                          ₹{sItem.price.toFixed(2)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onMoveToCart?.(sItem)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-[10px] flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                          title="Move back to bag"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          <span>Move to Bag</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemoveSavedItem?.(sKey)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="Remove from saved list"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer Summary & Checkout Action */}
        {cartItems.length > 0 && (
          <div className="p-5 sm:p-6 border-t border-[var(--edge)] bg-[var(--card-solid)] shrink-0 space-y-4 shadow-lg">
            {/* Concise Cart Summary */}
            <div className="space-y-2 text-xs text-[var(--muted)]">
              <div className="flex justify-between">
                <span>Formulations Subtotal</span>
                <span className="text-[var(--ink)] font-semibold font-mono">₹{subtotal.toFixed(2)}</span>
              </div>

              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Coupon Discount ({appliedCoupon})</span>
                  <span className="font-mono">-₹{couponDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between items-baseline text-sm font-extrabold text-[var(--ink)] font-heading border-t border-[var(--hair)] pt-2.5">
                <div>
                  <span>Estimated Total</span>
                  <span className="block text-[10px] font-normal text-[var(--muted)] mt-0.5">
                    Coupons, loyalty points &amp; delivery applied at checkout
                  </span>
                </div>
                <span className="text-lg text-[#86600A] dark:text-[#F4C24A] font-mono">
                  ₹{Math.max(0, subtotal - couponDiscount).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Primary Proceed to Checkout CTA (Forwards directly to Dedicated Checkout Page) */}
            <button
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="w-full py-3.5 px-6 rounded-2xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            {/* Security Assurance */}
            <p className="text-[10px] text-center text-[var(--muted)] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>256-Bit SSL Encrypted • Cold-Chain Insulated Dispatch</span>
            </p>
          </div>
        )}
      </aside>
    </div>
  );
};
