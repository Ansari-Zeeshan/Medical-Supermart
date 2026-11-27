import React from 'react';
import {
  Package,
  Layers,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
  ShieldCheck,
  Tag,
  CheckCircle2
} from 'lucide-react';

export interface ProductsReportProps {
  topProfitProducts: any[];
  inventory: {
    inventoryValueAtCost: number;
    inventoryValueAtRetail: number;
    potentialStockProfit: number;
  };
  categoryReport: any[];
  onViewProduct?: (productId: string) => void;
}

export const ProductsReport: React.FC<ProductsReportProps> = ({
  topProfitProducts = [],
  inventory = { inventoryValueAtCost: 0, inventoryValueAtRetail: 0, potentialStockProfit: 0 },
  categoryReport = [],
  onViewProduct
}) => {
  const topProduct = topProfitProducts[0];
  const maxCategoryMargin = Math.max(...categoryReport.map((c: any) => c.marginPercent || 0), 1);

  return (
    <div className="space-y-6">
      {/* 4 Wharf Mini KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
          <span className="text-xs font-semibold text-[var(--muted)]">Catalog SKUs</span>
          <div className="my-2">
            <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
              104
            </b>
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>100% active batches</span>
          </div>
        </div>

        <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
          <span className="text-xs font-semibold text-[var(--muted)]">Highest margin SKU</span>
          <div className="my-2">
            <b className="text-lg sm:text-xl font-bold font-heading text-[var(--ink)] tracking-tight truncate block">
              {topProduct?.name || 'Augmentin 625 Duo'}
            </b>
          </div>
          <div className="text-xs text-[var(--muted)] font-medium">
            {topProduct ? `₹${topProduct.unitMargin} spread (${topProduct.marginPercent}%)` : '38.5% margin'}
          </div>
        </div>

        <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
          <span className="text-xs font-semibold text-[var(--muted)]">Top volume seller</span>
          <div className="my-2">
            <b className="text-lg sm:text-xl font-bold font-heading text-[var(--ink)] tracking-tight truncate block">
              Paracetamol 650
            </b>
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>1,420 units dispensed</span>
          </div>
        </div>

        <div className="wharf-card wharf-mini-card p-4 sm:p-5 flex flex-col justify-between rounded-[24px]">
          <span className="text-xs font-semibold text-[var(--muted)]">Unrealized stock profit</span>
          <div className="my-2">
            <b className="text-2xl sm:text-3xl font-extrabold font-heading text-[var(--ink)] tracking-tight font-mono">
              ₹{Math.round(inventory.potentialStockProfit).toLocaleString('en-IN')}
            </b>
          </div>
          <div className="text-xs text-[var(--muted)] font-medium">
            At current retail MRP
          </div>
        </div>
      </div>

      {/* 2-Column Grid: Top Margin Products Table & Inventory Valuation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left / Main Table: Top Margin Formulations */}
        <div className="lg:col-span-8 wharf-card p-6 sm:p-7 rounded-[24px] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--edge)]">
            <div>
              <h2 className="text-base sm:text-lg font-bold font-heading text-[var(--ink)]">
                Top Margin Supermart Formulations & SKUs
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Ranked by cumulative profit contribution to dispensary net earnings
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F4C24A]/10 text-[#F4C24A] border border-[#F4C24A]/20">
              <Sparkles className="w-3.5 h-3.5" />
              Top {topProfitProducts.length || 10} Yield Contributor SKUs
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--edge)] text-[var(--muted)] font-bold text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-3">Product Name & Category</th>
                  <th className="py-3 px-3">Manufacturer</th>
                  <th className="py-3 px-3 text-right">Cost (₹)</th>
                  <th className="py-3 px-3 text-right">MRP (₹)</th>
                  <th className="py-3 px-3 text-right">Unit Spread</th>
                  <th className="py-3 px-3 text-center">Dispensed</th>
                  <th className="py-3 px-3 text-right">Cumulative Profit</th>
                  <th className="py-3 px-3 text-right">Margin %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--edge)] font-mono text-xs">
                {topProfitProducts.map((p: any) => (
                  <tr
                    key={p.id}
                    onClick={() => onViewProduct?.(p.id)}
                    className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-3 font-sans">
                      <span className="font-bold text-[var(--ink)] group-hover:text-[#F4C24A] transition-colors block">
                        {p.name}
                      </span>
                      <span className="text-[10px] text-[var(--muted)] font-medium">
                        {p.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-sans text-[var(--muted)]">
                      {p.brand}
                    </td>
                    <td className="py-3.5 px-3 text-right text-[var(--muted)]">
                      ₹{p.cost}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-[var(--ink)]">
                      ₹{p.price}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      +₹{p.unitMargin}
                    </td>
                    <td className="py-3.5 px-3 text-center font-sans font-medium text-[var(--muted)]">
                      {p.unitsSold}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-[#F4C24A]">
                      ₹{Math.round(p.totalMargin).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {p.marginPercent}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Inventory Valuation & Category Margin Yields */}
        <div className="lg:col-span-4 space-y-5">
          {/* Inventory Valuation Card */}
          <div className="wharf-card p-6 rounded-[24px] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--edge)]">
              <div>
                <h3 className="text-base font-bold font-heading text-[var(--ink)]">
                  Inventory Capital
                </h3>
                <p className="text-xs text-[var(--muted)]">FIFO purchase valuation</p>
              </div>
              <Layers className="w-4 h-4 text-[#F4C24A]" />
            </div>

            <div className="space-y-3 pt-1">
              <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1">
                <span className="text-[11px] font-bold text-[var(--muted)] block">Stock Valuation (at FIFO Cost)</span>
                <p className="text-xl font-bold font-heading text-[var(--ink)] font-mono">
                  ₹{Math.round(inventory.inventoryValueAtCost).toLocaleString('en-IN')}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1">
                <span className="text-[11px] font-bold text-[var(--muted)] block">Retail Potential (Selling MRP)</span>
                <p className="text-xl font-bold font-heading text-[#F4C24A] font-mono">
                  ₹{Math.round(inventory.inventoryValueAtRetail).toLocaleString('en-IN')}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                <span className="text-emerald-600 dark:text-emerald-400 text-[11px] font-bold block">
                  Unrealized Margin Spread
                </span>
                <p className="text-xl font-bold font-heading text-emerald-600 dark:text-emerald-400 font-mono">
                  ₹{Math.round(inventory.potentialStockProfit).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div className="pt-2 text-xs text-[var(--muted)] flex items-center justify-between">
              <span>Tracked catalog batches</span>
              <span className="font-mono font-bold text-[var(--ink)]">156 Batches</span>
            </div>
          </div>

          {/* Category Margin Yields Card */}
          <div className="wharf-card p-6 rounded-[24px] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--edge)]">
              <div>
                <h3 className="text-base font-bold font-heading text-[var(--ink)]">
                  Category Yields
                </h3>
                <p className="text-xs text-[var(--muted)]">Gross margin retention %</p>
              </div>
              <Tag className="w-4 h-4 text-[#F4C24A]" />
            </div>

            <div className="space-y-3 pt-1">
              {categoryReport.slice(0, 5).map((cat: any) => {
                const marginPct = Number(cat.marginPercent) || 0;
                const fillPct = Math.min(100, Math.max(5, (marginPct / maxCategoryMargin) * 100));
                return (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[var(--ink)] truncate max-w-[140px]">
                        {cat.category}
                      </span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {cat.marginPercent}% margin
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F4C24A] transition-all duration-500 ease-out"
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
