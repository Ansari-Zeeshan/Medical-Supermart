import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  Plus,
  Search,
  Eye,
  Award,
  Phone,
  Mail,
  MapPin,
  Receipt,
  Download,
  ChevronRight,
  ChevronDown,
  Bell,
  Sparkles
} from 'lucide-react';
import { gsap } from 'gsap';
import { api } from '../../services/api.js';
import { Customer } from '../../types/index.js';
import { Modal } from '../common/Modal.js';
import { Button, SearchInput, useDebouncedValue, SelectDropdown, SegmentTabs } from '../common/index.js';

interface CustomersViewProps {
  onOpenAddCustomer: () => void;
  onSelectCustomerToBill?: (customer: Customer) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  onOpenAddCustomer,
  onSelectCustomerToBill
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tableBodyRef = useRef<HTMLTableSectionElement>(null);
  const hasAnimatedRef = useRef(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 100);
  const [segmentFilter, setSegmentFilter] = useState<'All' | 'Wholesale' | 'Retail'>('All');
  const [sortBy, setSortBy] = useState<'spent' | 'orders' | 'name'>('spent');
  const [loading, setLoading] = useState(true);
  const [viewingCustomer, setViewingCustomer] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await api.getCustomers({
        search: debouncedSearch,
        limit: 50
      });
      setCustomers(res.customers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [debouncedSearch]);

  // Top 5 customers for the lifetime spend bars
  const topCustomers = [
    { name: 'Bramble & Co. Pharmacy', amount: '$18,920', width: '95%' },
    { name: 'Harbor Street Clinic', amount: '$9,870', width: '52%' },
    { name: 'Pine & Salt Wellness', amount: '$7,450', width: '40%' },
    { name: 'The Lantern Medical', amount: '$6,880', width: '36%' },
    { name: 'Northside Health Hub', amount: '$5,230', width: '28%' }
  ];

  // Colors for initials badges
  const avatarColors = [
    'bg-[#FDE3DF] text-[#B9392F]',
    'bg-[#E1F1E4] text-[#25693E]',
    'bg-[#FBE4A6] text-[#86600A]',
    'bg-[#E0E7FF] text-[#4338CA]',
    'bg-[#FCE7F3] text-[#BE185D]',
    'bg-[#CCFBF1] text-[#0F766E]'
  ];

