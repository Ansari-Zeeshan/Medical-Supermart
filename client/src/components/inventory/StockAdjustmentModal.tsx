import React, { useState } from 'react';
import { Modal } from '../common/Modal.js';
import { Button, SelectDropdown } from '../common/index.js';
import { Product } from '../../types/index.js';
import { api } from '../../services/api.js';

interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSaved: () => void;
}

export const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({
  isOpen,
  onClose,
  products,
  onSaved
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [quantityChanged, setQuantityChanged] = useState<number>(-1);
  const [reason, setReason] = useState<string>('Inventory Audit Correction');
  const [notes, setNotes] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedProduct = products.find(p => p.id === selectedProductId) || products[0];
  const currentStock = selectedProduct ? selectedProduct.stock : 0;
  const newStock = Math.max(0, currentStock + Number(quantityChanged || 0));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedProductId) {
      setError('Please select a product.');
      return;
    }

    try {
      setSaving(true);
      await api.createStockAdjustment({
        productId: selectedProductId,
        quantityChanged: Number(quantityChanged),
        reason,
        notes,
        staffName: 'Store Manager'
      });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to adjust stock.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Stock Adjustment"
      subtitle="Reconcile physical pharmacy inventory with system counts"
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3.5 bg-red-500/10 text-red-500 rounded-xl text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="modal-stagger">
          <span className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
            Select Product
          </span>
          <SelectDropdown
            className="w-full"
            align="left"
            searchable={true}
            value={selectedProductId}
            onChange={val => setSelectedProductId(val)}
            options={products.map(p => ({
              value: p.id,
              label: `${p.name} (${p.brand})`,
              badge: `${p.stock} ${p.unit}`
            }))}
          />
        </div>

        <div className="modal-stagger grid grid-cols-3 gap-3 p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-center text-xs">
          <div>
            <span className="text-[11px] font-bold text-[var(--muted)] block mb-1">Current Stock</span>
            <span className="text-lg font-bold font-mono text-[var(--ink)]">{currentStock}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-[var(--muted)] block mb-1">Change</span>
            <span className={`text-lg font-bold font-mono ${quantityChanged >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
              {quantityChanged > 0 ? `+${quantityChanged}` : quantityChanged}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-[var(--muted)] block mb-1">New Stock</span>
            <span className="text-lg font-bold font-mono text-[#7866F5] dark:text-[#A99CFB]">{newStock}</span>
          </div>
        </div>

        <div className="modal-stagger">
          <label htmlFor="field-stockadjustmentmodal-108" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
            Adjustment Quantity <span className="font-normal text-[var(--muted)]">(Positive to add, Negative to deduct)</span>
          </label>
          <input id="field-stockadjustmentmodal-108"
            type="number"
            required
            value={quantityChanged}
            onChange={e => setQuantityChanged(Number(e.target.value))}
            className="w-full h-11 px-4 text-sm font-mono font-bold bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all"
          />
        </div>

        <div className="modal-stagger">
          <span className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
            Adjustment Reason *
          </span>
          <SelectDropdown
            className="w-full"
            align="left"
            value={reason}
            onChange={val => setReason(val)}
            options={[
              { value: 'Inventory Audit Correction', label: 'Inventory Audit Correction' },
              { value: 'Damaged', label: 'Damaged / Broken Packaging' },
              { value: 'Expired', label: 'Expired Formulation' },
              { value: 'Theft / Missing', label: 'Theft / Unaccounted Stock Loss' },
              { value: 'Received Bonus', label: 'Received Vendor Bonus Units' },
              { value: 'Customer Return Non-Restock', label: 'Customer Return (Dispose / Non-restock)' }
            ]}
          />
        </div>

        <div className="modal-stagger">
          <label htmlFor="field-stockadjustmentmodal-141" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
            Audit Remarks / Notes
          </label>
          <textarea id="field-stockadjustmentmodal-141"
            rows={3}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Document physical verification details or incident..."
            className="w-full p-3.5 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all resize-none"
          />
        </div>

        <div className="pt-5 mt-6 border-t border-[var(--edge)] flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="brand"
            size="md"
            loading={saving}
          >
            Confirm Stock Adjustment
          </Button>
        </div>
      </form>
    </Modal>
  );
};
