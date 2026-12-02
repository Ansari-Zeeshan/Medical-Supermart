import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  Package,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Layers
} from 'lucide-react';
import { Modal } from '../common/Modal.js';
import {
  Product,
  Category,
  Supplier,
  ProductType,
  ProductVariant,
  PackagingLevel
} from '../../types/index.js';
import { api } from '../../services/api.js';
import { Button, SelectDropdown, SegmentTabs } from '../common/index.js';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
  onSaved: () => void;
  categories: Category[];
  suppliers: Supplier[];
}

const PRODUCT_TYPE_OPTIONS: { value: ProductType; label: string }[] = [
  { value: 'medicine', label: 'Medicine / Pharma' },
  { value: 'daily_essential', label: 'Daily Essentials' },
  { value: 'personal_care', label: 'Personal Care' },
  { value: 'baby_care', label: 'Baby Care' },
  { value: 'healthcare_device', label: 'Healthcare Device' },
  { value: 'other', label: 'Other Retail' }
];

const DOSAGE_FORM_OPTIONS = [
  'Tablet', 'Capsule', 'Syrup', 'Suspension', 'Drops',
  'Injection', 'Cream', 'Ointment', 'Gel', 'Powder', 'Inhaler', 'Other'
].map(v => ({ value: v, label: v }));

const BASE_UNIT_OPTIONS = [
  'Tablet', 'Capsule', 'ml', 'g', 'Piece', 'Sachet', 'Diaper', 'Bottle', 'Tube', 'Pack'
].map(v => ({ value: v, label: v }));

const PACK_TYPE_OPTIONS = [
  'Blister Strip', 'Bottle', 'Box', 'Carton', 'Pack', 'Tube', 'Sachet', 'Jar', 'Pouch'
].map(v => ({ value: v, label: v }));

const SIZE_DIMENSION_OPTIONS = [
  'Newborn (NB)', 'Size XS', 'Size S', 'Size M', 'Size L', 'Size XL', 'Size XXL',
  'Mini / Travel Size', 'Small', 'Regular', 'Medium', 'Large', 'Extra Large',
  'Compact', 'Standard', 'Family / Jumbo', 'Other'
].map(v => ({ value: v, label: v }));

const WEIGHT_VOLUME_OPTIONS = [
  '10g', '15g', '25g', '30g', '40g', '50g', '60g', '75g', '100g', '125g', '150g',
  '200g', '250g', '300g', '400g', '500g', '750g', '1kg',
  '10ml', '15ml', '30ml', '50ml', '100ml', '150ml', '200ml', '250ml', '300ml',
  '400ml', '500ml', '750ml', '1L', '2L', 'Other'
].map(v => ({ value: v, label: v }));

const COLOR_FRAGRANCE_OPTIONS = [
  'Unscented / Fragrance-Free', 'Mild & Gentle', 'Lavender', 'Rose', 'Aloe Vera',
  'Neem & Tulsi', 'Sandalwood', 'Lemon & Citrus', 'Mint / Cool Menthol', 'Jasmine',
  'Chamomile', 'Coconut', 'Shea Butter', 'Cocoa Butter', 'Honey & Milk',
  'Tea Tree', 'Eucalyptus', 'Activated Charcoal', 'Turmeric & Saffron', 'Oatmeal',
  'Vanilla', 'Green Tea', 'Strawberry', 'Peach', 'Ocean Fresh',
  'White Musk', 'Pure White', 'Soft Pink', 'Sky Blue', 'Natural Amber',
  'Other'
].map(v => ({ value: v, label: v }));

const PACK_COUNT_OPTIONS = [
  'Single (1 pc)', 'Pack of 2', 'Pack of 3', 'Pack of 4', 'Pack of 5', 'Pack of 6',
  'Pack of 8', 'Pack of 10', 'Pack of 12', 'Pack of 15', 'Pack of 20', 'Pack of 24',
  'Pack of 30', 'Pack of 40', 'Pack of 50', 'Pack of 64', 'Pack of 72', 'Pack of 80',
  'Pack of 100', 'Other'
].map(v => ({ value: v, label: v }));

interface AttributeDropdownWithOtherProps {
  value: string;
  options: { value: string; label: string }[];
  placeholder: string;
  customPlaceholder: string;
  onChange: (value: string) => void;
  inputClass: string;
}

const AttributeDropdownWithOther: React.FC<AttributeDropdownWithOtherProps> = ({
  value,
  options,
  placeholder,
  customPlaceholder,
  onChange,
  inputClass
}) => {
  const presetValues = options.filter(o => o.value !== 'Other').map(o => o.value);
  const isCustom = Boolean(value && !presetValues.includes(value));
  const [otherSelected, setOtherSelected] = useState(isCustom);

  const dropdownValue = otherSelected || isCustom ? 'Other' : value;

  return (
    <div className="space-y-1.5">
      <SelectDropdown
        className="w-full"
        align="left"
        value={dropdownValue}
        placeholder={placeholder}
        onChange={val => {
          if (val === 'Other') {
            setOtherSelected(true);
            if (presetValues.includes(value)) onChange('');
          } else {
            setOtherSelected(false);
            onChange(val);
          }
        }}
        options={options}
      />
      {(otherSelected || isCustom) && (
        <input
          type="text"
          value={value === 'Other' ? '' : value}
          onChange={e => onChange(e.target.value)}
          placeholder={customPlaceholder}
          className={inputClass}
        />
      )}
    </div>
  );
};

const INDIVISIBLE_BASE_UNITS = new Set(['tablet', 'capsule', 'piece', 'sachet', 'diaper', 'bottle', 'tube', 'pack']);

