import React, { useState, useEffect } from 'react';
import {
  User,
  MapPin,
  Package,
  FileText,
  CheckCircle2,
  Award,
  Plus,
  Trash2,
  RotateCcw,
  Bookmark,
  ShoppingBag,
  Lock,
  XCircle,
  Edit3,
  Clock,
  Truck,
  Tag,
  Copy,
  Check,
  Zap
} from 'lucide-react';
import { CustomerProfile, CustomerAddress, PublicCartItem } from './types.js';
import { AddressMapPickerModal } from './AddressMapPickerModal.js';
import { PhoneVerifyModal } from './PhoneVerifyModal.js';
import { ReturnRequestModal } from './ReturnRequestModal.js';
import { StoreOffer, getStoreOffers, OFFERS_UPDATED_EVENT } from './offersStore.js';

interface CustomerOrderRecord {
  orderId: string;
  date: string;
  total: number;
  status: 'Processing' | 'Out for Delivery' | 'Delivered' | 'Cancelled' | 'Return Requested';
  itemsCount: number;
  itemsSummary: string;
  daysSinceDelivery?: number;
  returnInfo?: {
    returnId: string;
    reason: string;
    photosCount: number;
    requestedAt: string;
  };
}

interface PublicUserProfileProps {
  customer: CustomerProfile;
  savedForLaterItems?: PublicCartItem[];
  onMoveToCart?: (item: PublicCartItem) => void;
  onRemoveSavedItem?: (keyOrId: string) => void;
  onUpdateProfile: (updated: Partial<CustomerProfile>) => void;
  onTrackOrder: (orderId: string) => void;
  initialTab?: 'orders' | 'saved' | 'offers' | 'prescriptions' | 'addresses' | 'settings';
}

const INITIAL_ORDERS: CustomerOrderRecord[] = [
  {
    orderId: 'MED-ORD-9104',
    date: 'Today, 1:40 PM',
    total: 468.00,
    status: 'Processing',
    itemsCount: 2,
    itemsSummary: 'Augmentin 625 Duo Tablet (10s), Dolo 650mg Tablet (15s)'
  },
  {
    orderId: 'MED-ORD-8821',
    date: 'Today, 11:15 AM',
    total: 230.40,
    status: 'Out for Delivery',
    itemsCount: 3,
    itemsSummary: 'Paracetamol 650mg, Azithromycin 500mg, ORS Orange'
  },
  {
    orderId: 'MED-ORD-7419',
    date: '24 Nov 2026',
    total: 840.00,
    status: 'Delivered',
    daysSinceDelivery: 2,
    itemsCount: 4,
    itemsSummary: 'Metformin 500mg, Multivitamin Gold, Hand Sanitizer, Cotton Roll'
  },
  {
    orderId: 'MED-ORD-6120',
    date: '18 Jan 2026',
    total: 415.50,
    status: 'Delivered',
    daysSinceDelivery: 312,
    itemsCount: 2,
    itemsSummary: 'Telmisartan 40mg, Vitamin D3 60K Capsules'
  }
];

