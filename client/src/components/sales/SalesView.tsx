import React, { useState, useEffect, useRef } from 'react';
import { RotateCcw, Receipt, Download } from 'lucide-react';
import { api } from '../../services/api.js';
import { SaleInvoice } from '../../types/index.js';
import { Button, SearchInput, useDebouncedValue, SelectDropdown, DataTable, Tooltip, ColumnDef } from '../common/index.js';

interface SalesViewProps {
  onViewInvoice: (invoice: SaleInvoice) => void;
  onInitiateReturn?: (invoice: SaleInvoice) => void;
}

export const SalesView: React.FC<SalesViewProps> = ({
  onViewInvoice,
  onInitiateReturn
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sales, setSales] = useState<SaleInvoice[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 100);
  const [dateRange, setDateRange] = useState('all');
  const [paymentMethod, setPaymentMethod] = useState('all');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchSales = async (pageNum: number = 1, append: boolean = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      const res = await api.getSales({
        search: debouncedSearch,
        dateRange,
        paymentMethod: paymentMethod !== 'all' ? paymentMethod : undefined,
        page: pageNum,
        limit: 15
      });

      const incoming = res.sales || [];
      if (append) {
        setSales(prev => [...prev, ...incoming]);
      } else {
        setSales(incoming);
      }

      setTotalCount(res.total || 0);
      setTotalAmount(res.totalAmount || 0);
    } catch (err) {
      console.error('Failed to fetch sales invoices:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Re-fetch on filter changes (100ms distinct debounce)
  useEffect(() => {
    setPage(1);
    void fetchSales(1, false);
  }, [debouncedSearch, dateRange, paymentMethod]);

  const handleLoadMore = () => {
    if (loading || loadingMore || sales.length >= totalCount) return;
    const nextPage = page + 1;
    setPage(nextPage);
    void fetchSales(nextPage, true);
  };

  // Define Columns for Common DataTable Component
  const columns: ColumnDef<SaleInvoice>[] = [
    {
      key: 'billNumber',
      header: 'Invoice #',
      width: 'w-36',
      render: (sale) => (
        <span className="font-mono font-bold text-[var(--ink)] hover:text-[#F4C24A] transition-colors whitespace-nowrap">
          {sale.billNumber}
        </span>
      )
    },
    {
      key: 'customer',
      header: 'Customer',
      width: 'w-48',
      render: (sale) => (
        <div className="min-w-0">
          <span className="font-bold text-[var(--ink)] block truncate">{sale.customerName || 'Walk-in Customer'}</span>
          <span className="text-[11px] text-[var(--muted)] font-mono block whitespace-nowrap">{sale.customerPhone || 'Counter Sale'}</span>
        </div>
      )
    },
    {
      key: 'items',
      header: 'Items Summary',
      render: (sale) => {
        const fullSummary = sale.items && sale.items.length > 0
          ? sale.items.map(i => `${i.productName || (i as any).name || 'Item'} (x${i.quantity || 1})`).join(', ')
          : 'General Pharmacy Dispense';
        const truncated = fullSummary.length > 30 ? `${fullSummary.slice(0, 30)}...` : fullSummary;
        return (
          <Tooltip content={fullSummary}>
            <span className="text-[var(--muted)] font-medium cursor-help truncate block max-w-xs whitespace-nowrap">
              {truncated}
            </span>
          </Tooltip>
        );
      }
    },
    {
      key: 'taxAmount',
      header: 'Tax (GST)',
      width: 'w-24',
      align: 'right',
      render: (sale) => (
        <span className="font-mono text-[var(--muted)] whitespace-nowrap">
          ₹{Number(sale.taxAmount || (sale as any).taxTotal || 0).toFixed(2)}
        </span>
      )
    },
    {
      key: 'grandTotal',
      header: 'Grand Total',
      width: 'w-28',
      align: 'right',
      render: (sale) => (
        <span className="font-mono font-bold text-[var(--ink)] text-sm whitespace-nowrap">
          ₹{Number(sale.grandTotal || 0).toFixed(2)}
        </span>
      )
    },
    {
      key: 'paymentMethod',
      header: 'Payment',
      width: 'w-28',
      align: 'center',
      render: (sale) => {
        const method = sale.paymentMethod || 'Cash';
        const colorClass =
          method === 'UPI'
            ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
            : method === 'Cash'
            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
            : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20';

        return (
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${colorClass}`}>
            {method}
          </span>
        );
      }
    },
    {
      key: 'date',
      header: 'Date & Time',
      width: 'w-36',
      render: (sale) => (
        <span className="text-[var(--muted)] whitespace-nowrap text-[11px] font-sans">
          {new Date(sale.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      width: 'w-24',
      align: 'right',
      render: (sale) => (
        <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); } }} className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Tooltip content="View & Print Tax Invoice" position="left">
            <button
              type="button"
              onClick={() => onViewInvoice(sale)}
              aria-label="View & Print Tax Invoice"
              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[#F4C24A] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5 pointer-events-none" />
            </button>
          </Tooltip>
          {onInitiateReturn && sale.status !== 'Refunded' && sale.status !== 'Cancelled' && (
            <Tooltip content="Process Return / Refund" position="left">
              <button
                type="button"
                onClick={() => onInitiateReturn(sale)}
                aria-label="Process Return / Refund"
                className="p-1.5 rounded-lg text-[var(--muted)] hover:text-amber-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 pointer-events-none" />
              </button>
            </Tooltip>
          )}
        </div>
      )
    }
  ];

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto flex flex-col min-h-0">
      {/* Wharf Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 shrink-0">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            Orders & Sales
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Complete transaction history, digital receipts, and return processing • Total: ₹{totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </p>
        </div>

        <Button
          variant="secondary"
          icon={<Download className="w-3.5 h-3.5" />}
          onClick={() => {
            const csv = "data:text/csv;charset=utf-8,BillNumber,Customer,Total,Date,Payment\n" + sales.map(s => `"${s.billNumber}","${s.customerName}",${s.grandTotal},"${s.date}","${s.paymentMethod}"`).join("\n");
            const link = document.createElement("a");
            link.setAttribute("href", encodeURI(csv));
            link.setAttribute("download", "sales_orders.csv");
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }}
        >
          Export CSV
        </Button>
      </div>

      {/* Toolbar / Filters (Standard Wharf Dropdown Widths & High Z-Index) */}
      <div className="wharf-card p-4 relative z-30 shrink-0">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Master SearchInput Component */}
          <SearchInput
            size="md"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by invoice #, customer name, or phone..."
            containerClassName="flex-1 min-w-[240px]"
          />

          {/* Standard Width Dropdown: All Dates */}
          <div className="w-full sm:w-44 shrink-0">
            <SelectDropdown
              className="w-full"
              value={dateRange}
              onChange={val => { setDateRange(val); setPage(1); }}
              options={[
                { value: 'all', label: 'All Dates' },
                { value: 'today', label: 'Today' },
                { value: 'yesterday', label: 'Yesterday' },
                { value: 'this_week', label: 'This Week' },
                { value: 'this_month', label: 'This Month' }
              ]}
            />
          </div>

          {/* Standard Width Dropdown: All Payment Modes */}
          <div className="w-full sm:w-48 shrink-0">
            <SelectDropdown
              className="w-full"
              value={paymentMethod}
              onChange={val => { setPaymentMethod(val); setPage(1); }}
              options={[
                { value: 'all', label: 'All Payment Modes' },
                { value: 'Cash', label: 'Cash' },
                { value: 'UPI', label: 'UPI / QR' },
                { value: 'Card', label: 'Card' }
              ]}
            />
          </div>
        </div>
      </div>

      {/* Sales Invoices Common DataTable with Viewport Auto-Fit & Infinite Scrolling */}
      <div className="flex-1 min-h-0">
        <DataTable
          columns={columns}
          data={sales}
          keyExtractor={(sale) => sale.id}
          loading={loading && sales.length === 0}
          emptyMessage="No sales invoices found matching your criteria."
          autoFitHeight={true}
          bottomOffset={36}
          infiniteScroll={true}
          hasMore={sales.length < totalCount}
          loadingMore={loadingMore}
          onLoadMore={handleLoadMore}
          totalCount={totalCount}
          onRowClick={(sale) => onViewInvoice(sale)}
        />
      </div>
    </div>
  );
};
