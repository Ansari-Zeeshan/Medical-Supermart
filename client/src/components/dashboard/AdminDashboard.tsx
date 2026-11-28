import React, { useState, useEffect, useRef } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';
import {
  TrendingUp,
  Receipt,
  Sparkles,
  ChevronRight,
  ArrowUpRight,
  Download,
  AlertTriangle
} from 'lucide-react';
import { api } from '../../services/api.js';
import { SaleInvoice } from '../../types/index.js';
import { animateCardsEntrance, animateProgressBars } from '../../lib/animations.js';
import { SegmentTabs } from '../common/index.js';

interface AdminDashboardProps {
  onOpenPos: () => void;
  onOpenAddProduct: () => void;
  onOpenAddCustomer: () => void;
  onOpenCreatePo: () => void;
  onOpenAdjustment: () => void;
  onViewInvoice: (invoice: SaleInvoice) => void;
  onNavigateTab: (tab: any) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onOpenPos,
  onNavigateTab
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d');

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await api.getDashboard();
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  // Trigger GSAP entrance animations ONCE when data lands (deduplicated)
  useEffect(() => {
    if (!loading && dashboardData && containerRef.current && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const revertCards = animateCardsEntrance(containerRef.current);
      const revertBars = animateProgressBars(containerRef.current);
      return () => {
        revertCards?.();
        revertBars?.();
      };
    }
  }, [loading, dashboardData]);

