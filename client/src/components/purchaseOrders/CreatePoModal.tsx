import React, { useState, useEffect } from 'react';
import { Supplier, Product } from '../../types/index.js';
import { api } from '../../services/api.js';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Modal, SelectDropdown, Tooltip } from '../common/index.js';

interface CreatePoModalProps {
  isOpen: boolean;
  onClose: () => void;
  suppliers: Supplier[];
  products: Product[];
  onSaved: () => void;
  preselectedProductId?: string;
}

const getSafePurchasePrice = (prod?: Product) => {
  if (!prod) return 100;
  return Number(
    prod.purchasePrice ??
      prod.batches?.[0]?.purchaseCost ??
      ((prod.sellingPrice || prod.mrp || 100) * 0.75)
  );
};

export const CreatePoModal: React.FC<CreatePoModalProps> = ({
  isOpen,
  onClose,
  suppliers,
  products,
  onSaved,
  preselectedProductId
}) => {
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '');
  const [items, setItems] = useState<any[]>([]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Sync supplier and preselected product whenever modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (!supplierId && suppliers.length > 0) {
      setSupplierId(suppliers[0].id);
    }

    const targetProduct =
      (preselectedProductId && products.find(p => p.id === preselectedProductId)) ||
      products[0];

    if (targetProduct) {
      setItems([
        {
          productId: targetProduct.id,
          productName: targetProduct.name,
          sku: targetProduct.sku,
          quantity: 50,
          unitPrice: Number(getSafePurchasePrice(targetProduct).toFixed(2)),
          taxPercent: targetProduct.gstRate ?? 12,
          discountPercent: 5
        }
      ]);
    } else {
      setItems([]);
    }
    setNotes('');
  }, [isOpen, preselectedProductId, products, suppliers]);

  const handleAddItem = () => {
    const prod = products[0];
    if (!prod) return;
    setItems(prev => [
      ...prev,
      {
        productId: prod.id,
        productName: prod.name,
        sku: prod.sku,
        quantity: 50,
        unitPrice: Number(getSafePurchasePrice(prod).toFixed(2)),
        taxPercent: prod.gstRate ?? 12,
        discountPercent: 5
      }
    ]);
  };

  const handleProductChange = (index: number, pId: string) => {
    const prod = products.find(p => p.id === pId);
    if (!prod) return;
    setItems(prev => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        productId: prod.id,
        productName: prod.name,
        sku: prod.sku,
        unitPrice: Number(getSafePurchasePrice(prod).toFixed(2))
      };
      return updated;
    });
  };

  const handleItemChange = (index: number, field: string, val: any) => {
    setItems(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: val };
      return updated;
    });
  };

  const handleRemoveItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const estimatedTotal = items.reduce(
    (sum, item) => sum + (Number(item.quantity || 0) * Number(item.unitPrice || 0)),
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || !items.length) return;
    try {
      setSaving(true);
      await api.createPurchaseOrder({
        supplierId,
        items,
        notes
      });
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
      title="Create Purchase Order (PO)"
      subtitle="Restock medicines & medical supplies from authorized distributors"
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <span className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
            Select Supplier / Manufacturer *
          </span>
          <SelectDropdown
            className="w-full"
            align="left"
            size="md"
            searchable={suppliers.length > 5}
            value={supplierId}
            onChange={val => setSupplierId(val)}
            options={suppliers.map(s => ({
              value: s.id,
              label: `${s.name} (${s.company})`,
              badge: s.paymentTerms
            }))}
          />
        </div>

        {/* Items List */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink)]">Order Line Items</span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={handleAddItem}
              className="text-[#F4C24A] hover:text-[#F4C24A]"
            >
              Add Another Item
            </Button>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-1">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="p-3 bg-black/5 dark:bg-white/5 rounded-2xl border border-[var(--edge)] grid grid-cols-12 gap-2.5 items-center text-xs"
              >
                <div className="col-span-12 sm:col-span-5">
                  <SelectDropdown
                    className="w-full"
                    align="left"
                    size="sm"
                    searchable={true}
                    value={item.productId}
                    onChange={val => handleProductChange(idx, val)}
                    options={products.map(p => ({
                      value: p.id,
                      label: p.name,
                      badge: p.sku
                    }))}
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <input
                    type="number"
                    min={1}
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={e => handleItemChange(idx, 'quantity', Number(e.target.value))}
                    className="w-full h-8 px-2.5 text-xs font-mono font-bold text-[var(--ink)] bg-[var(--card)] border border-[var(--edge)] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    placeholder="Rate ₹"
                    value={item.unitPrice}
                    onChange={e => handleItemChange(idx, 'unitPrice', Number(e.target.value))}
                    className="w-full h-8 px-2.5 text-xs font-mono text-[var(--ink)] bg-[var(--card)] border border-[var(--edge)] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
                  />
                </div>
                <div className="col-span-3 sm:col-span-2 text-right font-mono font-bold text-[#F4C24A]">
                  ₹{(Number(item.quantity || 0) * Number(item.unitPrice || 0)).toFixed(0)}
                </div>
                <div className="col-span-1 text-right">
                  {items.length > 1 && (
                    <Tooltip content="Remove Line Item" position="left">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        aria-label="Remove line item"
                        className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="field-createpomodal-246" className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
            Order Notes / Delivery Instructions
          </label>
          <textarea id="field-createpomodal-246"
            rows={2}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="e.g. Urgent priority delivery for seasonal shortage..."
            className="w-full px-3.5 py-2.5 text-xs text-[var(--ink)] bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-2xl focus:outline-none focus:ring-1 focus:ring-[#F4C24A]"
          />
        </div>

        <div className="pt-3 border-t border-[var(--edge)] flex items-center justify-between gap-3">
          <div className="text-xs">
            <span className="text-[var(--muted)]">Estimated PO Value: </span>
            <strong className="font-mono text-sm text-[#F4C24A]">
              ₹{estimatedTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </strong>
          </div>
          <div className="flex items-center gap-2.5">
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
            >
              Confirm & Dispatch PO
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
