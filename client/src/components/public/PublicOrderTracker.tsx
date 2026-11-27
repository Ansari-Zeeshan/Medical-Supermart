import React, { useState } from 'react';
import {
  Truck,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Search,
  PackageCheck,
  MapPin,
  Phone,
  MessageCircle,
  Download,
  AlertCircle,
  FileText,
  RotateCcw,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { OrderTrackingInfo } from './types.js';
import { PageBanner } from '../common/PageBanner.js';
import { SearchInput } from '../common/SearchInput.js';

interface PublicOrderTrackerProps {
  initialOrder: OrderTrackingInfo | null;
  onBackToShop: () => void;
}

export const PublicOrderTracker: React.FC<PublicOrderTrackerProps> = ({
  initialOrder,
  onBackToShop
}) => {
  const [searchOrderId, setSearchOrderId] = useState(initialOrder?.orderId || 'MED-ORD-8821');

  // Demo fallback order if none was just placed
  const [activeOrder, setActiveOrder] = useState<OrderTrackingInfo>(
    initialOrder || {
      orderId: 'MED-ORD-8821',
      date: '25 Feb 2026',
      estimatedDelivery: 'Today by 9:45 PM (in 32 mins)',
      status: 'out_for_delivery',
      currentStep: 4,
      deliveryRider: {
        name: 'Sunil Kamble (Mediseba Rider #41)',
        phone: '+91 98200 77112',
        vehicle: 'Insulated Electric Delivery Van (MH-01-EQ-9122)'
      },
      address: {
        id: 'addr-1',
        type: 'Home',
        name: 'Aarav Mehta',
        phone: '+91 98200 44556',
        street: 'Flat 402, Sea Green Heights, Worli Sea Face',
        area: 'Worli',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400018',
        isDefault: true
      },
      items: [
        {
          productId: 'p-1',
          name: 'Paracetamol 650mg Fast-Action Tablets',
          brand: 'Dolo Laboratories',
          price: 32.50,
          mrp: 40.00,
          quantity: 2,
          unit: 'Strip of 15',
          requiresPrescription: false,
          category: 'Analgesics'
        },
        {
          productId: 'p-2',
          name: 'Azithromycin 500mg Film-Coated Strip',
          brand: 'Cipla Therapeutics',
          price: 119.00,
          mrp: 145.00,
          quantity: 1,
          unit: 'Strip of 5',
          requiresPrescription: true,
          category: 'Antibiotics'
        },
        {
          productId: 'p-3',
          name: 'Oral Electrolyte Rehydration Salts (ORS) Orange',
          brand: 'Electral Health',
          price: 24.00,
          mrp: 28.00,
          quantity: 3,
          unit: 'Sachet 21.8g',
          requiresPrescription: false,
          category: 'Daily Goods'
        }
      ],
      subtotal: 256.00,
      discount: 38.40,
      deliveryFee: 0,
      tax: 12.80,
      grandTotal: 230.40,
      paymentMethod: 'UPI',
      prescriptionUploaded: true
    }
  );

  const steps = [
    { num: 1, title: 'Order Placed', desc: 'Received & logged into central terminal', time: '8:15 PM' },
    { num: 2, title: 'Pharmacist Verified', desc: 'Dr. Enzo verified Rx & batch codes', time: '8:24 PM' },
    { num: 3, title: 'Packed in Cold-Chain', desc: 'Insulated packaging with thermal logger', time: '8:35 PM' },
    { num: 4, title: 'Out for Delivery', desc: 'Rider Sunil Kamble is on the way', time: '8:48 PM' },
    { num: 5, title: 'Delivered & Handed Over', desc: 'Doorstep verification & sign-off', time: 'Est. 9:45 PM' }
  ];

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="w-full space-y-10">
      <PageBanner
        badgeText="Live Terminal Tracker"
        badgeIcon={<Truck className="w-3.5 h-3.5" />}
        title="LIVE ORDER TRACKER"
        breadcrumbLabel="Track Order"
        onNavigateToHome={onBackToShop}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 space-y-6">
      {/* Top Bar with Search & Shop More Button */}
      <div className="p-4 sm:px-5 rounded-2xl bg-[var(--card)] border border-[var(--edge)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-lg bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold text-[11px] uppercase tracking-wider">
            Active Order
          </span>
          <span className="text-sm font-extrabold text-[var(--ink)] font-mono">
            {activeOrder.orderId}
          </span>
        </div>

        {/* Search Order ID + Shop More CTA Button */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <SearchInput
            value={searchOrderId}
            onChange={e => setSearchOrderId(e.target.value)}
            onClear={() => setSearchOrderId('')}
            placeholder="Search Order ID (e.g. MED-ORD-8821)"
            size="sm"
            containerClassName="flex-1 sm:w-64"
          />
          <button
            type="button"
            onClick={onBackToShop}
            className="px-4 py-2 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] active:scale-95 text-[#1F1F24] text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Shop More</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Progress Timeline & Live Map */}
        <div className="lg:col-span-8 space-y-6">
          {/* Visual Step-by-Step Tracker Card */}
          <div className="wharf-card p-6 sm:p-8 rounded-[24px] space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--hair)]">
              <div>
                <p className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider">Estimated Doorstep Arrival</p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#86600A] dark:text-[#F4C24A] font-heading mt-0.5">
                  {activeOrder.estimatedDelivery}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintReceipt}
                  className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] hover:border-[#F4C24A] text-xs font-bold text-[var(--ink)] flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Invoice</span>
                </button>
              </div>
            </div>

            {/* 5-Stage Stepper Track (Exact center-to-center connector from 10% to 90%) */}
            <div className="relative pt-2">
              <div className="hidden sm:block absolute top-7 left-[10%] right-[10%] h-1 -translate-y-1/2 bg-slate-200 dark:bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#F4C24A] rounded-full transition-all duration-500"
                  style={{ width: `${((activeOrder.currentStep - 1) / (steps.length - 1)) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
                {steps.map(s => {
                  const isDone = s.num < activeOrder.currentStep;
                  const isCurrent = s.num === activeOrder.currentStep;
                  return (
                    <div key={s.num} className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-all ${
                          isDone
                            ? 'bg-emerald-500 text-white shadow-md ring-4 ring-white dark:ring-[#1c1c21]'
                            : isCurrent
                            ? 'bg-[#F4C24A] text-[#1F1F24] ring-4 ring-[#F4C24A]/35 shadow-md font-extrabold'
                            : 'bg-slate-200 dark:bg-neutral-800 text-[var(--muted)] ring-4 ring-white dark:ring-[#1c1c21]'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-5 h-5" /> : s.num}
                      </div>
                      <div>
                        <p className={`text-xs font-bold ${isCurrent ? 'text-[var(--ink)] font-extrabold' : 'text-[var(--ink)]'}`}>
                          {s.title}
                        </p>
                        <p className="text-[10px] text-[var(--muted)] leading-tight hidden sm:block mt-0.5">
                          {s.desc}
                        </p>
                        <span className="text-[10px] font-mono text-[#86600A] dark:text-[#F4C24A] font-semibold block mt-0.5">
                          {s.time}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Delivery Rider Details Box */}
            {activeOrder.deliveryRider && (
              <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center text-xl font-bold">
                    🚚
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">Assigned Delivery Specialist</span>
                    <p className="text-xs sm:text-sm font-bold text-[var(--ink)]">{activeOrder.deliveryRider.name}</p>
                    <p className="text-[11px] text-[var(--muted)] font-mono">{activeOrder.deliveryRider.vehicle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${activeOrder.deliveryRider.phone}`}
                    className="px-3.5 py-2 rounded-xl bg-[var(--card)] border border-[var(--edge)] hover:border-[#F4C24A] text-xs font-bold text-[var(--ink)] flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-blue-500" />
                    <span>Call Rider</span>
                  </a>
                  <a
                    href={`https://wa.me/919820077112?text=Hello%20Sunil,%20checking%20status%20of%20my%20Mediseba%20Order%20${activeOrder.orderId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-[#25D366] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs hover:brightness-105 transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Delivery Route Simulation Map */}
          <div className="wharf-card p-6 rounded-[24px] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#F4C24A]" />
                <h3 className="text-sm font-bold text-[var(--ink)]">Live Delivery Route GPS</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                ● GPS Signal Live (320m away)
              </span>
            </div>

            {/* Simulated Clean Stylized Map UI */}
            <div className="w-full h-48 rounded-2xl bg-neutral-900 text-white relative overflow-hidden p-6 flex flex-col justify-between border border-neutral-800 shadow-inner">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#F4C24A_1px,transparent_1px)] [background-size:16px_16px]" />
              
              {/* Route Path Graphic */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="p-3 rounded-xl bg-neutral-800/90 border border-neutral-700 backdrop-blur-md">
                  <p className="text-[10px] text-neutral-400">Hub</p>
                  <p className="text-xs font-bold text-[#F4C24A]">Mediseba Flagship</p>
                </div>

                <div className="flex-1 mx-4 border-t-2 border-dashed border-[#F4C24A] relative">
                  <div className="absolute -top-3.5 left-2/3 -translate-x-1/2 px-2 py-1 rounded-md bg-[#F4C24A] text-[#1F1F24] font-bold text-[10px] shadow-lg animate-bounce">
                    🛵 1.2 km away
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-neutral-800/90 border border-neutral-700 backdrop-blur-md">
                  <p className="text-[10px] text-neutral-400">Destination</p>
                  <p className="text-xs font-bold text-white">{activeOrder.address.area}</p>
                </div>
              </div>

              <div className="relative z-10 text-[11px] text-neutral-300 flex items-center justify-between">
                <span>Route: Mumbai Central → Worli Sea Face via Annie Besant Rd</span>
                <span className="font-mono text-[#F4C24A] font-bold">Speed: 28 km/h</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Segregated Order Receipt Details */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-[24px] bg-slate-100/90 dark:bg-[#16161B] border border-[var(--edge)] overflow-hidden shadow-md">
            {/* Dark Tinted Receipt Header */}
            <div className="bg-[#1F1F24] text-white px-5 py-4 flex items-center justify-between border-b border-white/10">
              <div>
                <h3 className="text-sm font-extrabold tracking-tight flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#F4C24A]" />
                  <span>Receipt Details</span>
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">{activeOrder.date}</p>
              </div>
              <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-[#F4C24A] text-[#1F1F24]">
                Paid via {activeOrder.paymentMethod}
              </span>
            </div>

            <div className="p-4 sm:p-5 space-y-3.5">
              {/* Destination Address Card */}
              <div className="p-3.5 rounded-2xl bg-[var(--card-solid)] border border-[var(--hair)] space-y-1 text-xs shadow-2xs">
                <span className="font-bold text-[#86600A] dark:text-[#F4C24A] uppercase text-[10px] tracking-wider block">
                  Deliver To
                </span>
                <p className="font-bold text-[var(--ink)]">{activeOrder.address.name}</p>
                <p className="text-[11px] text-[var(--muted)] leading-relaxed">
                  {activeOrder.address.street}, {activeOrder.address.area}, {activeOrder.address.city} - {activeOrder.address.pincode}
                </p>
                <p className="text-[10px] text-[var(--muted)] font-mono">{activeOrder.address.phone}</p>
              </div>

              {/* Purchased Items Card */}
              <div className="p-3.5 rounded-2xl bg-[var(--card-solid)] border border-[var(--hair)] space-y-2.5 shadow-2xs">
                <span className="font-bold text-[#86600A] dark:text-[#F4C24A] uppercase text-[10px] tracking-wider block">
                  Prescription &amp; Goods ({activeOrder.items.length})
                </span>
                <div className="divide-y divide-[var(--hair)]">
                  {activeOrder.items.map((item, idx) => (
                    <div key={idx} className="py-2 first:pt-0 last:pb-0 flex items-start justify-between text-xs gap-2">
                      <div className="truncate">
                        <p className="font-bold text-[var(--ink)] truncate">{item.name}</p>
                        <p className="text-[10px] text-[var(--muted)]">{item.unit} • Qty {item.quantity}</p>
                      </div>
                      <span className="font-bold text-[var(--ink)] shrink-0 font-mono">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Final Financial Totals Card */}
              <div className="p-3.5 rounded-2xl bg-[var(--card-solid)] border border-[var(--hair)] space-y-2 text-xs text-[var(--muted)] shadow-2xs">
                <div className="flex justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-[var(--ink)] font-mono">₹{activeOrder.subtotal.toFixed(2)}</span>
                </div>
                {activeOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Coupon Savings</span>
                    <span className="font-mono">-₹{activeOrder.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Charge</span>
                  <span className="font-bold text-[var(--ink)] font-mono">
                    {activeOrder.deliveryFee === 0 ? <span className="text-emerald-500">FREE</span> : `₹${activeOrder.deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (GST)</span>
                  <span className="font-bold text-[var(--ink)] font-mono">₹{activeOrder.tax.toFixed(2)}</span>
                </div>
                <div className="pt-2.5 border-t border-[var(--edge)] flex justify-between items-baseline text-base font-extrabold text-[var(--ink)] font-heading">
                  <span>Grand Total</span>
                  <span className="text-lg font-mono text-[#86600A] dark:text-[#F4C24A]">₹{activeOrder.grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Prescription note */}
              {activeOrder.prescriptionUploaded && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span>Doctor prescription verified &amp; attached to statutory tax register.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
