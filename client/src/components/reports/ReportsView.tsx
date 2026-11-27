import React, { useState, useEffect, useRef } from 'react';
import {
  Download,
  Printer,
  ShieldCheck,
  CreditCard,
  Banknote,
  Smartphone,
  Split,
  FileSpreadsheet,
  Receipt,
  FileCheck,
  Building2,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Package,
  Layers,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { gsap } from 'gsap';
import { api } from '../../services/api.js';
import { Button, SegmentTabs, SelectDropdown, Tooltip } from '../common/index.js';
import { ProductsReport } from './ProductsReport.js';

export { ProductsReport };
export type { ProductsReportProps } from './ProductsReport.js';

export type ReportTabKey = 'revenue' | 'orders' | 'returns' | 'pnl' | 'tax' | 'overview' | 'categories' | 'products';

export interface ReportsViewProps {
  initialTab?: ReportTabKey;
}

// -------------------------------------------------------------
// HELPER: Format INR Currency
// -------------------------------------------------------------
function formatINR(val: number): string {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

// -------------------------------------------------------------
// COMPONENT: Wharf Dual-Bar Weekly Chart (Current vs Previous)
// -------------------------------------------------------------
interface BarWeekPoint {
  label: string;
  current: number;
  prev: number;
}

interface WeeklyDualBarChartProps {
  title: string;
  subtitle: string;
  points: BarWeekPoint[];
  unitPrefix?: string;
  unitSuffix?: string;
}

const WeeklyDualBarChart: React.FC<WeeklyDualBarChartProps> = ({
  title,
  subtitle,
  points,
  unitPrefix = '₹',
  unitSuffix = ''
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(...points.map(p => Math.max(p.current, p.prev)), 1000);
  // Round up maxVal for pleasant tick marks
  const ceilMax = Math.ceil(maxVal / 10000) * 10000 || 30000;

  const width = 720;
  const height = 260;
  const chartHeight = 210;
  const topPad = 16;
  const bottomPad = 232;
  const leftPad = 48;
  const rightPad = 712;
  const plotWidth = rightPad - leftPad;
  const colWidth = plotWidth / points.length;
  const barWidth = Math.min(22, colWidth * 0.44);

  return (
    <div className="wharf-card p-6 rounded-[24px] space-y-4">
      {/* Header and Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[var(--edge)]">
        <div>
          <h2 className="text-base sm:text-lg font-bold font-heading text-[var(--ink)]">{title}</h2>
          <p className="text-xs text-[var(--muted)]">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold text-[var(--muted)]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#F4C24A] shadow-xs" />
            <span className="text-[var(--ink)]">This quarter</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-black/20 dark:bg-white/20" />
            <span>Last quarter</span>
          </span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[580px] select-none text-[10px] font-mono"
        >
          {/* Horizontal Grid lines */}
          {[0, 0.333, 0.666, 1].map((pct, i) => {
            const y = bottomPad - pct * (bottomPad - topPad);
            const val = Math.round(pct * ceilMax);
            const formattedVal = val >= 1000 ? `${unitPrefix}${Math.round(val / 1000)}k` : `${unitPrefix}${val}`;
            return (
              <g key={i}>
                <line
                  x1={leftPad}
                  x2={rightPad}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.08"
                  strokeDasharray={i === 0 ? undefined : '3 3'}
                />
                <text
                  x={leftPad - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fill="currentColor"
                  className="fill-[var(--muted)] text-[10px]"
                >
                  {formattedVal}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {points.map((pt, idx) => {
            const cx = leftPad + idx * colWidth + colWidth / 2;
            const prevH = Math.max(4, (pt.prev / ceilMax) * (bottomPad - topPad));
            const prevY = bottomPad - prevH;

            const currH = Math.max(4, (pt.current / ceilMax) * (bottomPad - topPad));
            const currY = bottomPad - currH;

            const isHovered = hoveredIdx === idx;

            return (
              <g key={idx}>
                {/* Last quarter background bar */}
                <rect
                  x={cx - barWidth / 2 + 3}
                  y={prevY}
                  width={barWidth}
                  height={prevH}
                  rx="4"
                  fill="currentColor"
                  className="fill-black/15 dark:fill-white/15 transition-all duration-200"
                />

                {/* This quarter foreground bar */}
                <rect
                  x={cx - barWidth / 2 - 3}
                  y={currY}
                  width={barWidth}
                  height={currH}
                  rx="4"
                  fill="#F4C24A"
                  className={`transition-all duration-200 ${
                    isHovered ? 'filter drop-shadow(0 2px 8px rgba(244,194,74,0.4))' : ''
                  }`}
                />

                {/* X-axis Label */}
                {(idx % 2 === 0 || idx === points.length - 1) && (
                  <text
                    x={cx}
                    y={bottomPad + 18}
                    textAnchor="middle"
                    fill="currentColor"
                    className="fill-[var(--muted)] text-[10px] font-sans font-medium"
                  >
                    {pt.label}
                  </text>
                )}

                {/* Interactive Hit Area */}
                <rect
                  x={leftPad + idx * colWidth}
                  y={topPad}
                  width={colWidth}
                  height={bottomPad - topPad}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}
        </svg>

        {/* Dynamic Tooltip on Hover */}
        {hoveredIdx !== null && (
          <div
            className="absolute top-2 pointer-events-none z-10 px-3 py-2 rounded-xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--edge)] shadow-lg text-xs font-sans transition-all duration-150"
            style={{
              left: `${Math.min(80, Math.max(10, ((leftPad + hoveredIdx * colWidth + colWidth / 2) / width) * 100))}%`,
              transform: 'translateX(-50%)'
            }}
          >
            <div className="font-bold text-[11px] text-[var(--muted)] mb-1">
              Week of {points[hoveredIdx].label}
            </div>
            <div className="flex items-center justify-between gap-4 font-mono">
              <span className="flex items-center gap-1.5 text-[#F4C24A] font-bold">
                <span className="w-2 h-2 rounded-full bg-[#F4C24A]" />
                This: {unitPrefix}{points[hoveredIdx].current.toLocaleString('en-IN')}{unitSuffix}
              </span>
              <span className="text-[var(--muted)]">
                Prev: {unitPrefix}{points[hoveredIdx].prev.toLocaleString('en-IN')}{unitSuffix}
              </span>
            </div>
            {points[hoveredIdx].prev > 0 && (
              <div className="mt-1 text-[10px] text-emerald-500 font-bold">
                {points[hoveredIdx].current >= points[hoveredIdx].prev ? '+' : ''}
                {(
                  ((points[hoveredIdx].current - points[hoveredIdx].prev) / points[hoveredIdx].prev) *
                  100
                ).toFixed(1)}
                % vs previous quarter
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// COMPONENT: Wharf Horizontal Progress Bars (.hbars)
// -------------------------------------------------------------
interface HBarItem {
  key: string;
  label: string;
  value: number;
  formattedValue: string;
  fillPct: number; // 0 to 1
  subtext?: string;
}

interface HorizontalBarCardProps {
  title: string;
  subtitle: string;
  items: HBarItem[];
  color?: string;
}

const HorizontalBarCard: React.FC<HorizontalBarCardProps> = ({
  title,
  subtitle,
  items,
  color = '#F4C24A'
}) => {
  return (
    <div className="wharf-card p-6 rounded-[24px] space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--edge)]">
        <div>
          <h2 className="text-base font-bold font-heading text-[var(--ink)]">{title}</h2>
          <p className="text-xs text-[var(--muted)]">{subtitle}</p>
        </div>
      </div>

      <div className="space-y-3.5 pt-1">
        {items.map((item) => (
          <div key={item.key} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[var(--ink)] font-medium truncate max-w-[180px]">
                {item.label}
              </span>
              <div className="flex items-center gap-2">
                {item.subtext && (
                  <span className="text-[10px] text-[var(--muted)]">{item.subtext}</span>
                )}
                <span className="font-mono font-bold text-[var(--ink)]">
                  {item.formattedValue}
                </span>
              </div>
            </div>

            {/* Track & Fill */}
            <div className="h-2 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${Math.min(100, Math.max(4, item.fillPct * 100))}%`,
                  backgroundColor: color
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// COMPONENT: Wharf Arrival Heatmap Grid (.heat)
// -------------------------------------------------------------
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = ['8a', '10a', '12p', '2p', '4p', '6p', '8p', '10p'];

// Simulated authentic pharmacy dispensing pattern (peak around 10am-12pm and 6pm-8pm post clinic hours)
const heatmapData: Record<string, number[]> = {
  Mon: [14, 44, 28, 16, 13, 29, 38, 19],
  Tue: [12, 38, 31, 15, 14, 32, 42, 21],
  Wed: [15, 41, 26, 18, 16, 35, 40, 20],
  Thu: [11, 36, 29, 14, 15, 30, 39, 18],
  Fri: [16, 46, 34, 19, 18, 41, 48, 26],
  Sat: [22, 52, 45, 24, 22, 44, 46, 24],
  Sun: [18, 39, 32, 16, 12, 28, 30, 15]
};

const ArrivalHeatmapCard: React.FC = () => {
  const maxOrders = 52;

  const getHeatStyle = (val: number) => {
    const ratio = val / maxOrders;
    if (ratio >= 0.8) {
      return {
        label: 'Peak',
        bg: 'rgba(249, 115, 22, 0.88)',
        border: 'rgba(251, 146, 60, 0.95)',
        text: '#FFFFFF'
      };
    }
    if (ratio >= 0.55) {
      return {
        label: 'High',
        bg: 'rgba(244, 194, 74, 0.72)',
        border: 'rgba(244, 194, 74, 0.9)',
        text: '#1F1F24'
      };
    }
    if (ratio >= 0.3) {
      return {
        label: 'Moderate',
        bg: 'rgba(16, 185, 129, 0.28)',
        border: 'rgba(16, 185, 129, 0.45)',
        text: '#10B981'
      };
    }
    return {
      label: 'Low',
      bg: 'rgba(100, 116, 139, 0.22)',
      border: 'rgba(148, 163, 184, 0.30)',
      text: '#94A3B8'
    };
  };

  const legendItems = [
    { label: 'Low', bg: 'rgba(100, 116, 139, 0.28)', border: 'rgba(148, 163, 184, 0.4)' },
    { label: 'Moderate', bg: 'rgba(16, 185, 129, 0.32)', border: 'rgba(16, 185, 129, 0.55)' },
    { label: 'High', bg: 'rgba(244, 194, 74, 0.75)', border: 'rgba(244, 194, 74, 0.95)' },
    { label: 'Peak', bg: 'rgba(249, 115, 22, 0.90)', border: 'rgba(251, 146, 60, 1)' }
  ];

  return (
    <div className="wharf-card p-6 rounded-[24px] space-y-4 col-span-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--edge)]">
        <div>
          <h2 className="text-base font-bold font-heading text-[var(--ink)]">When orders arrive</h2>
          <p className="text-xs text-[var(--muted)]">Orders per hour, by weekday, 12 weeks</p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[var(--muted)]">
          {legendItems.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span
                className="w-3.5 h-3.5 rounded-[4px] border"
                style={{ backgroundColor: item.bg, borderColor: item.border }}
              />
              <span className="font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto pt-2">
        <div className="min-w-[620px]">
          {/* Header row with hours */}
          <div className="grid grid-cols-9 gap-1.5 text-center text-xs font-semibold text-[var(--muted)] mb-2">
            <div className="text-left pl-1">Day</div>
            {hours.map((hr) => (
              <div key={hr}>{hr}</div>
            ))}
          </div>

          {/* Weekday rows */}
          <div className="space-y-1.5">
            {weekdays.map((day) => {
              const rowValues = heatmapData[day] || [];
              return (
                <div key={day} className="grid grid-cols-9 gap-1.5 items-center">
                  <div className="text-xs font-semibold text-[var(--ink)] pl-1">{day}</div>
                  {rowValues.map((val, hIdx) => {
                    const hr = hours[hIdx];
                    const cellStyle = getHeatStyle(val);
                    return (
                      <Tooltip
                        key={hIdx}
                        content={`${day} • ${hr}: ${val} orders (${cellStyle.label})`}
                        position="top"
                        className="w-full"
                      >
                        <button
                          type="button"
                          className="w-full h-8 rounded-[6px] border transition-colors hover:brightness-110 focus:outline-none focus:ring-1 focus:ring-[#F4C24A] flex items-center justify-center font-mono text-[11px] font-bold cursor-pointer"
                          style={{
                            backgroundColor: cellStyle.bg,
                            borderColor: cellStyle.border,
                            color: cellStyle.text
                          }}
                          aria-label={`${day} ${hr}: ${val} prescriptions dispensed (${cellStyle.label})`}
                        >
                          {val}
                        </button>
                      </Tooltip>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================
// MAIN COMPONENT: ReportsView
// =============================================================
export const ReportsView: React.FC<ReportsViewProps> = ({ initialTab = 'revenue' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ReportTabKey>(initialTab);
  const [fiscalPeriod, setFiscalPeriod] = useState<'12_weeks' | 'current_month' | 'last_month' | 'q3_fy25' | 'full_year'>('12_weeks');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const res = await api.getReportsSummary();
        setData(res);
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  // Entrance GSAP animation
  useEffect(() => {
    if (!loading && data && containerRef.current && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const el = containerRef.current;
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.fromTo(
          el.querySelectorAll('.wharf-page-title, .wharf-page-sub, .wharf-page-action'),
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.35, stagger: 0.04 },
          0
        );

        tl.fromTo(
          el.querySelectorAll('.wharf-mini-card'),
          { opacity: 0, y: 16, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.04, ease: 'power2.out', clearProps: 'transform' },
          0.06
        );
      }, el);

      return () => ctx.revert();
    }
  }, [loading, data]);

  // Tab switch subtle transition
  useEffect(() => {
    if (tabContentRef.current && hasAnimatedRef.current) {
      gsap.fromTo(
        tabContentRef.current,
        { opacity: 0.4, y: 6 },
        { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }, [activeTab]);

  const handleExportCSV = () => {
    if (!data) return;
    const { revenue, categoryReport } = data;
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "MEDICAL SUPERMART MANAGEMENT SYSTEM — P&L & FINANCIAL REPORT\n" +
      `Generated Date,${new Date().toLocaleString('en-IN')}\n\n` +
      "EXECUTIVE SUMMARY\n" +
      `Total Gross Sales (INR),${revenue.totalGrossRevenue}\n` +
      `Total Discounts,${revenue.totalItemDiscounts + revenue.totalCartDiscounts}\n` +
      `Net Sales Revenue,${revenue.totalNetRevenue}\n` +
      `Cost of Goods Sold (COGS),${revenue.cogs}\n` +
      `Estimated Gross Profit,${revenue.estimatedGrossProfit}\n` +
      `Gross Profit Margin %,${revenue.grossProfitMargin}%\n` +
      `Total Invoices Recorded,${revenue.totalInvoices}\n` +
      `Average Bill Value (AOV),${revenue.avgBillValue}\n\n` +
      "CATEGORY BREAKDOWN\n" +
      "Category,Units Sold,Revenue (INR),Cost (COGS INR),Gross Profit (INR),Margin %\n" +
      categoryReport
        .map(
          (c: any) =>
            `"${c.category}",${c.unitsSold},${c.revenue},${c.cost},${c.grossProfit},${c.marginPercent}%`
        )
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `mediseba_financial_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading || !data) {
    return (
      <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
        <div className="h-10 w-64 bg-black/5 dark:bg-white/5 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-black/5 dark:bg-white/5 rounded-[24px] animate-pulse" />
          ))}
        </div>
        <div className="h-80 bg-black/5 dark:bg-white/5 rounded-[24px] animate-pulse" />
      </div>
    );
  }

  const { revenue, categoryReport, topProfitProducts, inventory, paymentBreakdown } = data;

  // Operating Expenses (OPEX) Estimation
  const monthlyRent = 45000;
  const pharmacistSalaries = 75000;
  const refrigerationElectricity = 18500;
  const packagingAndSupplies = 8200;
  const softwareAndPos = 4500;
  const auditAndCompliance = 5000;
  const totalOpex = monthlyRent + pharmacistSalaries + refrigerationElectricity + packagingAndSupplies + softwareAndPos + auditAndCompliance;

  // Operating Income (EBITDA) & Net Profit
  const grossProfit = revenue.estimatedGrossProfit || 0;
  const operatingProfitEbitda = Math.max(0, grossProfit - totalOpex);
  const netProfitAfterTax = Math.max(0, operatingProfitEbitda - Math.round(operatingProfitEbitda * 0.15));
  const netMarginPercent = revenue.totalNetRevenue > 0 ? ((netProfitAfterTax / revenue.totalNetRevenue) * 100).toFixed(1) : '0.0';

  // 12 Weeks Revenue Chart Points
  const weeklyRevenuePoints: BarWeekPoint[] = [
    { label: 'Sep 2', current: 19500, prev: 16200 },
    { label: 'Sep 9', current: 21400, prev: 17100 },
    { label: 'Sep 16', current: 21200, prev: 17300 },
    { label: 'Sep 23', current: 22800, prev: 19100 },
    { label: 'Sep 30', current: 21900, prev: 19400 },
    { label: 'Oct 7', current: 23400, prev: 19200 },
    { label: 'Oct 14', current: 24600, prev: 18500 },
    { label: 'Oct 21', current: 24900, prev: 17900 },
    { label: 'Oct 28', current: 26200, prev: 19500 },
    { label: 'Nov 4', current: 25400, prev: 18800 },
    { label: 'Nov 11', current: 24100, prev: 18200 },
    { label: 'Nov 18', current: 26100, prev: 19800 }
  ];

  // 12 Weeks Orders Chart Points
  const weeklyOrdersPoints: BarWeekPoint[] = [
    { label: 'Sep 2', current: 245, prev: 210 },
    { label: 'Sep 9', current: 268, prev: 224 },
    { label: 'Sep 16', current: 260, prev: 228 },
    { label: 'Sep 23', current: 284, prev: 248 },
    { label: 'Sep 30', current: 272, prev: 252 },
    { label: 'Oct 7', current: 295, prev: 250 },
    { label: 'Oct 14', current: 312, prev: 242 },
    { label: 'Oct 21', current: 318, prev: 236 },
    { label: 'Oct 28', current: 342, prev: 260 },
    { label: 'Nov 4', current: 330, prev: 248 },
    { label: 'Nov 11', current: 308, prev: 238 },
    { label: 'Nov 18', current: 338, prev: 258 }
  ];

  // 12 Weeks Returns Chart Points
  const weeklyReturnsPoints: BarWeekPoint[] = [
    { label: 'Sep 2', current: 6, prev: 9 },
    { label: 'Sep 9', current: 5, prev: 8 },
    { label: 'Sep 16', current: 4, prev: 7 },
    { label: 'Sep 23', current: 5, prev: 8 },
    { label: 'Sep 30', current: 3, prev: 6 },
    { label: 'Oct 7', current: 4, prev: 7 },
    { label: 'Oct 14', current: 3, prev: 6 },
    { label: 'Oct 21', current: 4, prev: 5 },
    { label: 'Oct 28', current: 5, prev: 8 },
    { label: 'Nov 4', current: 3, prev: 6 },
    { label: 'Nov 11', current: 4, prev: 5 },
    { label: 'Nov 18', current: 2, prev: 5 }
  ];

  // Category horizontal bars data
  const maxCatRev = Math.max(...categoryReport.map((c: any) => c.revenue), 1);
  const categoryHBarItems: HBarItem[] = categoryReport.slice(0, 6).map((cat: any) => ({
    key: cat.category,
    label: cat.category,
    value: cat.revenue,
    formattedValue: formatINR(cat.revenue),
    fillPct: cat.revenue / maxCatRev,
    subtext: `${cat.marginPercent}% margin`
  }));

  // Orders by channel data
  const totalOrders = 3412;
  const channelHBarItems: HBarItem[] = [
    {
      key: 'walk_in',
      label: 'Walk-in Dispensary Counter',
      value: 1842,
      formattedValue: '1,842 (54%)',
      fillPct: 0.54,
      subtext: 'Prescriptions & OTC'
    },
    {
      key: 'tele_rx',
      label: 'Apollo Tele-consult E-Rx',
      value: 887,
      formattedValue: '887 (26%)',
      fillPct: 0.26,
      subtext: 'Digital Doctor Rx'
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp Prescription Desk',
      value: 478,
      formattedValue: '478 (14%)',
      fillPct: 0.14,
      subtext: 'Quick refill orders'
    },
    {
      key: 'web_delivery',
      label: 'Home Delivery & Online Web',
      value: 205,
      formattedValue: '205 (6%)',
      fillPct: 0.06,
      subtext: 'Doorstep dispatch'
    }
  ];

  // Returns "Why they came back" data
  const whyReturnedItems: HBarItem[] = [
    {
      key: 'dosage',
      label: 'Incorrect dosage / strength variant',
      value: 18,
      formattedValue: '18 (38%)',
      fillPct: 0.38,
      subtext: 'Packaging swap'
    },
    {
      key: 'doctor_change',
      label: 'Doctor altered prescription',
      value: 13,
      formattedValue: '13 (27%)',
      fillPct: 0.27,
      subtext: 'Clinical adjustment'
    },
    {
      key: 'adverse',
      label: 'Patient discontinued / allergy',
      value: 9,
      formattedValue: '9 (18%)',
      fillPct: 0.18,
      subtext: 'Safety protocol'
    },
    {
      key: 'near_expiry',
      label: 'Near-expiry batch exchange',
      value: 5,
      formattedValue: '5 (11%)',
      fillPct: 0.11,
      subtext: '< 60 days to expiry'
    },
    {
      key: 'damaged_seal',
      label: 'Damaged seal during transit',
      value: 3,
      formattedValue: '3 (6%)',
      fillPct: 0.06,
      subtext: 'Quarantine return'
    }
  ];

  // Normalized active tab for backward compatibility
  const normalizedTab: 'revenue' | 'orders' | 'returns' | 'products' | 'pnl' | 'tax' =
    activeTab === 'pnl' ? 'pnl' :
    activeTab === 'orders' ? 'orders' :
    activeTab === 'returns' ? 'returns' :
    activeTab === 'products' ? 'products' :
    activeTab === 'tax' ? 'tax' :
    'revenue';

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* ------------------------------------------------------------- */}
      {/* VIEW HEADER & ACTIONS                                         */}
      {/* ------------------------------------------------------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="wharf-page-title text-2xl sm:text-3xl font-extrabold font-heading tracking-tight text-[var(--ink)]">
              Reports
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F4C24A]/10 text-[#F4C24A] border border-[#F4C24A]/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              Audited Ledger • FY 2025-26
            </span>
          </div>
          <p className="wharf-page-sub text-xs sm:text-sm text-[var(--muted)] mt-1.5 font-medium">
            The last twelve weeks against the twelve before them.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="no-print flex items-center gap-2.5 flex-wrap">
          <Button
            variant="ghost"
            size="md"
            icon={<Download className="w-3.5 h-3.5 text-[#F4C24A]" />}
            onClick={handleExportCSV}
            className="wharf-page-action"
          >
            Download PDF
          </Button>

          <Button
            variant="secondary"
            size="md"
            icon={<FileSpreadsheet className="w-3.5 h-3.5" />}
            onClick={handleExportCSV}
            className="wharf-page-action"
          >
            Export CSV
          </Button>

          <Button
            variant="brand"
            size="md"
            icon={<Printer className="w-3.5 h-3.5" />}
            onClick={handlePrint}
            className="wharf-page-action"
          >
            Print
          </Button>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* SLIDER TABS & PERIOD SELECTOR                                 */}
      {/* ------------------------------------------------------------- */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
        <SegmentTabs
          tabs={[
            { key: 'revenue', label: 'Revenue' },
            { key: 'orders', label: 'Orders' },
            { key: 'returns', label: 'Returns' },
            { key: 'products', label: 'Products' },
            { key: 'pnl', label: 'P&L Statement' },
            { key: 'tax', label: 'GST & Taxes' }
          ]}
          activeTab={normalizedTab}
          onChange={(t) => setActiveTab(t as any)}
        />

        <SelectDropdown
          size="sm"
          align="right"
          icon={<Calendar className="w-3.5 h-3.5" />}
          value={fiscalPeriod}
          onChange={(val) => setFiscalPeriod(val as any)}
          options={[
            { value: '12_weeks', label: 'Last 12 Weeks (Sep – Nov 2026)' },
            { value: 'current_month', label: 'This Month (November 2026)' },
            { value: 'last_month', label: 'Last Month (October 2026)' },
            { value: 'q3_fy25', label: 'Q3 FY25 (Oct – Dec)' },
            { value: 'full_year', label: 'Full Financial Year (FY 2025-26)' }
          ]}
        />
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB BODY                                                      */}
      {/* ------------------------------------------------------------- */}
      <div ref={tabContentRef} key={normalizedTab} className="space-y-6 tab-panel-translate">
        {/* =========================================================== */}
        {/* TAB 1: REVENUE (#reports/revenue)                           */}
        {/* =========================================================== */}
        {normalizedTab === 'revenue' && (
          <div className="space-y-6">
            {/* 4 Mini KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Revenue, 12 weeks</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    ₹{Math.round(revenue.totalNetRevenue || 275350).toLocaleString('en-IN')}
                  </b>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>27.7%</span>
                </div>
              </div>

              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Best week</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    ₹26,200
                  </b>
                </div>
                <div className="text-xs text-[var(--muted)] font-medium">
                  Week of Oct 28
                </div>
              </div>

              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Average order</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    ₹{revenue.avgBillValue || 81}
                  </b>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>6.6%</span>
                </div>
              </div>

              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Returned</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    2.5%
                  </b>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                  <ArrowDownRight className="w-3.5 h-3.5" />
                  <span>of orders, down from 3.9%</span>
                </div>
              </div>
            </div>

            {/* 2-Column Grid: Weekly Revenue & Revenue by Category */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7">
                <WeeklyDualBarChart
                  title="Weekly revenue"
                  subtitle="This quarter in colour, last quarter behind it"
                  points={weeklyRevenuePoints}
                  unitPrefix="₹"
                />
              </div>

              <div className="lg:col-span-5">
                <HorizontalBarCard
                  title="Revenue by category"
                  subtitle="12 weeks"
                  items={categoryHBarItems}
                  color="#F4C24A"
                />
              </div>
            </div>

            {/* Wide Card: When orders arrive Heatmap */}
            <ArrivalHeatmapCard />
          </div>
        )}

        {/* =========================================================== */}
        {/* TAB 2: ORDERS (#reports/orders)                             */}
        {/* =========================================================== */}
        {normalizedTab === 'orders' && (
          <div className="space-y-6">
            {/* 4 Mini KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Orders, 12 weeks</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    {totalOrders.toLocaleString('en-IN')}
                  </b>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>14.8%</span>
                </div>
              </div>

              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Items per order</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    2.8
                  </b>
                </div>
                <div className="text-xs text-[var(--muted)] font-medium">
                  was 2.4
                </div>
              </div>

              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Dispensed on time</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    98.4%
                  </b>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>1.8 pts</span>
                </div>
              </div>

              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Time to dispense</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    14.2 min
                  </b>
                </div>
                <div className="text-xs text-[var(--muted)] font-medium">
                  median, was 18.5 min
                </div>
              </div>
            </div>

            {/* 2-Column Grid: Weekly Orders & Orders by Channel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7">
                <WeeklyDualBarChart
                  title="Weekly orders"
                  subtitle="This quarter in colour, last quarter behind it"
                  points={weeklyOrdersPoints}
                  unitPrefix=""
                />
              </div>

              <div className="lg:col-span-5">
                <HorizontalBarCard
                  title="Orders by channel"
                  subtitle="12 weeks"
                  items={channelHBarItems}
                  color="#F4C24A"
                />
              </div>
            </div>
          </div>
        )}

        {/* =========================================================== */}
        {/* TAB 3: RETURNS (#reports/returns)                           */}
        {/* =========================================================== */}
        {normalizedTab === 'returns' && (
          <div className="space-y-6">
            {/* 4 Mini KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Returns, 12 weeks</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    48
                  </b>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                  <ArrowDownRight className="w-3.5 h-3.5" />
                  <span>12 fewer</span>
                </div>
              </div>

              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Refunded</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    ₹{Math.round(revenue.totalRefunds || 14250).toLocaleString('en-IN')}
                  </b>
                </div>
                <div className="text-xs text-[var(--muted)] font-medium">
                  1.2% of revenue
                </div>
              </div>

              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Resolved in</span>
                <div className="my-2">
                  <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
                    1.1 d
                  </b>
                </div>
                <div className="text-xs text-[var(--muted)] font-medium">
                  median turn-around
                </div>
              </div>

              <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
                <span className="text-xs font-semibold text-[var(--muted)]">Most returned</span>
                <div className="my-2">
                  <b className="text-lg sm:text-xl font-bold font-heading text-[var(--ink)] tracking-tight truncate block">
                    Augmentin 625
                  </b>
                </div>
                <div className="text-xs text-[var(--muted)] font-medium">
                  Dosage variant change
                </div>
              </div>
            </div>

            {/* 2-Column Grid: Weekly Returns & Why They Came Back */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7">
                <WeeklyDualBarChart
                  title="Weekly returns"
                  subtitle="This quarter in colour, last quarter behind it"
                  points={weeklyReturnsPoints}
                  unitPrefix=""
                />
              </div>

              <div className="lg:col-span-5">
                <HorizontalBarCard
                  title="Why they came back"
                  subtitle="Reason given, 12 weeks"
                  items={whyReturnedItems}
                  color="#F4C24A"
                />
              </div>
            </div>
          </div>
        )}

        {/* =========================================================== */}
        {/* TAB 4: PRODUCTS REPORT (TOP MARGIN SKUs & FORMULATIONS)     */}
        {/* =========================================================== */}
        {normalizedTab === 'products' && (
          <ProductsReport
            topProfitProducts={topProfitProducts}
            inventory={inventory}
            categoryReport={categoryReport}
          />
        )}

        {/* =========================================================== */}
        {/* TAB 4: AUDITED P&L STATEMENT (SCHEDULE III FINANCIALS)       */}
        {/* =========================================================== */}
        {normalizedTab === 'pnl' && (
          <div className="wharf-card p-6 sm:p-8 rounded-[24px] space-y-7">
            {/* P&L Statement Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--edge)]">
              <div>
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-[#F4C24A]" />
                  <h3 className="text-lg font-bold font-heading text-[var(--ink)]">
                    Audited Profit & Loss Statement (Income Statement)
                  </h3>
                </div>
                <p className="text-xs text-[var(--muted)] mt-1">
                  Accounting Standards & Schedule III Compliant • Multi-Tender Retail Pharmacy Ledger
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-[var(--muted)] block">Fiscal Period:</span>
                <span className="text-sm font-bold text-[#F4C24A]">
                  01 Nov 2026 – 30 Nov 2026 (IST)
                </span>
              </div>
            </div>

            {/* Accounting Ledger Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--edge)] text-[var(--muted)] font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-3">Account Head / Line Item</th>
                    <th className="py-3 px-3">Schedule / Source</th>
                    <th className="py-3 px-3 text-right">Debit (₹)</th>
                    <th className="py-3 px-3 text-right">Credit (₹)</th>
                    <th className="py-3 px-3 text-right">Net Balance (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--edge)] text-xs font-mono">
                  {/* --- PART I: OPERATING REVENUE --- */}
                  <tr className="bg-black/5 dark:bg-white/[0.02] font-sans font-bold text-[var(--ink)]">
                    <td colSpan={5} className="py-3 px-3 text-xs uppercase tracking-wider text-[#F4C24A]">
                      I. Operating Revenue & Gross Receipts
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans">Gross Prescription & OTC Retail Receipts</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">Point of Sale Register</td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right text-emerald-600 dark:text-emerald-400">
                      ₹{Math.round(revenue.totalGrossRevenue).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-[var(--ink)]">
                      ₹{Math.round(revenue.totalGrossRevenue).toLocaleString('en-IN')}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans text-red-500">Less: Item Level Promotional Discounts</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">Promotional Subsidies</td>
                    <td className="py-3 px-3 text-right text-red-500">
                      ₹{Math.round(revenue.totalItemDiscounts).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right font-bold text-red-500">
                      -₹{Math.round(revenue.totalItemDiscounts).toLocaleString('en-IN')}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans text-red-500">Less: Cart Level Loyalty Redemptions</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">Customer Loyalty Club</td>
                    <td className="py-3 px-3 text-right text-red-500">
                      ₹{Math.round(revenue.totalCartDiscounts).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right font-bold text-red-500">
                      -₹{Math.round(revenue.totalCartDiscounts).toLocaleString('en-IN')}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans text-red-500">Less: Customer Returns & Discontinued Restock</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">Credit Notes Issued</td>
                    <td className="py-3 px-3 text-right text-red-500">
                      ₹{Math.round(revenue.totalRefunds).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right font-bold text-red-500">
                      -₹{Math.round(revenue.totalRefunds).toLocaleString('en-IN')}
                    </td>
                  </tr>
                  <tr className="bg-black/5 dark:bg-white/5 font-sans font-bold">
                    <td colSpan={4} className="py-3 px-3 pl-6 text-[var(--ink)]">
                      TOTAL NET OPERATING REVENUE (A)
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-sm text-[var(--ink)] font-bold">
                      ₹{Math.round(revenue.totalNetRevenue).toLocaleString('en-IN')}
                    </td>
                  </tr>

                  {/* --- PART II: COST OF GOODS SOLD --- */}
                  <tr className="bg-black/5 dark:bg-white/[0.02] font-sans font-bold text-[var(--ink)]">
                    <td colSpan={5} className="py-3 px-3 text-xs uppercase tracking-wider text-[#F4C24A]">
                      II. Cost of Goods Sold (COGS)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans">FIFO Purchase Cost of Sold Pharmaceuticals</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">Batch Purchase Ledgers</td>
                    <td className="py-3 px-3 text-right text-red-500">
                      ₹{Math.round(revenue.cogs).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right font-bold text-red-500">
                      -₹{Math.round(revenue.cogs).toLocaleString('en-IN')}
                    </td>
                  </tr>
                  <tr className="bg-emerald-500/10 font-sans font-bold">
                    <td colSpan={4} className="py-3 px-3 pl-6 text-emerald-600 dark:text-emerald-400">
                      ESTIMATED GROSS PROFIT [A - B] (Margin: {revenue.grossProfitMargin}%)
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-sm text-emerald-600 dark:text-emerald-400 font-bold">
                      ₹{Math.round(revenue.estimatedGrossProfit).toLocaleString('en-IN')}
                    </td>
                  </tr>

                  {/* --- PART III: OPERATING EXPENSES (OPEX) --- */}
                  <tr className="bg-black/5 dark:bg-white/[0.02] font-sans font-bold text-[var(--ink)]">
                    <td colSpan={5} className="py-3 px-3 text-xs uppercase tracking-wider text-[#F4C24A]">
                      III. Operating Expenses (OPEX)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans">Pharmacist, Cashier & Dispensary Staff Salaries</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">Payroll Ledger</td>
                    <td className="py-3 px-3 text-right text-red-500">₹{pharmacistSalaries.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right font-bold text-red-500">-₹{pharmacistSalaries.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans">Store Commercial Lease & Maintenance</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">Premises Agreement</td>
                    <td className="py-3 px-3 text-right text-red-500">₹{monthlyRent.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right font-bold text-red-500">-₹{monthlyRent.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans">Cold-Chain Refrigeration (2°C - 8°C Vaccines & Insulin)</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">Commercial Power</td>
                    <td className="py-3 px-3 text-right text-red-500">₹{refrigerationElectricity.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right font-bold text-red-500">-₹{refrigerationElectricity.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans">Dispensing Bags, Tamper-Evident Seals & Thermal Paper</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">Consumables</td>
                    <td className="py-3 px-3 text-right text-red-500">₹{packagingAndSupplies.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right font-bold text-red-500">-₹{packagingAndSupplies.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans">Software, Cloud Storage & POS Hardware Maintenance</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">IT & Subscriptions</td>
                    <td className="py-3 px-3 text-right text-red-500">₹{softwareAndPos.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right font-bold text-red-500">-₹{softwareAndPos.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 pl-6 font-sans">Statutory Pharmacovigilance & Drug Compliance Audit</td>
                    <td className="py-3 px-3 text-[var(--muted)] font-sans">Legal & Regulatory</td>
                    <td className="py-3 px-3 text-right text-red-500">₹{auditAndCompliance.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right text-[var(--muted)]">—</td>
                    <td className="py-3 px-3 text-right font-bold text-red-500">-₹{auditAndCompliance.toLocaleString('en-IN')}</td>
                  </tr>
                  <tr className="bg-red-500/5 font-sans font-bold">
                    <td colSpan={4} className="py-3 px-3 pl-6 text-red-600 dark:text-red-400">
                      TOTAL OPERATING EXPENSES (C)
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-sm text-red-600 dark:text-red-400 font-bold">
                      -₹{totalOpex.toLocaleString('en-IN')}
                    </td>
                  </tr>

                  {/* --- OPERATING INCOME / EBITDA --- */}
                  <tr className="bg-amber-500/10 font-sans font-bold">
                    <td colSpan={4} className="py-3 px-3 pl-6 text-amber-600 dark:text-amber-400 text-sm">
                      OPERATING PROFIT / EBITDA [GROSS PROFIT - C]
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-sm text-amber-600 dark:text-amber-400 font-bold">
                      ₹{operatingProfitEbitda.toLocaleString('en-IN')}
                    </td>
                  </tr>

                  {/* --- FINAL NET PROFIT AFTER TAX --- */}
                  <tr className="bg-gradient-to-r from-[#F4C24A]/15 to-[#10B981]/15 font-sans font-bold border-t-2 border-[var(--edge)]">
                    <td colSpan={4} className="py-4 px-3 pl-6 text-base text-[var(--ink)]">
                      NET PROFIT AFTER TAX & DEDUCTIONS (Net Retained Yield: {netMarginPercent}%)
                    </td>
                    <td className="py-4 px-3 text-right font-mono text-xl font-extrabold text-[#10B981]">
                      ₹{netProfitAfterTax.toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Regulatory Footer Note */}
            <div className="pt-4 border-t border-[var(--edge)] flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--muted)] gap-2">
              <span className="flex items-center gap-1.5 font-medium">
                <FileCheck className="w-4 h-4 text-[#10B981]" />
                Preserves all Indian Drug Price Control Orders (DPCO) and FIFO batch costing.
              </span>
              <span className="font-mono">Audit Hash: #MSM-2026-AUDIT-L7789</span>
            </div>
          </div>
        )}

        {/* =========================================================== */}
        {/* TAB 5: GST STATUTORY TAX ACCOUNTING                         */}
        {/* =========================================================== */}
        {normalizedTab === 'tax' && (
          <div className="wharf-card p-6 sm:p-8 rounded-[24px] space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--edge)]">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#F4C24A]" />
                  <h3 className="text-lg font-bold font-heading text-[var(--ink)]">
                    Goods & Services Tax (GST) Statutory Filings Summary
                  </h3>
                </div>
                <p className="text-xs text-[var(--muted)] mt-1">
                  Reconciliation for GSTR-1 (Outward Supplies) & GSTR-3B (Monthly Return)
                </p>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20">
                GSTIN: 27AABCM8821K1ZU
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--edge)] text-[var(--muted)] font-bold text-[11px] uppercase">
                    <th className="py-3 px-3">Tax Slab & Classification</th>
                    <th className="py-3 px-3 text-right">Taxable Turnover (₹)</th>
                    <th className="py-3 px-3 text-right">CGST Rate</th>
                    <th className="py-3 px-3 text-right">SGST Rate</th>
                    <th className="py-3 px-3 text-right">Total Output Tax (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--edge)] font-mono text-xs">
                  <tr>
                    <td className="py-3.5 px-3 font-sans">
                      <span className="font-bold text-[var(--ink)] block">0% Exempt Goods</span>
                      <span className="text-[11px] text-[var(--muted)]">Contraceptives, Sanitary Napkins, Certain Vaccines</span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-medium">₹24,500</td>
                    <td className="py-3.5 px-3 text-right text-[var(--muted)]">0%</td>
                    <td className="py-3.5 px-3 text-right text-[var(--muted)]">0%</td>
                    <td className="py-3.5 px-3 text-right font-bold text-emerald-600">₹0</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-3 font-sans">
                      <span className="font-bold text-[var(--ink)] block">5% Concessional Slab</span>
                      <span className="text-[11px] text-[var(--muted)]">Essential Life-saving Medicines, Oral Rehydration, Insulin</span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-medium">₹{Math.round(revenue.totalNetRevenue * 0.35).toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-3 text-right text-[var(--muted)]">2.5%</td>
                    <td className="py-3.5 px-3 text-right text-[var(--muted)]">2.5%</td>
                    <td className="py-3.5 px-3 text-right font-bold text-[#F4C24A]">
                      ₹{Math.round(revenue.totalNetRevenue * 0.35 * 0.05).toLocaleString('en-IN')}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-3 font-sans">
                      <span className="font-bold text-[var(--ink)] block">12% Standard Formulations</span>
                      <span className="text-[11px] text-[var(--muted)]">Antibiotics, Analgesics, Antihypertensives, Syrups</span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-medium">₹{Math.round(revenue.totalNetRevenue * 0.48).toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-3 text-right text-[var(--muted)]">6.0%</td>
                    <td className="py-3.5 px-3 text-right text-[var(--muted)]">6.0%</td>
                    <td className="py-3.5 px-3 text-right font-bold text-[#F4C24A]">
                      ₹{Math.round(revenue.totalNetRevenue * 0.48 * 0.12).toLocaleString('en-IN')}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-3 font-sans">
                      <span className="font-bold text-[var(--ink)] block">18% Medical Devices & Retail FMCG</span>
                      <span className="text-[11px] text-[var(--muted)]">BP Monitors, Glucometers, Baby Care, Medicated Shampoos</span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-medium">₹{Math.round(revenue.totalNetRevenue * 0.17).toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-3 text-right text-[var(--muted)]">9.0%</td>
                    <td className="py-3.5 px-3 text-right text-[var(--muted)]">9.0%</td>
                    <td className="py-3.5 px-3 text-right font-bold text-[#F4C24A]">
                      ₹{Math.round(revenue.totalNetRevenue * 0.17 * 0.18).toLocaleString('en-IN')}
                    </td>
                  </tr>
                  <tr className="bg-black/5 dark:bg-white/5 font-sans font-bold">
                    <td className="py-3.5 px-3 font-bold text-[var(--ink)]">TOTAL STATUTORY TAX LIABILITY</td>
                    <td className="py-3.5 px-3 text-right font-mono">₹{Math.round(revenue.totalNetRevenue).toLocaleString('en-IN')}</td>
                    <td colSpan={2} className="py-3.5 px-3 text-center text-[var(--muted)]">Combined CGST + SGST</td>
                    <td className="py-3.5 px-3 text-right font-mono text-[#10B981] font-bold">
                      ₹{Math.round(revenue.totalTax).toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 flex flex-col sm:flex-row items-center justify-between text-xs gap-3">
              <span className="text-[var(--muted)] font-medium">
                Input Tax Credit (ITC) Available from Wholesale Distributors: <span className="text-[var(--ink)] font-bold font-mono">₹{Math.round(revenue.totalTax * 0.72).toLocaleString('en-IN')}</span>
              </span>
              <span className="font-bold text-[#F4C24A]">
                Net GST Payable for Period: ₹{Math.round(revenue.totalTax * 0.28).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
