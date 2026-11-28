import React, { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import { api } from '../../services/api.js';
import { ReturnRecord, SaleInvoice } from '../../types/index.js';
import { SelectDropdown, Button, SearchInput, DataTable, Tooltip, ColumnDef } from '../common/index.js';

interface ReturnsViewProps {
  initialInvoiceToReturn?: SaleInvoice | null;
}

export const ReturnsView: React.FC<ReturnsViewProps> = ({ initialInvoiceToReturn }) => {
  const [returns, setReturns] = useState<ReturnRecord[]>([]);
  const [visibleCount, setVisibleCount] = useState(20);
  const [billSearch, setBillSearch] = useState('');
  const [invoice, setInvoice] = useState<SaleInvoice | null>(initialInvoiceToReturn || null);
  const [selectedItems, setSelectedItems] = useState<{ [productId: string]: { quantity: number; reason: string; condition: 'Restockable' | 'Damaged/Expired (Dispose)' } }>({});
  const [refundMethod, setRefundMethod] = useState<'Cash' | 'Original Payment Method' | 'Store Credit'>('Cash');
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const fetchReturns = async () => {
    try {
      setLoadingList(true);
      const res = await api.getReturns();
      setReturns(res || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    void fetchReturns();
  }, []);

  useEffect(() => {
    if (initialInvoiceToReturn) {
      setInvoice(initialInvoiceToReturn);
      setBillSearch(initialInvoiceToReturn.billNumber);
      setLookupError(null);
    }
  }, [initialInvoiceToReturn]);

  const performBillLookup = async (query: string, showNotFoundError: boolean = false) => {
    const trimmed = query.trim();
    if (!trimmed) {
      setInvoice(null);
      setSelectedItems({});
      setLookupError(null);
      return;
    }
    try {
      setLoading(true);
      setLookupError(null);
      const res = await api.getSaleById(trimmed);
      setInvoice(res.invoice || null);
      setSelectedItems({});
      setSuccessMsg(null);
    } catch (err: any) {
      setInvoice(null);
      setSelectedItems({});
      if (showNotFoundError || trimmed.length >= 6) {
        setLookupError(err.message || `No invoice found matching "${trimmed}".`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLookupBill = () => {
    void performBillLookup(billSearch, true);
  };

  const toggleItemSelection = (prodId: string) => {
    setSelectedItems(prev => {
      const copy = { ...prev };
      if (copy[prodId]) {
        delete copy[prodId];
      } else {
        copy[prodId] = {
          quantity: 1,
          reason: 'Customer requested return / doctor changed dosage',
          condition: 'Restockable'
        };
      }
      return copy;
    });
  };

  const handleProcessRefund = async () => {
    if (!invoice || Object.keys(selectedItems).length === 0) return;

    let totalRefund = 0;
    const itemsToSubmit: any[] = [];

    Object.keys(selectedItems).forEach(pId => {
      const originalItem = invoice.items.find(i => i.productId === pId);
      if (originalItem) {
        const itemConfig = selectedItems[pId];
        const lineRefund = originalItem.unitPrice * itemConfig.quantity;
        totalRefund += lineRefund;
        itemsToSubmit.push({
          productId: pId,
          productName: originalItem.productName,
          batchNumber: originalItem.batchNumber,
          quantity: itemConfig.quantity,
          unitPrice: originalItem.unitPrice,
          refundAmount: lineRefund,
          reason: itemConfig.reason,
          condition: itemConfig.condition
        });
      }
    });

    try {
      setSubmitting(true);
      await api.createReturn({
        originalInvoiceId: invoice.id,
        billNumber: invoice.billNumber,
        customerId: invoice.customerId,
        customerName: invoice.customerName,
        items: itemsToSubmit,
        totalRefund,
        refundMethod,
        staffName: 'Head Pharmacist'
      });
      setSuccessMsg(`Return processed successfully for ₹${Number(totalRefund || 0).toFixed(2)}. Inventory updated according to item condition.`);
      setSelectedItems({});
      setInvoice(null);
      void fetchReturns();
    } catch (err: any) {
      alert(err.message || 'Failed to process return.');
    } finally {
      setSubmitting(false);
    }
  };

  const visibleReturns = returns.slice(0, visibleCount);
  const hasMoreReturns = visibleCount < returns.length;

  const handleLoadMore = () => {
    if (hasMoreReturns) {
      setVisibleCount(prev => prev + 20);
    }
  };

  const columns: ColumnDef<ReturnRecord>[] = [
    {
      key: 'returnNumber',
      header: 'Return #',
      width: 'w-[130px]',
      render: (ret) => (
        <span className="font-mono font-bold text-[#EF4444] whitespace-nowrap">
          {ret.returnNumber}
        </span>
      )
    },
    {
      key: 'billNumber',
      header: 'Original Bill',
      width: 'w-[135px]',
      render: (ret) => (
        <span className="font-mono font-bold text-[#F4C24A] whitespace-nowrap">
          {ret.billNumber}
        </span>
      )
    },
    {
      key: 'customerName',
      header: 'Customer',
      width: 'w-[160px]',
      render: (ret) => (
        <span className="font-sans font-semibold text-[var(--ink)] block truncate whitespace-nowrap">
          {ret.customerName}
        </span>
      )
    },
    {
      key: 'items',
      header: 'Items Returned',
      render: (ret) => {
        const fullText = ret.items && ret.items.length > 0
          ? ret.items.map(i => `${i.productName} (x${i.quantity})`).join(', ')
          : 'Returned Item';
        const truncated = fullText.length > 30 ? `${fullText.slice(0, 30)}...` : fullText;
        return (
          <Tooltip content={fullText}>
            <span className="font-sans text-[var(--muted)] cursor-help block truncate whitespace-nowrap">
              {truncated}
            </span>
          </Tooltip>
        );
      }
    },
    {
      key: 'totalRefund',
      header: 'Refund Amount',
      width: 'w-[125px]',
      align: 'right',
      render: (ret) => (
        <span className="font-mono font-bold text-[#EF4444] whitespace-nowrap">
          -₹{Number(ret.totalRefund ?? (ret as any).totalRefundAmount ?? 0).toFixed(2)}
        </span>
      )
    },
    {
      key: 'refundMethod',
      header: 'Refund Mode',
      width: 'w-[120px]',
      align: 'center',
      render: (ret) => (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--muted)] whitespace-nowrap inline-block">
          {ret.refundMethod}
        </span>
      )
    },
    {
      key: 'date',
      header: 'Date',
      width: 'w-[110px]',
      render: (ret) => (
        <span className="font-mono text-[11px] text-[var(--muted)] whitespace-nowrap">
          {new Date(ret.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-[110px]',
      align: 'center',
      render: (ret) => (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 whitespace-nowrap inline-block">
          {ret.status}
        </span>
      )
    }
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto flex flex-col min-h-0">
      {/* Title */}
      <div className="pb-2 border-b border-[var(--edge)] shrink-0">
        <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
          Returns & Clinical Refunds Desk
        </h1>
        <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
          Process customer medicine returns with condition check, batch restocking, and refund accounting
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-semibold flex items-center gap-2 shrink-0">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Invoice Lookup Card */}
      <div className="rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-5 space-y-4 shrink-0">
        <h3 className="text-sm font-bold font-['Bricolage_Grotesque'] text-[var(--ink)]">
          Step 1: Look up Original Bill / Invoice
        </h3>
        <div className="flex items-center gap-2.5">
          <SearchInput
            size="md"
            value={billSearch}
            onChange={e => setBillSearch(e.target.value)}
            onDebouncedChange={(val) => performBillLookup(val, false)}
            debounceMs={100}
            distinctOnly={true}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleLookupBill();
              }
            }}
            placeholder="Enter Bill Number..."
            containerClassName="w-full sm:w-[280px] max-w-[300px]"
          />
          <Button
            variant="brand"
            size="md"
            loading={loading}
            onClick={handleLookupBill}
            className="shrink-0"
          >
            Find Bill
          </Button>
        </div>

        {lookupError && !invoice && (
          <p className="text-xs font-medium text-amber-500">
            {lookupError}
          </p>
        )}

        {/* Invoice Item Selection */}
        {invoice && (
          <div className="mt-4 pt-4 border-t border-[var(--edge)] space-y-4">
            <div className="flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-[var(--ink)]">
                  Bill #{invoice.billNumber} • {invoice.customerName} ({invoice.customerPhone})
                </p>
                <p className="text-[11px] text-[var(--muted)]">
                  Original Sale: {new Date(invoice.date).toLocaleDateString()} via {invoice.paymentMethod}
                </p>
              </div>
              <span className="font-bold text-sm text-[#F4C24A] font-mono">
                Total Billed: ₹{Number(invoice.grandTotal || 0).toFixed(2)}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider">
                Select Items to Return:
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                {invoice.items.map(item => {
                  const isSelected = !!selectedItems[item.productId];
                  return (
                    <div
                      key={item.productId}
                      className={`p-3 rounded-2xl border transition-all text-xs ${
                        isSelected
                          ? 'border-[#F4C24A] bg-[#F4C24A]/5'
                          : 'border-[var(--edge)] bg-black/5 dark:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer font-bold text-[var(--ink)]">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleItemSelection(item.productId)}
                            className="w-4 h-4 rounded accent-[#F4C24A] cursor-pointer"
                          />
                          <span>{item.productName}</span>
                        </label>
                        <span className="font-mono text-[#F4C24A] font-bold">
                          ₹{item.unitPrice} each (Bought: {item.quantity})
                        </span>
                      </div>

                      {isSelected && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3 pt-2.5 border-t border-[var(--edge)]">
                          <div>
                            <label htmlFor="field-returnsview-353" className="block text-[10px] text-[var(--muted)] mb-1">Return Quantity</label>
                            <input id="field-returnsview-353"
                              type="number"
                              min={1}
                              max={item.quantity}
                              value={selectedItems[item.productId]?.quantity || 1}
                              onChange={e => {
                                const q = Math.max(1, Math.min(item.quantity, Number(e.target.value)));
                                setSelectedItems(prev => ({
                                  ...prev,
                                  [item.productId]: { ...prev[item.productId], quantity: q }
                                }));
                              }}
                              className="w-full h-8 px-2.5 text-xs font-mono font-bold text-[var(--ink)] bg-[var(--card)] border border-[var(--edge)] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
                            />
                          </div>
                          <div>
                            <span className="block text-[10px] text-[var(--muted)] mb-1">Physical Disposition</span>
                            <SelectDropdown
                              size="sm"
                              align="left"
                              className="w-full"
                              value={selectedItems[item.productId]?.condition || 'Restockable'}
                              onChange={val => {
                                const cond = val as any;
                                setSelectedItems(prev => ({
                                  ...prev,
                                  [item.productId]: { ...prev[item.productId], condition: cond }
                                }));
                              }}
                              options={[
                                { value: 'Restockable', label: 'Restockable (Intact Seal)' },
                                { value: 'Damaged/Expired (Dispose)', label: 'Damaged / Dispose (Do Not Restock)' }
                              ]}
                            />
                          </div>
                          <div>
                            <label htmlFor="field-returnsview-390" className="block text-[10px] text-[var(--muted)] mb-1">Reason for Return</label>
                            <input id="field-returnsview-390"
                              type="text"
                              value={selectedItems[item.productId]?.reason || ''}
                              onChange={e => {
                                const r = e.target.value;
                                setSelectedItems(prev => ({
                                  ...prev,
                                  [item.productId]: { ...prev[item.productId], reason: r }
                                }));
                              }}
                              placeholder="Doctor prescription change..."
                              className="w-full h-8 px-2.5 text-xs text-[var(--ink)] bg-[var(--card)] border border-[var(--edge)] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Refund Calculation & Trigger */}
            {Object.keys(selectedItems).length > 0 && (
              <div className="pt-4 border-t border-[var(--edge)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[var(--muted)]">Refund Mode:</span>
                  <SelectDropdown
                    size="sm"
                    align="left"
                    value={refundMethod}
                    onChange={val => setRefundMethod(val as any)}
                    options={[
                      { value: 'Cash', label: 'Cash Return' },
                      { value: 'Original Payment Method', label: 'Original Payment Method (UPI/Card)' },
                      { value: 'Store Credit', label: 'Store Loyalty Credit' }
                    ]}
                  />
                </div>

                <Button
                  variant="destructive"
                  size="md"
                  loading={submitting}
                  onClick={handleProcessRefund}
                >
                  Approve & Issue Refund
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Processed Returns Log using Common DataTable with Auto-Fit Scroller & Infinite Scroll */}
      <div className="flex-1 min-h-0 flex flex-col space-y-2.5">
        <div className="flex items-center justify-between px-1 shrink-0">
          <h3 className="text-sm font-bold font-['Bricolage_Grotesque'] text-[var(--ink)]">
            Recent Returns & Refund Audit Log ({returns.length})
          </h3>
        </div>

        <DataTable
          columns={columns}
          data={visibleReturns}
          keyExtractor={(ret) => ret.id}
          loading={loadingList && returns.length === 0}
          emptyMessage="No returns logged yet."
          autoFitHeight={true}
          bottomOffset={36}
          infiniteScroll={true}
          hasMore={hasMoreReturns}
          onLoadMore={handleLoadMore}
          totalCount={returns.length}
        />
      </div>
    </div>
  );
};
