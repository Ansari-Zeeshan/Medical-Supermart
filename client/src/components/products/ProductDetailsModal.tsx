import React from 'react';
import { Modal } from '../common/Modal.js';
import { Product } from '../../types/index.js';
import { Package, ShieldAlert, Clock, IndianRupee, Tag, CheckCircle2, AlertTriangle, Layers, Calendar } from 'lucide-react';

interface ProductDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onAddToCart?: (product: Product) => void;
  onEdit?: (product: Product) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  isOpen,
  onClose,
  product,
  onAddToCart,
  onEdit
}) => {
  if (!product) return null;

  const purchaseCost = Number(product.purchasePrice ?? product.batches?.[0]?.purchaseCost ?? ((product.sellingPrice || 0) * 0.75));
  const sellingRate = Number(product.sellingPrice ?? product.mrp ?? 0);
  const mrpVal = Number(product.mrp ?? sellingRate);
  const marginPerUnit = Math.max(0, sellingRate - purchaseCost);
  const marginPercent = sellingRate > 0 ? ((marginPerUnit / sellingRate) * 100).toFixed(1) : '0.0';

  const isExpired = product.expiryDate && new Date(product.expiryDate) <= new Date();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product.name}
      subtitle={`${product.brand} • SKU: ${product.sku}`}
      maxWidth="3xl"
    >
      <div className="space-y-6">
        {/* Top Product Hero Header */}
        <div className="flex flex-col sm:flex-row gap-5 p-4 rounded-xl bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D]">
          <img
            src={product.image}
            alt={product.name}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover border border-[#E8E8F1] dark:border-[#30313D] shrink-0"
          />
          <div className="flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#7866F5]/10 text-[#7866F5] uppercase">
                {product.category}
              </span>
              {product.requiresPrescription && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#EF4444]/10 text-[#EF4444] uppercase">
                  Schedule H (Rx Required)
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                product.stock <= 0 ? 'bg-red-500/10 text-red-500' : product.stock <= product.minStockLevel ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'
              }`}>
                {product.status}
              </span>
            </div>

            <h3 className="text-base font-bold text-[#25253A] dark:text-[#F2F2F7]">
              {product.name}
            </h3>
            {product.genericName && (
              <p className="text-xs text-[#7C7C96] dark:text-[#A3A3B8]">
                <strong>Salt:</strong> {product.genericName}
              </p>
            )}
            <p className="text-xs text-[#7C7C96]">
              <strong>Manufacturer:</strong> {product.manufacturer || product.brand} • Unit: {product.unit}
            </p>
          </div>
        </div>

        {/* Pricing & Commercials Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-white dark:bg-[#1B1C25] border border-[#E8E8F1] dark:border-[#30313D]">
            <p className="text-[11px] text-[#7C7C96]">Purchase Cost</p>
            <p className="text-base font-bold font-mono text-[#25253A] dark:text-[#F2F2F7] mt-1">
              ₹{purchaseCost.toFixed(2)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white dark:bg-[#1B1C25] border border-[#E8E8F1] dark:border-[#30313D]">
            <p className="text-[11px] text-[#7C7C96]">Selling Rate</p>
            <p className="text-base font-bold font-mono text-[#7866F5] mt-1">
              ₹{sellingRate.toFixed(2)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white dark:bg-[#1B1C25] border border-[#E8E8F1] dark:border-[#30313D]">
            <p className="text-[11px] text-[#7C7C96]">MRP & Discount</p>
            <p className="text-base font-bold font-mono text-[#25253A] dark:text-[#F2F2F7] mt-1">
              ₹{mrpVal.toFixed(2)} <span className="text-[10px] text-[#10B981]">(-{product.discountPercent || 0}%)</span>
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white dark:bg-[#1B1C25] border border-[#E8E8F1] dark:border-[#30313D]">
            <p className="text-[11px] text-[#7C7C96]">Gross Margin %</p>
            <p className="text-base font-bold font-mono text-[#10B981] mt-1">
              {marginPercent}% (₹{marginPerUnit.toFixed(2)})
            </p>
          </div>
        </div>

        {/* Inventory & Batch Information */}
        <div className="p-4 rounded-xl border border-[#E8E8F1] dark:border-[#30313D] bg-white dark:bg-[#1B1C25] space-y-3">
          <h4 className="text-xs font-bold text-[#25253A] dark:text-[#F2F2F7] uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#7866F5]" />
            <span>Active Batch & Expiry Timeline</span>
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div>
              <span className="text-[10px] text-[#7C7C96] block font-sans">Active Batch No:</span>
              <strong className="text-[#7866F5]">{product.batchNumber || 'BTH-2026-01'}</strong>
            </div>
            <div>
              <span className="text-[10px] text-[#7C7C96] block font-sans">Barcode EAN:</span>
              <strong>{product.barcode}</strong>
            </div>
            <div>
              <span className="text-[10px] text-[#7C7C96] block font-sans">Mfg Date:</span>
              <span>{product.mfgDate || '2026-01-01'}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#7C7C96] block font-sans">Expiry Date:</span>
              <span className={isExpired ? 'text-red-500 font-bold' : ''}>
                {product.expiryDate || '2028-12-31'}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E8E8F1] dark:border-[#30313D] flex items-center justify-between text-xs">
            <span>Current Available Balance: <strong>{product.stock} {product.unit}</strong></span>
            <span>Reorder Alert Point: <strong>{product.minStockLevel} {product.unit}</strong></span>
          </div>
        </div>

        {/* Clinical Description */}
        {product.description && (
          <div className="p-4 rounded-xl border border-[#E8E8F1] dark:border-[#30313D] bg-[#F7F7FC]/50 dark:bg-[#111218]/50 text-xs space-y-1">
            <h4 className="font-bold text-[#25253A] dark:text-[#F2F2F7]">Indications & Dosage</h4>
            <p className="text-[#7C7C96] dark:text-[#A3A3B8] leading-relaxed">
              {product.description}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="pt-4 border-t border-[#E8E8F1] dark:border-[#30313D] flex items-center justify-end gap-3">
          {onEdit && (
            <button
              onClick={() => {
                onClose();
                onEdit(product);
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#F0F0F8] dark:bg-[#242531] text-[#25253A] dark:text-[#F2F2F7] hover:border-[#7866F5]/40 border border-transparent transition-colors"
            >
              Edit Product Info
            </button>
          )}
          {onAddToCart && product.stock > 0 && !isExpired && (
            <button
              onClick={() => {
                onAddToCart(product);
                onClose();
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#7866F5] hover:bg-[#6754E8] shadow-sm shadow-[#7866F5]/30 transition-all active:scale-95"
            >
              Add to POS Register Cart
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};