const DEFAULT_IMG =
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60';

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  onSaved,
  categories,
  suppliers
}) => {
  const [activeStep, setActiveStep] = useState<'basic' | 'packaging' | 'pricing' | 'variants' | 'review'>('basic');
  const [saving, setSaving] = useState(false);
  const [generatingSku, setGeneratingSku] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    genericName: '',
    brand: '',
    category: categories[0]?.name || 'Prescription Medicines',
    subcategory: '',
    productType: 'medicine',
    description: '',
    image: DEFAULT_IMG,
    sku: '',
    barcode: '',
    manufacturer: '',
    supplierId: suppliers[0]?.id || 'sup-1',
    purchasePrice: 100,
    sellingPrice: 125,
    mrp: 145,
    discountPercent: 13.8,
    gstRate: 12,
    stock: 50,
    minStockLevel: 15,
    maxStockLevel: 500,
    reorderQty: 50,
    stockLocation: 'Rack A1',
    unit: 'Strip',
    batchNumber: '',
    mfgDate: '',
    expiryDate: '',
    requiresPrescription: false,
    restrictedSale: false,
    batchTrackingRequired: true,
    expiryTrackingRequired: true,
    status: 'In Stock',
    saleable: true,
    tags: [],
    attributes: {},
    packaging: {
      baseUnit: 'Tablet',
      packType: 'Blister Strip',
      packSize: 10,
      packUnit: 'Strip',
      levels: [{ unitName: 'Strip', containsQty: 10, childUnitName: 'Tablet', baseUnitMultiplier: 10 }]
    },
    sellingPolicy: {
      policy: 'full_pack_only',
      allowedUnits: ['Strip'],
      minSellingQty: 1,
      qtyIncrement: 1,
      allowFractional: false,
      unitPrices: {}
    },
    taxConfig: {
      hsnCode: '3004',
      gstRate: 12,
      taxInclusive: true,
      taxExempt: false
    },
    returnPolicy: {
      returnable: true,
      returnWindowDays: 7,
      notes: 'Unopened original packaging only'
    },
    variants: []
  });

  const [variantsEnabled, setVariantsEnabled] = useState(false);
  const [tagsInput, setTagsInput] = useState('');

  // Hydrate form when opening for Create vs Edit
  useEffect(() => {
    if (!isOpen) return;
    setActiveStep('basic');
    setError(null);

    if (productToEdit) {
      const cat = categories.find(c => c.name.toLowerCase() === productToEdit.category.toLowerCase());
      const pType = productToEdit.productType || cat?.productType || 'medicine';
      setFormData({
        ...productToEdit,
        productType: pType,
        attributes: productToEdit.attributes || {},
        packaging: productToEdit.packaging || {
          baseUnit: pType === 'medicine' ? 'Tablet' : 'Piece',
          packType: 'Pack',
          packSize: 1,
          packUnit: productToEdit.unit || 'Piece',
          levels: []
        },
        sellingPolicy: productToEdit.sellingPolicy || {
          policy: 'full_pack_only',
          allowedUnits: [productToEdit.unit || 'Piece'],
          minSellingQty: 1,
          qtyIncrement: 1,
          allowFractional: false,
          unitPrices: {}
        },
        taxConfig: productToEdit.taxConfig || {
          hsnCode: pType === 'medicine' ? '3004' : '',
          gstRate: productToEdit.gstRate ?? 12,
          taxInclusive: true,
          taxExempt: false
        },
        returnPolicy: productToEdit.returnPolicy || {
          returnable: pType !== 'medicine',
          returnWindowDays: 7,
          notes: ''
        },
        batchTrackingRequired: productToEdit.batchTrackingRequired ?? pType === 'medicine',
        expiryTrackingRequired: productToEdit.expiryTrackingRequired ?? pType === 'medicine'
      });
      setVariantsEnabled((productToEdit.variants?.length || 0) > 0);
      setTagsInput((productToEdit.tags || []).join(', '));
    } else {
      const defaultCat = categories[0];
      const defaultType = defaultCat?.productType || 'medicine';
      const today = new Date().toISOString().split('T')[0];
      setFormData({
        name: '',
        genericName: '',
        brand: '',
        category: defaultCat?.name || 'Prescription Medicines',
        subcategory: '',
        productType: defaultType,
        description: '',
        image: DEFAULT_IMG,
        sku: `MED-${Date.now().toString().slice(-5)}`,
        barcode: `890${Date.now().toString().slice(-10)}`,
        manufacturer: '',
        supplierId: suppliers[0]?.id || 'sup-1',
        purchasePrice: 80,
        sellingPrice: 108,
        mrp: 120,
        discountPercent: 10,
        gstRate: 12,
        stock: 100,
        minStockLevel: 15,
        maxStockLevel: 500,
        reorderQty: 50,
        stockLocation: 'Rack A1',
        unit: defaultType === 'medicine' ? 'Strip' : 'Piece',
        batchNumber: `BTH-${Date.now().toString().slice(-4)}`,
        mfgDate: today,
        expiryDate: '2028-12-31',
        requiresPrescription: false,
        restrictedSale: false,
        batchTrackingRequired: defaultCat?.requiresBatchTracking ?? defaultType === 'medicine',
        expiryTrackingRequired: defaultCat?.requiresExpiryTracking ?? defaultType === 'medicine',
        status: 'In Stock',
        saleable: true,
        tags: [],
        attributes: { dosageForm: 'Tablet', strength: '' },
        packaging: {
          baseUnit: defaultType === 'medicine' ? 'Tablet' : 'Piece',
          packType: defaultType === 'medicine' ? 'Blister Strip' : 'Pack',
          packSize: defaultType === 'medicine' ? 10 : 1,
          packUnit: defaultType === 'medicine' ? 'Strip' : 'Pack',
          levels:
            defaultType === 'medicine'
              ? [{ unitName: 'Strip', containsQty: 10, childUnitName: 'Tablet', baseUnitMultiplier: 10 }]
              : []
        },
        sellingPolicy: {
          policy: 'full_pack_only',
          allowedUnits: [defaultType === 'medicine' ? 'Strip' : 'Pack'],
          minSellingQty: 1,
          qtyIncrement: 1,
          allowFractional: false,
          unitPrices: {}
        },
        taxConfig: {
          hsnCode: defaultType === 'medicine' ? '3004' : '',
          gstRate: 12,
          taxInclusive: true,
          taxExempt: false
        },
        returnPolicy: {
          returnable: true,
          returnWindowDays: 7,
          notes: ''
        },
        variants: []
      });
      setVariantsEnabled(false);
      setTagsInput('');
    }
  }, [productToEdit, isOpen, categories, suppliers]);

  const selectedCategoryObj = useMemo(
    () => categories.find(c => c.name.toLowerCase() === (formData.category || '').toLowerCase()),
    [categories, formData.category]
  );

  const subcategories = useMemo(() => {
    if (!selectedCategoryObj) return [];
    return categories.filter(c => c.parentId === selectedCategoryObj.id);
  }, [categories, selectedCategoryObj]);

  const topLevelCategories = useMemo(
    () => categories.filter(c => !c.parentId),
    [categories]
  );

  const productType = formData.productType || 'medicine';
  const isMedicine = productType === 'medicine';

  const handleFieldChange = (field: keyof Product, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'sellingPrice' || field === 'mrp') {
        const mrp = Number(field === 'mrp' ? value : updated.mrp) || 0;
        const sp = Number(field === 'sellingPrice' ? value : updated.sellingPrice) || 0;
        if (mrp > 0 && sp > 0) {
          updated.discountPercent = Number((((mrp - sp) / mrp) * 100).toFixed(2));
        }
      }
      return updated;
    });
  };

  const handleCategoryChange = (catName: string) => {
    const cat = categories.find(c => c.name === catName);
    const nextType = cat?.productType || formData.productType || 'other';
    const nextBatch = cat?.requiresBatchTracking ?? nextType === 'medicine';
    const nextExpiry = cat?.requiresExpiryTracking ?? nextType === 'medicine';
    setFormData(prev => ({
      ...prev,
      category: catName,
      subcategory: '',
      productType: nextType,
      batchTrackingRequired: nextBatch,
      expiryTrackingRequired: nextExpiry
    }));
  };

  const handleAttributeChange = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      attributes: { ...(prev.attributes || {}), [key]: value }
    }));
  };

  const handleGenerateSku = async () => {
    try {
      setGeneratingSku(true);
      const prefix = productType.slice(0, 3).toUpperCase();
      const res = await api.generateSku(prefix);
      if (res?.sku) handleFieldChange('sku', res.sku);
    } catch {
      handleFieldChange('sku', `${productType.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-5)}`);
    } finally {
      setGeneratingSku(false);
    }
  };

  // Packaging helpers
  const packaging = formData.packaging!;
  const availableUnitsList = useMemo(() => {
    const list = [packaging.baseUnit];
    if (packaging.packUnit && !list.includes(packaging.packUnit)) list.push(packaging.packUnit);
    for (const lvl of packaging.levels || []) {
      if (lvl.unitName && !list.includes(lvl.unitName)) list.push(lvl.unitName);
    }
    return list.filter(Boolean);
  }, [packaging]);

  const recomputePackagingLevels = (levels: PackagingLevel[], baseUnit: string): PackagingLevel[] => {
    const result: PackagingLevel[] = [];
    for (let i = 0; i < levels.length; i++) {
      const lvl = levels[i];
      const child = i === 0 ? baseUnit : result[i - 1].unitName;
      const childMult = i === 0 ? 1 : result[i - 1].baseUnitMultiplier;
      const qty = Math.max(1, Number(lvl.containsQty) || 1);
      result.push({
        unitName: lvl.unitName,
        containsQty: qty,
        childUnitName: child,
        baseUnitMultiplier: qty * childMult
      });
    }
    return result;
  };

  const handleAddPackagingLevel = () => {
    const levels = packaging.levels || [];
    const child = levels.length === 0 ? packaging.baseUnit : levels[levels.length - 1].unitName;
    const nextName = levels.length === 0 ? 'Strip' : levels.length === 1 ? 'Carton' : `Box ${levels.length + 1}`;
    const updatedLevels = recomputePackagingLevels(
      [...levels, { unitName: nextName, containsQty: 10, childUnitName: child, baseUnitMultiplier: 10 }],
      packaging.baseUnit
    );
    setFormData(prev => ({
      ...prev,
      packaging: { ...prev.packaging!, levels: updatedLevels }
    }));
  };

  // Derived unit prices preview (in integer paise)
  const derivedUnitPricesPreview = useMemo(() => {
    const spPaise = Math.round((Number(formData.sellingPrice) || 0) * 100);
    const packSize = Math.max(1, Number(packaging.packSize) || 1);
    const perBasePaise = Math.round(spPaise / packSize);
    const map: Record<string, number> = {};
    for (const u of availableUnitsList) {
      if (u === packaging.packUnit) map[u] = spPaise / 100;
      else if (u === packaging.baseUnit) map[u] = perBasePaise / 100;
      else {
        const lvl = (packaging.levels || []).find(l => l.unitName === u);
        map[u] = (perBasePaise * (lvl?.baseUnitMultiplier || 1)) / 100;
      }
    }
    return map;
  }, [formData.sellingPrice, packaging, availableUnitsList]);

  // Variant helpers
  const handleAddVariant = () => {
    const idx = (formData.variants?.length || 0) + 1;
    const baseSku = formData.sku || 'PRD';
    const newVar: ProductVariant = {
      id: `var-${Date.now()}-${idx}`,
      name: `Variant ${idx}`,
      packSize: '',
      sku: `${baseSku}-V${idx}`,
      barcode: `890${Date.now().toString().slice(-9)}${idx}`,
      mrp: Number(formData.mrp) || 100,
      sellingPrice: Number(formData.sellingPrice) || 90,
      purchaseCost: Number(formData.purchasePrice) || 70,
      stock: 25,
      reorderThreshold: 10,
      status: 'Active',
      isDefault: idx === 1
    };
    setFormData(prev => ({ ...prev, variants: [...(prev.variants || []), newVar] }));
  };

  const updateVariant = (id: string, patch: Partial<ProductVariant>) => {
    setFormData(prev => ({
      ...prev,
      variants: (prev.variants || []).map(v => (v.id === id ? { ...v, ...patch } : v))
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.name?.trim()) {
      setError('Product name is required.');
      setActiveStep('basic');
      return;
    }
    if (!formData.sellingPrice || Number(formData.sellingPrice) <= 0) {
      setError('Selling price must be greater than 0.');
      setActiveStep('pricing');
      return;
    }
    if (Number(formData.mrp) > 0 && Number(formData.sellingPrice) > Number(formData.mrp)) {
      setError('Selling price cannot exceed MRP.');
      setActiveStep('pricing');
      return;
    }

    const payload: Partial<Product> = {
      ...formData,
      tags: tagsInput
        .split(',')
        .map(t => t.trim())
        .filter(Boolean),
      unit: formData.packaging?.packUnit || formData.packaging?.baseUnit || formData.unit || 'Piece',
      gstRate: Number(formData.taxConfig?.gstRate ?? formData.gstRate ?? 12),
      variants: variantsEnabled ? formData.variants || [] : []
    };

    try {
      setSaving(true);
      if (productToEdit) {
        await api.updateProduct(productToEdit.id, payload);
      } else {
        await api.createProduct(payload);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full h-10 px-3 text-xs bg-[var(--card-solid)] border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#F4C24A] transition-colors';
  const labelClass = 'block text-[11px] font-bold text-[var(--muted)] uppercase tracking-wider mb-1';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={productToEdit ? `Configure Product: ${productToEdit.name}` : 'Add Configurable Product'}
      subtitle="Category-aware catalog configurator • Packaging, Selling Rules, Variants & Tax"
      icon={<Package className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
      maxWidth="4xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-[var(--ink)]">
        {/* Step Navigation */}
        <div className="overflow-x-auto pb-1">
          <SegmentTabs
            activeTab={activeStep}
            onChange={val => setActiveStep(val as any)}
            tabs={[
              { key: 'basic', label: '1. Basic & Category' },
              { key: 'packaging', label: '2. Packaging & Rules' },
              { key: 'pricing', label: '3. Pricing & Tax' },
              { key: 'variants', label: '4. Variants & Stock' },
              { key: 'review', label: '5. Supplier & Summary' }
            ]}
          />
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* SECTION 1: BASIC & CATEGORY ATTRIBUTES */}
        {activeStep === 'basic' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Product Type *</label>
                <SelectDropdown
                  className="w-full"
                  align="left"
                  value={productType}
                  onChange={val => {
                    const next = val as ProductType;
                    setFormData(prev => ({
                      ...prev,
                      productType: next,
                      batchTrackingRequired: next === 'medicine',
                      expiryTrackingRequired: next === 'medicine'
                    }));
                  }}
                  options={PRODUCT_TYPE_OPTIONS}
                />
              </div>

              <div>
                <label className={labelClass}>Category *</label>
                <SelectDropdown
                  className="w-full"
                  align="left"
                  value={formData.category || ''}
                  onChange={handleCategoryChange}
                  options={(topLevelCategories.length > 0 ? topLevelCategories : categories).map(c => ({
                    value: c.name,
                    label: c.name
                  }))}
                />
              </div>

              <div>
                <label className={labelClass}>Subcategory</label>
                {subcategories.length > 0 ? (
                  <SelectDropdown
                    className="w-full"
                    align="left"
                    value={formData.subcategory || ''}
                    onChange={val => handleFieldChange('subcategory', val)}
                    options={[
                      { value: '', label: 'None' },
                      ...subcategories.map(s => ({ value: s.name, label: s.name }))
                    ]}
                  />
                ) : (
                  <input
                    type="text"
                    value={formData.subcategory || ''}
                    onChange={e => handleFieldChange('subcategory', e.target.value)}
                    placeholder={isMedicine ? 'e.g. Tablets, OTC, Syrup' : 'e.g. Soap, Shampoo, Diapers'}
                    className={inputClass}
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>{isMedicine ? 'Medicine / Product Name *' : 'Product Name *'}</label>
                <input
                  type="text"
                  required
                  value={formData.name || ''}
                  onChange={e => handleFieldChange('name', e.target.value)}
                  placeholder={isMedicine ? 'e.g. Dolo 650mg Tablet' : 'e.g. Dove Cream Beauty Bar'}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Brand *</label>
                <input
                  type="text"
                  value={formData.brand || ''}
                  onChange={e => handleFieldChange('brand', e.target.value)}
                  placeholder={isMedicine ? 'e.g. Micro Labs' : 'e.g. Dove / Pampers'}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {isMedicine && (
                <div>
                  <label className={labelClass}>Generic / Salt Name</label>
                  <input
                    type="text"
                    value={formData.genericName || ''}
                    onChange={e => handleFieldChange('genericName', e.target.value)}
                    placeholder="e.g. Paracetamol IP"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label className={labelClass}>SKU (Unique) *</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={formData.sku || ''}
                    onChange={e => handleFieldChange('sku', e.target.value)}
                    placeholder="MED-10042"
                    className={`${inputClass} font-mono`}
                  />
                  <button
                    type="button"
                    onClick={handleGenerateSku}
                    disabled={generatingSku}
                    className="px-2.5 h-10 rounded-xl bg-[#F4C24A]/20 hover:bg-[#F4C24A] text-[#86600A] hover:text-[#1F1F24] border border-[#F4C24A]/40 text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                    title="Generate unique SKU"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto</span>
                  </button>
                </div>
              </div>

              <div>
                <label className={labelClass}>Barcode (EAN/UPC)</label>
                <input
                  type="text"
                  value={formData.barcode || ''}
                  onChange={e => handleFieldChange('barcode', e.target.value)}
                  placeholder="8901234567890"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            {/* Category-Specific Dynamic Attributes */}
            {isMedicine ? (
              <div className="p-3.5 rounded-2xl border border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] space-y-3">
                <p className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#F4C24A]" />
                  <span>Medicine Specifications &amp; Legal Classification</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelClass}>Strength (Attribute)</label>
                    <input
                      type="text"
                      value={(formData.attributes?.strength as string) || ''}
                      onChange={e => handleAttributeChange('strength', e.target.value)}
                      placeholder="e.g. 500mg, 100mg/5ml"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Dosage Form</label>
                    <SelectDropdown
                      className="w-full"
                      align="left"
                      value={(formData.attributes?.dosageForm as string) || 'Tablet'}
                      onChange={val => handleAttributeChange('dosageForm', val)}
                      options={DOSAGE_FORM_OPTIONS}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Manufacturer</label>
                    <input
                      type="text"
                      value={formData.manufacturer || ''}
                      onChange={e => handleFieldChange('manufacturer', e.target.value)}
                      placeholder="e.g. Sun Pharma"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Composition</label>
                    <input
                      type="text"
                      value={(formData.attributes?.composition as string) || ''}
                      onChange={e => handleAttributeChange('composition', e.target.value)}
                      placeholder="Active ingredients & excipients"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Storage Instructions</label>
                    <input
                      type="text"
                      value={formData.storage || ''}
                      onChange={e => handleFieldChange('storage', e.target.value)}
                      placeholder="e.g. Store below 25°C / 2°C–8°C Cold Chain"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--edge)] bg-[var(--card-solid)] cursor-pointer">
                    <span className="text-xs font-semibold">Prescription Required (Schedule H / Rx)</span>
                    <input
                      type="checkbox"
                      checked={Boolean(formData.requiresPrescription)}
                      onChange={e => handleFieldChange('requiresPrescription', e.target.checked)}
                      className="w-4 h-4 accent-[#F4C24A]"
                    />
                  </label>
                  <label className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--edge)] bg-[var(--card-solid)] cursor-pointer">
                    <span className="text-xs font-semibold">Restricted Sale Classification</span>
                    <input
                      type="checkbox"
                      checked={Boolean(formData.restrictedSale)}
                      onChange={e => handleFieldChange('restrictedSale', e.target.checked)}
                      className="w-4 h-4 accent-[#F4C24A]"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl border border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] space-y-3">
                <p className="text-xs font-bold text-[var(--ink)]">
                  Consumer &amp; Category Attributes
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className={labelClass}>Size / Dimension</label>
                    <AttributeDropdownWithOther
                      value={(formData.attributes?.size as string) || ''}
                      options={SIZE_DIMENSION_OPTIONS}
                      placeholder="Select size..."
                      customPlaceholder="Enter custom size..."
                      onChange={val => handleAttributeChange('size', val)}
                      inputClass={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Weight / Volume</label>
                    <AttributeDropdownWithOther
                      value={(formData.attributes?.weightOrVolume as string) || ''}
                      options={WEIGHT_VOLUME_OPTIONS}
                      placeholder="Select weight/vol..."
                      customPlaceholder="Enter custom weight/vol..."
                      onChange={val => handleAttributeChange('weightOrVolume', val)}
                      inputClass={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Color / Fragrance</label>
                    <AttributeDropdownWithOther
                      value={(formData.attributes?.colorOrFlavor as string) || ''}
                      options={COLOR_FRAGRANCE_OPTIONS}
                      placeholder="Select fragrance/color..."
                      customPlaceholder="Enter custom color/fragrance..."
                      onChange={val => handleAttributeChange('colorOrFlavor', val)}
                      inputClass={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Pack Count</label>
                    <AttributeDropdownWithOther
                      value={(formData.attributes?.packCount as string) || ''}
                      options={PACK_COUNT_OPTIONS}
                      placeholder="Select pack count..."
                      customPlaceholder="Enter custom pack count..."
                      onChange={val => handleAttributeChange('packCount', val)}
                      inputClass={inputClass}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Custom Category-Defined Attributes */}
            {(selectedCategoryObj?.attributeDefinitions?.length || 0) > 0 && (
              <div className="p-3.5 rounded-2xl border border-[#F4C24A]/30 bg-[#F4C24A]/5 space-y-2.5">
                <p className="text-xs font-bold text-[var(--ink)]">
                  Custom Attributes for {selectedCategoryObj?.name}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {selectedCategoryObj!.attributeDefinitions!.map(attr => (
                    <div key={attr.key}>
                      <label className={labelClass}>
                        {attr.label} {attr.unit ? `(${attr.unit})` : ''}
                      </label>
                      {attr.type === 'select' ? (
                        <SelectDropdown
                          className="w-full"
                          align="left"
                          value={String(formData.attributes?.[attr.key] || '')}
                          onChange={val => handleAttributeChange(attr.key, val)}
                          options={(attr.options || []).map(o => ({ value: o, label: o }))}
                        />
                      ) : attr.type === 'boolean' ? (
                        <label className="flex items-center justify-between h-10 px-3 rounded-xl border border-[var(--edge)] bg-[var(--card-solid)] cursor-pointer">
                          <span className="text-xs">{attr.label}</span>
                          <input
                            type="checkbox"
                            checked={Boolean(formData.attributes?.[attr.key])}
                            onChange={e => handleAttributeChange(attr.key, e.target.checked)}
                            className="w-4 h-4 accent-[#F4C24A]"
                          />
                        </label>
                      ) : (
                        <input
                          type={attr.type === 'number' ? 'number' : 'text'}
                          value={String(formData.attributes?.[attr.key] ?? '')}
                          onChange={e => handleAttributeChange(attr.key, e.target.value)}
                          className={inputClass}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Tags (comma-separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={e => setTagsInput(e.target.value)}
                  placeholder="fever, pain-relief, otc"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <input
                  type="text"
                  value={formData.description || ''}
                  onChange={e => handleFieldChange('description', e.target.value)}
                  placeholder="Short product description for catalog & POS"
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION 2: PACKAGING HIERARCHY & SELLING POLICY */}
        {activeStep === 'packaging' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Base Unit (Inventory) *</label>
                <SelectDropdown
                  className="w-full"
                  align="left"
                  value={packaging.baseUnit}
                  onChange={val => {
                    const updatedLevels = recomputePackagingLevels(packaging.levels || [], val);
                    setFormData(prev => ({
                      ...prev,
                      packaging: { ...prev.packaging!, baseUnit: val, levels: updatedLevels },
                      sellingPolicy: {
                        ...prev.sellingPolicy!,
                        allowFractional: INDIVISIBLE_BASE_UNITS.has(val.toLowerCase())
                          ? false
                          : prev.sellingPolicy!.allowFractional
                      }
                    }));
                  }}
                  options={BASE_UNIT_OPTIONS}
                />
              </div>

              <div>
                <label className={labelClass}>Pack Type</label>
                <SelectDropdown
                  className="w-full"
                  align="left"
                  value={packaging.packType || 'Pack'}
                  onChange={val =>
                    setFormData(prev => ({
                      ...prev,
                      packaging: { ...prev.packaging!, packType: val }
                    }))
                  }
                  options={PACK_TYPE_OPTIONS}
                />
              </div>

              <div>
                <label className={labelClass}>Primary Pack Unit</label>
                <input
                  type="text"
                  value={packaging.packUnit || ''}
                  onChange={e =>
                    setFormData(prev => ({
                      ...prev,
                      packaging: { ...prev.packaging!, packUnit: e.target.value }
                    }))
                  }
                  placeholder="e.g. Strip, Bottle, Pack"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Base Units / Pack</label>
                <input
                  type="number"
                  min={1}
                  value={packaging.packSize ?? 1}
                  onChange={e =>
                    setFormData(prev => ({
                      ...prev,
                      packaging: { ...prev.packaging!, packSize: Math.max(1, Number(e.target.value) || 1) }
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            {/* Multi-Level Packaging Hierarchy */}
            <div className="p-3.5 rounded-2xl border border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[var(--ink)]">Packaging Conversion Hierarchy</p>
                  <p className="text-[11px] text-[var(--muted)]">
                    Define how larger packs convert into base units (e.g. 1 Carton = 10 Strips = 120 Tablets)
                  </p>
                </div>
                <Button type="button" variant="secondary" size="sm" icon={<Plus className="w-3.5 h-3.5" />} onClick={handleAddPackagingLevel}>
                  Add Level
                </Button>
              </div>

              {(packaging.levels || []).map((lvl, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-4">
                    <input
                      type="text"
                      value={lvl.unitName}
                      onChange={e => {
                        const next = [...(packaging.levels || [])];
                        next[idx] = { ...next[idx], unitName: e.target.value };
                        setFormData(prev => ({
                          ...prev,
                          packaging: {
                            ...prev.packaging!,
                            levels: recomputePackagingLevels(next, packaging.baseUnit)
                          }
                        }));
                      }}
                      placeholder="Unit (e.g. Carton)"
                      className={inputClass}
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min={1}
                      value={lvl.containsQty}
                      onChange={e => {
                        const next = [...(packaging.levels || [])];
                        next[idx] = { ...next[idx], containsQty: Math.max(1, Number(e.target.value) || 1) };
                        setFormData(prev => ({
                          ...prev,
                          packaging: {
                            ...prev.packaging!,
                            levels: recomputePackagingLevels(next, packaging.baseUnit)
                          }
                        }));
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div className="col-span-4 text-[11px] font-mono text-[var(--muted)]">
                    {lvl.childUnitName} (= {lvl.baseUnitMultiplier} {packaging.baseUnit})
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const next = (packaging.levels || []).filter((_, i) => i !== idx);
                        setFormData(prev => ({
                          ...prev,
                          packaging: {
                            ...prev.packaging!,
                            levels: recomputePackagingLevels(next, packaging.baseUnit)
                          }
                        }));
                      }}
                      className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Selling Policy */}
            <div className="p-3.5 rounded-2xl border border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] space-y-3">
              <p className="text-xs font-bold text-[var(--ink)]">POS Selling Policy (Server-Enforced)</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'full_pack_only', title: 'Full Pack Only', desc: 'Must buy whole configured pack' },
                  { id: 'partial_allowed', title: 'Partial Selling Allowed', desc: 'Sell loose smaller units (e.g. tablets)' },
                  { id: 'multiple_units', title: 'Multiple Pack Units', desc: 'Sell in selected pack tiers' }
                ].map(opt => {
                  const selected = formData.sellingPolicy?.policy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setFormData(prev => ({
                          ...prev,
                          sellingPolicy: {
                            ...prev.sellingPolicy!,
                            policy: opt.id as any,
                            allowedUnits:
                              opt.id === 'full_pack_only'
                                ? [packaging.packUnit || packaging.baseUnit]
                                : opt.id === 'partial_allowed'
                                  ? Array.from(new Set([packaging.baseUnit, packaging.packUnit || packaging.baseUnit]))
                                  : availableUnitsList
                          }
                        }))
                      }
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#F4C24A] bg-[#F4C24A]/15'
                          : 'border-[var(--edge)] bg-[var(--card-solid)]'
                      }`}
                    >
                      <p className="text-xs font-bold text-[var(--ink)]">{opt.title}</p>
                      <p className="text-[10px] text-[var(--muted)] mt-0.5">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Minimum Selling Qty</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.sellingPolicy?.minSellingQty ?? 1}
                    onChange={e =>
                      setFormData(prev => ({
                        ...prev,
                        sellingPolicy: {
                          ...prev.sellingPolicy!,
                          minSellingQty: Math.max(1, Number(e.target.value) || 1)
                        }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Quantity Increment</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.sellingPolicy?.qtyIncrement ?? 1}
                    onChange={e =>
                      setFormData(prev => ({
                        ...prev,
                        sellingPolicy: {
                          ...prev.sellingPolicy!,
                          qtyIncrement: Math.max(1, Number(e.target.value) || 1)
                        }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div className="flex items-end">
                  <label className="w-full flex items-center justify-between h-10 px-3 rounded-xl border border-[var(--edge)] bg-[var(--card-solid)] cursor-pointer">
                    <span className="text-xs font-semibold">Allow Fractional Qty</span>
                    <input
                      type="checkbox"
                      disabled={INDIVISIBLE_BASE_UNITS.has(packaging.baseUnit.toLowerCase())}
                      checked={Boolean(formData.sellingPolicy?.allowFractional)}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          sellingPolicy: { ...prev.sellingPolicy!, allowFractional: e.target.checked }
                        }))
                      }
                      className="w-4 h-4 accent-[#F4C24A]"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className={labelClass}>Allowed Selling Units at POS</label>
                <div className="flex flex-wrap gap-2">
                  {availableUnitsList.map(unitName => {
                    const checked = formData.sellingPolicy?.allowedUnits?.includes(unitName);
                    return (
                      <label
                        key={unitName}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                          checked
                            ? 'border-[#F4C24A] bg-[#F4C24A]/15 text-[var(--ink)]'
                            : 'border-[var(--edge)] bg-[var(--card-solid)] text-[var(--muted)]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(checked)}
                          onChange={e => {
                            const current = formData.sellingPolicy?.allowedUnits || [];
                            const next = e.target.checked
                              ? Array.from(new Set([...current, unitName]))
                              : current.filter(u => u !== unitName);
                            setFormData(prev => ({
                              ...prev,
                              sellingPolicy: { ...prev.sellingPolicy!, allowedUnits: next }
                            }));
                          }}
                          className="accent-[#F4C24A]"
                        />
                        <span>{unitName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 3: PRICING & TAX */}
        {activeStep === 'pricing' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Purchase Cost (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={formData.purchasePrice ?? 0}
                  onChange={e => handleFieldChange('purchasePrice', Number(e.target.value) || 0)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Pack MRP (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={formData.mrp ?? 0}
                  onChange={e => handleFieldChange('mrp', Number(e.target.value) || 0)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Pack Selling Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min={0.01}
                  required
                  value={formData.sellingPrice ?? 0}
                  onChange={e => handleFieldChange('sellingPrice', Number(e.target.value) || 0)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Discount (%)</label>
                <input
                  type="number"
                  step="0.1"
                  readOnly
                  value={formData.discountPercent ?? 0}
                  className={`${inputClass} opacity-80 font-mono`}
                />
              </div>
            </div>

            {/* Derived Unit Price Preview */}
            <div className="p-3.5 rounded-2xl border border-[#F4C24A]/30 bg-[#F4C24A]/10 space-y-2">
              <p className="text-xs font-bold text-[var(--ink)]">
                Auto-Derived Selling Unit Prices (Paise-Precision)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(formData.sellingPolicy?.allowedUnits || []).map(unitName => (
                  <div key={unitName} className="p-2.5 rounded-xl bg-[var(--card-solid)] border border-[var(--edge)]">
                    <span className="text-[10px] font-bold uppercase text-[var(--muted)] block">{unitName}</span>
                    <span className="text-sm font-black font-mono text-[var(--ink)]">
                      ₹{(derivedUnitPricesPreview[unitName] ?? Number(formData.sellingPrice || 0)).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tax & Compliance */}
            <div className="p-3.5 rounded-2xl border border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] space-y-3">
              <p className="text-xs font-bold text-[var(--ink)]">GST &amp; HSN Tax Configuration</p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className={labelClass}>HSN Code</label>
                  <input
                    type="text"
                    value={formData.taxConfig?.hsnCode || ''}
                    onChange={e =>
                      setFormData(prev => ({
                        ...prev,
                        taxConfig: { ...prev.taxConfig!, hsnCode: e.target.value }
                      }))
                    }
                    placeholder="e.g. 3004"
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>GST Rate (%)</label>
                  <SelectDropdown
                    className="w-full"
                    align="left"
                    value={String(formData.taxConfig?.gstRate ?? formData.gstRate ?? 12)}
                    onChange={val => {
                      const rate = Number(val);
                      setFormData(prev => ({
                        ...prev,
                        gstRate: rate,
                        taxConfig: { ...prev.taxConfig!, gstRate: rate }
                      }));
                    }}
                    options={[
                      { value: '0', label: '0% (Exempt)' },
                      { value: '5', label: '5% GST' },
                      { value: '12', label: '12% GST' },
                      { value: '18', label: '18% GST' },
                      { value: '28', label: '28% GST' }
                    ]}
                  />
                </div>
                <div className="flex items-end">
                  <label className="w-full flex items-center justify-between h-10 px-3 rounded-xl border border-[var(--edge)] bg-[var(--card-solid)] cursor-pointer">
                    <span className="text-xs font-semibold">Tax Inclusive</span>
                    <input
                      type="checkbox"
                      checked={formData.taxConfig?.taxInclusive ?? true}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          taxConfig: { ...prev.taxConfig!, taxInclusive: e.target.checked }
                        }))
                      }
                      className="w-4 h-4 accent-[#F4C24A]"
                    />
                  </label>
                </div>
                <div className="flex items-end">
                  <label className="w-full flex items-center justify-between h-10 px-3 rounded-xl border border-[var(--edge)] bg-[var(--card-solid)] cursor-pointer">
                    <span className="text-xs font-semibold">Tax Exempt</span>
                    <input
                      type="checkbox"
                      checked={Boolean(formData.taxConfig?.taxExempt)}
                      onChange={e =>
                        setFormData(prev => ({
                          ...prev,
                          taxConfig: { ...prev.taxConfig!, taxExempt: e.target.checked }
                        }))
                      }
                      className="w-4 h-4 accent-[#F4C24A]"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 4: VARIANTS, STOCK, BATCH & EXPIRY */}
        {activeStep === 'variants' && (
          <div className="space-y-4">
            <label className="flex items-center justify-between p-3.5 rounded-2xl border border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] cursor-pointer">
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-[#F4C24A]" />
                <div>
                  <span className="text-xs font-bold text-[var(--ink)] block">Enable Product Variants</span>
                  <span className="text-[11px] text-[var(--muted)]">
                    Use independent SKUs, prices, and stock per size/weight/volume (e.g. 50ml, 100ml, Size M, Size L)
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={variantsEnabled}
                onChange={e => setVariantsEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#F4C24A]"
              />
            </label>

            {variantsEnabled ? (
              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <p className="text-xs font-bold text-[var(--ink)]">
                    Configured Variants ({formData.variants?.length || 0})
                  </p>
                  <Button type="button" variant="secondary" size="sm" icon={<Plus className="w-3.5 h-3.5" />} onClick={handleAddVariant}>
                    Add Variant
                  </Button>
                </div>
                {(formData.variants || []).map(v => (
                  <div key={v.id} className="p-3 rounded-2xl border border-[var(--edge)] bg-[var(--card-solid)] grid grid-cols-2 sm:grid-cols-7 gap-2 items-end">
                    <div className="col-span-2 sm:col-span-2">
                      <label className={labelClass}>Variant Name</label>
                      <input
                        type="text"
                        value={v.name}
                        onChange={e => updateVariant(v.id, { name: e.target.value })}
                        placeholder="e.g. 100ml Bottle"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>SKU</label>
                      <input
                        type="text"
                        value={v.sku || ''}
                        onChange={e => updateVariant(v.id, { sku: e.target.value })}
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>MRP (₹)</label>
                      <input
                        type="number"
                        value={v.mrp}
                        onChange={e => updateVariant(v.id, { mrp: Number(e.target.value) || 0 })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Sell (₹)</label>
                      <input
                        type="number"
                        value={v.sellingPrice}
                        onChange={e => updateVariant(v.id, { sellingPrice: Number(e.target.value) || 0 })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Stock</label>
                      <input
                        type="number"
                        value={v.stock}
                        onChange={e => updateVariant(v.id, { stock: Math.max(0, Number(e.target.value) || 0) })}
                        className={inputClass}
                      />
                    </div>
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => updateVariant(v.id, { status: v.status === 'Archived' ? 'Active' : 'Archived' })}
                        className="px-2 h-10 rounded-xl border border-[var(--edge)] text-[10px] font-bold cursor-pointer"
                      >
                        {v.status === 'Archived' ? 'Restore' : 'Archive'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData(prev => ({
                            ...prev,
                            variants: (prev.variants || []).filter(item => item.id !== v.id)
                          }))
                        }
                        className="p-2.5 h-10 rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className={labelClass}>Opening Stock ({packaging.baseUnit})</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.stock ?? 0}
                    onChange={e => handleFieldChange('stock', Math.max(0, Number(e.target.value) || 0))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Min Stock / Reorder</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.minStockLevel ?? 10}
                    onChange={e => handleFieldChange('minStockLevel', Math.max(0, Number(e.target.value) || 0))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Reorder Qty</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.reorderQty ?? 50}
                    onChange={e => handleFieldChange('reorderQty', Math.max(1, Number(e.target.value) || 1))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Stock Location</label>
                  <input
                    type="text"
                    value={formData.stockLocation || ''}
                    onChange={e => handleFieldChange('stockLocation', e.target.value)}
                    placeholder="Rack A1 / Shelf 2"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {/* Batch & Expiry Tracking */}
            <div className="p-3.5 rounded-2xl border border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--edge)] bg-[var(--card-solid)] cursor-pointer">
                  <span className="text-xs font-semibold">Batch Tracking Required</span>
                  <input
                    type="checkbox"
                    checked={Boolean(formData.batchTrackingRequired)}
                    onChange={e => handleFieldChange('batchTrackingRequired', e.target.checked)}
                    className="w-4 h-4 accent-[#F4C24A]"
                  />
                </label>
                <label className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--edge)] bg-[var(--card-solid)] cursor-pointer">
                  <span className="text-xs font-semibold">Expiry Tracking Required</span>
                  <input
                    type="checkbox"
                    checked={Boolean(formData.expiryTrackingRequired)}
                    onChange={e => handleFieldChange('expiryTrackingRequired', e.target.checked)}
                    className="w-4 h-4 accent-[#F4C24A]"
                  />
                </label>
              </div>

              {(formData.batchTrackingRequired || formData.expiryTrackingRequired) && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelClass}>Batch Number</label>
                    <input
                      type="text"
                      value={formData.batchNumber || ''}
                      onChange={e => handleFieldChange('batchNumber', e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Mfg Date</label>
                    <input
                      type="date"
                      value={formData.mfgDate || ''}
                      onChange={e => handleFieldChange('mfgDate', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Expiry Date</label>
                    <input
                      type="date"
                      value={formData.expiryDate || ''}
                      onChange={e => handleFieldChange('expiryDate', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECTION 5: SUPPLIER, STATUS & SUMMARY PREVIEW */}
        {activeStep === 'review' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Primary Supplier</label>
                <SelectDropdown
                  className="w-full"
                  align="left"
                  value={formData.supplierId || ''}
                  onChange={val => handleFieldChange('supplierId', val)}
                  options={suppliers.map(s => ({ value: s.id, label: s.name }))}
                />
              </div>
              <div>
                <label className={labelClass}>Product Status</label>
                <SelectDropdown
                  className="w-full"
                  align="left"
                  value={formData.status || 'In Stock'}
                  onChange={val => {
                    handleFieldChange('status', val);
                    if (val === 'Coming Soon' || val === 'Discontinued' || val === 'Archived' || val === 'Inactive') {
                      handleFieldChange('saleable', false);
                    }
                  }}
                  options={[
                    { value: 'In Stock', label: 'Active (In Stock)' },
                    { value: 'Low Stock', label: 'Active (Low Stock)' },
                    { value: 'Out of Stock', label: 'Out of Stock' },
                    { value: 'Coming Soon', label: 'Coming Soon (Not Saleable)' },
                    { value: 'Inactive', label: 'Inactive' },
                    { value: 'Discontinued', label: 'Discontinued' },
                    { value: 'Archived', label: 'Archived' }
                  ]}
                />
              </div>
              <div>
                <label className={labelClass}>Return Window (Days)</label>
                <input
                  type="number"
                  min={0}
                  value={formData.returnPolicy?.returnWindowDays ?? 7}
                  onChange={e =>
                    setFormData(prev => ({
                      ...prev,
                      returnPolicy: {
                        ...prev.returnPolicy!,
                        returnable: Number(e.target.value) > 0,
                        returnWindowDays: Math.max(0, Number(e.target.value) || 0)
                      }
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div className="sm:col-span-2">
                <label className={labelClass}>Product Image URL</label>
                <input
                  type="url"
                  value={formData.image || ''}
                  onChange={e => handleFieldChange('image', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-[var(--edge)] bg-[var(--card-solid)]">
                <img
                  src={formData.image || DEFAULT_IMG}
                  alt="Preview"
                  className="w-10 h-10 rounded-lg object-cover border border-[var(--edge)]"
                />
                <span className="text-[11px] font-semibold text-[var(--muted)]">Live Image Preview</span>
              </div>
            </div>

            {/* Configuration Summary Card */}
            <div className="p-4 rounded-2xl border border-[#F4C24A]/40 bg-[#F4C24A]/10 space-y-2">
              <p className="text-xs font-extrabold text-[var(--ink)] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Product Configuration Summary</span>
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-[var(--muted)] block">Product &amp; SKU</span>
                  <span className="font-bold">{formData.name || '—'}</span>
                  <span className="block font-mono text-[10px] text-[var(--muted)]">{formData.sku}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--muted)] block">Category &amp; Type</span>
                  <span className="font-bold">{formData.category}</span>
                  <span className="block text-[10px] text-[var(--muted)]">{formData.productType}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--muted)] block">Pricing &amp; GST</span>
                  <span className="font-bold font-mono">
                    ₹{formData.sellingPrice} (MRP ₹{formData.mrp})
                  </span>
                  <span className="block text-[10px] text-[var(--muted)]">GST {formData.taxConfig?.gstRate ?? 12}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--muted)] block">Policy &amp; Stock</span>
                  <span className="font-bold">{formData.sellingPolicy?.policy}</span>
                  <span className="block text-[10px] text-[var(--muted)]">
                    {variantsEnabled
                      ? `${formData.variants?.length || 0} variants`
                      : `${formData.stock} ${packaging.baseUnit}`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[var(--edge)] flex items-center justify-between gap-3">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>

          <div className="flex items-center gap-2">
            {activeStep !== 'review' ? (
              <Button
                variant="brand"
                type="button"
                onClick={() => {
                  const order: Array<'basic' | 'packaging' | 'pricing' | 'variants' | 'review'> = ['basic', 'packaging', 'pricing', 'variants', 'review'];
                  const next = order[order.indexOf(activeStep) + 1];
                  if (next) setActiveStep(next);
                }}
              >
                Next Section
              </Button>
            ) : (
              <Button variant="brand" type="submit" disabled={saving}>
                {saving ? 'Saving...' : productToEdit ? 'Save Configuration' : 'Create Product'}
              </Button>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
};
