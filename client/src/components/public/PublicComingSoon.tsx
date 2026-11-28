import React, { useState } from 'react';
import {
  Sparkles,
  Bell,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Layers,
  ArrowRight,
  Send,
  Loader2
} from 'lucide-react';
import { Modal } from '../common/Modal.js';

export interface ComingSoonProduct {
  id: string;
  name: string;
  genericName: string;
  category: string;
  expectedDate: string;
  regulatoryStatus: string;
  expectedPrice: number;
  expectedMrp: number;
  image: string;
  indication: string;
  dosageForm: string;
}

export const COMING_SOON_PRODUCTS: ComingSoonProduct[] = [
  {
    id: 'cs-1',
    name: 'Insulin Degludec Ultra-Long Cartridge 100U/ml',
    genericName: 'Degludec Recombinant DNA Origin',
    category: 'Biologics & Insulins',
    expectedDate: 'Dec 2026',
    regulatoryStatus: 'DCGI Stage III Cleared',
    expectedPrice: 1250,
    expectedMrp: 1499,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
    indication: 'Once-daily basal insulin with an ultra-long, flat duration of action exceeding 42 hours with reduced hypoglycemia risk.',
    dosageForm: 'Cartridge 3ml × 5 Pens'
  },
  {
    id: 'cs-2',
    name: 'DermaBotanic Ceramide-3 Barrier Elixir 50ml',
    genericName: 'Phytoceramide Complex + Centella 5%',
    category: 'Dermatology & Skin',
    expectedDate: 'Jan 2027',
    regulatoryStatus: 'Bio-Import Approved',
    expectedPrice: 699,
    expectedMrp: 850,
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
    indication: 'Sterile dermatological post-procedure barrier replenishment with cold-stabilized lipids and zero artificial fragrance.',
    dosageForm: 'Airless Pump 50ml'
  },
  {
    id: 'cs-3',
    name: 'GlucoSoothe Dual-Action Botanical Tablet 500mg',
    genericName: 'Berberine HCl + Gymnema Extract',
    category: 'Cardio-Diabetic',
    expectedDate: 'Dec 2026',
    regulatoryStatus: 'AYUSH & FSSAI Fast-Track',
    expectedPrice: 420,
    expectedMrp: 550,
    image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=600&q=80',
    indication: 'Natural insulin sensitizer supporting post-prandial glucose stability and metabolic vascular health.',
    dosageForm: 'Bottle of 60 Veg Tablets'
  },
  {
    id: 'cs-4',
    name: 'NanoZinc Elemental Pediatric Oral Drops 15ml',
    genericName: 'Zinc Gluconate Nano-Dispersible',
    category: 'Pediatric Care',
    expectedDate: 'Feb 2027',
    regulatoryStatus: 'WHO-GMP Certified',
    expectedPrice: 180,
    expectedMrp: 240,
    image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=600&q=80',
    indication: 'High-bioavailability pediatric immunity booster for infant growth, respiratory resilience, and gut barrier repair.',
    dosageForm: 'Calibrated Dropper 15ml'
  }
];

interface PublicComingSoonProps {
  onExploreAll?: () => void;
}