  if (loading || !dashboardData) {
    return (
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto animate-pulse">
        <div className="h-10 w-48 bg-black/5 dark:bg-white/5 rounded-xl mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-96 lg:col-span-2 bg-black/5 dark:bg-white/5 rounded-3xl" />
          <div className="space-y-4">
            <div className="h-44 bg-black/5 dark:bg-white/5 rounded-3xl" />
            <div className="h-44 bg-black/5 dark:bg-white/5 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  // Sample revenue points for the Wharf spline chart
  const revenuePoints = [
    { date: 'Oct 31', amount: 3200 },
    { date: 'Nov 03', amount: 4100 },
    { date: 'Nov 06', amount: 3400 },
    { date: 'Nov 09', amount: 4600 },
    { date: 'Nov 12', amount: 3900 },
    { date: 'Nov 15', amount: 4400 },
    { date: 'Nov 18', amount: 3600 },
    { date: 'Nov 21', amount: 5200 },
    { date: 'Nov 24', amount: 9100 },
  ];

  const totalRev = dashboardData.kpis?.find((k: any) => k.id === 'kpi-revenue')?.value || '₹9,100.58';
  const totalInvoices = dashboardData.kpis?.find((k: any) => k.id === 'kpi-sales')?.value || '7';

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Wharf Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            Overview
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            What is selling, what is running low, and what is still on the bench.
          </p>
        </div>

        {/* Top Action Pills (Wharf Style) */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              // Export CSV summary
              const csvContent = "data:text/csv;charset=utf-8,Metric,Value\nTotal Revenue," + totalRev + "\nTotal Invoices," + totalInvoices;
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute("download", "mediseba_overview.csv");
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="flex items-center gap-2 px-3.5 py-2 bg-[var(--card)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--edge)] rounded-xl text-xs font-bold text-[var(--ink)] shadow-xs transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          <button
            onClick={onOpenPos}
            className="flex items-center gap-2 px-4 py-2 bg-[#1F1F24] dark:bg-[#F4F3EE] hover:bg-black dark:hover:bg-white text-white dark:text-[#1F1F24] text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F4C24A]" />
            <span>+ New order</span>
          </button>
        </div>
      </div>

      {/* Top Section: Hero Revenue Chart (Left) + 4 Stacked Cards (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Wharf Revenue Hero Card */}
        <div className="wharf-card lg:col-span-2 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--ink)]">Revenue</h3>
                <p className="text-xs text-[var(--muted)]">Net of returns, all pharmacy & retail channels</p>
              </div>

              {/* Wharf Sliding Pill Switcher (7 days | 30 days | 90 days) */}
              <SegmentTabs
                size="xs"
                tabs={[
                  { key: '7d', label: '7 days' },
                  { key: '30d', label: '30 days' },
                  { key: '90d', label: '90 days' }
                ]}
                activeTab={period}
                onChange={p => setPeriod(p as any)}
              />
            </div>

            {/* Main Value & Growth */}
            <div className="flex items-baseline gap-3 my-3">
              <span className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--ink)] tracking-tight">
                {totalRev}
              </span>
              <div className="flex items-center gap-1 text-xs font-bold text-[var(--good)]">
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>+9.8%</span>
                <span className="text-[var(--muted)] font-normal ml-0.5">vs the 30 days before</span>
              </div>
            </div>
          </div>

          {/* Smooth Spline Chart */}
          <div className="h-56 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenuePoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="wharfGoldArea" x1="0" y1="0" x2="0" y2="100%">
                    <stop offset="0%" stopColor="#F4C24A" stopOpacity={0.42} />
                    <stop offset="100%" stopColor="#F4C24A" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="var(--muted)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card-solid)',
                    borderColor: 'var(--edge)',
                    borderRadius: '16px',
                    boxShadow: 'var(--shadow)',
                    fontSize: '12px',
                    color: 'var(--ink)'
                  }}
                  formatter={(val: any) => [`₹${val}`, 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#F4C24A"
                  strokeWidth={2.5}
                  fill="url(#wharfGoldArea)"
                  dot={{ r: 3, fill: '#F4C24A', strokeWidth: 1, stroke: '#1F1F24' }}
                  activeDot={{ r: 5, fill: '#F4C24A', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: 4 Wharf Side Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          {/* Card 1: Orders */}
          <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNavigateTab('sales'); } }}
            onClick={() => onNavigateTab('sales')}
            className="wharf-card p-4 sm:p-5 flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-[#F4C24A]/20 text-[#86600A] dark:text-[#FBE4A6] flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-[var(--ink)]">Orders</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--muted)] group-hover:translate-x-0.5 transition-transform" />
            </div>

            <div className="my-2">
              <div className="font-display text-2xl font-bold text-[var(--ink)]">{totalInvoices}</div>
              <div className="flex items-center gap-1.5 text-xs text-[var(--good)] font-bold mt-0.5">
                <ArrowUpRight className="w-3 h-3 stroke-[2.5]" />
                <span>+12.4%</span>
                <span className="text-[var(--muted)] font-normal text-[11px]">1,142 last month</span>
              </div>
            </div>

            {/* Sparkline */}
            <div className="h-6 w-full pt-1">
              <svg className="w-full h-full" viewBox="0 0 100 20" preserveAspectRatio="none">
                <path d="M 0,15 Q 25,5 50,14 T 100,6 L 100,20 L 0,20 Z" fill="#F4C24A" fillOpacity="0.2" />
                <path d="M 0,15 Q 25,5 50,14 T 100,6" fill="none" stroke="#F4C24A" strokeWidth="2" />
              </svg>
            </div>
          </div>

          {/* Card 2: Running Low / Stock Alerts (Wharf Style with item pills) */}
          <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNavigateTab('low_stock'); } }}
            onClick={() => onNavigateTab('low_stock')}
            className="wharf-card p-4 sm:p-5 flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-[#FB923C]/20 text-[#FB923C] flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-[var(--ink)]">Running low</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--muted)] group-hover:translate-x-0.5 transition-transform" />
            </div>

            <div className="my-2">
              <div className="font-display text-2xl font-bold text-[var(--ink)]">4</div>
              <p className="text-[11px] text-[var(--muted)]">1 out of stock, 3 below par threshold</p>
            </div>

            {/* Items preview pills */}
            <div className="space-y-1 pt-1 border-t border-[var(--hair)]">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[var(--ink)] font-semibold truncate max-w-[150px]">Dolo 650mg Tablet</span>
                <span className="text-[#FB923C] font-bold">12 left</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[var(--ink)] font-semibold truncate max-w-[150px]">Pantocid 40mg</span>
                <span className="text-[#FB923C] font-bold">15 left</span>
              </div>
            </div>
          </div>

          {/* Card 3: Average Order Value */}
          <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNavigateTab('reports'); } }}
            onClick={() => onNavigateTab('reports')}
            className="wharf-card p-4 sm:p-5 flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-[#F4C24A]/20 text-[#86600A] dark:text-[#FBE4A6] flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-[var(--ink)]">Average order</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--muted)] group-hover:translate-x-0.5 transition-transform" />
            </div>

            <div className="my-2">
              <div className="font-display text-2xl font-bold text-[var(--ink)]">₹1,300.08</div>
              <div className="flex items-center gap-1.5 text-xs text-[var(--good)] font-bold mt-0.5">
                <ArrowUpRight className="w-3 h-3 stroke-[2.5]" />
                <span>+6.6%</span>
                <span className="text-[var(--muted)] font-normal text-[11px]">₹1,220 last month</span>
              </div>
            </div>

            {/* Sparkline */}
            <div className="h-6 w-full pt-1">
              <svg className="w-full h-full" viewBox="0 0 100 20" preserveAspectRatio="none">
                <path d="M 0,18 Q 30,12 60,8 T 100,4 L 100,20 L 0,20 Z" fill="#F4C24A" fillOpacity="0.2" />
                <path d="M 0,18 Q 30,12 60,8 T 100,4" fill="none" stroke="#F4C24A" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3 Wharf Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Order Pipeline (Wharf Multi-Segment Progress Bar) */}
        <div className="wharf-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display text-sm font-bold text-[var(--ink)]">Order pipeline</h3>
              <button
                onClick={() => onNavigateTab('sales')}
                className="text-[11px] font-bold text-[#86600A] dark:text-[#FBE4A6] hover:underline"
              >
                All orders
              </button>
            </div>
            <p className="text-[11px] text-[var(--muted)] mb-3">Open pharmacy orders by fulfillment stage</p>

            {/* Segmented Pipeline Bar */}
            <div className="w-full h-3 rounded-full overflow-hidden flex gap-0.5 bg-black/5 dark:bg-white/10 p-0.5">
              <div className="bg-[#F4C24A] h-full rounded-l-full" style={{ width: '15%' }} title="New: 2" />
              <div className="bg-[#C58D10] h-full" style={{ width: '25%' }} title="Packing: 3" />
              <div className="bg-[#34343C] dark:bg-[#A6A6B0] h-full" style={{ width: '35%' }} title="Dispensed: 4" />
              <div className="bg-[#1F1F24] dark:bg-[#F4F3EE] h-full rounded-r-full" style={{ width: '25%' }} title="Delivered: 7" />
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F4C24A]" />
                <span className="text-[var(--muted)]">New</span>
                <strong className="text-[var(--ink)] ml-auto">2</strong>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C58D10]" />
                <span className="text-[var(--muted)]">Packing</span>
                <strong className="text-[var(--ink)] ml-auto">3</strong>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#34343C] dark:bg-[#A6A6B0]" />
                <span className="text-[var(--muted)]">Dispensed</span>
                <strong className="text-[var(--ink)] ml-auto">4</strong>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1F1F24] dark:bg-[#F4F3EE]" />
                <span className="text-[var(--muted)]">Delivered</span>
                <strong className="text-[var(--ink)] ml-auto">7</strong>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--hair)] text-[11px] text-[var(--muted)]">
            2 returned / refunded this week
          </div>
        </div>

        {/* Card 2: Revenue by Channel / Category (Wharf Horizontal Bars) */}
        <div className="wharf-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display text-sm font-bold text-[var(--ink)]">Revenue by category</h3>
              <button
                onClick={() => onNavigateTab('reports')}
                className="text-[11px] font-bold text-[#86600A] dark:text-[#FBE4A6] hover:underline"
              >
                Reports
              </button>
            </div>
            <p className="text-[11px] text-[var(--muted)] mb-3">Last 30 days contribution</p>

            {/* Category Bars */}
            <div className="space-y-2.5">
              {[
                { name: 'Prescription Medicines', amount: '₹4,120', percent: '85%' },
                { name: 'OTC & Daily Essentials', amount: '₹2,680', percent: '65%' },
                { name: 'Chronic Refill Subscriptions', amount: '₹1,500', percent: '45%' },
                { name: 'Medical Devices & Diagnostics', amount: '₹800', percent: '30%' }
              ].map(cat => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--ink)] font-semibold truncate max-w-[170px]">{cat.name}</span>
                    <span className="font-bold text-[var(--ink)]">{cat.amount}</span>
                  </div>
                  <div className="w-full bg-black/5 dark:bg-white/10 h-2 rounded-full overflow-hidden">
                    <div
                      className="wharf-bar-fill bg-[#F4C24A] h-full rounded-full transition-all"
                      data-target-width={cat.percent}
                      style={{ width: cat.percent }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 3: Top Sellers (Wharf List with Progress Bars) */}
        <div className="wharf-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display text-sm font-bold text-[var(--ink)]">Top sellers</h3>
              <button
                onClick={() => onNavigateTab('products')}
                className="text-[11px] font-bold text-[#86600A] dark:text-[#FBE4A6] hover:underline"
              >
                Catalogue
              </button>
            </div>
            <p className="text-[11px] text-[var(--muted)] mb-3">Units, last 30 days</p>

            {/* List */}
            <div className="space-y-3">
              {[
                { rank: 1, name: 'Augmentin 625 Duo Tablet', units: '1,284', rev: '₹2,54,800', width: '95%' },
                { rank: 2, name: 'Telma 40mg Tablet', units: '902', rev: '₹1,93,930', width: '75%' },
                { rank: 3, name: 'Dolo 650mg Strip', units: '846', rev: '₹27,072', width: '65%' },
                { rank: 4, name: 'Glycomet GP 2 Forte', units: '512', rev: '₹1,18,784', width: '45%' }
              ].map(item => (
                <div key={item.rank} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-[var(--muted)] w-3">{item.rank}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--ink)] truncate max-w-[150px]">{item.name}</span>
                      <span className="font-bold text-[var(--ink)]">{item.units}</span>
                    </div>
                    <div className="w-full bg-black/5 dark:bg-white/10 h-1.5 rounded-full overflow-hidden mt-1">
                      <div
                        className="wharf-bar-fill bg-[#F4C24A] h-full rounded-full"
                        data-target-width={item.width}
                        style={{ width: item.width }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