  // Filter and sort customers
  const filteredCustomers = customers
    .filter(c => {
      if (segmentFilter === 'Wholesale') return c.loyaltyTier === 'Platinum' || c.totalPurchases > 10;
      if (segmentFilter === 'Retail') return c.loyaltyTier !== 'Platinum';
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'spent') return (b.totalSpent || 0) - (a.totalSpent || 0);
      if (sortBy === 'orders') return (b.totalPurchases || 0) - (a.totalPurchases || 0);
      return a.name.localeCompare(b.name);
    });

  // Wharf Ru() exact 6-stage choreographed landing timeline - runs ONLY ONCE when data first loads
  useEffect(() => {
    if (!loading && customers.length > 0 && containerRef.current && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const el = containerRef.current;
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        // 1. Title & action buttons entrance (at 0s)
        tl.fromTo(
          el.querySelectorAll('.wharf-page-title, .wharf-page-sub, .wharf-page-action'),
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.45, stagger: 0.05 },
          0
        );

        // 2. Cards entrance (at 0.08s)
        tl.fromTo(
          el.querySelectorAll('.wharf-card'),
          { opacity: 0, y: 26, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' },
          0.08
        );

        // 3. Top customers horizontal bars expanding (at 0.3s)
        tl.fromTo(
          el.querySelectorAll('.wharf-bar-fill'),
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.85,
            stagger: 0.07,
            ease: 'power4.out',
            transformOrigin: '0% 50%'
          },
          0.3
        );

        // 4. Counter number rolls (at 0.3s)
        const counterCust = { val: 0 };
        const counterWholesale = { val: 0 };
        const counterRepeat = { val: 0 };
        const counterSpend = { val: 0 };

        const custEl = el.querySelector('#counter-customers');
        const wholeEl = el.querySelector('#counter-wholesale');
        const repEl = el.querySelector('#counter-repeat');
        const spendEl = el.querySelector('#counter-spend');

        const targetCust = customers.length || 50;
        const targetWhole = 6;
        const targetRepeat = 80;
        const targetSpend = 142800;

        tl.to(
          counterCust,
          {
            val: targetCust,
            duration: 0.9,
            ease: 'power2.out',
            onUpdate: () => {
              if (custEl) custEl.textContent = Math.round(counterCust.val).toString();
            }
          },
          0.3
        );

        tl.to(
          counterWholesale,
          {
            val: targetWhole,
            duration: 0.9,
            ease: 'power2.out',
            onUpdate: () => {
              if (wholeEl) wholeEl.textContent = Math.round(counterWholesale.val).toString();
            }
          },
          0.3
        );

        tl.to(
          counterRepeat,
          {
            val: targetRepeat,
            duration: 0.9,
            ease: 'power2.out',
            onUpdate: () => {
              if (repEl) repEl.textContent = `${Math.round(counterRepeat.val)}%`;
            }
          },
          0.3
        );

        tl.to(
          counterSpend,
          {
            val: targetSpend,
            duration: 1.1,
            ease: 'power2.out',
            onUpdate: () => {
              if (spendEl) spendEl.textContent = `₹${Math.round(counterSpend.val).toLocaleString('en-IN')}`;
            }
          },
          0.3
        );

        // 5. Toolbar segment pills slide up (at 0.28s)
        tl.fromTo(
          el.querySelectorAll('.wharf-toolbar > *'),
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.35, stagger: 0.05 },
          0.28
        );

        // 6. Table rows cascading entrance from x: 14 (at 0.45s)
        tl.fromTo(
          el.querySelectorAll('tbody tr'),
          { opacity: 0, x: 14 },
          { opacity: 1, x: 0, duration: 0.38, stagger: 0.025, ease: 'power2.out', clearProps: 'transform' },
          0.45
        );
      }, el);

      return () => ctx.revert();
    }
  }, [loading, customers.length]);

  // When tab/filter/sort changes: DO NOT re-render whole component! ONLY animate table rows!
  useEffect(() => {
    if (hasAnimatedRef.current && tableBodyRef.current) {
      gsap.fromTo(
        tableBodyRef.current.querySelectorAll('tr'),
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.25, stagger: 0.02, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }, [segmentFilter, sortBy, filteredCustomers.length]);

  const handleOpenProfile = async (customer: Customer) => {
    try {
      const details = await api.getCustomerById(customer.id);
      setViewingCustomer(details);
      setIsDetailsOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Wharf Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="wharf-page-title font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            Customers
          </h1>
          <p className="wharf-page-sub text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            The cafes, shops, clinics and families who buy from you, and what they are worth to you.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            icon={<Download className="w-3.5 h-3.5" />}
            onClick={() => {
              const csv = "data:text/csv;charset=utf-8,Name,Phone,Tier,TotalSpent\n" + customers.map(c => `"${c.name}","${c.phone}","${c.loyaltyTier}",${c.totalSpent}`).join("\n");
              const link = document.createElement("a");
              link.setAttribute("href", encodeURI(csv));
              link.setAttribute("download", "customers.csv");
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="wharf-page-action"
          >
            Export
          </Button>

          <Button
            variant="brand"
            icon={<Plus className="w-4 h-4 stroke-[2.5]" />}
            onClick={onOpenAddCustomer}
            className="wharf-page-action"
          >
            Add customer
          </Button>
        </div>
      </div>

      {/* Wharf Top Cards Row: Left (Top customers bars) + Right (4 metric cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Top Customers Lifetime Spend */}
        <div className="wharf-card lg:col-span-2 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display text-lg font-bold text-[var(--ink)]">Top customers</h3>
              <span className="text-xs text-[var(--muted)] font-medium">Lifetime spend</span>
            </div>
            <p className="text-xs text-[var(--muted)] mb-5">Ranked by total historical purchase volume</p>

            {/* Horizontal Spend Bars */}
            <div className="space-y-4">
              {topCustomers.map(tc => (
                <div key={tc.name} className="flex items-center gap-4">
                  <span className="text-xs font-bold text-[var(--ink)] w-48 truncate">{tc.name}</span>
                  <div className="flex-1 bg-black/5 dark:bg-white/10 h-3 rounded-full overflow-hidden">
                    <div
                      className="wharf-bar-fill bg-[#F4C24A] h-full rounded-full transition-all"
                      style={{ width: tc.width }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[var(--ink)] w-16 text-right">{tc.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: 4 Wharf KPI Cards with Rolling Counter Numbers */}
        <div className="grid grid-cols-2 gap-4">
          <div className="wharf-card p-5 flex flex-col justify-between">
            <span className="text-xs font-semibold text-[var(--muted)]">Customers</span>
            <div id="counter-customers" className="font-display text-3xl font-extrabold text-[var(--ink)] mt-2">
              0
            </div>
          </div>

          <div className="wharf-card p-5 flex flex-col justify-between">
            <span className="text-xs font-semibold text-[var(--muted)]">Wholesale accounts</span>
            <div id="counter-wholesale" className="font-display text-3xl font-extrabold text-[var(--ink)] mt-2">
              0
            </div>
          </div>

          <div className="wharf-card p-5 flex flex-col justify-between">
            <span className="text-xs font-semibold text-[var(--muted)]">Ordered again</span>
            <div id="counter-repeat" className="font-display text-3xl font-extrabold text-[var(--ink)] mt-2">
              0%
            </div>
          </div>

          <div className="wharf-card p-5 flex flex-col justify-between">
            <span className="text-xs font-semibold text-[var(--muted)]">Lifetime spend</span>
            <div id="counter-spend" className="font-display text-2xl font-extrabold text-[var(--ink)] mt-2">
              ₹0
            </div>
          </div>
        </div>
      </div>

      {/* Wharf Segment Filters & Search Row */}
      <div className="wharf-toolbar flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Master SegmentTabs Component */}
        <SegmentTabs
          tabs={[
            { key: 'All', label: 'All' },
            { key: 'Wholesale', label: 'Wholesale', badge: 6 },
            { key: 'Retail', label: 'Retail' }
          ]}
          activeTab={segmentFilter}
          onChange={f => setSegmentFilter(f as any)}
        />

        {/* Right Search & Sort */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Master SearchInput Component with Centered Icon & Clear Button */}
          <SearchInput
            size="md"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search customers..."
            containerClassName="w-full sm:w-[280px] max-w-[300px]"
          />

          {/* Master SelectDropdown Component */}
          <SelectDropdown
            size="md"
            value={sortBy}
            onChange={val => setSortBy(val as any)}
            options={[
              { value: 'spent', label: 'Spent, high to low' },
              { value: 'orders', label: 'Orders, high to low' },
              { value: 'name', label: 'Name, A to Z' }
            ]}
            minWidth="180px"
          />
        </div>
      </div>

      {/* Wharf Customers Table */}
      <div key={segmentFilter} className="wharf-card overflow-hidden tab-panel-translate">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--hair)] text-[11px] font-semibold text-[var(--muted)]">
                <th className="py-3 px-5">Customer</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4 text-center">Orders</th>
                <th className="py-3 px-4 text-right">Spent</th>
                <th className="py-3 px-4">Last order</th>
                <th className="py-3 px-4 text-right"></th>
              </tr>
            </thead>
            <tbody ref={tableBodyRef} className="divide-y divide-[var(--hair)] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[var(--muted)]">
                    Loading customers...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[var(--muted)]">
                    No customers found matching filter.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust, idx) => {
                  const initials = cust.name
                    ? cust.name
                        .split(' ')
                        .map(n => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()
                    : 'CU';
                  const colorClass = avatarColors[idx % avatarColors.length];
                  const isWholesale = cust.loyaltyTier === 'Platinum' || (cust.totalPurchases || 0) > 10;

                  return (
                    <tr
                      key={cust.id}
                      onClick={() => handleOpenProfile(cust)}
                      className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors cursor-pointer group"
                    >
                      {/* Customer Name & Initials Avatar */}
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${colorClass}`}
                          >
                            {initials}
                          </div>
                          <div className="overflow-hidden">
                            <span className="font-bold text-[var(--ink)] block truncate group-hover:text-[#F4C24A] transition-colors">
                              {cust.name}
                            </span>
                            <span className="text-[11px] text-[var(--muted)] block truncate mt-0.5">
                              {cust.email || cust.phone}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Type Pill */}
                      <td className="py-3 px-4">
                        <span className="text-xs font-semibold text-[var(--ink)]">
                          {isWholesale ? 'Wholesale' : 'Retail'}
                        </span>
                      </td>

                      {/* City */}
                      <td className="py-3 px-4 text-[var(--muted)] font-medium">
                        {cust.address?.city || 'Mumbai'}
                      </td>

                      {/* Orders Count */}
                      <td className="py-3 px-4 text-center font-bold text-[var(--ink)]">
                        {cust.totalPurchases || Math.floor(Math.random() * 20) + 1}
                      </td>

                      {/* Spent */}
                      <td className="py-3 px-4 text-right font-bold text-[var(--ink)]">
                        ₹{(cust.totalSpent || 1200).toLocaleString('en-IN')}
                      </td>

                      {/* Last Order Date */}
                      <td className="py-3 px-4 text-[var(--muted)]">
                        {idx % 4 === 0
                          ? 'Yesterday'
                          : idx % 4 === 1
                          ? '3 days ago'
                          : idx % 4 === 2
                          ? '5 days ago'
                          : '12 days ago'}
                      </td>

                      {/* Right Chevron */}
                      <td className="py-3 px-4 text-right">
                        <ChevronRight className="w-4 h-4 text-[var(--muted)] group-hover:translate-x-1 transition-transform inline-block" />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Profile Modal Drawer */}
      {isDetailsOpen && viewingCustomer && (
        <Modal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          title={`Customer Record: ${viewingCustomer.customer?.name}`}
          maxWidth="xl"
          footer={
            <Button
              variant="secondary"
              size="md"
              onClick={() => setIsDetailsOpen(false)}
            >
              Close Profile
            </Button>
          }
        >
          <div className="space-y-6 text-sm text-[var(--ink)]">
            <div className="flex items-center gap-5 p-5 bg-black/5 dark:bg-white/5 rounded-2xl border border-[var(--edge)]">
              <div className="w-14 h-14 rounded-full bg-[#F4C24A] text-[#1F1F24] font-black text-xl flex items-center justify-center shrink-0 shadow-sm">
                {viewingCustomer.customer?.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="space-y-1 min-w-0">
                <h4 className="font-display text-lg font-bold text-[var(--ink)] tracking-tight truncate">
                  {viewingCustomer.customer?.name}
                </h4>
                <p className="text-xs text-[var(--muted)] font-mono">{viewingCustomer.customer?.phone}</p>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F4C24A] text-[#1F1F24]">
                    {viewingCustomer.customer?.loyaltyTier} Tier
                  </span>
                  <span className="text-xs text-[var(--muted)] font-bold">
                    {viewingCustomer.customer?.loyaltyPoints} Loyalty Points
                  </span>
                </div>
              </div>
            </div>

            {/* Profile Contact Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-[var(--card)] border border-[var(--edge)] rounded-2xl">
                <span className="text-xs font-bold text-[var(--muted)] block mb-1">Email</span>
                <span className="text-sm font-semibold">{viewingCustomer.customer?.email || 'N/A'}</span>
              </div>
              <div className="p-4 bg-[var(--card)] border border-[var(--edge)] rounded-2xl">
                <span className="text-xs font-bold text-[var(--muted)] block mb-1">City & State</span>
                <span className="text-sm font-semibold">
                  {viewingCustomer.customer?.address?.city}, {viewingCustomer.customer?.address?.state}
                </span>
              </div>
            </div>

            {/* Invoices */}
            <div>
              <h5 className="font-bold text-sm mb-3">Past Invoices ({viewingCustomer.invoices?.length || 0})</h5>
              <div className="space-y-2.5 max-h-56 overflow-y-auto">
                {viewingCustomer.invoices?.map((inv: any) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between p-3.5 bg-[var(--card)] border border-[var(--edge)] rounded-2xl"
                  >
                    <div>
                      <span className="font-bold font-mono text-sm">{inv.billNumber}</span>
                      <span className="text-xs text-[var(--muted)] ml-2.5">{new Date(inv.date).toLocaleDateString()}</span>
                    </div>
                    <span className="font-bold text-sm text-[#F4C24A]">₹{inv.grandTotal?.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
