import React, { useState } from 'react';
import {
  ShieldCheck,
  FileUp,
  CreditCard,
  Truck,
  Clock,
  QrCode,
  ArrowRight,
  AlertTriangle,
  Receipt,
  Maximize2,
  Bookmark,
  Coins,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { SelectDropdown } from '../common/SelectDropdown.js';
import {
  PublicCartItem,
  CustomerAddress,
  OrderTrackingInfo,
  CustomerProfile,
  calculateEarnedPoints,
  calculatePointsDiscount,
  POINTS_PER_RUPEE
} from './types.js';
import { DEMO_SAVED_ADDRESSES } from './publicData.js';
import { api } from '../../services/api.js';

export interface PublicCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: PublicCartItem[];
  savedForLaterItems?: PublicCartItem[];
  appliedCoupon: string | null;
  customerUser: CustomerProfile | null;
  onOrderPlaced: (order: OrderTrackingInfo) => void;
  onExpandToFullPage?: () => void;
  onMoveToCart?: (item: PublicCartItem) => void;
}

export const PublicCheckoutModal: React.FC<PublicCheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  savedForLaterItems = [],
  appliedCoupon,
  customerUser,
  onOrderPlaced,
  onExpandToFullPage,
  onMoveToCart
}) => {
  // Saved addresses
  const [addresses, setAddresses] = useState<CustomerAddress[]>(
    customerUser?.savedAddresses?.length ? customerUser.savedAddresses : DEMO_SAVED_ADDRESSES
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string>(addresses[0]?.id || 'addr-1');
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  // New address form state
  const [newType, setNewType] = useState<'Home' | 'Work' | 'Parents'>('Home');
  const [newName, setNewName] = useState(customerUser?.name || 'Aarav Mehta');
  const [newPhone, setNewPhone] = useState(customerUser?.phone || '+91 98200 44556');
  const [newStreet, setNewStreet] = useState('');
  const [newArea] = useState('');
  const [newPincode, setNewPincode] = useState('400018');

  // Delivery slot selection
  const [deliverySlot, setDeliverySlot] = useState<'express' | 'standard' | 'evening'>('express');

  // Prescription upload state
  const hasRxItem = cartItems.some(i => i.requiresPrescription);
  const [prescriptionFile, setPrescriptionFile] = useState<string | null>(null);
  const [prescriptionName, setPrescriptionName] = useState<string | null>(null);

  // Payment method & submission
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  // Loyalty Points redemption state (5 points = ₹1 OFF)
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(true);
  const userLoyaltyPoints = customerUser?.loyaltyPoints || 0;

  // Financial calculations
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let couponDiscount = 0;
  if (appliedCoupon === 'MEDI15') couponDiscount = Math.round(subtotal * 0.15);
  else if (appliedCoupon === 'FREESHIP') couponDiscount = 49;

  const amountAfterCoupon = Math.max(0, subtotal - couponDiscount);
  // Calculate maximum redeemable points (cannot exceed amount payable)
  const maxRedeemablePoints = Math.min(userLoyaltyPoints, Math.floor(amountAfterCoupon * POINTS_PER_RUPEE));
  const pointsDiscount = useLoyaltyPoints ? calculatePointsDiscount(maxRedeemablePoints) : 0;
  const pointsRedeemed = useLoyaltyPoints ? pointsDiscount * POINTS_PER_RUPEE : 0;

  const isFreeDelivery = subtotal >= 499 || appliedCoupon === 'FREESHIP';
  const deliveryFee = deliverySlot === 'express' ? (isFreeDelivery ? 0 : 49) : 0;
  const estimatedTax = Math.round(subtotal * 0.05);
  const grandTotal = Math.max(0, amountAfterCoupon - pointsDiscount + deliveryFee);
  const pointsEarned = calculateEarnedPoints(grandTotal);

  const selectedAddress = addresses.find(a => a.id === selectedAddressId) || addresses[0];

  const handleAddNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet || !newPincode) return;
    const newAddr: CustomerAddress = {
      id: `addr-${Date.now()}`,
      type: newType,
      name: newName,
      phone: newPhone,
      street: newStreet,
      area: newArea || 'Worli Sea Face',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: newPincode,
      isDefault: false
    };
    setAddresses([...addresses, newAddr]);
    setSelectedAddressId(newAddr.id);
    setShowNewAddressForm(false);
  };

  const handlePrescriptionSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPrescriptionName(file.name);
      setPrescriptionFile(URL.createObjectURL(file));
    }
  };

  const handlePlaceOrder = async () => {
    setOrderError(null);
    if (hasRxItem && !prescriptionFile) {
      setOrderError('Doctor prescription upload is mandatory for Schedule H prescription items in your cart.');
      return;
    }

    setIsSubmitting(true);
    try {
      const orderId = `MED-ORD-${Math.floor(1000 + Math.random() * 9000)}`;

      // Post to real backend POS checkout endpoint to update ledger and inventory
      const checkoutPayload = {
        customerId: customerUser?.id || 'cust-1',
        customerName: selectedAddress?.name || 'Aarav Mehta',
        customerPhone: selectedAddress?.phone || '+91 98200 44556',
        customerEmail: customerUser?.email || 'patient@mediseba.com',
        items: cartItems.map(item => ({
          productId: item.productId,
          productName: item.name,
          quantity: item.quantity,
          unitPrice: item.price,
          totalPrice: item.price * item.quantity
        })),
        subtotal: subtotal,
        discount: couponDiscount,
        tax: estimatedTax,
        grandTotal: grandTotal,
        paymentMethod: paymentMethod === 'cod' ? 'CASH' : paymentMethod.toUpperCase(),
        tenderAmount: grandTotal,
        changeAmount: 0
      };

      try {
        await api.checkout(checkoutPayload);
      } catch (backendErr) {
        console.warn('Backend POS sync fallback:', backendErr);
      }

      const newOrder: OrderTrackingInfo = {
        orderId: orderId,
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        estimatedDelivery: deliverySlot === 'express' ? 'Today in 2 Hours (by 10:30 PM)' : 'Tomorrow Morning (9:00 AM - 12:00 PM)',
        status: hasRxItem ? 'placed' : 'verified',
        currentStep: hasRxItem ? 1 : 2,
        deliveryRider: {
          name: 'Sunil Kamble (Mediseba Rider #41)',
          phone: '+91 98200 77112',
          vehicle: 'Insulated Electric Delivery Van (MH-01-EQ-9122)'
        },
        address: selectedAddress || addresses[0],
        items: [...cartItems],
        subtotal: subtotal,
        discount: couponDiscount + pointsDiscount,
        pointsDiscount: pointsDiscount,
        pointsRedeemed: pointsRedeemed,
        pointsEarned: pointsEarned,
        deliveryFee: deliveryFee,
        tax: estimatedTax,
        grandTotal: grandTotal,
        paymentMethod: paymentMethod.toUpperCase(),
        prescriptionUploaded: !!prescriptionFile
      };

      onClose();
      onOrderPlaced(newOrder);
    } catch (err: any) {
      setOrderError(err.message || 'Failed to place order. Please check payment and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Pharmacy Checkout & Finalization"
      subtitle="Encrypted 256-Bit Cold-Chain Dispensing • 2-Hour Doorstep Delivery"
      icon={<ShieldCheck className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
      maxWidth="4xl"
      footer={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-3">
            {onExpandToFullPage && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExpandToFullPage();
                }}
                className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] flex items-center gap-1.5 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Open in Full Page</span>
              </button>
            )}
            <span className="text-[11px] text-[var(--muted)]">
              Estimated Total: <strong className="text-sm font-bold text-[#86600A] dark:text-[#F4C24A]">₹{grandTotal.toFixed(2)}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-[var(--edge)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={isSubmitting || cartItems.length === 0}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Dispatching Order...</span>
              ) : (
                <>
                  <span>Place Order • ₹{grandTotal.toFixed(2)}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
        {orderError && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{orderError}</span>
          </div>
        )}

        {/* STEP 1: Delivery Address */}
        <div className="p-4 sm:p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--hair)]">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center font-bold text-xs">
                1
              </div>
              <h3 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">Delivery Address</h3>
            </div>
            <button
              type="button"
              onClick={() => setShowNewAddressForm(!showNewAddressForm)}
              className="text-xs font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline cursor-pointer"
            >
              {showNewAddressForm ? 'Cancel New Address' : '+ Add Address'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {addresses.map(addr => (
              <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedAddressId(addr.id); } }}
                key={addr.id}
                onClick={() => setSelectedAddressId(addr.id)}
                className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                  selectedAddressId === addr.id
                    ? 'border-[#F4C24A] bg-[#F4C24A]/10 shadow-xs'
                    : 'border-[var(--edge)] bg-[var(--card)] hover:border-gray-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--ink)]">{addr.name}</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-black/5 dark:bg-white/10 text-[var(--muted)]">
                    {addr.type}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--muted)] mt-1 line-clamp-1">{addr.street}, {addr.pincode}</p>
                <p className="text-[10px] text-[var(--muted)] font-mono">{addr.phone}</p>
              </div>
            ))}
          </div>

          {showNewAddressForm && (
            <form onSubmit={handleAddNewAddress} className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--edge)] space-y-3 mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <span className="text-[10px] font-semibold text-[var(--muted)] block mb-1">Tag Type</span>
                  <SelectDropdown
                    value={newType}
                    onChange={val => setNewType(val as any)}
                    options={[
                      { value: 'Home', label: 'Home' },
                      { value: 'Work', label: 'Work / Office' },
                      { value: 'Parents', label: 'Parents' }
                    ]}
                    size="sm"
                    minWidth="100%"
                  />
                </div>
                <div>
                  <label htmlFor="field-publiccheckoutmodal-331" className="text-[10px] font-semibold text-[var(--muted)] block mb-1">Recipient Name</label>
                  <input id="field-publiccheckoutmodal-331"
                    type="text"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] outline-hidden focus:border-[#F4C24A]"
                  />
                </div>
                <div>
                  <label htmlFor="field-publiccheckoutmodal-341" className="text-[10px] font-semibold text-[var(--muted)] block mb-1">Mobile Contact</label>
                  <input id="field-publiccheckoutmodal-341"
                    type="tel"
                    value={newPhone}
                    onChange={e => setNewPhone(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] outline-hidden focus:border-[#F4C24A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <label htmlFor="field-publiccheckoutmodal-354" className="text-[10px] font-semibold text-[var(--muted)] block mb-1">Flat / Building / Street</label>
                  <input id="field-publiccheckoutmodal-354"
                    type="text"
                    value={newStreet}
                    onChange={e => setNewStreet(e.target.value)}
                    placeholder="e.g. 402 Sea Green, Worli Sea Face"
                    required
                    className="w-full px-3 py-1.5 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] outline-hidden focus:border-[#F4C24A]"
                  />
                </div>
                <div>
                  <label htmlFor="field-publiccheckoutmodal-365" className="text-[10px] font-semibold text-[var(--muted)] block mb-1">PIN Code</label>
                  <input id="field-publiccheckoutmodal-365"
                    type="text"
                    maxLength={6}
                    value={newPincode}
                    onChange={e => setNewPincode(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] font-mono outline-hidden focus:border-[#F4C24A]"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-[#F4C24A] text-[#1F1F24] font-bold text-xs cursor-pointer shadow-xs"
                >
                  Save Address
                </button>
              </div>
            </form>
          )}
        </div>

        {/* STEP 2: Doctor Prescription Upload */}
        <div className="p-4 sm:p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--hair)]">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center font-bold text-xs">
                2
              </div>
              <h3 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                Doctor Prescription Verification {hasRxItem && <span className="text-rose-500 font-bold">*</span>}
              </h3>
            </div>
            {hasRxItem ? (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/10 text-rose-500 border border-rose-500/20">
                Mandatory for Rx
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-500">
                Optional (All OTC Items)
              </span>
            )}
          </div>

          <div className="border-2 border-dashed border-[var(--edge)] hover:border-[#F4C24A] rounded-2xl p-4 text-center cursor-pointer transition-colors bg-[var(--card)]">
            <input
              type="file"
              id="modal-rx-upload"
              accept="image/*,.pdf"
              onChange={handlePrescriptionSelect}
              className="hidden"
            />
            <label htmlFor="modal-rx-upload" className="cursor-pointer block space-y-1.5">
              <FileUp className="w-6 h-6 text-[#86600A] dark:text-[#F4C24A] mx-auto" />
              <p className="text-xs font-bold text-[var(--ink)]">
                {prescriptionName ? prescriptionName : 'Click or Drag Doctor Prescription (Max 15 MB)'}
              </p>
              <p className="text-[10px] text-[var(--muted)]">Supports JPG, PNG, PDF with registered doctor stamp</p>
            </label>
          </div>
        </div>

        {/* STEP 3: Delivery Speed & Slot */}
        <div className="p-4 sm:p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[var(--hair)]">
            <div className="w-6 h-6 rounded-lg bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center font-bold text-xs">
              3
            </div>
            <h3 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">Delivery Speed & Slot</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDeliverySlot('express'); } }}
              onClick={() => setDeliverySlot('express')}
              className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                deliverySlot === 'express'
                  ? 'border-[#F4C24A] bg-[#F4C24A]/10 shadow-xs'
                  : 'border-[var(--edge)] bg-[var(--card)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-emerald-500" />
                  Express 2-Hour Delivery
                </span>
                <span className="font-bold text-emerald-500">{deliveryFee === 0 ? 'FREE' : '₹49.00'}</span>
              </div>
              <p className="text-[10px] text-[var(--muted)] mt-1">Guaranteed insulated cold-chain delivery within 120 mins</p>
            </div>

            <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDeliverySlot('standard'); } }}
              onClick={() => setDeliverySlot('standard')}
              className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                deliverySlot === 'standard'
                  ? 'border-[#F4C24A] bg-[#F4C24A]/10 shadow-xs'
                  : 'border-[var(--edge)] bg-[var(--card)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-500" />
                  Next Morning Slot (9 AM - 12 PM)
                </span>
                <span className="font-bold text-emerald-500">FREE</span>
              </div>
              <p className="text-[10px] text-[var(--muted)] mt-1">Scheduled doorstep delivery with SMS dispatch notifications</p>
            </div>
          </div>
        </div>

        {/* STEP 4: Payment Method */}
        <div className="p-4 sm:p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[var(--hair)]">
            <div className="w-6 h-6 rounded-lg bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center font-bold text-xs">
              4
            </div>
            <h3 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">Payment Method</h3>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod('upi')}
              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                paymentMethod === 'upi' ? 'border-[#F4C24A] bg-[#F4C24A]/15 font-bold text-[var(--ink)]' : 'border-[var(--edge)] bg-[var(--card)] text-[var(--muted)]'
              }`}
            >
              <QrCode className="w-4 h-4 mx-auto mb-1 text-[#86600A] dark:text-[#F4C24A]" />
              <span className="text-[11px] block">UPI / QR</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('card')}
              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                paymentMethod === 'card' ? 'border-[#F4C24A] bg-[#F4C24A]/15 font-bold text-[var(--ink)]' : 'border-[var(--edge)] bg-[var(--card)] text-[var(--muted)]'
              }`}
            >
              <CreditCard className="w-4 h-4 mx-auto mb-1 text-blue-500" />
              <span className="text-[11px] block">Cards</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('cod')}
              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                paymentMethod === 'cod' ? 'border-[#F4C24A] bg-[#F4C24A]/15 font-bold text-[var(--ink)]' : 'border-[var(--edge)] bg-[var(--card)] text-[var(--muted)]'
              }`}
            >
              <Receipt className="w-4 h-4 mx-auto mb-1 text-emerald-500" />
              <span className="text-[11px] block">Cash on Delivery</span>
            </button>
          </div>
        </div>

        {/* STEP 5 / Suggestion: Saved for Later Items */}
        {savedForLaterItems.length > 0 && (
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F4C24A]/5 border-2 border-dashed border-[#F4C24A]/40 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#F4C24A]/20">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center font-bold text-xs shadow-xs">
                  <Bookmark className="w-3.5 h-3.5 fill-current" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                    <span>Saved for Later ({savedForLaterItems.length})</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] font-extrabold uppercase">
                      Suggestion
                    </span>
                  </h3>
                  <p className="text-[10px] text-[var(--muted)]">
                    Add to order before finalizing? Saved items are not included in your total until added.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {savedForLaterItems.map(item => {
                const itemKey = item.id || (item.variantId ? `${item.productId}::${item.variantId}` : item.productId);
                return (
                  <div
                    key={itemKey}
                    className="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--edge)] flex items-center justify-between gap-2 shadow-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-black/5 dark:bg-white/5 border border-[var(--hair)] flex items-center justify-center text-sm shrink-0">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-6 h-6 object-contain" />
                        ) : (
                          <span>💊</span>
                        )}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-[var(--ink)] truncate">{item.name}</p>
                        {item.variantName && (
                          <p className="text-[10px] text-[#86600A] dark:text-[#F4C24A] font-bold truncate">
                            {item.variantName}
                          </p>
                        )}
                        <p className="text-[11px] font-extrabold text-[var(--ink)] font-mono">
                          ₹{item.price.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {onMoveToCart && (
                      <button
                        type="button"
                        onClick={() => onMoveToCart(item)}
                        className="px-2.5 py-1.5 rounded-xl bg-[#F4C24A] hover:bg-[#E5B53D] active:scale-95 text-[#1F1F24] font-bold text-[11px] flex items-center gap-1 shrink-0 shadow-xs cursor-pointer transition-all"
                        title="Add this product to checkout order"
                      >
                        <ShoppingBag className="w-3 h-3 fill-[#1F1F24]" />
                        <span>Add to Order</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Order Items Summary */}
        <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] space-y-2">
          <span className="text-[11px] font-bold text-[var(--muted)] uppercase tracking-wider block">
            Items in Dispensing Bag ({cartItems.length})
          </span>
          <div className="divide-y divide-[var(--hair)]">
            {cartItems.map(item => {
              const itemKey = item.id || (item.variantId ? `${item.productId}::${item.variantId}` : item.productId);
              return (
                <div key={itemKey} className="py-1.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-[var(--ink)] block">{item.name}</span>
                    {item.variantName && (
                      <span className="text-[10px] text-[#86600A] dark:text-[#F4C24A] font-bold block">
                        {item.variantName}
                      </span>
                    )}
                    <span className="text-[10px] text-[var(--muted)] block">Qty: {item.quantity} × ₹{item.price.toFixed(2)}</span>
                  </div>
                  <span className="font-bold text-[var(--ink)] font-mono">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              );
            })}
          </div>

          {/* Loyalty Points Redemption Box */}
          {userLoyaltyPoints > 0 && (
            <div className="p-2.5 rounded-xl bg-[#F4C24A]/10 border border-[#F4C24A]/30 space-y-1">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useLoyaltyPoints}
                    onChange={e => setUseLoyaltyPoints(e.target.checked)}
                    className="rounded border-[var(--edge)] text-[#F4C24A] focus:ring-[#F4C24A] cursor-pointer"
                  />
                  <span className="font-bold text-xs text-[var(--ink)] flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                    Redeem Points (5 pts = ₹1 OFF)
                  </span>
                </label>
                <span className="text-[10px] font-extrabold text-[#86600A] dark:text-[#F4C24A]">
                  {userLoyaltyPoints} pts
                </span>
              </div>
              {useLoyaltyPoints && pointsDiscount > 0 && (
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex justify-between">
                  <span>Discount ({pointsRedeemed} pts)</span>
                  <span>-₹{pointsDiscount.toFixed(2)}</span>
                </div>
              )}
            </div>
          )}

          <div className="border-t border-[var(--hair)] pt-2 space-y-1 text-xs">
            <div className="flex justify-between text-[var(--muted)]">
              <span>Subtotal</span>
              <span className="font-semibold text-[var(--ink)]">₹{subtotal.toFixed(2)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-500 font-semibold">
                <span>Coupon Discount ({appliedCoupon})</span>
                <span>-₹{couponDiscount.toFixed(2)}</span>
              </div>
            )}
            {pointsDiscount > 0 && useLoyaltyPoints && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                <span>Loyalty Points Discount</span>
                <span>-₹{pointsDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-[var(--muted)]">
              <span>Express Delivery Fee</span>
              <span className="text-emerald-500 font-bold">{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between font-extrabold text-sm text-[var(--ink)] pt-1 border-t border-[var(--hair)]">
              <span>Estimated Total</span>
              <span className="text-[#86600A] dark:text-[#F4C24A]">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Points Earned Preview */}
          <div className="p-2 rounded-xl bg-[#F4C24A]/10 border border-[#F4C24A]/25 flex items-center justify-between text-[11px] font-bold text-[var(--ink)]">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
              Points earned on this order
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#F4C24A] text-[#1F1F24] font-extrabold text-[10px]">
              +{pointsEarned} pts
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
};
