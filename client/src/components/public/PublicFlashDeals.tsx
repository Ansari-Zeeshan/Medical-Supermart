import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  Clock,
  Star,
  Plus,
  Minus,
  Check,
  Heart,
  ArrowRight,
  ShieldCheck,
  ShoppingBag
} from 'lucide-react';
import { PublicCartItem } from './types.js';

interface FlashProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  mrp: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  image: string;
  unit: string;
  dosage: string;
}

interface PublicFlashDealsProps {
  onAddToCart: (item: PublicCartItem) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  cartItems: PublicCartItem[];
  onExploreProducts: () => void;
  onSelectCategory: (catName: string) => void;
}

export const PublicFlashDeals: React.FC<PublicFlashDealsProps> = ({
  onAddToCart,
  onUpdateCartQty,
  cartItems,
  onExploreProducts,
  onSelectCategory
}) => {
  // Flash sale countdown timer simulation (4h 28m 15s)
  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 28, seconds: 15 });
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 4, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const flashDealsList: FlashProduct[] = [
    {
      id: 'flash-1',
      name: 'Daily Multi-Vitamin & Zinc Complex 60s',
      brand: 'NutriCare Labs',
      category: 'Vitamins',
      price: 249.00,
      mrp: 320.00,
      discountPercent: 22,
      rating: 4.8,
      reviewCount: 312,
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
      unit: 'Bottle of 60 Tablets',
      dosage: '1 Tablet Daily with Breakfast'
    },
    {
      id: 'flash-2',
      name: 'Omega-3 Deep Sea Triple Strength Fish Oil 1000mg',
      brand: 'HealthPure Pharma',
      category: 'Supplements',
      price: 499.00,
      mrp: 650.00,
      discountPercent: 23,
      rating: 4.9,
      reviewCount: 428,
      image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=400&q=80',
      unit: 'Bottle of 60 Softgels',
      dosage: 'EPA 550mg & DHA 330mg Heart Support'
    },
    {
      id: 'flash-3',
      name: 'Probiotic 50 Billion Active CFU Gut Health',
      brand: 'BioFlora Labs',
      category: 'Digestive Health',
      price: 420.00,
      mrp: 550.00,
      discountPercent: 24,
      rating: 4.8,
      reviewCount: 194,
      image: 'https://images.unsplash.com/photo-1577401239170-897942555fb3?auto=format&fit=crop&w=400&q=80',
      unit: 'Bottle of 30 Capsules',
      dosage: '16 Clinically Studied Probiotic Strains'
    },
    {
      id: 'flash-4',
      name: 'Hydrolyzed Marine Collagen Peptide Blend',
      brand: 'GlowSkin Bioceuticals',
      category: 'Skin Health',
      price: 680.00,
      mrp: 890.00,
      discountPercent: 24,
      rating: 4.7,
      reviewCount: 285,
      image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=400&q=80',
      unit: '200g Powder Jar',
      dosage: 'Type I & III with Hyaluronic Acid'
    }
  ];

  const trustedBrands = [
    { name: 'Cipla Health', logo: 'Cipla', verified: '100% Genuine' },
    { name: 'Sun Pharma', logo: 'SunPharma', verified: 'Direct Supply' },
    { name: 'Dr. Reddy’s', logo: 'Dr.Reddy’s', verified: 'Batch Tested' },
    { name: 'Abbott Healthcare', logo: 'Abbott', verified: 'Cold-Chain' },
    { name: 'Himalaya Herbals', logo: 'Himalaya', verified: 'Pure Extract' },
    { name: 'Torrent Pharma', logo: 'Torrent', verified: 'DCGI Licensed' },
    { name: 'Zydus Cadila', logo: 'Zydus', verified: 'Certified GMP' },
    { name: 'Dabur India', logo: 'Dabur', verified: 'Ayurvedic Seal' }
  ];

  const toggleWishlist = (id: string) => {
    setWishlist(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const padZero = (n: number) => n.toString().padStart(2, '0');

  return (
    <section className="space-y-10 py-6">
      
      {/* 1. Flash Sale / Today's Deals Section Header */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
              <Zap className="w-5 h-5 fill-rose-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
                  Flash Sale — Today's Best Deals
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 font-bold text-[10px] uppercase tracking-wider">
                  Limited Stock
                </span>
              </div>
              <p className="text-xs text-[var(--muted)]">Verified formulations at extra discounted rates</p>
            </div>
          </div>

          {/* Countdown Clock */}
          <div className="flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-semibold text-[var(--ink)]">
            <Clock className="w-3.5 h-3.5 text-rose-500" />
            <span className="text-[11px] text-[var(--muted)]">Ends in:</span>
            <div className="flex items-center gap-1 font-mono font-bold text-rose-600 dark:text-rose-400">
              <span className="p-1 rounded bg-black/5 dark:bg-white/10">{padZero(timeLeft.hours)}h</span>
              <span>:</span>
              <span className="p-1 rounded bg-black/5 dark:bg-white/10">{padZero(timeLeft.minutes)}m</span>
              <span>:</span>
              <span className="p-1 rounded bg-black/5 dark:bg-white/10">{padZero(timeLeft.seconds)}s</span>
            </div>
          </div>
        </div>

        {/* Flash Sale Product Cards Grid (4 Columns matching Dribbble reference) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {flashDealsList.map(deal => {
            const inCart = cartItems.find(i => i.productId === deal.id);
            const isFav = wishlist[deal.id];

            return (
              <div
                key={deal.id}
                className="group relative flex flex-col justify-between p-4 rounded-3xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-[var(--edge)] hover:border-[#F4C24A] hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                {/* Top Badges: Discount & Wishlist */}
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-[#86600A] dark:text-[#F4C24A] font-extrabold text-[11px]">
                    {deal.discountPercent}% OFF
                  </span>

                  <button
                    onClick={() => toggleWishlist(deal.id)}
                    className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-[var(--muted)] hover:text-rose-500 transition-colors cursor-pointer"
                    title="Save to wishlist"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>
                </div>

                {/* Product Image */}
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-black/5 dark:bg-white/5 p-4 flex items-center justify-center relative mb-3">
                  <img
                    src={deal.image}
                    alt={deal.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-md text-[9px] font-bold text-white uppercase tracking-wider">
                    {deal.category}
                  </span>
                </div>

                {/* Content & Specs */}
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-1.5 text-amber-500 text-xs">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-[var(--ink)]">{deal.rating}</span>
                    <span className="text-[9px] text-[var(--muted)]">({deal.reviewCount})</span>
                  </div>

                  <h3 className="text-sm font-bold text-[var(--ink)] leading-snug line-clamp-2 group-hover:text-[#86600A] dark:group-hover:text-[#F4C24A] transition-colors">
                    {deal.name}
                  </h3>

                  <p className="text-[10px] text-[var(--muted)] font-medium line-clamp-1">
                    {deal.unit} • {deal.dosage}
                  </p>
                </div>

                {/* Pricing & Cart Action */}
                <div className="pt-3 border-t border-[var(--hair)] mt-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold text-[var(--ink)] font-heading">
                        ₹{deal.price.toFixed(2)}
                      </span>
                      <span className="text-xs text-[var(--muted)] line-through">
                        ₹{deal.mrp.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold">
                      Save ₹{(deal.mrp - deal.price).toFixed(0)}
                    </p>
                  </div>

                  {inCart ? (
                    <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs shadow-xs">
                      <button
                        onClick={() => onUpdateCartQty(deal.id, -1)}
                        className="w-6 h-6 rounded-lg bg-black/10 hover:bg-black/20 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-4 text-center text-xs font-bold">{inCart.quantity}</span>
                      <button
                        onClick={() => onUpdateCartQty(deal.id, 1)}
                        className="w-6 h-6 rounded-lg bg-black/10 hover:bg-black/20 flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() =>
                        onAddToCart({
                          productId: deal.id,
                          name: deal.name,
                          brand: deal.brand,
                          price: deal.price,
                          mrp: deal.mrp,
                          quantity: 1,
                          unit: deal.unit,
                          requiresPrescription: false,
                          category: deal.category,
                          image: deal.image
                        })
                      }
                      className="px-3.5 py-2 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-[#F4C24A] text-[var(--ink)] hover:text-[#1F1F24] font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Dual Promotional Banners (Dribbble Style) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Banner 1: Wellness Bundles */}
        <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-[#0e2a24] text-white overflow-hidden shadow-lg border border-emerald-800/40 flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="space-y-3 relative z-10 max-w-sm">
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/25 text-emerald-200 font-bold text-[10px] uppercase tracking-wider">
              Exclusive Package Deals
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold font-heading leading-tight">
              Save up to 35% on Curated Wellness Bundles
            </h3>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Build your customized family healthcare routine with chronic care, multivitamins, and seasonal immune support packs.
            </p>
          </div>

          <div className="pt-6 relative z-10">
            <button
              onClick={onExploreProducts}
              className="px-5 py-2.5 rounded-xl bg-white text-[#123830] font-bold text-xs hover:bg-emerald-50 shadow-md active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Explore Bundles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Banner 2: Welcome First Order */}
        <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#2D2412] via-[#241D0E] to-[#1A1408] text-white overflow-hidden shadow-lg border border-amber-900/40 flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#F4C24A]/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="space-y-3 relative z-10 max-w-sm">
            <span className="px-2.5 py-1 rounded-full bg-[#F4C24A]/25 text-[#F4C24A] font-bold text-[10px] uppercase tracking-wider">
              Promo Code: FIRST25
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold font-heading leading-tight">
              Get 25% OFF Your First Prescription or Supermart Order
            </h3>
            <p className="text-xs text-amber-100/80 leading-relaxed">
              Free 2-hour doorstep delivery included on all orders across Mumbai Central. No minimum basket required.
            </p>
          </div>

          <div className="pt-6 relative z-10">
            <button
              onClick={onExploreProducts}
              className="px-5 py-2.5 rounded-xl bg-[#F4C24A] hover:bg-[#eab339] text-[#1F1F24] font-bold text-xs shadow-md active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Claim Discount</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* 3. Trusted Pharmaceutical Brands Bar (Dribbble Style) */}
      <div className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--edge)] space-y-3">
        <div className="text-center space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
            Trusted Pharmaceutical Manufacturers & Formulations
          </p>
          <p className="text-xs text-[var(--ink)] font-semibold">
            100% genuine products sourced directly from licensed DCGI & WHO-GMP manufacturers
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 pt-2">
          {trustedBrands.map(b => (
            <div
              key={b.name}
              className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] hover:border-[#F4C24A] transition-all text-center flex flex-col items-center justify-center"
            >
              <span className="text-xs font-black tracking-tight text-[var(--ink)] font-heading">
                {b.logo}
              </span>
              <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                {b.verified}
              </span>
            </div>
          ))}
        </div>
      </div>

    </section>
  );
};
