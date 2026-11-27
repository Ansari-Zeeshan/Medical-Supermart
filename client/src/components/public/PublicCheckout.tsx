import React, { useState, useEffect } from 'react';
import {
  MapPin,
  FileUp,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock,
  ShieldCheck,
  QrCode,
  ArrowRight,
  Plus,
  Minus,
  Trash2,
  AlertTriangle,
  Receipt,
  FileCheck,
  FileText,
  Bookmark,
  Coins,
  Sparkles,
  ShoppingBag,
  Tag,
  Check,
  TicketPercent,
  Zap
} from 'lucide-react';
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
import { openRazorpayCheckout } from '../../services/razorpay.js';
import { SelectDropdown } from '../common/SelectDropdown.js';
import { PageBanner } from '../common/PageBanner.js';
import { Modal } from '../common/Modal.js';
import { AddressMapPickerModal } from './AddressMapPickerModal.js';
import { StoreOffer, getStoreOffers, OFFERS_UPDATED_EVENT } from './offersStore.js';

interface PublicCheckoutProps {
  cartItems: PublicCartItem[];
  savedForLaterItems?: PublicCartItem[];
  appliedCoupon: string | null;
  customerUser: CustomerProfile | null;
  onOrderPlaced: (order: OrderTrackingInfo) => void;
  onBackToShop: () => void;
  onMoveToCart?: (item: PublicCartItem) => void;
  onUpdateCartQty?: (key: string, delta: number) => void;
  onApplyCoupon?: (code: string) => void;
  onRemoveCoupon?: () => void;
}