export const PublicUserProfile: React.FC<PublicUserProfileProps> = ({
  customer,
  savedForLaterItems = [],
  onMoveToCart,
  onRemoveSavedItem,
  onUpdateProfile,
  onTrackOrder,
  initialTab = 'orders'
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'saved' | 'offers' | 'prescriptions' | 'addresses' | 'settings'>(initialTab);
  const [name, setName] = useState(customer.name);
  const [email, setEmail] = useState(customer.email);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [phoneSuccess, setPhoneSuccess] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [activeOffers, setActiveOffers] = useState<StoreOffer[]>(() =>
    getStoreOffers().filter(o => o.isActive)
  );
  const [copiedOfferId, setCopiedOfferId] = useState<string | null>(null);

  useEffect(() => {
    const syncOffers = () => setActiveOffers(getStoreOffers().filter(o => o.isActive));
    window.addEventListener(OFFERS_UPDATED_EVENT, syncOffers);
    window.addEventListener('storage', syncOffers);
    return () => {
      window.removeEventListener(OFFERS_UPDATED_EVENT, syncOffers);
      window.removeEventListener('storage', syncOffers);
    };
  }, []);

  useEffect(() => {
    setAvatarError(false);
  }, [customer.avatar]);

  // Sync tab if initialTab changes externally
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Orders state with cancellation & return tracking
  const [orders, setOrders] = useState<CustomerOrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem('mediseba_profile_orders');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('mediseba_profile_orders', JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);

  // Modals state
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [returnTargetOrder, setReturnTargetOrder] = useState<CustomerOrderRecord | null>(null);

  // Prescriptions archive
  const prescriptions = [
    {
      id: 'rx-1',
      doctor: 'Dr. Vikram Malhotra (MBBS, MD - Card)',
      hospital: 'Lilavati Hospital & Research Centre',
      date: '20 Feb 2026',
      validTill: '20 Aug 2026',
      status: 'Verified & Active',
      medicines: 'Telmisartan 40mg, Atorvastatin 10mg, Metformin 500mg'
    },
    {
      id: 'rx-2',
      doctor: 'Dr. Anita Joshi (Pediatrician)',
      hospital: 'Surya Children’s Hospital',
      date: '12 Jan 2026',
      validTill: '12 Jul 2026',
      status: 'Verified & Active',
      medicines: 'Pediatric Paracetamol Drops, Saline Nasal Spray'
    }
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({ name, email });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handlePhoneVerified = (newPhone: string) => {
    onUpdateProfile({ phone: newPhone });
    setPhoneSuccess(true);
    setTimeout(() => setPhoneSuccess(false), 4000);
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders(prev =>
      prev.map(o =>
        o.orderId === orderId && o.status === 'Processing'
          ? { ...o, status: 'Cancelled' }
          : o
      )
    );
  };

  const handleReturnSubmit = (payload: {
    orderId: string;
    reason: string;
    photos: string[];
  }) => {
    const returnId = `RET-${Math.floor(10000 + Math.random() * 90000)}`;
    setOrders(prev =>
      prev.map(o =>
        o.orderId === payload.orderId
          ? {
              ...o,
              status: 'Return Requested',
              returnInfo: {
                returnId,
                reason: payload.reason,
                photosCount: payload.photos.length,
                requestedAt: new Date().toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })
              }
            }
          : o
      )
    );
  };

  const handleAddAddress = (newAddr: CustomerAddress) => {
    const existing = customer.savedAddresses || [];
    const updated = newAddr.isDefault
      ? [...existing.map(a => ({ ...a, isDefault: false })), newAddr]
      : [...existing, newAddr];
    onUpdateProfile({ savedAddresses: updated });
  };

  const handleSetDefaultAddress = (addrId: string) => {
    const updated = (customer.savedAddresses || []).map(a => ({
      ...a,
      isDefault: a.id === addrId
    }));
    onUpdateProfile({ savedAddresses: updated });
  };

  const handleRemoveAddress = (addrId: string) => {
    const updated = (customer.savedAddresses || []).filter(a => a.id !== addrId);
    onUpdateProfile({ savedAddresses: updated });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Profile Overview Header Card */}
      <div className="wharf-card p-6 sm:p-8 rounded-[28px] bg-gradient-to-r from-[var(--card)] via-[var(--card)] to-[#F4C24A]/10 border border-[var(--edge)] flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-[var(--shadow)]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#F4C24A] text-[#1F1F24] font-bold text-2xl flex items-center justify-center shadow-md shadow-[#F4C24A]/25 overflow-hidden shrink-0 border border-[#d6a536]">
            {customer.avatar && !avatarError ? (
              <img
                src={customer.avatar}
                alt={customer.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              customer.name.charAt(0).toUpperCase()
            )}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-heading">
                {customer.name}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Verified User
              </span>
            </div>
            <p className="text-xs text-[var(--muted)] flex items-center gap-3 flex-wrap">
              <span>{customer.email}</span>
              <span>•</span>
              <span className="font-mono">{customer.phone}</span>
            </p>
          </div>
        </div>

        {/* Loyalty Points Pill */}
        <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center gap-3 shrink-0">
          <Award className="w-8 h-8 text-[#F4C24A]" />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Mediseba Club Rewards</span>
            <p className="text-lg font-extrabold text-[var(--ink)] font-heading">{customer.loyaltyPoints} Points</p>
            <p className="text-[11px] text-[#86600A] dark:text-[#F4C24A] font-semibold">
              5 pts = ₹1 OFF (₹{Math.floor(customer.loyaltyPoints / 5)} redeemable)
            </p>
          </div>
        </div>
      </div>

      {/* Profile Sub-tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--edge)] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'orders'
              ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>My Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'saved'
              ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Saved for Later ({savedForLaterItems.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('offers')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'offers'
              ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>Active Offers ({activeOffers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('prescriptions')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'prescriptions'
              ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Doctor Prescriptions ({prescriptions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('addresses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'addresses'
              ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Saved Addresses ({customer.savedAddresses?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'settings'
              ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Profile Settings</span>
        </button>
      </div>

      {/* Tab 1: My Orders (with Cancellation & 5-Day Return Policy) */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.map(order => {
            const isProcessing = order.status === 'Processing';
            const isInTransit = order.status === 'Out for Delivery';
            const isDelivered = order.status === 'Delivered';
            const isReturnEligible = isDelivered && (order.daysSinceDelivery ?? 99) <= 5;

            return (
              <div
                key={order.orderId}
                className="wharf-card p-5 sm:p-6 rounded-[24px] space-y-3 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-[var(--edge)]"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-[var(--ink)] font-mono">{order.orderId}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        order.status === 'Out for Delivery'
                          ? 'bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A]'
                          : order.status === 'Processing'
                          ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                          : order.status === 'Cancelled'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          : order.status === 'Return Requested'
                          ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400'
                          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-[11px] text-[var(--muted)]">• {order.date}</span>
                  </div>

                  <p className="text-xs text-[var(--muted)] truncate max-w-2xl">{order.itemsSummary}</p>
                  <p className="text-xs font-extrabold text-[var(--ink)] font-heading">
                    Total: ₹{order.total.toFixed(2)} ({order.itemsCount} items)
                  </p>

                  {order.status === 'Cancelled' && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                      Order cancelled prior to dispatch. Any prepaid amount is refunded within 24–48 hrs.
                    </p>
                  )}

                  {order.returnInfo && (
                    <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-[11px] text-purple-700 dark:text-purple-300 space-y-0.5">
                      <p className="font-bold">
                        Return Request #{order.returnInfo.returnId} ({order.returnInfo.photosCount} photos attached)
                      </p>
                      <p className="text-[10px] opacity-90">Reason: {order.returnInfo.reason}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  {/* Cancel Order: Allowed ONLY when not dispatched / in Processing mode */}
                  {isProcessing && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order.orderId)}
                      className="px-3.5 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-600 dark:text-rose-400 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel Order</span>
                    </button>
                  )}

                  {/* In Transit: Cancellation Blocked */}
                  {isInTransit && (
                    <span
                      className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[11px] font-semibold text-[var(--muted)] flex items-center gap-1.5 cursor-not-allowed"
                      title="Orders in transit or out for delivery cannot be cancelled"
                    >
                      <Truck className="w-3.5 h-3.5 text-[#F4C24A]" />
                      <span>In Transit (Cannot Cancel)</span>
                    </span>
                  )}

                  {/* 5-Day Return Policy on Delivered Orders */}
                  {isReturnEligible && (
                    <button
                      type="button"
                      onClick={() => setReturnTargetOrder(order)}
                      className="px-3.5 py-2 rounded-xl border border-[var(--edge)] hover:border-[#F4C24A] bg-black/5 dark:bg-white/5 hover:bg-[#F4C24A]/15 text-[var(--ink)] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                      <span>Raise Return Request</span>
                    </button>
                  )}

                  {isDelivered && !isReturnEligible && (
                    <span className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] text-[10px] font-semibold text-[var(--muted)] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>5-Day Return Window Closed</span>
                    </span>
                  )}

                  <button
                    onClick={() => onTrackOrder(order.orderId)}
                    className="px-3.5 py-2 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs hover:brightness-105 active:scale-95 transition-all cursor-pointer shadow-xs"
                  >
                    Track Package
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Saved for Later */}
      {activeTab === 'saved' && (
        <div className="space-y-4">
          {savedForLaterItems.length === 0 ? (
            <div className="wharf-card p-12 rounded-[24px] text-center space-y-3 border border-[var(--edge)]">
              <div className="w-14 h-14 rounded-2xl bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center mx-auto">
                <Bookmark className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[var(--ink)]">No Saved Products Yet</h3>
              <p className="text-xs text-[var(--muted)] max-w-md mx-auto">
                Save medicines, daily essentials, or baby care products while browsing to keep them handy here without adding them to checkout.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedForLaterItems.map(item => {
                const itemKey = item.id || (item.variantId ? `${item.productId}::${item.variantId}` : item.productId);
                return (
                  <div
                    key={itemKey}
                    className="wharf-card p-4 sm:p-5 rounded-[24px] border border-[var(--edge)] flex items-center justify-between gap-4 hover:border-[#F4C24A]/60 transition-all"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-14 h-14 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] flex items-center justify-center text-2xl shrink-0 overflow-hidden">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          '💊'
                        )}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                          {item.brand}
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-[var(--ink)] truncate font-heading">
                          {item.name}
                        </h4>
                        {item.variantName && (
                          <span className="inline-block px-2 py-0.5 rounded-md bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] text-[10px] font-bold">
                            {item.variantName}
                          </span>
                        )}
                        <div className="flex items-baseline gap-2 pt-0.5">
                          <span className="text-sm font-extrabold text-[var(--ink)] font-mono">
                            ₹{item.price.toFixed(2)}
                          </span>
                          {item.mrp > item.price && (
                            <span className="text-[11px] text-[var(--muted)] line-through font-mono">
                              ₹{item.mrp.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      {onMoveToCart && (
                        <button
                          type="button"
                          onClick={() => onMoveToCart(item)}
                          className="px-3.5 py-2 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Move to Bag</span>
                        </button>
                      )}
                      {onRemoveSavedItem && (
                        <button
                          type="button"
                          onClick={() => onRemoveSavedItem(itemKey)}
                          className="px-3.5 py-1.5 rounded-xl border border-rose-500/25 hover:bg-rose-500/10 text-rose-500 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Active Offers */}
      {activeTab === 'offers' && (
        <div className="space-y-4">
          {activeOffers.length === 0 ? (
            <div className="wharf-card p-12 rounded-[24px] text-center space-y-3 border border-[var(--edge)]">
              <div className="w-14 h-14 rounded-2xl bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center mx-auto">
                <Tag className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[var(--ink)]">No Active Offers Right Now</h3>
              <p className="text-xs text-[var(--muted)] max-w-md mx-auto">
                Check back soon for new pharmacy discounts, seasonal wellness sales, and free delivery promos.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeOffers.map(offer => {
                const isCopied = copiedOfferId === offer.id;
                return (
                  <div
                    key={offer.id}
                    className="wharf-card p-5 rounded-[24px] border border-[var(--edge)] hover:border-[#F4C24A]/60 transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F4C24A] text-[#1F1F24] font-black text-[10px] uppercase">
                          <Zap className="w-3 h-3 fill-current" />
                          {offer.discountLabel}
                        </span>
                        <span className="text-[11px] text-[var(--muted)] font-medium">
                          Valid till {offer.validTill}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[var(--ink)] font-heading">{offer.title}</h4>
                      <p className="text-xs text-[var(--muted)] leading-relaxed">{offer.description}</p>
                      {offer.minOrder ? (
                        <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          Minimum order: ₹{offer.minOrder}
                        </p>
                      ) : null}
                    </div>

                    <div className="pt-3 border-t border-[var(--hair)] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold text-[var(--muted)]">Promo Code:</span>
                        <span className="px-2.5 py-1 rounded-lg bg-[#F4C24A]/15 border border-[#F4C24A]/30 text-xs font-black font-mono text-[#86600A] dark:text-[#F4C24A]">
                          {offer.code}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(offer.code);
                          setCopiedOfferId(offer.id);
                          setTimeout(() => setCopiedOfferId(null), 2000);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-[#F4C24A] text-[var(--ink)] hover:text-[#1F1F24] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? 'Copied!' : 'Copy Code'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Prescriptions */}
      {activeTab === 'prescriptions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prescriptions.map(rx => (
            <div key={rx.id} className="wharf-card p-5 rounded-[24px] space-y-3 border border-[var(--edge)]">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">
                  {rx.status}
                </span>
                <span className="text-[11px] text-[var(--muted)]">Issued: {rx.date}</span>
              </div>
              <div>
                <h4 className="text-xs font-bold text-[var(--ink)]">{rx.doctor}</h4>
                <p className="text-[11px] text-[var(--muted)]">{rx.hospital}</p>
              </div>
              <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] text-xs text-[var(--ink)]">
                <span className="text-[10px] text-[var(--muted)] font-bold block mb-1">Prescribed Formulations:</span>
                <p className="font-medium">{rx.medicines}</p>
              </div>
              <p className="text-[10px] text-[var(--muted)]">Valid till: <strong className="text-[var(--ink)]">{rx.validTill}</strong></p>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Saved Addresses (with Google Map & Direct Map Pin Picker) */}
      {activeTab === 'addresses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">Delivery Locations</h3>
              <p className="text-xs text-[var(--muted)]">
                Add addresses via Google Maps search or drop a pin directly on the map
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Address via Google Map</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(customer.savedAddresses || []).map(addr => (
              <div key={addr.id} className="wharf-card p-5 rounded-[24px] space-y-2.5 border border-[var(--edge)] flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] font-bold text-[10px] uppercase">
                      {addr.type}
                    </span>
                    {addr.isDefault ? (
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                        Default Delivery
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetDefaultAddress(addr.id)}
                        className="text-[10px] font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline cursor-pointer"
                      >
                        Set as Default
                      </button>
                    )}
                  </div>
                  <p className="text-xs font-bold text-[var(--ink)]">{addr.name}</p>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    {addr.street}, {addr.area}, {addr.city} - {addr.pincode}
                  </p>
                  <p className="text-[11px] text-[var(--muted)] font-mono">{addr.phone}</p>
                </div>

                {!addr.isDefault && (
                  <div className="pt-2 border-t border-[var(--hair)] flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveAddress(addr.id)}
                      className="text-[11px] font-bold text-rose-500 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Profile Settings (Phone Protected by 6-Digit OTP Modal) */}
      {activeTab === 'settings' && (
        <div className="wharf-card p-6 sm:p-8 rounded-[24px] space-y-6 max-w-lg border border-[var(--edge)]">
          <h3 className="text-base font-bold text-[var(--ink)]">Update Patient Credentials</h3>

          {saveSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Patient profile details successfully updated.</span>
            </div>
          )}

          {phoneSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Mobile number verified via 6-digit OTP and updated!</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="field-publicuserprofile-751" className="text-xs font-bold text-[var(--ink)]">Full Name</label>
              <input id="field-publicuserprofile-751"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)]"
              />
            </div>

            {/* Locked Mobile Number Field + Edit Number OTP Trigger */}
            <div className="space-y-1.5">
              <label htmlFor="field-publicuserprofile-762" className="text-xs font-bold text-[var(--ink)] flex items-center justify-between">
                <span>Registered Phone Number</span>
                <span className="text-[10px] text-[var(--muted)] font-normal flex items-center gap-1">
                  <Lock className="w-3 h-3" /> OTP Protected
                </span>
              </label>
              <div className="flex items-center gap-2">
                <input id="field-publicuserprofile-762"
                  type="tel"
                  value={customer.phone}
                  disabled
                  readOnly
                  className="flex-1 px-3.5 py-2 text-xs font-mono bg-black/10 dark:bg-white/10 border border-[var(--edge)] rounded-xl text-[var(--muted)] cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setIsPhoneModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#F4C24A]/20 hover:bg-[#F4C24A] text-[#86600A] dark:text-[#F4C24A] hover:text-[#1F1F24] border border-[#F4C24A]/40 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Number</span>
                </button>
              </div>
              <p className="text-[10px] text-[var(--muted)]">
                Click <strong>Edit Number</strong> to verify a new mobile number via 6-digit OTP.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-publicuserprofile-791" className="text-xs font-bold text-[var(--ink)]">Email Address</label>
              <input id="field-publicuserprofile-791"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)]"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs shadow-xs hover:brightness-105 cursor-pointer"
            >
              Save Changes
            </button>
          </form>
        </div>
      )}

      {/* Address Google Map & Pin Picker Modal */}
      <AddressMapPickerModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        defaultName={customer.name}
        defaultPhone={customer.phone}
        onSaveAddress={handleAddAddress}
      />

      {/* 6-Digit OTP Mobile Number Verification Modal */}
      <PhoneVerifyModal
        isOpen={isPhoneModalOpen}
        onClose={() => setIsPhoneModalOpen(false)}
        currentPhone={customer.phone}
        onVerified={handlePhoneVerified}
      />

      {/* 5-Day Return Policy Request Modal */}
      {returnTargetOrder && (
        <ReturnRequestModal
          isOpen={!!returnTargetOrder}
          onClose={() => setReturnTargetOrder(null)}
          orderId={returnTargetOrder.orderId}
          itemsSummary={returnTargetOrder.itemsSummary}
          deliveredDate={returnTargetOrder.date}
          onSubmitReturn={handleReturnSubmit}
        />
      )}
    </div>
  );
};