export const PublicComingSoon: React.FC<PublicComingSoonProps> = ({ onExploreAll }) => {
  const [selectedCat, setSelectedCat] = useState('All');
  const [notifyModalProduct, setNotifyModalProduct] = useState<ComingSoonProduct | null>(null);
  const [contactInput, setContactInput] = useState('');
  const [notifiedProductIds, setNotifiedProductIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = ['All', 'Biologics & Insulins', 'Dermatology & Skin', 'Cardio-Diabetic', 'Pediatric Care'];

  const filtered = COMING_SOON_PRODUCTS.filter(p => {
    if (selectedCat === 'All') return true;
    return p.category === selectedCat;
  });

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactInput.trim() || !notifyModalProduct) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setNotifiedProductIds(prev => [...prev, notifyModalProduct.id]);
      setNotifyModalProduct(null);
      setContactInput('');
    }, 500);
  };

  return (
    <section className="space-y-6">
      {/* Clean Section Header + Action Link */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold uppercase tracking-wider border border-emerald-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Upcoming Releases • Clinical Pipeline</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
              Next-Gen Formulations Coming Soon
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
              Advanced molecular biosimilars, cold-chain insulins, and clinical dermatological therapies undergoing DCGI clearances. Reserve a priority stock alert.
            </p>
          </div>

          {onExploreAll && (
            <button
              type="button"
              onClick={onExploreAll}
              className="px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-[#F4C24A] text-[var(--ink)] hover:text-[#1F1F24] border border-[var(--edge)] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 w-fit"
            >
              <span>Browse Live Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dedicated Category Filter Bar (Cleanly separated from title) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[var(--hair)] no-scrollbar">
          {categories.map(cat => {
            const count = cat === 'All'
              ? COMING_SOON_PRODUCTS.length
              : COMING_SOON_PRODUCTS.filter(p => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedCat === cat
                    ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
                    : 'bg-[var(--card)] text-[var(--muted)] hover:text-[var(--ink)] border border-[var(--edge)]'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedCat === cat ? 'bg-black/15 text-[#1F1F24]' : 'bg-black/5 dark:bg-white/10'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Balanced 4-Column Grid of Coming Soon Products */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filtered.map(product => {
          const isNotified = notifiedProductIds.includes(product.id);

          return (
            <div
              key={product.id}
              className="group relative flex flex-col justify-between p-4 rounded-3xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-[var(--edge)] hover:border-[#F4C24A]/70 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div>
                {/* Visual Image with Non-Colliding Badges */}
                <div className="w-full aspect-[16/11] rounded-2xl overflow-hidden relative mb-3.5 bg-black/5 dark:bg-white/5 border border-[var(--hair)]">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                  {/* Single Clean Top-Left Expected Launch Badge */}
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#1F1F24]/90 text-[#F4C24A] font-bold text-[10px] uppercase tracking-wider backdrop-blur-xs flex items-center gap-1 shadow-xs border border-white/10">
                    <Clock className="w-3 h-3" />
                    <span>{product.expectedDate}</span>
                  </span>

                  {/* Bottom-Left Dosage Form */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white text-[10.5px] font-semibold flex items-center gap-1.5 truncate">
                    <Layers className="w-3.5 h-3.5 text-[#F4C24A] shrink-0" />
                    <span className="truncate">{product.dosageForm}</span>
                  </div>
                </div>

                {/* Metadata & Specs */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-[var(--muted)] font-bold uppercase tracking-wider truncate">
                      {product.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold text-[9px] shrink-0 flex items-center gap-1">
                      <ShieldCheck className="w-2.5 h-2.5" />
                      {product.regulatoryStatus}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[var(--ink)] leading-snug line-clamp-2 min-h-[2.5rem] font-heading group-hover:text-[#86600A] dark:group-hover:text-[#F4C24A] transition-colors">
                    {product.name}
                  </h3>

                  <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold line-clamp-1">
                    {product.genericName}
                  </p>

                  <p className="text-[11px] text-[var(--muted)] line-clamp-2 min-h-[2.25rem] leading-relaxed">
                    {product.indication}
                  </p>
                </div>
              </div>

              {/* Pricing & Notify Me Button */}
              <div className="pt-3.5 border-t border-[var(--hair)] mt-3.5 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[9.5px] text-[var(--muted)] uppercase font-bold block leading-tight">
                    Est. Launch Price
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-extrabold text-[var(--ink)] font-mono">
                      ₹{product.expectedPrice}
                    </span>
                    <span className="text-[11px] text-[var(--muted)] line-through font-mono">
                      ₹{product.expectedMrp}
                    </span>
                  </div>
                </div>

                {isNotified ? (
                  <span className="px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 font-bold text-xs flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Alert Set</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setNotifyModalProduct(product)}
                    className="px-3.5 py-2 rounded-xl bg-[#F4C24A]/15 hover:bg-[#F4C24A] text-[#86600A] dark:text-[#F4C24A] hover:text-[#1F1F24] border border-[#F4C24A]/35 font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>Notify Me</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive "Notify Me" Alert Modal (Using Common Animated Modal) */}
      <Modal
        isOpen={!!notifyModalProduct}
        onClose={() => setNotifyModalProduct(null)}
        title="Priority Release Notification"
        subtitle={notifyModalProduct ? `Arriving ${notifyModalProduct.expectedDate}` : ''}
        icon={<Bell className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
        maxWidth="md"
      >
        {notifyModalProduct && (
          <form onSubmit={handleNotifySubmit} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] text-xs space-y-1">
              <p className="font-bold text-[var(--ink)]">{notifyModalProduct.name}</p>
              <p className="text-[11px] text-[var(--muted)]">{notifyModalProduct.indication}</p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-publiccomingsoon-288" className="text-xs font-bold text-[var(--ink)] block">
                Enter your WhatsApp Mobile or Email for launch alert:
              </label>
              <input id="field-publiccomingsoon-288"
                type="text"
                required
                value={contactInput}
                onChange={e => setContactInput(e.target.value)}
                placeholder="+91 98200 11111 or email@domain.com"
                className="w-full px-4 py-2.5 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A] transition-all"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNotifyModalProduct(null)}
                className="flex-1 py-2.5 rounded-xl border border-[var(--edge)] text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !contactInput.trim()}
                className="flex-1 py-2.5 rounded-xl bg-[#F4C24A] text-[#1F1F24] text-xs font-bold hover:brightness-105 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Reserve Alert</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
};
