import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { FileText, Plus, Truck, CheckCircle2, Clock, Eye, AlertCircle } from 'lucide-react';
import { api } from '../../services/api.js';
import { PurchaseOrder } from '../../types/index.js';
import { CreatePoModal } from './CreatePoModal.js';
import { ReceiveStockModal } from './ReceiveStockModal.js';
import { Button, SegmentTabs } from '../common/index.js';

interface PurchaseOrdersViewProps {
  onOpenCreatePo: () => void;
}

export const PurchaseOrdersView: React.FC<PurchaseOrdersViewProps> = () => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [receivingPo, setReceivingPo] = useState<PurchaseOrder | null>(null);
  const tableBodyRef = useRef<HTMLTableSectionElement>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [poRes, supRes, prodRes] = await Promise.all([
        api.getPurchaseOrders({ status: selectedStatus !== 'All' ? selectedStatus : undefined }),
        api.getSuppliers(''),
        api.getProducts({ limit: 120 })
      ]);
      setOrders(poRes || []);
      setSuppliers(supRes || []);
      setProducts(prodRes.products || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedStatus]);

  useEffect(() => {
    if (tableBodyRef.current) {
      const rows = tableBodyRef.current.querySelectorAll('.po-row');
      if (rows.length > 0) {
        gsap.fromTo(
          rows,
          { opacity: 0, x: 12 },
          { opacity: 1, x: 0, duration: 0.35, stagger: 0.03, ease: 'power2.out' }
        );
      }
    }
  }, [orders]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
            Purchase Orders & Procurement
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Vendor purchase workflows, delivery tracking, and intake receiving
          </p>
        </div>
        <Button
          variant="brand"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setIsCreateOpen(true)}
        >
          New Purchase Order
        </Button>
      </div>

      {/* Filter Tabs using Master SegmentTabs */}
      <SegmentTabs
        tabs={['All', 'Pending', 'Ordered', 'Partially Received', 'Received', 'Cancelled'].map(st => ({
          key: st,
          label: st
        }))}
        activeTab={selectedStatus}
        onChange={setSelectedStatus}
      />

      {/* Table */}
      <div key={selectedStatus} className="rounded-[20px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md overflow-hidden tab-panel-translate">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--edge)] bg-white/40 dark:bg-white/5 text-[var(--muted)] font-semibold">
                <th className="py-3 px-4">PO Number</th>
                <th className="py-3 px-3">Supplier Name</th>
                <th className="py-3 px-3">Items Ordered</th>
                <th className="py-3 px-3">Order Date</th>
                <th className="py-3 px-3">Exp. Delivery</th>
                <th className="py-3 px-3 text-right">Grand Total (₹)</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-4 text-right">Intake Action</th>
              </tr>
            </thead>
            <tbody ref={tableBodyRef} className="divide-y divide-[var(--edge)]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[var(--muted)]">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-[var(--muted)]">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-40 text-[#7866F5]" />
                    <p className="font-semibold text-[var(--ink)]">No purchase orders found</p>
                  </td>
                </tr>
              ) : (
                orders.map(po => {
                  const isReceived = po.status === 'Received';
                  const isPending = po.status === 'Pending' || po.status === 'Ordered';

                  return (
                    <tr key={po.id} className="po-row hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-[#7866F5] dark:text-[#A99CFB]">
                        {po.orderNumber}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[var(--ink)]">
                        {po.supplierName}
                      </td>
                      <td className="py-3 px-3 text-[var(--muted)] max-w-xs truncate font-sans">
                        {po.items.map(i => `${i.productName} (x${i.quantity})`).join(', ')}
                      </td>
                      <td className="py-3 px-3 text-[var(--muted)] font-mono">{po.orderDate}</td>
                      <td className="py-3 px-3 text-[var(--muted)] font-mono">{po.expectedDeliveryDate}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-[var(--ink)]">
                        ₹{po.grandTotal.toFixed(2)}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isReceived ? 'bg-emerald-500/10 text-emerald-500' : isPending ? 'bg-amber-500/10 text-amber-500' : 'bg-gray-500/10 text-gray-500'
                        }`}>
                          {po.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {isPending ? (
                          <button
                            onClick={() => setReceivingPo(po)}
                            className="px-3.5 py-1 bg-[#10B981] hover:bg-[#059669] text-white rounded-full text-xs font-bold transition-all shadow-xs"
                          >
                            Receive Stock
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#10B981] font-semibold flex items-center justify-end gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Stock Ingested</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CreatePoModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        suppliers={suppliers}
        products={products}
        onSaved={loadData}
      />

      <ReceiveStockModal
        isOpen={!!receivingPo}
        onClose={() => setReceivingPo(null)}
        po={receivingPo}
        onSaved={loadData}
      />
    </div>
  );
};