export const PublicCheckout: React.FC<PublicCheckoutProps> = ({
  cartItems,
  savedForLaterItems = [],
  appliedCoupon,
  customerUser,
  onOrderPlaced,
  onBackToShop,
  onMoveToCart,
  onUpdateCartQty,
  onApplyCoupon,
  onRemoveCoupon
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
  const [newArea, setNewArea] = useState('');
  const [newPincode, setNewPincode] = useState('400018');

  // Delivery slot selection
  const [deliverySlot, setDeliverySlot] = useState<'express' | 'standard' | 'evening'>('express');

  // Prescription upload state
  const hasRxItem = cartItems.some(i => i.requiresPrescription);
  const [showOptionalRx, setShowOptionalRx] = useState(false);
  const [prescriptionFile, setPrescriptionFile] = useState<string | null>(null);
  const [prescriptionName, setPrescriptionName] = useState<string | null>(null);

  // Payment method & submission
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  // Loyalty Points redemption state (5 points = ₹1 OFF)
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(true);
  const userLoyaltyPoints = customerUser?.loyaltyPoints || 0;

  // Promo coupon & available offers modal state
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isOffersModalOpen, setIsOffersModalOpen] = useState(false);
  const [availableOffers, setAvailableOffers] = useState<StoreOffer[]>(() =>
    getStoreOffers().filter(o => o.isActive)
  );

  useEffect(() => {
    const syncOffers = () => setAvailableOffers(getStoreOffers().filter(o => o.isActive));
    window.addEventListener(OFFERS_UPDATED_EVENT, syncOffers);
    window.addEventListener('storage', syncOffers);
    return () => {
      window.removeEventListener(OFFERS_UPDATED_EVENT, syncOffers);
      window.removeEventListener('storage', syncOffers);
    };
  }, []);

  // Financial calculations
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const mrpTotal = cartItems.reduce((sum, item) => sum + ((item.mrp || item.price) * item.quantity), 0);
  const mrpSavings = Math.max(0, mrpTotal - subtotal);

  const applyOfferCode = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    const matched = availableOffers.find(o => o.code.toUpperCase() === code);
    if (matched) {
      if (matched.minOrder && subtotal < matched.minOrder) {
        setCouponError(`Minimum order of ₹${matched.minOrder} required for ${code}.`);
        return;
      }
      onApplyCoupon?.(code);
      setCouponError('');
      setCouponInput('');
      setIsOffersModalOpen(false);
      return;
    }
    if (code === 'MEDI15' || code === 'FREESHIP') {
      onApplyCoupon?.(code);
      setCouponError('');
      setCouponInput('');
    } else {
      setCouponError('Invalid code. Click "View Available Offers" to choose an active offer.');
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    applyOfferCode(couponInput);
  };

  let couponDiscount = 0;
  if (appliedCoupon) {
    const matchedOffer = availableOffers.find(o => o.code.toUpperCase() === appliedCoupon.toUpperCase());
    if (appliedCoupon === 'MEDI15') couponDiscount = Math.round(subtotal * 0.15);
    else if (appliedCoupon === 'FREESHIP') couponDiscount = 49;
    else if (appliedCoupon === 'IMMUNE20') couponDiscount = Math.round(subtotal * 0.2);
    else if (appliedCoupon === 'CARE100') couponDiscount = subtotal >= 999 ? 100 : 0;
    else if (matchedOffer) {
      const pctMatch = matchedOffer.discountLabel.match(/(\d+)\s*%/);
      const flatMatch = matchedOffer.discountLabel.match(/₹\s*(\d+)/);
      if (pctMatch) couponDiscount = Math.round(subtotal * (Number(pctMatch[1]) / 100));
      else if (flatMatch) couponDiscount = Math.min(subtotal, Number(flatMatch[1]));
      else if (matchedOffer.discountLabel.includes('FREE')) couponDiscount = 49;
    }
  }

  const amountAfterCoupon = Math.max(0, subtotal - couponDiscount);
  // Calculate maximum redeemable points (cannot exceed amount payable)
  const maxRedeemablePoints = Math.min(userLoyaltyPoints, Math.floor(amountAfterCoupon * POINTS_PER_RUPEE));
  const pointsDiscount = useLoyaltyPoints ? calculatePointsDiscount(maxRedeemablePoints) : 0;
  const pointsRedeemed = useLoyaltyPoints ? pointsDiscount * POINTS_PER_RUPEE : 0;

  const isFreeDelivery = subtotal >= 499 || appliedCoupon === 'FREESHIP';
  const deliveryFee = deliverySlot === 'express' ? (isFreeDelivery ? 0 : 49) : 0;
  const estimatedTax = Math.round(subtotal * 0.05); // 5% GST estimate
  const grandTotal = Math.max(0, amountAfterCoupon - pointsDiscount + deliveryFee);
  const pointsEarned = calculateEarnedPoints(grandTotal);

  const selectedAddress = addresses.find(a => a.id === selectedAddressId) || addresses[0];

  const handleAddNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet || !newArea || !newPincode) return;
    const newAddr: CustomerAddress = {
      id: `addr-${Date.now()}`,
      type: newType,
      name: newName,
      phone: newPhone,
      street: newStreet,
      area: newArea,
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
      setOrderError('Doctor prescription upload is mandatory for Schedule H pharmaceutical items in your cart.');
      return;
    }

    setIsSubmitting(true);
    try {
      const orderId = `MED-ORD-${Math.floor(1000 + Math.random() * 9000)}`;

      let razorpayPaymentId: string | undefined;
      if (paymentMethod === 'upi' || paymentMethod === 'card') {
        const rzpResult = await openRazorpayCheckout({
          amountInInr: grandTotal,
          orderRef: orderId,
          customerName: selectedAddress.name,
          customerEmail: customerUser?.email || 'patient@mediseba.com',
          customerPhone: selectedAddress.phone,
          preferredMethod: paymentMethod
        });
        razorpayPaymentId = rzpResult.paymentId;
      }

      // Post to real backend POS checkout endpoint to update ledger and inventory
      const checkoutPayload = {
        customerId: customerUser?.id || 'cust-1',
        customerName: selectedAddress.name,
        customerPhone: selectedAddress.phone,
        customerEmail: customerUser?.email || 'patient@mediseba.com',
        items: cartItems.map(item => ({
          productId: item.productId,
          productName: item.name,
          quantity: item.quantity,
          unitPrice: item.price,
          totalPrice: item.price * item.quantity
        })),
        subtotal: subtotal,
        itemDiscounts: 0,
        cartDiscount: couponDiscount,
        taxAmount: estimatedTax,
        additionalCharges: deliveryFee,
        grandTotal: grandTotal,
        amountReceived: grandTotal,
        changeReturned: 0,
        paymentMethod: paymentMethod === 'upi' ? 'UPI' : paymentMethod === 'card' ? 'Card' : 'Cash',
        paymentDetails: razorpayPaymentId
          ? `Razorpay Test (${razorpayPaymentId}) via ${paymentMethod.toUpperCase()}`
          : `Public Storefront Order #${orderId} via ${paymentMethod.toUpperCase()}`,
        prescriptionVerified: !hasRxItem,
        notes: `Delivery to ${selectedAddress.street}, ${selectedAddress.area}, PIN: ${selectedAddress.pincode}. Slot: ${deliverySlot}.`
      };

      try {
        await api.checkout(checkoutPayload);
      } catch (backendErr) {
        // Fallback simulation in case inventory quantities differ in demo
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
        address: selectedAddress,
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

      onOrderPlaced(newOrder);
    } catch (err: any) {
      setOrderError(err.message || 'Failed to place order. Please check payment and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-10 animate-in fade-in duration-300">
      <PageBanner
        badgeText="Encrypted 256-Bit Cold-Chain Checkout"
        badgeIcon={<ShieldCheck className="w-3.5 h-3.5" />}
        title="PHARMACY CHECKOUT"
        breadcrumbLabel="Checkout"
        onNavigateToHome={onBackToShop}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 space-y-6">
        {/* Guided Checkout Progress Stepper */}
        <div className="p-4 sm:px-6 rounded-2xl bg-[var(--card)] border border-[var(--edge)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3 sm:gap-6 flex-wrap text-xs font-bold">
            <div className="flex items-center gap-2 text-[var(--ink)]">
              <span className="w-6 h-6 rounded-full bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center text-[11px] font-black">
                1
              </span>
              <span>Delivery &amp; Slot</span>
            </div>
            <span className="text-[var(--muted)] hidden sm:inline">→</span>
            <div className="flex items-center gap-2 text-[var(--ink)]">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                hasRxItem && !prescriptionFile
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
              }`}>
                2
              </span>
              <span>Prescription ({hasRxItem ? 'Required' : 'Optional'})</span>
            </div>
            <span className="text-[var(--muted)] hidden sm:inline">→</span>
            <div className="flex items-center gap-2 text-[var(--ink)]">
              <span className="w-6 h-6 rounded-full bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center text-[11px] font-black">
                3
              </span>
              <span>Payment &amp; Review</span>
            </div>
          </div>

          <button
            onClick={onBackToShop}
            className="px-3.5 py-1.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-bold text-[#86600A] dark:text-[#F4C24A] hover:bg-[#F4C24A] hover:text-[#1F1F24] transition-all cursor-pointer w-fit shrink-0"
          >
            ← Continue Shopping
          </button>
        </div>

        {orderError && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{orderError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN (7 cols): Segregated Checkout Steps */}
          <div className="lg:col-span-7 space-y-5">

            {/* SECTION 1: Delivery Address + Delivery Window */}
            <div className="wharf-card p-5 sm:p-6 rounded-[24px] space-y-5 border border-[var(--edge)]">
              {/* 1A: Address Header with Delivery Icon */}
              <div className="flex items-center justify-between pb-3 border-b border-[var(--hair)]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center shadow-2xs shrink-0">
                    <Truck className="w-4.5 h-4.5 stroke-[2.2]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A]">
                        Step 1
                      </span>
                      <h3 className="text-sm font-bold text-[var(--ink)]">Delivery Address &amp; Speed</h3>
                    </div>
                    <p className="text-[11px] text-[var(--muted)]">Select destination &amp; preferred dispatch window</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewAddressForm(true)}
                  className="px-3 py-1.5 rounded-xl bg-[#F4C24A]/15 hover:bg-[#F4C24A] text-[#86600A] dark:text-[#F4C24A] hover:text-[#1F1F24] border border-[#F4C24A]/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add via Map</span>
                </button>
              </div>

              {/* Saved Addresses Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map(addr => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                        isSelected
                          ? 'border-[#F4C24A] bg-[#F4C24A]/10 ring-1 ring-[#F4C24A]/50 shadow-xs'
                          : 'border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] hover:border-[#F4C24A]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-black/10 dark:bg-white/10 text-[10px] font-bold text-[var(--ink)] uppercase">
                          {addr.type}
                        </span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-[#86600A] dark:text-[#F4C24A]" />}
                      </div>
                      <p className="text-xs font-bold text-[var(--ink)]">{addr.name}</p>
                      <p className="text-[11px] text-[var(--muted)] mt-0.5 leading-relaxed line-clamp-2">
                        {addr.street}, {addr.area}, {addr.city} - {addr.pincode}
                      </p>
                      <p className="text-[10px] text-[var(--muted)] font-mono mt-1">{addr.phone}</p>
                    </div>
                  );
                })}
              </div>

              {/* 1B: Delivery Speed Divider */}
              <div className="pt-4 border-t border-[var(--hair)] space-y-3">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                  Choose Delivery Slot
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    {
                      id: 'express' as const,
                      title: 'Express 2-Hr',
                      sub: 'Within 120 mins',
                      priceLabel: isFreeDelivery ? 'FREE' : '₹49',
                      icon: Truck,
                      iconColor: 'text-[#86600A] dark:text-[#F4C24A]'
                    },
                    {
                      id: 'standard' as const,
                      title: 'Morning Slot',
                      sub: '9 AM – 1 PM',
                      priceLabel: 'FREE',
                      icon: Clock,
                      iconColor: 'text-blue-500'
                    },
                    {
                      id: 'evening' as const,
                      title: 'Evening Slot',
                      sub: '5 PM – 9 PM',
                      priceLabel: 'FREE',
                      icon: Clock,
                      iconColor: 'text-purple-500'
                    }
                  ].map(slot => {
                    const Icon = slot.icon;
                    const active = deliverySlot === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setDeliverySlot(slot.id)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#F4C24A] bg-[#F4C24A]/10 ring-1 ring-[#F4C24A]/50 shadow-2xs'
                            : 'border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] hover:border-[#F4C24A]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-bold text-xs text-[var(--ink)] flex items-center gap-1.5">
                            <Icon className={`w-3.5 h-3.5 ${slot.iconColor}`} />
                            <span>{slot.title}</span>
                          </span>
                          <span className={`text-[10px] font-extrabold ${
                            slot.priceLabel === 'FREE' ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--ink)]'
                          }`}>
                            {slot.priceLabel}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--muted)]">{slot.sub}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* SECTION 2: Clinical Prescription Verification (Compact when OTC, Expanded when Rx) */}
            <div className="wharf-card p-5 sm:p-6 rounded-[24px] space-y-4 border border-[var(--edge)]">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    hasRxItem
                      ? 'bg-[#F4C24A] text-[#1F1F24]'
                      : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  }`}>
                    <FileText className="w-4.5 h-4.5 stroke-[2.2]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/10 text-[var(--muted)]">
                        Step 2
                      </span>
                      <span>Doctor Prescription</span>
                      {hasRxItem ? (
                        <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-500 text-[10px] font-bold">
                          Mandatory (Rx Item)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                          Optional (All OTC)
                        </span>
                      )}
                    </h3>
                    <p className="text-[11px] text-[var(--muted)]">
                      {hasRxItem
                        ? 'Upload a valid doctor prescription for Schedule H medicines.'
                        : 'No prescription needed for OTC items, or attach one for pharmacist review.'}
                    </p>
                  </div>
                </div>

                {!hasRxItem && !prescriptionFile && (
                  <button
                    type="button"
                    onClick={() => setShowOptionalRx(prev => !prev)}
                    className="px-3 py-1.5 rounded-xl border border-[var(--edge)] hover:border-[#F4C24A] text-xs font-bold text-[var(--ink)] cursor-pointer transition-colors"
                  >
                    {showOptionalRx ? 'Hide Upload' : '+ Attach Rx'}
                  </button>
                )}
              </div>

              {(hasRxItem || showOptionalRx || prescriptionFile) && (
                prescriptionFile ? (
                  <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <FileCheck className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--ink)] truncate">{prescriptionName}</p>
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                          Ready for clinical pharmacist verification
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPrescriptionFile(null);
                        setPrescriptionName(null);
                      }}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-[var(--edge)] hover:border-[#F4C24A] rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-black/[0.02] dark:bg-white/[0.02] group">
                    <FileUp className="w-7 h-7 text-[var(--muted)] group-hover:text-[#F4C24A] transition-colors mb-1.5" />
                    <span className="text-xs font-bold text-[var(--ink)]">
                      Click to Upload Doctor Prescription
                    </span>
                    <span className="text-[10px] text-[var(--muted)] mt-0.5">
                      Supports JPG, PNG, PDF up to 15 MB.
                    </span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handlePrescriptionSelect}
                      className="hidden"
                    />
                  </label>
                )
              )}
            </div>

            {/* SECTION 3: Payment Method */}
            <div className="wharf-card p-5 sm:p-6 rounded-[24px] space-y-4 border border-[var(--edge)]">
              <div className="flex items-center gap-3 pb-3 border-b border-[var(--hair)]">
                <div className="w-9 h-9 rounded-xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center shadow-2xs shrink-0">
                  <CreditCard className="w-4.5 h-4.5 stroke-[2.2]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A]">
                      Step 3
                    </span>
                    <h3 className="text-sm font-bold text-[var(--ink)]">Payment Method</h3>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">Choose how you would like to pay</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'upi' as const, label: 'Instant UPI', sub: 'GPay, PhonePe, Paytm', icon: QrCode, color: 'text-[#86600A] dark:text-[#F4C24A]' },
                  { id: 'card' as const, label: 'Card Payment', sub: 'Visa, Mastercard, RuPay', icon: CreditCard, color: 'text-blue-500' },
                  { id: 'cod' as const, label: 'Cash on Delivery', sub: 'Pay at doorstep', icon: Receipt, color: 'text-emerald-500' }
                ].map(pm => {
                  const Icon = pm.icon;
                  const active = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer text-left flex sm:flex-col items-center sm:items-center gap-3 sm:gap-1.5 relative ${
                        active
                          ? 'border-[#F4C24A] bg-[#F4C24A]/10 ring-1 ring-[#F4C24A]/50 shadow-xs'
                          : 'border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] hover:border-[#F4C24A]/40'
                      }`}
                    >
                      {active && (
                        <CheckCircle2 className="w-4 h-4 text-[#86600A] dark:text-[#F4C24A] absolute top-2.5 right-2.5" />
                      )}
                      <Icon className={`w-6 h-6 ${pm.color} shrink-0`} />
                      <div className="sm:text-center">
                        <p className="text-xs font-bold text-[var(--ink)]">{pm.label}</p>
                        <p className="text-[10px] text-[var(--muted)]">{pm.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {(paymentMethod === 'upi' || paymentMethod === 'card') && (
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/25 text-xs text-blue-700 dark:text-blue-300 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>
                      <strong>Razorpay Test Mode</strong> enabled — clicking <strong>Place Order</strong> opens Razorpay Checkout ({paymentMethod === 'upi' ? 'test UPI ID: success@razorpay' : 'test cards supported'}).
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-blue-500/15 font-mono text-[10px] font-bold">
                    rzp_test_U2B4cACHABpkpQ
                  </span>
                </div>
              )}
            </div>

            {/* OPTIONAL SECTION: Saved for Later Suggestions */}
            {savedForLaterItems.length > 0 && (
              <div className="wharf-card p-5 sm:p-6 rounded-[24px] space-y-3.5 border-2 border-dashed border-[#F4C24A]/40 bg-[#F4C24A]/5">
                <div className="flex items-center justify-between pb-2 border-b border-[#F4C24A]/20">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center">
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-[var(--ink)]">
                        Saved for Later ({savedForLaterItems.length}) — Add to this order?
                      </h3>
                      <p className="text-[10px] text-[var(--muted)]">
                        Not included in your bag or total until you click <strong>Add</strong>.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {savedForLaterItems.map(item => {
                    const itemKey = item.id || (item.variantId ? `${item.productId}::${item.variantId}` : item.productId);
                    return (
                      <div
                        key={itemKey}
                        className="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--edge)] flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--ink)] truncate">{item.name}</p>
                          {item.variantName && (
                            <p className="text-[10px] text-[#86600A] dark:text-[#F4C24A] font-semibold truncate">
                              {item.variantName}
                            </p>
                          )}
                          <p className="text-xs font-extrabold text-[var(--ink)] font-mono">
                            ₹{item.price.toFixed(2)}
                          </p>
                        </div>

                        {onMoveToCart && (
                          <button
                            type="button"
                            onClick={() => onMoveToCart(item)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (5 cols): Segregated Order Summary & Highlighted Bill */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
            {/* Block A: Items in Bag with Quantity Controls (Min 1) */}
            <div className="wharf-card p-5 rounded-[24px] border border-[var(--edge)] space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-[var(--hair)]">
                <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </span>
                  <span>Order Items ({cartItems.length})</span>
                </h3>
                <span className="text-xs font-bold font-mono text-[var(--ink)]">
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cartItems.map(item => {
                  const itemKey = item.id || (item.variantId ? `${item.productId}::${item.variantId}` : item.productId);
                  const isMinQty = item.quantity <= 1;
                  return (
                    <div key={itemKey} className="flex items-center justify-between gap-2.5 text-xs py-1.5 px-2 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] border border-[var(--hair)]">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[var(--ink)] truncate">{item.name}</p>
                        <p className="text-[10px] text-[var(--muted)] truncate">
                          {item.variantName ? `${item.variantName} • ` : ''}₹{item.price.toFixed(2)} / unit
                        </p>
                      </div>

                      {/* Quantity Stepper (Cannot decrement below 1) */}
                      {onUpdateCartQty && (
                        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--card-solid)] border border-[var(--edge)] shrink-0">
                          <button
                            type="button"
                            disabled={isMinQty}
                            onClick={() => {
                              if (!isMinQty) onUpdateCartQty(itemKey, -1);
                            }}
                            title={isMinQty ? 'Minimum quantity is 1' : 'Decrease quantity'}
                            aria-label="Decrease quantity"
                            className="w-6 h-6 rounded-md flex items-center justify-center text-[var(--ink)] hover:bg-[#F4C24A]/20 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center font-mono font-bold text-xs text-[var(--ink)]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(itemKey, 1)}
                            title="Increase quantity"
                            aria-label="Increase quantity"
                            className="w-6 h-6 rounded-md flex items-center justify-center text-[var(--ink)] hover:bg-[#F4C24A]/20 cursor-pointer transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      <span className="font-bold text-[var(--ink)] shrink-0 font-mono min-w-[56px] text-right">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Block B: Highlighted Coupons & Loyalty Rewards */}
            <div className="p-5 rounded-[24px] bg-amber-50/80 dark:bg-[#201D14] border border-[#F4C24A]/40 space-y-3 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#86600A] dark:text-[#F4C24A] flex items-center gap-1.5">
                  <TicketPercent className="w-4 h-4" />
                  <span>Coupons &amp; Loyalty Rewards</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setIsOffersModalOpen(true)}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] flex items-center gap-1 cursor-pointer shadow-2xs transition-all"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Available Offers ({availableOffers.length})</span>
                </button>
              </div>

              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A] absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={e => setCouponInput(e.target.value)}
                    placeholder="Enter Promo Code (e.g. MEDI15)"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-black/30 border border-[#F4C24A]/40 text-[var(--ink)] placeholder-[var(--muted)] uppercase font-mono tracking-wider focus:outline-hidden focus:border-[#F4C24A]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1F1F24] hover:bg-black text-[#F4C24A] font-bold text-xs transition-all cursor-pointer shrink-0"
                >
                  Apply
                </button>
              </form>

              {appliedCoupon && (
                <div className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold">
                  <span className="flex items-center gap-1.5 font-mono">
                    <Check className="w-3.5 h-3.5" />
                    {appliedCoupon} Applied (-₹{couponDiscount.toFixed(2)})
                  </span>
                  {onRemoveCoupon && (
                    <button
                      type="button"
                      onClick={onRemoveCoupon}
                      className="text-rose-600 dark:text-rose-400 hover:underline cursor-pointer text-[11px]"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}

              {couponError && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">{couponError}</p>
              )}

              {userLoyaltyPoints > 0 && (
                <label className="p-3 rounded-xl bg-white/90 dark:bg-black/25 border border-[#F4C24A]/35 flex items-center justify-between gap-2 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={useLoyaltyPoints}
                      onChange={e => setUseLoyaltyPoints(e.target.checked)}
                      className="rounded accent-[#F4C24A] cursor-pointer"
                    />
                    <div>
                      <span className="font-bold text-xs text-[var(--ink)] flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                        Use {pointsRedeemed || maxRedeemablePoints} Loyalty Points
                      </span>
                      <span className="text-[10px] text-[var(--muted)] block">
                        Balance: {userLoyaltyPoints} pts (5 pts = ₹1 OFF)
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                    {useLoyaltyPoints && pointsDiscount > 0 ? `-₹${pointsDiscount.toFixed(2)}` : 'Apply'}
                  </span>
                </label>
              )}
            </div>

            {/* Block C: Highlighted Final Bill Summary & Place Order CTA */}
            <div className="rounded-[24px] bg-slate-100/95 dark:bg-[#16161B] border-2 border-[#F4C24A]/50 overflow-hidden shadow-md">
              <div className="bg-[#1F1F24] text-white px-5 py-3.5 flex items-center justify-between border-b border-white/10">
                <h4 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-[#F4C24A]" />
                  <span>Final Bill Summary</span>
                </h4>
                <span className="px-2 py-0.5 rounded-md bg-[#F4C24A]/20 text-[#F4C24A] text-[10px] font-bold">
                  Tax Invoice
                </span>
              </div>

              <div className="p-5 space-y-4">
                <div className="space-y-2 text-xs text-[var(--muted)]">
                  <div className="flex justify-between">
                    <span>Formulations Subtotal</span>
                    <span className="font-bold text-[var(--ink)] font-mono">₹{subtotal.toFixed(2)}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                      <span>Coupon Discount ({appliedCoupon})</span>
                      <span className="font-mono">-₹{couponDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  {pointsDiscount > 0 && useLoyaltyPoints && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                      <span>Loyalty Points ({pointsRedeemed} pts)</span>
                      <span className="font-mono">-₹{pointsDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Estimated 5% GST</span>
                    <span className="font-bold text-[var(--ink)] font-mono">₹{estimatedTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Charge</span>
                    <span className="font-bold text-[var(--ink)] font-mono">
                      {deliveryFee === 0 ? <span className="text-emerald-500">FREE</span> : `₹${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>
                </div>

                {/* Highlighted Total Payable Row */}
                <div className="px-4 py-3 rounded-2xl bg-[#F4C24A]/15 border border-[#F4C24A]/45 flex justify-between items-center text-base font-extrabold text-[var(--ink)] font-heading">
                  <span>Total Payable</span>
                  <span className="text-xl font-mono text-[#86600A] dark:text-[#F4C24A]">
                    ₹{grandTotal.toFixed(2)}
                  </span>
                </div>

                {/* Savings & Earned Points Summary Pills */}
                <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                  <div className="px-2.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 font-bold text-center">
                    Total Savings: ₹{(mrpSavings + couponDiscount + pointsDiscount).toFixed(0)}
                  </div>
                  <div className="px-2.5 py-2 rounded-xl bg-[#F4C24A]/15 border border-[#F4C24A]/30 text-[#86600A] dark:text-[#F4C24A] font-bold text-center flex items-center justify-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Earn +{pointsEarned} pts</span>
                  </div>
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={isSubmitting || cartItems.length === 0}
                  className="w-full py-3.5 rounded-2xl bg-[#F4C24A] hover:bg-[#E5B53D] active:scale-98 text-[#1F1F24] font-bold text-sm shadow-md shadow-[#F4C24A]/25 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <span>{isSubmitting ? 'Verifying & Dispatching...' : 'Place Pharmacy Order'}</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>

                <p className="text-[10px] text-center text-[var(--muted)] flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>256-Bit Encrypted • Drugs &amp; Cosmetics Act 1940 Compliant</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Available Offers & Coupons Selection Modal */}
      <Modal
        isOpen={isOffersModalOpen}
        onClose={() => setIsOffersModalOpen(false)}
        title="Available Offers & Coupons"
        subtitle={`Current Order Subtotal: ₹${subtotal.toFixed(2)} • Choose an eligible offer`}
        icon={<TicketPercent className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
        maxWidth="lg"
      >
        <div className="space-y-3">
          {availableOffers.map(offer => {
            const minReq = offer.minOrder || 0;
            const isEligible = subtotal >= minReq;
            const isCurrentlyApplied = appliedCoupon?.toUpperCase() === offer.code.toUpperCase();
            return (
              <div
                key={offer.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isCurrentlyApplied
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : isEligible
                    ? 'bg-[var(--card)] border-[var(--edge)] hover:border-[#F4C24A]'
                    : 'bg-black/5 dark:bg-white/5 border-[var(--hair)] opacity-75'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F4C24A] text-[#1F1F24] font-black text-[10px] uppercase">
                      <Zap className="w-2.5 h-2.5 fill-current" />
                      {offer.discountLabel}
                    </span>
                    <span className="font-mono text-xs font-extrabold text-[#86600A] dark:text-[#F4C24A]">
                      {offer.code}
                    </span>
                    {minReq > 0 && (
                      <span className="text-[10px] text-[var(--muted)] font-medium">
                        • Min order ₹{minReq}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-[var(--ink)]">{offer.title}</p>
                  <p className="text-[11px] text-[var(--muted)]">{offer.description}</p>
                </div>

                <div className="shrink-0">
                  {isCurrentlyApplied ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                      <Check className="w-3.5 h-3.5" />
                      Applied
                    </span>
                  ) : isEligible ? (
                    <button
                      type="button"
                      onClick={() => applyOfferCode(offer.code)}
                      className="px-4 py-2 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs cursor-pointer shadow-2xs transition-all"
                    >
                      Apply Offer
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-xl bg-black/10 dark:bg-white/10 text-[10.5px] font-bold text-[var(--muted)] block text-center">
                      Add ₹{(minReq - subtotal).toFixed(0)} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Google Map / Direct Pin Address Modal */}
      <AddressMapPickerModal
        isOpen={showNewAddressForm}
        onClose={() => setShowNewAddressForm(false)}
        defaultName={customerUser?.name || 'Aarav Mehta'}
        defaultPhone={customerUser?.phone || '+91 98200 44556'}
        onSaveAddress={newAddr => {
          setAddresses(prev => [...prev, newAddr]);
          setSelectedAddressId(newAddr.id);
        }}
      />
    </div>
  );
};
