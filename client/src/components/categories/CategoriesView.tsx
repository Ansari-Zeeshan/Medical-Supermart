import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Plus, FolderTree, Edit2, Trash2 } from 'lucide-react';
import { api } from '../../services/api.js';
import { Category } from '../../types/index.js';
import { Modal, Button, ConfirmDialog } from '../common/index.js';

export const CategoriesView: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#7866F5');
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
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setDescription(cat.description);
    setColor(cat.color || '#7866F5');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    try {
      if (editingCategory) {
        await api.updateCategory(editingCategory.id, { name, description, color });
      } else {
        await api.createCategory({ name, description, color });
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
              <p className="text-xs text-[var(--muted)] mt-1 line-clamp-2">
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
