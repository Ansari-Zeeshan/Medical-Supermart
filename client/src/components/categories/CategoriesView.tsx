import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Plus, FolderTree, Edit2, Trash2, X } from 'lucide-react';
import { api } from '../../services/api.js';
import { Category, CategoryAttributeDef, ProductType } from '../../types/index.js';
import { Modal, Button, ConfirmDialog, SelectDropdown } from '../common/index.js';

const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  medicine: 'Medicine',
  daily_essential: 'Daily Essential',
  personal_care: 'Personal Care',
  baby_care: 'Baby Care',
  healthcare_device: 'Healthcare Device',
  other: 'Other Retail'
};

export const CategoriesView: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#7866F5');
  const [parentId, setParentId] = useState<string>('');
  const [productType, setProductType] = useState<ProductType>('medicine');
  const [requiresBatchTracking, setRequiresBatchTracking] = useState(true);
  const [requiresExpiryTracking, setRequiresExpiryTracking] = useState(true);
  const [attributeDefinitions, setAttributeDefinitions] = useState<CategoryAttributeDef[]>([]);
  const [newAttrLabel, setNewAttrLabel] = useState('');
  const [newAttrType, setNewAttrType] = useState<'text' | 'number' | 'select' | 'boolean'>('text');
  const [newAttrUnit, setNewAttrUnit] = useState('');
  const [newAttrOptions, setNewAttrOptions] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const cardsRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  const fetchCats = async () => {
    try {
      setLoading(true);
      const res = await api.getCategories();
      setCategories(res || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchCats();
  }, []);

  useEffect(() => {
    if (cardsRef.current && categories.length > 0 && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const cards = cardsRef.current.querySelectorAll('.wharf-cat-card');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 16, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.03, ease: 'power2.out', clearProps: 'transform' }
        );
      }
    }
  }, [categories]);

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setColor('#7866F5');
    setParentId('');
    setProductType('medicine');
    setRequiresBatchTracking(true);
    setRequiresExpiryTracking(true);
    setAttributeDefinitions([]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setDescription(cat.description);
    setColor(cat.color || '#7866F5');
    setParentId(cat.parentId || '');
    setProductType(cat.productType || 'medicine');
    setRequiresBatchTracking(cat.requiresBatchTracking ?? true);
    setRequiresExpiryTracking(cat.requiresExpiryTracking ?? true);
    setAttributeDefinitions(cat.attributeDefinitions || []);
    setIsModalOpen(true);
  };

  const handleAddAttributeDef = () => {
    const clean = newAttrLabel.trim();
    if (!clean) return;
    const key = clean.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    if (attributeDefinitions.some(a => a.key === key)) return;
    setAttributeDefinitions(prev => [
      ...prev,
      {
        key,
        label: clean,
        type: newAttrType,
        unit: newAttrUnit.trim() || undefined,
        options:
          newAttrType === 'select'
            ? newAttrOptions.split(',').map(o => o.trim()).filter(Boolean)
            : undefined
      }
    ]);
    setNewAttrLabel('');
    setNewAttrUnit('');
    setNewAttrOptions('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    const payload = {
      name,
      description,
      color,
      parentId: parentId || null,
      productType,
      requiresBatchTracking,
      requiresExpiryTracking,
      attributeDefinitions
    };
    try {
      if (editingCategory) {
        await api.updateCategory(editingCategory.id, payload);
      } else {
        await api.createCategory(payload);
      }
      setIsModalOpen(false);
      void fetchCats();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = (id: string, catName: string) => {
    setDeleteTarget({ id, name: catName });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
      void fetchCats();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
            Supermart & Pharmacy Categories
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Organize medicines, devices, wellness, hygiene, and nutrition departments
          </p>
        </div>
        <Button
          variant="brand"
          icon={<Plus className="w-4 h-4" />}
          onClick={handleOpenAdd}
        >
          Add Category
        </Button>
      </div>

      <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {categories.map(cat => (
          <div
            key={cat.id}
            className="wharf-cat-card rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-5 flex flex-col justify-between hover:border-[#7866F5]/50 hover:-translate-y-0.5 transition-all duration-200 group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-xs"
                  style={{ backgroundColor: cat.color || '#7866F5' }}
                >
                  <FolderTree className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="p-1.5 rounded-full text-[var(--muted)] hover:text-[#7866F5] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id, cat.name)}
                    className="p-1.5 rounded-full text-[var(--muted)] hover:text-[#EF4444] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-bold font-['Bricolage_Grotesque'] text-[var(--ink)]">
                {cat.name}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/5 dark:bg-white/10 text-[var(--ink)]">
                  {PRODUCT_TYPE_LABELS[cat.productType || 'other']}
                </span>
                {cat.parentId && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#7866F5]/15 text-[#7866F5]">
                    Subcategory
                  </span>
                )}
                {(cat.attributeDefinitions?.length || 0) > 0 && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    {cat.attributeDefinitions?.length} attrs
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--muted)] mt-1.5 line-clamp-2">
                {cat.description || 'Pharmacy and clinical formulations department.'}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--edge)] flex items-center justify-between text-xs">
              <span className="text-[var(--muted)]">Active Products:</span>
              <span className="font-bold text-[#F4C24A] font-mono px-2.5 py-0.5 rounded-full bg-[#F4C24A]/15 border border-[#F4C24A]/25">
                {cat.productCount} SKUs
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Category Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Create Category'}
        subtitle="Department organization and tag color"
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="modal-stagger">
            <label htmlFor="field-categoriesview-179" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
              Category Title *
            </label>
            <input id="field-categoriesview-179"
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Ophthalmology & Eye Care"
              className="w-full h-11 px-4 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all"
            />
          </div>

          <div className="modal-stagger">
            <label htmlFor="field-categoriesview-193" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
              Description
            </label>
            <textarea id="field-categoriesview-193"
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Brief description of products in this segment..."
              className="w-full p-3.5 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 modal-stagger">
            <div>
              <label className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
                Product Type
              </label>
              <SelectDropdown
                value={productType}
                onChange={val => {
                  const next = val as ProductType;
                  setProductType(next);
                  setRequiresBatchTracking(next === 'medicine');
                  setRequiresExpiryTracking(next === 'medicine');
                }}
                options={[
                  { value: 'medicine', label: 'Medicine' },
                  { value: 'daily_essential', label: 'Daily Essential' },
                  { value: 'personal_care', label: 'Personal Care' },
                  { value: 'baby_care', label: 'Baby Care' },
                  { value: 'healthcare_device', label: 'Healthcare Device' },
                  { value: 'other', label: 'Other Retail' }
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
                Parent Category (Optional)
              </label>
              <SelectDropdown
                value={parentId}
                onChange={val => setParentId(val)}
                options={[
                  { value: '', label: 'None (Top-Level Category)' },
                  ...categories
                    .filter(c => !editingCategory || c.id !== editingCategory.id)
                    .map(c => ({ value: c.id, label: c.name }))
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 modal-stagger">
            <label className="flex items-center justify-between p-3 rounded-xl border border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] cursor-pointer">
              <span className="text-xs font-bold text-[var(--ink)]">Batch Tracking Default</span>
              <input
                type="checkbox"
                checked={requiresBatchTracking}
                onChange={e => setRequiresBatchTracking(e.target.checked)}
                className="w-4 h-4 accent-[#F4C24A]"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl border border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02] cursor-pointer">
              <span className="text-xs font-bold text-[var(--ink)]">Expiry Tracking Default</span>
              <input
                type="checkbox"
                checked={requiresExpiryTracking}
                onChange={e => setRequiresExpiryTracking(e.target.checked)}
                className="w-4 h-4 accent-[#F4C24A]"
              />
            </label>
          </div>

          <div className="modal-stagger space-y-2.5 p-3.5 rounded-2xl border border-[var(--edge)] bg-black/[0.02] dark:bg-white/[0.02]">
            <p className="text-xs font-bold text-[var(--ink)]">Custom Product Attributes</p>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={newAttrLabel}
                onChange={e => setNewAttrLabel(e.target.value)}
                placeholder="Attribute label (e.g. Fragrance, Size)"
                className="sm:col-span-5 h-9 px-3 text-xs bg-[var(--card-solid)] border border-[var(--edge)] rounded-xl text-[var(--ink)]"
              />
              <div className="sm:col-span-3">
                <SelectDropdown
                  value={newAttrType}
                  onChange={val => setNewAttrType(val as any)}
                  options={[
                    { value: 'text', label: 'Text' },
                    { value: 'number', label: 'Number' },
                    { value: 'select', label: 'Dropdown' },
                    { value: 'boolean', label: 'Yes / No' }
                  ]}
                />
              </div>
              <input
                type="text"
                value={newAttrType === 'select' ? newAttrOptions : newAttrUnit}
                onChange={e =>
                  newAttrType === 'select'
                    ? setNewAttrOptions(e.target.value)
                    : setNewAttrUnit(e.target.value)
                }
                placeholder={newAttrType === 'select' ? 'Options (S, M, L)' : 'Unit (ml, g)'}
                className="sm:col-span-3 h-9 px-3 text-xs bg-[var(--card-solid)] border border-[var(--edge)] rounded-xl text-[var(--ink)]"
              />
              <button
                type="button"
                onClick={handleAddAttributeDef}
                className="sm:col-span-1 h-9 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs flex items-center justify-center cursor-pointer"
                title="Add attribute"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {attributeDefinitions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {attributeDefinitions.map(attr => (
                  <span
                    key={attr.key}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--card-solid)] border border-[var(--edge)] text-[11px] font-semibold text-[var(--ink)]"
                  >
                    <span>
                      {attr.label} ({attr.type}
                      {attr.unit ? `, ${attr.unit}` : ''})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttributeDefinitions(prev => prev.filter(a => a.key !== attr.key))
                      }
                      className="text-rose-500 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="modal-stagger">
            <label htmlFor="field-categoriesview-206" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">
              Accent Color
            </label>
            <div className="flex items-center gap-3">
              <input id="field-categoriesview-206"
                type="color"
                value={color}
                onChange={e => setColor(e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer border border-[var(--edge)] bg-transparent p-0.5"
              />
              <span className="font-mono text-xs font-bold text-[var(--muted)]">{color}</span>
            </div>
          </div>

          <div className="pt-5 mt-6 border-t border-[var(--edge)] flex items-center justify-end gap-3">
            <Button
              variant="secondary"
              type="button"
              size="md"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="brand"
              type="submit"
              size="md"
            >
              Save Category
            </Button>
          </div>
        </form>
      </Modal>

      {/* Master Confirmation Popup */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? All assigned products will need to be re-categorized.`}
        confirmText="Delete Category"
        type="danger"
        loading={deleting}
      />
    </div>
  );
};
