import React, { useState, useEffect, useRef } from 'react';
import { UserCircle, ShoppingBag, Repeat, Receipt, Award, MapPin, Phone, Mail, Clock, CheckCircle2, ChevronRight, Eye, Sparkles } from 'lucide-react';
import { gsap } from 'gsap';
import { api } from '../../services/api.js';
import { Customer, SaleInvoice, Subscriber } from '../../types/index.js';

interface CustomerPortalViewProps {
  onViewInvoice: (invoice: SaleInvoice) => void;
}

export const CustomerPortalView: React.FC<CustomerPortalViewProps> = ({ onViewInvoice }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [invoices, setInvoices] = useState<SaleInvoice[]>([]);
  const [subscriber, setSubscriber] = useState<Subscriber | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPortalData = async () => {
      try {
        setLoading(true);
        // Default to demo customer Aarav Mehta (cust-1)
        const custRes = await api.getCustomerById('cust-1');
        setCustomer(custRes.customer);
        setInvoices(custRes.invoices || []);
        setSubscriber(custRes.subscription);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPortalData();
  }, []);

  // GSAP 4-stage entrance
  useEffect(() => {
    if (!loading && customer && containerRef.current) {
      const el = containerRef.current;
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.fromTo(
          el.querySelectorAll('.wharf-portal-banner'),
          { opacity: 0, y: 16, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.5 },
          0
        );

        tl.fromTo(
          el.querySelectorAll('.wharf-card'),
          { opacity: 0, y: 22, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.07, ease: 'power2.out', clearProps: 'transform' },
          0.08
        );

        tl.fromTo(
          el.querySelectorAll('.portal-invoice-row'),
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, ease: 'power2.out' },
          0.25
        );
      }, el);

      return () => ctx.revert();
    }
  }, [loading, customer]);

  if (loading || !customer) {
    return (
      <div className="p-12 text-center text-[#7C7C96] flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#7866F5] border-t-transparent animate-spin" />
        <span className="text-xs font-semibold tracking-wide uppercase">Connecting to customer health account...</span>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Welcome Banner */}
      <div className="wharf-portal-banner p-6 sm:p-8 rounded-[24px] bg-gradient-to-r from-[#7866F5] via-[#8877FF] to-[#A99CFB] text-white shadow-xl shadow-[#7866F5]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-white/20">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/20 text-white backdrop-blur-xs">
            <Sparkles className="w-3 h-3 text-amber-300" />
            Verified Patient Account
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-heading">
            Welcome back, {customer.name}!
          </h1>
          <p className="text-xs sm:text-sm text-white/90 max-w-xl font-medium">
            Manage your chronic prescription refills, track recurring deliveries, and view official tax invoices.
          </p>
        </div>

        <div className="flex items-center gap-3.5 bg-white/15 backdrop-blur-md p-4 rounded-2xl border border-white/25 shrink-0 shadow-xs">
          <Award className="w-8 h-8 text-amber-300" />
          <div>
            <p className="text-[10px] uppercase font-bold text-white/80 tracking-wider">Rewards Tier</p>
            <p className="text-xl font-bold font-heading">{customer.loyaltyPoints} Points</p>
            <p className="text-[11px] text-amber-200 font-semibold">{customer.loyaltyTier} Member Benefits</p>
          </div>
        </div>
      </div>

      {/* Grid: Active Refills + Customer Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Active Refills Card */}
        <div className="lg:col-span-2 wharf-card p-6 rounded-[24px] space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--edge)]">
            <div className="flex items-center gap-2">
              <Repeat className="w-4 h-4 text-[#7866F5]" />
              <h3 className="text-base font-bold text-[#25253A] dark:text-[#F2F2F7]">
                Active Chronic Medicine Refill Schedule
              </h3>
            </div>
            {subscriber && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20">
                {subscriber.planName}
              </span>
            )}
          </div>

          {subscriber ? (
            <div className="space-y-4">
              <p className="text-xs text-[#7C7C96]">
                Automated prescription fulfillment is active. Deliveries arrive at your doorstep every month:
              </p>
              <div className="divide-y divide-[var(--edge)] border border-[var(--edge)] rounded-2xl overflow-hidden text-xs">
                {subscriber.refillSchedule.map((item, idx) => (
                  <div key={idx} className="p-3.5 bg-[#181920]/5 dark:bg-[#FFFFFF]/5 flex items-center justify-between hover:bg-[#181920]/10 dark:hover:bg-[#FFFFFF]/10 transition-colors">
                    <div>
                      <p className="font-bold text-[#25253A] dark:text-[#F2F2F7]">{item.productName}</p>
                      <p className="text-[10px] text-[#7C7C96] mt-0.5">{item.frequency} delivery • Pack of {item.quantity} units</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#7C7C96] block">Next Delivery</span>
                      <span className="font-bold font-mono text-[#7866F5]">{item.nextRefillDate}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs text-[#10B981] font-semibold pt-1">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  Zero Delivery Charges Applied
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981]/15 text-[#10B981]">
                  Auto-Debit Active
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-[#7C7C96] space-y-2">
              <Repeat className="w-8 h-8 mx-auto opacity-40 text-[#7866F5]" />
              <p className="text-xs font-semibold">No active refill subscriptions</p>
              <p className="text-[11px]">Enroll in the Care Essential Plan to receive recurring refills at 15% discount.</p>
            </div>
          )}
        </div>

        {/* Right: Personal Info */}
        <div className="wharf-card p-6 rounded-[24px] space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--edge)]">
            <UserCircle className="w-4 h-4 text-[#7866F5]" />
            <h3 className="text-base font-bold text-[#25253A] dark:text-[#F2F2F7]">
              Patient Profile
            </h3>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#7866F5] block">Full Name</span>
              <p className="text-sm font-bold text-[#25253A] dark:text-[#F2F2F7] mt-0.5">{customer.name}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#7866F5] block">Mobile Contact</span>
              <p className="font-mono text-[#25253A] dark:text-[#F2F2F7] mt-0.5">{customer.phone}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#7866F5] block">Registered Email</span>
              <p className="text-[#25253A] dark:text-[#F2F2F7] mt-0.5">{customer.email || '—'}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#7866F5] block">Delivery Address</span>
              <p className="text-[#25253A] dark:text-[#F2F2F7] mt-0.5 leading-relaxed">
                {customer.address.street}, {customer.address.city}, {customer.address.state} - {customer.address.pincode}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Past Purchases / Order History */}
      <div className="wharf-card p-6 rounded-[24px] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--edge)]">
          <div>
            <h3 className="text-base font-bold text-[#25253A] dark:text-[#F2F2F7]">
              Past Invoices & Medical Receipts ({invoices.length})
            </h3>
            <p className="text-xs text-[#7C7C96] mt-0.5">View and download official pharmacy tax memos with GST breakdown</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--edge)] text-[#7C7C96] font-semibold">
                <th className="py-3 px-3">Bill Number</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Medicines & Supplies</th>
                <th className="py-3 px-3 text-right">Total Amount</th>
                <th className="py-3 px-3 text-center">Payment Method</th>
                <th className="py-3 px-3 text-right">Tax Memo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--edge)] font-mono text-[11px]">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#7C7C96] font-sans">
                    No past receipts found.
                  </td>
                </tr>
              ) : (
                invoices.map(inv => (
                  <tr key={inv.id} className="portal-invoice-row hover:bg-[#181920]/5 dark:hover:bg-[#FFFFFF]/5 transition-colors font-sans">
                    <td className="py-3.5 px-3 font-mono font-bold text-[#7866F5]">{inv.billNumber}</td>
                    <td className="py-3.5 px-3 text-[#7C7C96] font-mono">{new Date(inv.date).toLocaleDateString()}</td>
                    <td className="py-3.5 px-3 text-[#7C7C96] max-w-xs truncate">
                      {inv.items.map(i => `${i.productName} (x${i.quantity})`).join(', ')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-[#25253A] dark:text-[#F2F2F7]">
                      ₹{inv.grandTotal.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#181920]/5 dark:bg-[#FFFFFF]/5 text-[#25253A] dark:text-[#F2F2F7] border border-[var(--edge)]">
                        {inv.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() => onViewInvoice(inv)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#7866F5]/10 text-[#7866F5] hover:bg-[#7866F5] hover:text-white transition-all ml-auto shadow-2xs hover:scale-105"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Memo</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};