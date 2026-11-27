import React from 'react';
import {
  Sparkles,
  Truck,
  ShieldCheck,
  FileUp,
  Percent,
  ArrowRight,
  HeartPulse,
  BadgeCheck,
  Star,
  MapPin,
  Search,
  CheckCircle2,
  ChevronDown,
  ShoppingBag
} from 'lucide-react';

interface PublicHeroProps {
  onUploadRxClick: () => void;
  onExploreProducts: () => void;
  onSelectCategory: (catName: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onOpenCart?: () => void;
  cartCount?: number;
}

export const PublicHero: React.FC<PublicHeroProps> = ({
  onUploadRxClick,
  onExploreProducts,
  onSelectCategory,
  searchQuery = '',
  onSearchChange,
  onOpenCart,
  cartCount = 0
}) => {
  const categoriesList = [
    { label: 'Vitamins', sub: 'Daily nutrition', key: 'Vitamins', icon: '💊', color: 'from-amber-500/20 to-amber-500/5 text-amber-500' },
    { label: 'Personal Care', sub: 'Daily essentials', key: 'Personal Care', icon: '🧴', color: 'from-blue-500/20 to-blue-500/5 text-blue-500' },
    { label: 'Baby Care', sub: 'Gentle & safe', key: 'Baby Care', icon: '🍼', color: 'from-rose-500/20 to-rose-500/5 text-rose-500' },
    { label: 'Supplements', sub: 'Performance & active', key: 'Daily Goods', icon: '🏋️', color: 'from-emerald-500/20 to-emerald-500/5 text-emerald-500' },
    { label: 'Skin Health', sub: 'Natural radiance', key: 'Personal Care', icon: '✨', color: 'from-purple-500/20 to-purple-500/5 text-purple-500' },
    { label: 'Medicines & Rx', sub: 'DCGI formulations', key: 'Medicines', icon: '🩺', color: 'from-teal-500/20 to-teal-500/5 text-teal-500' },
    { label: 'Diabetic Care', sub: 'Sugar & BP control', key: 'Medicines', icon: '🩸', color: 'from-red-500/20 to-red-500/5 text-red-500' },
    { label: 'First Aid & Devices', sub: 'Monitors & emergency', key: 'Devices', icon: '🩹', color: 'from-orange-500/20 to-orange-500/5 text-orange-500' }
  ];

  return (
    <section className="relative overflow-hidden pb-10 pt-2 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Promo Announcement Pill */}
        <div className="w-full flex items-center justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-xs font-semibold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>New customers save <strong>15% OFF</strong> + Free 2-Hour Express Delivery over ₹499 • Use code:</span>
            <span className="px-2 py-0.5 rounded-md bg-[#F4C24A] text-[#1F1F24] font-bold font-mono text-[11px]">
              MEDI15
            </span>
          </div>
        </div>

        {/* Main Dribbble-Style Luxury Forest Emerald Hero Card */}
        <div className="relative rounded-[32px] bg-gradient-to-br from-[#123830] via-[#0E2C26] to-[#0A201B] text-white p-6 sm:p-10 lg:p-12 overflow-hidden shadow-2xl border border-emerald-900/40">
          {/* Subtle Ambient Glow Blobs */}
          <div className="absolute -top-32 -right-32 w-[480px] h-[480px] bg-emerald-400/15 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-[420px] h-[420px] bg-[#F4C24A]/10 rounded-full blur-[100px] pointer-events-none" />
          
          {/* Subtle Watermark typography */}
          <div className="absolute right-4 bottom-2 text-white/[0.03] font-black text-8xl lg:text-9xl tracking-widest select-none pointer-events-none font-heading">
            PHARMACY
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column: Headlines, CTAs & Value Badges */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-emerald-200 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-[#F4C24A]" />
                <span>Licensed Healthcare Pharmacy & Neighborhood Supermart</span>
              </div>

              <div className="space-y-4">
                <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.12] font-heading">
                  Premium Health Essentials at your <span className="text-[#F4C24A]">Doorstep</span>
                </h1>
                <p className="text-sm sm:text-base text-emerald-100/80 font-normal leading-relaxed max-w-xl">
                  Feel your best, every single day. From trusted DCGI-approved prescription medicines and cold-chain biologics to personal care and daily groceries, we've got your family covered with verified pharmacist care.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  onClick={onExploreProducts}
                  className="px-7 py-3.5 rounded-2xl bg-[#F4C24A] hover:bg-[#eab339] text-[#1F1F24] font-bold text-sm shadow-lg shadow-[#F4C24A]/25 hover:shadow-xl active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Shop Wellness</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>

                <button
                  onClick={onUploadRxClick}
                  className="px-6 py-3.5 rounded-2xl bg-white/15 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-bold text-sm shadow-sm active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <FileUp className="w-4 h-4 text-[#F4C24A]" />
                  <span>Upload Prescription</span>
                </button>
              </div>

              {/* Value Badges Row */}
              <div className="pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-emerald-100/90 font-medium">
                <div className="flex items-center gap-2">
                  <BadgeCheck className="w-4 h-4 text-[#F4C24A] shrink-0" />
                  <span>100% Genuine DCGI</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>2-Hour Delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-rose-300 shrink-0" />
                  <span>Pharmacist Verified</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>2°C–8°C Cold Chain</span>
                </div>
              </div>
            </div>

            {/* Right Column: Visual Showcase & Floating Metric Cards */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              
              {/* Doctor / Specialist Visual Container */}
              <div className="relative w-full max-w-[380px] aspect-[4/5] rounded-[28px] overflow-hidden border-2 border-white/15 shadow-2xl bg-gradient-to-t from-black/60 via-transparent to-transparent">
                <img
                  src="https://images.unsplash.com/photo-1594824813639-65230983cf46?auto=format&fit=crop&w=800&q=80"
                  alt="Senior Consulting Pharmacist & Clinical Specialist"
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#0A201B] via-transparent to-transparent opacity-70" />

                {/* Floating Bottom Trust Pill */}
                <div className="absolute bottom-4 left-4 right-4 p-3 rounded-2xl bg-[#143832]/90 backdrop-blur-md border border-white/20 text-white shadow-xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-[#F4C24A]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">Verified Clinical Dispensing</p>
                    <p className="text-[10px] text-emerald-200/80 truncate">Reviewed by B.Pharm Pharmacists</p>
                  </div>
                </div>
              </div>

              {/* Floating Satisfaction Metric Badge (Top Right) */}
              <div className="absolute -top-4 -right-4 sm:-right-6 p-4 rounded-2xl bg-white/95 dark:bg-[#1A2E2A]/95 text-[var(--ink)] shadow-2xl border border-white/20 backdrop-blur-md space-y-1.5 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex items-center gap-1.5">
                  <span className="text-2xl font-black font-heading text-emerald-800 dark:text-emerald-400">98%</span>
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-[11px] font-bold text-gray-800 dark:text-gray-200 leading-tight">
                  Customer satisfaction
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <div className="flex -space-x-1.5">
                    <div className="w-5 h-5 rounded-full bg-emerald-600 text-[9px] font-bold text-white flex items-center justify-center ring-1 ring-white">AM</div>
                    <div className="w-5 h-5 rounded-full bg-amber-500 text-[9px] font-bold text-white flex items-center justify-center ring-1 ring-white">SK</div>
                    <div className="w-5 h-5 rounded-full bg-blue-600 text-[9px] font-bold text-white flex items-center justify-center ring-1 ring-white">RD</div>
                  </div>
                  <span className="text-[9px] text-gray-500 dark:text-gray-400 font-semibold">50,000+ orders</span>
                </div>
              </div>

              {/* Floating Express Badge (Bottom Left) */}
              <div className="absolute -bottom-4 -left-4 sm:-left-6 px-4 py-2.5 rounded-2xl bg-[#F4C24A] text-[#1F1F24] shadow-xl font-bold text-xs flex items-center gap-2 border border-[#E5B53D]">
                <Truck className="w-4 h-4 stroke-[2.5]" />
                <span>2-Hour Delivery Active in Mumbai</span>
              </div>

            </div>
          </div>
        </div>

        {/* Shop By Category Showcase (Dribbble 8-Pill Circular Display) */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
                Shop by Category
              </h2>
              <p className="text-xs text-[var(--muted)]">Explore medicines, daily healthcare, and everyday essentials</p>
            </div>
            <button
              onClick={onExploreProducts}
              className="text-xs font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {categoriesList.map(cat => (
              <button
                key={cat.label}
                onClick={() => onSelectCategory(cat.key)}
                className="flex flex-col items-center text-center p-4 rounded-2xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-[var(--edge)] hover:border-[#F4C24A] hover:shadow-lg hover:-translate-y-1 transition-all group cursor-pointer"
              >
                <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl mb-2.5 group-hover:scale-110 transition-transform shadow-xs`}>
                  {cat.icon}
                </div>
                <span className="text-xs font-bold text-[var(--ink)] group-hover:text-[#86600A] dark:group-hover:text-[#F4C24A] transition-colors leading-tight">
                  {cat.label}
                </span>
                <span className="text-[10px] text-[var(--muted)] mt-0.5 font-medium line-clamp-1">
                  {cat.sub}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
