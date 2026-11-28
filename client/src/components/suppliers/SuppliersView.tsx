import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Truck, Plus, Phone, Mail, MapPin, Building, Star } from 'lucide-react';
import { api } from '../../services/api.js';
import { Supplier } from '../../types/index.js';
import { Modal } from '../common/Modal.js';
import { Button, SearchInput, useDebouncedValue } from '../common/index.js';

export const SuppliersView: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 100);
  const [, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [paymentTerms] = useState('Net 30');
  const cardsRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const res = await api.getSuppliers(debouncedSearch);
      setSuppliers(res || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchSuppliers();
  }, [debouncedSearch]);

  useEffect(() => {
    if (cardsRef.current && suppliers.length > 0 && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const cards = cardsRef.current.querySelectorAll('.wharf-supplier-card');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 16, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.04, ease: 'power2.out', clearProps: 'transform' }
        );
      }
    }
  }, [suppliers]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    try {
      await api.createSupplier({
        name,
        company,
        phone,
        email,
        address,
        gstNumber,
        contactPerson,
        paymentTerms
      });
      setIsModalOpen(false);
      void fetchSuppliers();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
            Pharmaceutical Suppliers & Vendors
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Authorized pharmaceutical distributors, manufacturers, and logistics partners
          </p>
        </div>
        <Button
          variant="brand"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setIsModalOpen(true)}
        >
          Add New Supplier
        </Button>
      </div>

      {/* Master SearchInput Component */}
      <SearchInput
        size="md"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search suppliers..."
        containerClassName="w-full sm:w-[280px] max-w-[300px]"
      />

      {/* Suppliers Grid */}
      <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map(sup => (
          <div key={sup.id} className="wharf-supplier-card rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-5 flex flex-col justify-between hover:border-[#7866F5]/50 hover:-translate-y-0.5 transition-all duration-200">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#7866F5]/10 text-[#7866F5] flex items-center justify-center font-bold">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold font-['Bricolage_Grotesque'] text-[var(--ink)]">
                      {sup.name}
                    </h3>
                    <p className="text-[11px] text-[#7866F5] dark:text-[#A99CFB] font-semibold">{sup.company}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-amber-500 bg-amber-500/10 px-2.5 py-0.5 rounded-full">
                  <Star className="w-3 h-3 fill-amber-500" />
                  <span>{sup.rating}</span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-[var(--muted)]">
                <p className="flex items-center gap-2">
                  <Building className="w-3.5 h-3.5 shrink-0 text-[#7866F5]" />
                  <span>GSTIN: <strong className="font-mono text-[var(--ink)]">{sup.gstNumber}</strong></span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 shrink-0 text-[#7866F5]" />
                  <span>{sup.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 shrink-0 text-[#7866F5]" />
                  <span className="truncate">{sup.email}</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#7866F5] mt-0.5" />
                  <span className="line-clamp-2">{sup.address}</span>
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--edge)] flex items-center justify-between text-xs">
              <span className="text-[var(--muted)]">Contact: <strong className="text-[var(--ink)]">{sup.contactPerson}</strong></span>
              <span className="font-semibold text-[#7866F5] dark:text-[#A99CFB] bg-[#7866F5]/10 px-2.5 py-0.5 rounded-full">
                {sup.paymentTerms}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Supplier Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register New Pharmaceutical Supplier"
        subtitle="Vendor profile, billing terms, and GSTIN registration"
        maxWidth="2xl"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
            <div className="modal-stagger">
              <label htmlFor="field-suppliersview-170" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">Supplier Name *</label>
              <input id="field-suppliersview-170"
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Cipla Distribution Hub"
                className="w-full h-11 px-4 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all"
              />
            </div>
            <div className="modal-stagger">
              <label htmlFor="field-suppliersview-181" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">Company Entity</label>
              <input id="field-suppliersview-181"
                type="text"
                value={company}
                onChange={e => setCompany(e.target.value)}
                placeholder="e.g. Cipla Healthcare Ltd"
                className="w-full h-11 px-4 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all"
              />
            </div>
            <div className="modal-stagger">
              <label htmlFor="field-suppliersview-191" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">Phone *</label>
              <input id="field-suppliersview-191"
                type="text"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91 98200 00000"
                className="w-full h-11 px-4 text-sm font-mono bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all"
              />
            </div>
            <div className="modal-stagger">
              <label htmlFor="field-suppliersview-202" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">Email</label>
              <input id="field-suppliersview-202"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="dispatch@vendor.com"
                className="w-full h-11 px-4 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all"
              />
            </div>
            <div className="modal-stagger">
              <label htmlFor="field-suppliersview-212" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">GSTIN Number</label>
              <input id="field-suppliersview-212"
                type="text"
                value={gstNumber}
                onChange={e => setGstNumber(e.target.value)}
                placeholder="27AAACC1206M1ZG"
                className="w-full h-11 px-4 text-sm font-mono uppercase bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all"
              />
            </div>
            <div className="modal-stagger">
              <label htmlFor="field-suppliersview-222" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">Contact Person</label>
              <input id="field-suppliersview-222"
                type="text"
                value={contactPerson}
                onChange={e => setContactPerson(e.target.value)}
                placeholder="Manager Name"
                className="w-full h-11 px-4 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all"
              />
            </div>
          </div>
          <div className="modal-stagger">
            <label htmlFor="field-suppliersview-233" className="block text-xs font-bold mb-2 text-[var(--ink)] tracking-wide">Warehouse Address</label>
            <textarea id="field-suppliersview-233"
              rows={2}
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="MIDC Industrial Area, Mumbai..."
              className="w-full p-3.5 text-sm bg-[#181920]/5 dark:bg-[#FFFFFF]/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#7866F5] dark:focus:border-[#8877FF] transition-all resize-none"
            />
          </div>
          <div className="pt-6 mt-6 border-t border-[var(--edge)] flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="brand"
              size="md"
            >
              Save Supplier
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
