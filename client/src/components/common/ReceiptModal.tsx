import React from 'react';
import { Modal } from './Modal.js';
import { Printer, Download, CheckCircle, Share2, ShieldCheck } from 'lucide-react';
import { SaleInvoice, StoreSettings } from '../../types/index.js';
import { Button } from './Button.js';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: SaleInvoice | null;
  settings?: StoreSettings;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  invoice,
  settings
}) => {
  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const storeName = settings?.storeName || 'Apollo Mediseba Supermart & Pharmacy';
  const storeAddress = settings?.address || 'Shop 12-15, Orchid Galleria, Link Road, Andheri West, Mumbai, Maharashtra 400053';
  const gstNumber = settings?.gstNumber || '27AABCM9876K1ZS';
  const dlNumber = settings?.dlNumber || 'MH-MZ2-284910 / MH-MZ2-284911';
  const phone = settings?.phone || '+91 22 2845 9900';

  const dateFormatted = new Date(invoice.date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tax Invoice & Cash Memo"
      subtitle={`Bill #${invoice.billNumber} • ${invoice.status}`}
      maxWidth="3xl"
    >
      <div className="space-y-6">
        {/* Actions Bar */}
        <div className="no-print flex items-center justify-between p-3 bg-[#F0F0F8] dark:bg-[#242531] rounded-xl border border-[#E8E8F1] dark:border-[#30313D]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#10B981]">
            <CheckCircle className="w-4 h-4" />
            <span>Transaction Successfully Recorded</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="brand"
              icon={<Printer className="w-3.5 h-3.5" />}
              onClick={handlePrint}
            >
              Print Invoice
            </Button>
            <Button
              variant="secondary"
              icon={<Download className="w-3.5 h-3.5" />}
              onClick={handlePrint}
            >
              Save PDF
            </Button>
          </div>
        </div>

        {/* Printable Invoice Paper (Thermal / A4 compatible style) */}
        <div id="printable-receipt" className="p-6 bg-white dark:bg-[#15161E] rounded-xl border border-[#E8E8F1] dark:border-[#30313D] text-[#25253A] dark:text-[#F2F2F7] font-sans">
          {/* Header */}
          <div className="text-center pb-4 border-b border-dashed border-[#E8E8F1] dark:border-[#30313D]">
            <h2 className="text-lg font-extrabold tracking-tight text-[#7866F5] uppercase">
              {storeName}
            </h2>
            <p className="text-xs text-[#7C7C96] dark:text-[#A3A3B8] max-w-md mx-auto mt-1">
              {storeAddress}
            </p>
            <div className="flex items-center justify-center gap-4 text-[11px] text-[#7C7C96] dark:text-[#A3A3B8] mt-1.5 font-mono">
              <span>GSTIN: <strong>{gstNumber}</strong></span>
              <span>•</span>
              <span>D.L. No: <strong>{dlNumber}</strong></span>
              <span>•</span>
              <span>Tel: <strong>{phone}</strong></span>
            </div>
            <div className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#7866F5]/10 text-[#7866F5]">
              RETAIL PHARMACY CASH MEMO / TAX INVOICE
            </div>
          </div>

          {/* Invoice & Customer Meta Grid */}
          <div className="grid grid-cols-2 gap-4 py-3 border-b border-dashed border-[#E8E8F1] dark:border-[#30313D] text-xs">
            <div>
              <p><span className="text-[#7C7C96]">Invoice No:</span> <strong className="font-mono text-[#7866F5]">{invoice.billNumber}</strong></p>
              <p className="mt-1"><span className="text-[#7C7C96]">Date & Time:</span> <strong>{dateFormatted}</strong></p>
              <p className="mt-1"><span className="text-[#7C7C96]">Billed By:</span> <strong>{invoice.staffName}</strong></p>
            </div>
            <div className="text-right">
              <p><span className="text-[#7C7C96]">Customer:</span> <strong>{invoice.customerName}</strong></p>
              <p className="mt-1"><span className="text-[#7C7C96]">Contact:</span> <strong>{invoice.customerPhone}</strong></p>
              <p className="mt-1 flex items-center justify-end gap-1 text-[#10B981]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{invoice.prescriptionVerified ? 'Prescription Verified' : 'OTC Clearance'}</span>
              </p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E8E8F1] dark:border-[#30313D] text-[#7C7C96] font-semibold">
                  <th className="py-2">Item Description</th>
                  <th className="py-2">Batch</th>
                  <th className="py-2">Exp</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">MRP</th>
                  <th className="py-2 text-right">Rate</th>
                  <th className="py-2 text-right">Disc%</th>
                  <th className="py-2 text-right">GST%</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8F1]/60 dark:divide-[#30313D]/60 font-mono text-[11px]">
                {invoice.items.map((it, idx) => (
                  <tr key={idx} className="hover:bg-[#F7F7FC]/50 dark:hover:bg-[#1B1C25]/50">
                    <td className="py-2 font-sans font-medium text-[#25253A] dark:text-[#F2F2F7]">
                      {it.productName}
                      <span className="block text-[10px] text-[#7C7C96] font-mono">{it.sku}</span>
                    </td>
                    <td className="py-2 text-[#7C7C96]">{it.batchNumber || 'BTH-2026'}</td>
                    <td className="py-2 text-[#7C7C96]">{it.expiryDate?.substring(0, 7) || '2028-12'}</td>
                    <td className="py-2 text-center font-bold">{it.quantity}</td>
                    <td className="py-2 text-right text-[#7C7C96]">₹{it.mrp.toFixed(2)}</td>
                    <td className="py-2 text-right">₹{it.unitPrice.toFixed(2)}</td>
                    <td className="py-2 text-right text-[#10B981]">{it.discountPercent}%</td>
                    <td className="py-2 text-right">{it.gstRate}%</td>
                    <td className="py-2 text-right font-bold text-[#25253A] dark:text-[#F2F2F7]">
                      ₹{it.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Financial Totals */}
          <div className="mt-4 pt-3 border-t border-dashed border-[#E8E8F1] dark:border-[#30313D] grid grid-cols-2 gap-4 text-xs">
            {/* Left: GST Summary */}
            <div className="bg-[#F7F7FC] dark:bg-[#1B1C25] p-3 rounded-lg border border-[#E8E8F1] dark:border-[#30313D] text-[11px] text-[#7C7C96]">
              <p className="font-semibold text-[#25253A] dark:text-[#F2F2F7] mb-1">GST Breakdown</p>
              <div className="flex justify-between py-0.5">
                <span>CGST (6%):</span>
                <span>₹{(invoice.taxAmount / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span>SGST (6%):</span>
                <span>₹{(invoice.taxAmount / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-0.5 font-semibold text-[#25253A] dark:text-[#F2F2F7] border-t border-[#E8E8F1] dark:border-[#30313D] mt-1">
                <span>Total Tax Included:</span>
                <span>₹{invoice.taxAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Right: Balance Calculations */}
            <div className="space-y-1.5 text-right font-mono text-xs">
              <div className="flex justify-between text-[#7C7C96]">
                <span>Items Subtotal:</span>
                <span>₹{invoice.subtotal.toFixed(2)}</span>
              </div>
              {invoice.itemDiscounts > 0 && (
                <div className="flex justify-between text-[#10B981]">
                  <span>Item Discounts:</span>
                  <span>- ₹{invoice.itemDiscounts.toFixed(2)}</span>
                </div>
              )}
              {invoice.cartDiscount > 0 && (
                <div className="flex justify-between text-[#10B981]">
                  <span>Loyalty/Cart Discount:</span>
                  <span>- ₹{invoice.cartDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-[#7866F5] pt-1.5 border-t border-[#E8E8F1] dark:border-[#30313D]">
                <span className="font-sans">Grand Total:</span>
                <span>₹{invoice.grandTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-[#7C7C96] pt-1">
                <span>Payment Mode:</span>
                <span className="font-sans font-bold text-[#25253A] dark:text-[#F2F2F7] uppercase">{invoice.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-[11px] text-[#7C7C96]">
                <span>Amount Received:</span>
                <span>₹{invoice.amountReceived.toFixed(2)}</span>
              </div>
              {invoice.changeReturned > 0 && (
                <div className="flex justify-between text-[11px] text-[#10B981] font-bold">
                  <span>Change Returned:</span>
                  <span>₹{invoice.changeReturned.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Footer Terms */}
          <div className="mt-5 pt-3 border-t border-dashed border-[#E8E8F1] dark:border-[#30313D] text-center text-[10px] text-[#7C7C96]">
            <p className="font-semibold text-[#25253A] dark:text-[#F2F2F7]">
              {settings?.receiptFooter || 'Wishing you vibrant health! Goods once sold can be exchanged within 7 days with this memo.'}
            </p>
            <p className="mt-1 font-mono">Computer Generated Invoice • No Signature Required • Apollo Mediseba POS</p>
          </div>
        </div>
      </div>
    </Modal>
  );
};
