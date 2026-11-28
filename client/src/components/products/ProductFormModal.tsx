import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal.js';
import { Product, Category, Supplier } from '../../types/index.js';
import { api } from '../../services/api.js';
import { Button, SelectDropdown } from '../common/index.js';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
  onSaved: () => void;
  categories: Category[];
  suppliers: Supplier[];
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  onSaved,
  categories,
  suppliers
}) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    genericName: '',
    brand: '',
    category: categories[0]?.name || 'Prescription Medicines',
    subcategory: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60',
    sku: '',
    barcode: '',
    manufacturer: '',
    supplierId: suppliers[0]?.id || 'sup-1',
    purchasePrice: 0,
    sellingPrice: 0,
    mrp: 0,
    discountPercent: 0,
    gstRate: 12,
    stock: 50,
    minStockLevel: 15,
    unit: 'Strip of 10 Tablets',
    batchNumber: 'BTH-2026-01',
    mfgDate: '2026-01-01',
    expiryDate: '2028-12-31',
    requiresPrescription: false,
    status: 'In Stock'
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (productToEdit) {
      setFormData(productToEdit);
    } else {
      setFormData({
        name: '',
        genericName: '',
        brand: '',
        category: categories[0]?.name || 'Prescription Medicines',
        subcategory: '',
        description: '',
        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60',
        sku: `MED-${Date.now().toString().slice(-4)}`,
        barcode: `890${Date.now().toString().slice(-9)}`,
        manufacturer: '',
        supplierId: suppliers[0]?.id || 'sup-1',
        purchasePrice: 100,
        sellingPrice: 125,
        mrp: 145,
        discountPercent: 13.8,
        gstRate: 12,
        stock: 50,
        minStockLevel: 15,
        unit: 'Strip of 10 Tablets',
        batchNumber: `BTH-${Date.now().toString().slice(-4)}`,
        mfgDate: new Date().toISOString().split('T')[0],
        expiryDate: '2028-12-31',
        requiresPrescription: false,
        status: 'In Stock'
      });
    }
  }, [productToEdit, isOpen, categories, suppliers]);

  const handleChange = (field: keyof Product, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // auto calculate discount if sellingPrice & mrp change
      if (field === 'sellingPrice' || field === 'mrp') {
        const mrp = Number(field === 'mrp' ? value : updated.mrp) || 0;
        const sp = Number(field === 'sellingPrice' ? value : updated.sellingPrice) || 0;
        if (mrp > 0 && sp > 0) {
          updated.discountPercent = Number((((mrp - sp) / mrp) * 100).toFixed(1));
        }
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!formData.name || !formData.sellingPrice) {
      setError('Product name and selling price are required.');
      return;
    }

    try {
      setSaving(true);
      if (productToEdit) {
        await api.updateProduct(productToEdit.id, formData);
      } else {
        await api.createProduct(formData);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={productToEdit ? 'Edit Product Details' : 'Add New Medical Supermart Product'}
      subtitle="Complete batch, inventory, tax, and pricing information"
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Product Name */}
          <div>
            <label htmlFor="field-productformmodal-144" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Product Trade Name *
            </label>
            <input id="field-productformmodal-144"
              type="text"
              required
              value={formData.name || ''}
              onChange={e => handleChange('name', e.target.value)}
              placeholder="e.g. Augmentin 625 Duo Tablet"
              className="w-full px-3 py-2 text-xs bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          {/* Generic Chemical Composition */}
          <div>
            <label htmlFor="field-productformmodal-159" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Generic Formula / Salt Composition
            </label>
            <input id="field-productformmodal-159"
              type="text"
              value={formData.genericName || ''}
              onChange={e => handleChange('genericName', e.target.value)}
              placeholder="e.g. Amoxicillin (500mg) + Clavulanic Acid"
              className="w-full px-3 py-2 text-xs bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          {/* Brand & Manufacturer */}
          <div>
            <label htmlFor="field-productformmodal-173" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Brand Name
            </label>
            <input id="field-productformmodal-173"
              type="text"
              value={formData.brand || ''}
              onChange={e => handleChange('brand', e.target.value)}
              placeholder="e.g. GlaxoSmithKline / Cipla"
              className="w-full px-3 py-2 text-xs bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          <div>
            <label htmlFor="field-productformmodal-186" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Manufacturer
            </label>
            <input id="field-productformmodal-186"
              type="text"
              value={formData.manufacturer || ''}
              onChange={e => handleChange('manufacturer', e.target.value)}
              placeholder="e.g. GSK Pharmaceuticals Ltd"
              className="w-full px-3 py-2 text-xs bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          {/* Category & Subcategory */}
          <div>
            <span className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Supermart Category
            </span>
            <SelectDropdown
              className="w-full"
              align="left"
              value={formData.category || (categories[0]?.name || '')}
              onChange={val => handleChange('category', val)}
              searchable={categories.length > 5}
              options={categories.map(c => ({ value: c.name, label: c.name }))}
            />
          </div>

          <div>
            <label htmlFor="field-productformmodal-214" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Subcategory / Therapeutic Class
            </label>
            <input id="field-productformmodal-214"
              type="text"
              value={formData.subcategory || ''}
              onChange={e => handleChange('subcategory', e.target.value)}
              placeholder="e.g. Antibiotics / Diabetes / First Aid"
              className="w-full px-3 py-2 text-xs bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          {/* SKU & Barcode */}
          <div>
            <label htmlFor="field-productformmodal-228" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              SKU Code
            </label>
            <input id="field-productformmodal-228"
              type="text"
              value={formData.sku || ''}
              onChange={e => handleChange('sku', e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          <div>
            <label htmlFor="field-productformmodal-240" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Barcode Number (EAN/UPC)
            </label>
            <input id="field-productformmodal-240"
              type="text"
              value={formData.barcode || ''}
              onChange={e => handleChange('barcode', e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          {/* Pricing Grid */}
          <div>
            <label htmlFor="field-productformmodal-253" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Purchase Cost (₹)
            </label>
            <input id="field-productformmodal-253"
              type="number"
              step="0.01"
              value={formData.purchasePrice || 0}
              onChange={e => handleChange('purchasePrice', Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          <div>
            <label htmlFor="field-productformmodal-266" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Selling Price (₹) *
            </label>
            <input id="field-productformmodal-266"
              type="number"
              step="0.01"
              required
              value={formData.sellingPrice || 0}
              onChange={e => handleChange('sellingPrice', Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono font-bold text-[#7866F5] bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          <div>
            <label htmlFor="field-productformmodal-280" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Maximum Retail Price (MRP ₹)
            </label>
            <input id="field-productformmodal-280"
              type="number"
              step="0.01"
              value={formData.mrp || 0}
              onChange={e => handleChange('mrp', Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              GST Tax Rate (%)
            </span>
            <SelectDropdown
              className="w-full"
              align="left"
              value={String(formData.gstRate ?? 12)}
              onChange={val => handleChange('gstRate', Number(val))}
              options={[
                { value: '0', label: '0% (Tax Exempt)' },
                { value: '5', label: '5% (Essential Drugs)' },
                { value: '12', label: '12% (Standard Formulations)' },
                { value: '18', label: '18% (Devices & Cosmetics)' }
              ]}
            />
          </div>

          {/* Stock & Unit */}
          <div>
            <label htmlFor="field-productformmodal-312" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Stock Quantity
            </label>
            <input id="field-productformmodal-312"
              type="number"
              value={formData.stock || 0}
              onChange={e => handleChange('stock', Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          <div>
            <label htmlFor="field-productformmodal-324" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Min. Reorder Stock Threshold
            </label>
            <input id="field-productformmodal-324"
              type="number"
              value={formData.minStockLevel || 10}
              onChange={e => handleChange('minStockLevel', Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          <div>
            <label htmlFor="field-productformmodal-336" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Unit of Measure
            </label>
            <input id="field-productformmodal-336"
              type="text"
              value={formData.unit || 'Strip of 10 Tablets'}
              onChange={e => handleChange('unit', e.target.value)}
              placeholder="e.g. Strip of 15, Bottle 200ml, Piece, Box"
              className="w-full px-3 py-2 text-xs bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          {/* Batch & Expiry */}
          <div>
            <label htmlFor="field-productformmodal-350" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Batch Number
            </label>
            <input id="field-productformmodal-350"
              type="text"
              value={formData.batchNumber || ''}
              onChange={e => handleChange('batchNumber', e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          <div>
            <label htmlFor="field-productformmodal-362" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
              Expiry Date
            </label>
            <input id="field-productformmodal-362"
              type="date"
              value={formData.expiryDate ? formData.expiryDate.split('T')[0] : ''}
              onChange={e => handleChange('expiryDate', e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
            />
          </div>

          {/* Prescription Requirement Toggle */}
          <div className="flex items-center gap-2 pt-6">
            <input
              type="checkbox"
              id="req-presc"
              checked={formData.requiresPrescription || false}
              onChange={e => handleChange('requiresPrescription', e.target.checked)}
              className="w-4 h-4 rounded text-[#7866F5] focus:ring-[#7866F5]"
            />
            <label htmlFor="req-presc" className="text-xs font-semibold text-[#25253A] dark:text-[#F2F2F7] cursor-pointer">
              Schedule H Drug (Requires Doctor Prescription)
            </label>
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="field-productformmodal-390" className="block text-xs font-semibold mb-1 text-[#25253A] dark:text-[#F2F2F7]">
            Product Clinical Description & Dosage
          </label>
          <textarea id="field-productformmodal-390"
            rows={3}
            value={formData.description || ''}
            onChange={e => handleChange('description', e.target.value)}
            placeholder="Clinical indications, instructions, storage recommendations..."
            className="w-full px-3 py-2 text-xs bg-[#F7F7FC] dark:bg-[#111218] border border-[#E8E8F1] dark:border-[#30313D] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7866F5]/40"
          />
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-[var(--edge)] flex items-center justify-end gap-2.5">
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
            {productToEdit ? 'Save Changes' : 'Create Product'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
