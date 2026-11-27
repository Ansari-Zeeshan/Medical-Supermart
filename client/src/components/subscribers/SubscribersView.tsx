import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Repeat, Plus, Check, ShieldCheck, Calendar, Sparkles, User, RefreshCw, XCircle } from 'lucide-react';
import { api } from '../../services/api.js';
import { Subscriber, SubscriptionPlan } from '../../types/index.js';

export const SubscribersView: React.FC = () => {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCount, setActiveCount] = useState(0);
  const [mrr, setMrr] = useState(0);
  const plansRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableSectionElement>(null);
  const hasAnimatedRef = useRef(false);

  const fetchSubscribers = async () => {
    try {
      setLoading(true);
      const res = await api.getSubscribers();
      setSubscribers(res.subscribers || []);
      setPlans(res.plans || []);
      setActiveCount(res.activeCount || 0);
      setMrr(res.monthlyRecurringRevenue || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  useEffect(() => {
    if (!loading && (plans.length > 0 || subscribers.length > 0) && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      if (plansRef.current) {
        const cards = plansRef.current.querySelectorAll('.wharf-plan-card');
        if (cards.length > 0) {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 16, scale: 0.98 },
            { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out', clearProps: 'transform' }
          );
        }
      }
      if (tableRef.current) {
        const rows = tableRef.current.querySelectorAll('.sub-row');
        if (rows.length > 0) {
          gsap.fromTo(
            rows,
            { opacity: 0, x: 12 },
            { opacity: 1, x: 0, duration: 0.35, stagger: 0.03, ease: 'power2.out', clearProps: 'transform' }
          );
        }
      }
    }
  }, [subscribers, plans, loading]);

  const handleToggleAutoRenew = async (sub: Subscriber) => {
    try {
      await api.updateSubscriber(sub.id, { autoRenew: !sub.autoRenew });
      fetchSubscribers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelSubscription = async (id: string) => {
    if (window.confirm('Cancel this recurring refill subscription?')) {
      try {
        await api.updateSubscriber(id, { status: 'Cancelled' });
        fetchSubscribers();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
            Recurring Refill Subscribers
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Automated monthly chronic medicine deliveries, family health plans, and MRR analytics
          </p>
        </div>
      </div>

      {/* Plans Highlight Grid */}
      <div ref={plansRef} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map(plan => (
          <div
            key={plan.id}
            className="wharf-plan-card rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-5 relative overflow-hidden flex flex-col justify-between hover:border-[#7866F5]/60 hover:-translate-y-0.5 transition-all duration-200"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#7866F5]/10 text-[#7866F5] dark:text-[#A99CFB]">
                  Active Plan
                </span>
                <span className="text-lg font-bold font-['Bricolage_Grotesque'] text-[#7866F5] dark:text-[#A99CFB]">
                  ₹{plan.pricePerMonth} <span className="text-xs font-normal text-[var(--muted)] font-sans">/mo</span>
                </span>
              </div>

              <h3 className="text-base font-bold font-['Bricolage_Grotesque'] text-[var(--ink)] mt-2.5">
                {plan.name}
              </h3>
              <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
                {plan.description}
              </p>

              {/* Plan Benefits List */}
              <div className="space-y-2 mt-4 text-xs">
                <div className="flex items-center gap-2 text-[#10B981]">
                  <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                  <span className="text-[var(--ink)]"><strong>{plan.discountOnMeds}% Flat Discount</strong> on all medicines</span>
                </div>
                {plan.freeDelivery && (
                  <div className="flex items-center gap-2 text-[#10B981]">
                    <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                    <span className="text-[var(--ink)]">Free Home Delivery with zero minimum</span>
                  </div>
                )}
                {plan.freeDoctorConsult && (
                  <div className="flex items-center gap-2 text-[#10B981]">
                    <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                    <span className="text-[var(--ink)]">Free Tele-Consult with General Physician</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-[#10B981]">
                  <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                  <span className="text-[var(--ink)]">{plan.bonusLoyaltyMultiplier}x Accelerated Loyalty Points</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[var(--edge)] flex items-center justify-between text-xs text-[var(--muted)]">
              <span>Active Members on Plan:</span>
              <span className="font-bold font-mono text-[#7866F5] dark:text-[#A99CFB] px-2 py-0.5 rounded-full bg-[#7866F5]/10">
                {subscribers.filter(s => s.planId === plan.id && s.status === 'Active').length} enrolled
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Active Subscribers Table */}
      <div className="rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-5 space-y-4 overflow-hidden">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--edge)]">
          <div>
            <h3 className="text-sm font-bold font-['Bricolage_Grotesque'] text-[var(--ink)]">
              Current Active Refill Members ({subscribers.length})
            </h3>
            <p className="text-[11px] text-[var(--muted)]">Monthly chronic disease refill pipeline & schedule</p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--muted)]">Total Monthly Refill Runrate:</span>
            <span className="font-mono font-bold text-[#10B981] bg-[#10B981]/10 px-2.5 py-1 rounded-full border border-[#10B981]/20">
              ₹{mrr.toLocaleString('en-IN')}/mo
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--edge)] text-[var(--muted)] font-semibold">
                <th className="py-2.5 px-3">Subscriber</th>
                <th className="py-2.5 px-3">Plan Selected</th>
                <th className="py-2.5 px-3">Auto-Refill Schedule</th>
                <th className="py-2.5 px-3 text-right">Avg Monthly Spend</th>
                <th className="py-2.5 px-3 text-center">Auto Renew</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody ref={tableRef} className="divide-y divide-[var(--edge)]">
              {subscribers.map(sub => (
                <tr key={sub.id} className="sub-row hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="py-3 px-3">
                    <p className="font-bold text-[var(--ink)]">{sub.customerName}</p>
                    <p className="text-[10px] text-[var(--muted)] font-mono">{sub.customerPhone}</p>
                  </td>
                  <td className="py-3 px-3 font-semibold text-[#7866F5] dark:text-[#A99CFB]">
                    {sub.planName}
                  </td>
                  <td className="py-3 px-3 text-[11px] text-[var(--muted)] max-w-xs">
                    {sub.refillSchedule && sub.refillSchedule.length > 0 ? (
                      sub.refillSchedule.map((s, idx) => (
                        <div key={idx} className="truncate">
                          • {s.productName} (x{s.quantity}) on {s.nextRefillDate}
                        </div>
                      ))
                    ) : (
                      <span>Prescription custom refill</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-[var(--ink)]">
                    ₹{sub.monthlySpending.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      onClick={() => handleToggleAutoRenew(sub)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                        sub.autoRenew ? 'bg-emerald-500/15 text-emerald-600' : 'bg-gray-500/15 text-gray-500'
                      }`}
                    >
                      {sub.autoRenew ? 'Enabled' : 'Paused'}
                    </button>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981]/10 text-[#10B981]">
                      {sub.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    {sub.status === 'Active' ? (
                      <button
                        onClick={() => handleCancelSubscription(sub.id)}
                        className="text-[11px] text-red-500 hover:underline font-semibold"
                      >
                        Cancel
                      </button>
                    ) : (
                      <span className="text-[10px] text-[var(--muted)]">Inactive</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
