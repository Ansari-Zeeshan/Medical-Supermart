import React, { useState } from 'react';
import { Modal } from '../common/Modal.js';
import { PurchaseOrder } from '../../types/index.js';
import { api } from '../../services/api.js';
import { ShieldCheck } from 'lucide-react';
import { Button } from '../common/index.js';

interface ReceiveStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  po: PurchaseOrder | null;
  onSaved: () => void;
}

export const ReceiveStockModal: React.FC<ReceiveStockModalProps> = ({
  isOpen,
  onClose,
  po,
  onSaved
}) => {
  const [receivedItems, setReceivedItems] = useState(
    (po?.items || []).map(it => ({
      productId: it.productId,
      productName: it.productName,
      sku: it.sku,
      orderedQty: it.quantity,
      receivedQty: it.quantity,
      batchNumber: `BTH-${Date.now().toString().slice(-4)}`,
      expiryDate: '2028-12-31',
      purchaseCost: it.unitPrice
    }))
  );

  const [saving, setSaving] = useState(false);

  if (!po) return null;

  const handleItemChange = (idx: number, field: string, val: any) => {
    setReceivedItems(prev => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [field]: val };
      return updated;
    });
  };

  const handleConfirmReceive = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.receivePurchaseOrder(po.id, { items: receivedItems });
      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Receive Stock — ${po.orderNumber}`}
      subtitle={`Supplier: ${po.supplierName} • Verify physical shipment and batch expiry dates`}
      maxWidth="3xl"
    >
      <form onSubmit={handleConfirmReceive} className="space-y-4">
        <div className="p-3 bg-[#10B981]/10 rounded-xl border border-[#10B981]/20 text-xs text-[#10B981] font-semibold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Confirming receipt will automatically increment product inventory and register new FIFO batches.</span>
        </div>

        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {receivedItems.map((item, idx) => (
            <div key={idx} className="p-3 bg-[#F7F7FC] dark:bg-[#111218] rounded-xl border border-[#E8E8F1] dark:border-[#30313D] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-[#25253A] dark:text-[#F2F2F7]">{item.productName}</p>
                  <p className="text-[10px] text-[#7C7C96] font-mono">{item.sku} • Ordered: {item.orderedQty} units</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#7C7C96]">Cost: ₹{item.purchaseCost}/unit</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="field-receivestockmodal-89" className="block text-[10px] text-[#7C7C96] mb-0.5">Received Qty</label>
                  <input id="field-receivestockmodal-89"
                    type="number"
                    required
                    value={item.receivedQty}
                    onChange={e => handleItemChange(idx, 'receivedQty', Number(e.target.value))}
                    className="w-full px-2 py-1 text-xs font-mono font-bold bg-white dark:bg-[#242531] border border-[#E8E8F1] dark:border-[#30313D] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="field-receivestockmodal-99" className="block text-[10px] text-[#7C7C96] mb-0.5">Batch Number</label>
                  <input id="field-receivestockmodal-99"
                    type="text"
                    required
                    value={item.batchNumber}
                    onChange={e => handleItemChange(idx, 'batchNumber', e.target.value)}
                    className="w-full px-2 py-1 text-xs font-mono bg-white dark:bg-[#242531] border border-[#E8E8F1] dark:border-[#30313D] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="field-receivestockmodal-109" className="block text-[10px] text-[#7C7C96] mb-0.5">Expiry Date</label>
                  <input id="field-receivestockmodal-109"
                    type="date"
                    required
                    value={item.expiryDate}
                    onChange={e => handleItemChange(idx, 'expiryDate', e.target.value)}
                    className="w-full px-2 py-1 text-xs bg-white dark:bg-[#242531] border border-[#E8E8F1] dark:border-[#30313D] rounded-lg"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[var(--edge)] flex justify-end gap-2.5">
          <Button
            variant="secondary"
            type="button"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            variant="brand"
            type="submit"
            loading={saving}
            className="bg-[#10B981] hover:bg-[#059669] shadow-emerald-500/20"
          >
            Accept Delivery & Ingest Inventory
          </Button>
        </div>
      </form>
    </Modal>
  );
};
