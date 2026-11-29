import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  Sparkles,
  FileUp,
  ArrowRight,
  Star,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Plus,
  Minus,
  Zap
} from 'lucide-react';
import { Product } from '../../types/index.js';
import { PublicCartItem } from './types.js';
import { PublicContactCallout } from './PublicContactCallout.js';
import { PublicWhyChooseSection } from './PublicWhyChooseSection.js';
import { PublicComingSoon } from './PublicComingSoon.js';
import { useCmsContent } from './cmsStore.js';

interface PublicHomeViewProps {
  products: Product[];
  cartItems: PublicCartItem[];
  onAddToCart: (item: PublicCartItem) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onViewProductDetails: (product: Product) => void;
  onNavigateToProducts: (category?: string) => void;
  onUploadRxClick: () => void;
  onOpenContactModal: () => void;
}

export const PublicHomeView: React.FC<PublicHomeViewProps> = ({
  products,
  cartItems,
  onAddToCart,
  onUpdateCartQty,
  onViewProductDetails,
  onNavigateToProducts,
  onUploadRxClick,
  onOpenContactModal
}) => {
  const cms = useCmsContent();
  const home = cms.home;

  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const textContentRef = useRef<HTMLDivElement>(null);

  const heroSlides = [
    {
      id: 'slide-1',
      badge: home.heroBadge,
      titlePrefix: home.heroTitle,
      titleHighlight: home.heroTitleHighlight,
      titleSuffix: home.heroTitleSuffix,
      subtitle: home.heroSubtitle,
      primaryCta: home.heroPrimaryCta,
      secondaryCta: home.heroSecondaryCta,
      image: home.heroImageUrl,
      spotlightIcon: '💊',
      spotlightTitle: home.heroSpotlightTitle,
      spotlightSub: home.heroSpotlightSubtitle,
      bgGradient: 'from-[#10352E] via-[#0B2520] to-[#071815]',
      watermark: 'PHARMACY',
      statBadge: '2-Hour Express Dispatch'
    },
    {
      id: 'slide-2',
      badge: '2°C–8°C Calibrated Cold-Chain Logistics',
      titlePrefix: 'Temperature-Safe',
      titleHighlight: 'Cold-Chain',
      titleSuffix: 'Biologics & Insulin',
      subtitle:
        'Every insulin pen, vaccine, and biologic is packed in multi-layer thermal pouches with live temperature strips and delivered within 2 hours.',
      primaryCta: 'Explore Medicines',
      secondaryCta: 'Upload Prescription',
      image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=800&q=80',
      spotlightIcon: '❄️',
      spotlightTitle: '2°C–8°C Verified Storage',
      spotlightSub: 'Insulated Gel-Pack Delivery',
      bgGradient: 'from-[#0F2C38] via-[#0A2029] to-[#07151B]',
      watermark: 'COLD-CHAIN',
      statBadge: '100% Potency Protected'
    },
    {
      id: 'slide-3',
      badge: 'Daily Immunity, Maternal & Family Wellness',
      titlePrefix: 'Curated',
      titleHighlight: 'Vitamins & Wellness',
      titleSuffix: 'Up to 20% Off',
      subtitle:
        'Shop pharmacist-approved multivitamins, diabetic nutrition, baby care, and personal hygiene essentials with flat 15% welcome savings.',
      primaryCta: 'Shop Wellness Deals',
      secondaryCta: 'Upload Prescription',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
      spotlightIcon: '🍊',
      spotlightTitle: 'Immunity & Daily Care',
      spotlightSub: 'Use Code MEDI15 at Checkout',
      bgGradient: 'from-[#1D2D24] via-[#13211A] to-[#0B1410]',
      watermark: 'WELLNESS',
      statBadge: '50,000+ Families Served'
    },
    {
      id: 'slide-4',
      badge: 'Licensed B.Pharm Clinical Verification',
      titlePrefix: 'Instant',
      titleHighlight: 'Digital Rx Review',
      titleSuffix: 'in 10 Minutes',
      subtitle:
        'Upload your doctor’s prescription in seconds. Our registered pharmacists verify dosages, check drug interactions, and dispatch immediately.',
      primaryCta: 'Browse Catalog',
      secondaryCta: 'Upload Prescription',
      image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=800&q=80',
      spotlightIcon: '🩺',
      spotlightTitle: 'Dr. Enzo Fernandez & Team',
      spotlightSub: 'PCI Regd. Clinical Desk',
      bgGradient: 'from-[#162936] via-[#0F1E28] to-[#09131A]',
      watermark: 'CLINICAL',
      statBadge: 'Zero Dispensing Errors'
    }
  ];

  useEffect(() => {
    if (isHeroHovered) return;
    const timer = window.setInterval(() => {
      setActiveSlide(prev => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isHeroHovered, heroSlides.length]);

  // Smooth GSAP staggered text & CTA reveal on slide change
  useEffect(() => {
    if (!textContentRef.current) return;
    const targets = textContentRef.current.querySelectorAll('.hero-reveal');
    if (targets.length === 0) return;
    gsap.killTweensOf(targets);
    gsap.fromTo(
      targets,
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform'
      }
    );
  }, [activeSlide]);

  const currentSlide = heroSlides[activeSlide];
  const prevSlideIdx = (activeSlide - 1 + heroSlides.length) % heroSlides.length;
  const nextSlideIdx = (activeSlide + 1) % heroSlides.length;

  // Curated category row matching screenshot
  const categoriesList = [
    { label: 'Personal Care', key: 'Personal Care', icon: '🧴', color: 'from-blue-500/20 to-blue-500/5', desc: 'Skin & body hygiene' },
    { label: 'Diabetic Care', key: 'Medicines', icon: '🩸', color: 'from-red-500/20 to-red-500/5', desc: 'Sugar & BP control' },
    { label: 'Supplements', key: 'Daily Goods', icon: '💊', color: 'from-amber-500/20 to-amber-500/5', desc: 'Active nutrition' },
    { label: 'Medical Devices', key: 'Devices', icon: '🩺', color: 'from-teal-500/20 to-teal-500/5', desc: 'Monitors & first aid' },
    { label: 'Baby Care', key: 'Baby Care', icon: '🍼', color: 'from-rose-500/20 to-rose-500/5', desc: 'Gentle pediatric care' },
    { label: 'Vitamins & Immunity', key: 'Vitamins', icon: '🍊', color: 'from-emerald-500/20 to-emerald-500/5', desc: 'Daily vitality' }
  ];

  // Curated "Todays best deals" managed from CMS
  const todaysDeals = home.todaysDeals;

  // Curated "Recent products / Trending" (take first 4 from backend catalog)
  const recentProducts = products.slice(0, 4);

  return (
    <div className="space-y-12 pb-10 transition-colors">
      
      {/* 1. Full-Width 3D Perspective Hero Carousel (Flush to header bottom border) */}
      <section
        className="relative w-full overflow-hidden transition-colors"
        onMouseEnter={() => setIsHeroHovered(true)}
        onMouseLeave={() => {
          setIsHeroHovered(false);
          setTilt({ x: 0, y: 0 });
        }}
        onMouseMove={e => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
          setTilt({ x: ny, y: nx });
        }}
      >
        {/* Full-Width 3D Hero Stage */}
        <div
          className={`relative w-full bg-gradient-to-br ${currentSlide.bgGradient} text-white pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-14 transition-all duration-700 overflow-hidden border-b border-emerald-900/40 shadow-2xl`}
        >
          {/* Ambient 3D Lighting Orbs */}
          <div className="absolute -top-36 -right-24 w-[520px] h-[520px] bg-emerald-400/15 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute -bottom-36 -left-24 w-[460px] h-[460px] bg-[#F4C24A]/12 rounded-full blur-[120px] pointer-events-none" />
          <div
            className="absolute inset-0 opacity-[0.04] pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.7) 1px, transparent 0)',
              backgroundSize: '28px 28px'
            }}
          />

          {/* Subtle Watermark */}
          <div className="absolute left-8 bottom-2 text-white/[0.04] font-black text-7xl sm:text-9xl tracking-widest select-none pointer-events-none font-heading transition-all duration-700">
            {currentSlide.watermark}
          </div>

          {/* Container-Aligned Internal Wrapper */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
            {/* Static Offer Announcement Pill Inside Carousel */}
            <div className="w-full flex items-center justify-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-emerald-100 text-xs font-semibold shadow-sm flex-wrap justify-center">
                <span className="w-2 h-2 rounded-full bg-[#F4C24A] animate-pulse shrink-0" />
                <span>{home.promoBannerText}</span>
                <span className="px-2 py-0.5 rounded-md bg-[#F4C24A] text-[#1F1F24] font-bold font-mono text-[11px]">
                  {home.promoBannerCode}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Column: GSAP Staggered Animated Slide Content */}
              <div ref={textContentRef} className="lg:col-span-6 space-y-6">
                <div className="hero-reveal inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-emerald-200 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-[#F4C24A]" />
                  <span>{currentSlide.badge}</span>
                </div>

                <div className="space-y-4">
                  <h1 className="hero-reveal text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.1] font-heading">
                    {currentSlide.titlePrefix}{' '}
                    <span className="text-[#F4C24A]">{currentSlide.titleHighlight}</span>{' '}
                    {currentSlide.titleSuffix}
                  </h1>
                  <p className="hero-reveal text-sm sm:text-base text-emerald-100/80 font-normal leading-relaxed max-w-xl">
                    {currentSlide.subtitle}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="hero-reveal flex flex-wrap items-center gap-3.5 pt-1">
                  <button
                    onClick={() => onNavigateToProducts()}
                    className="px-7 py-3.5 rounded-2xl bg-[#F4C24A] hover:bg-[#eab339] text-[#1F1F24] font-bold text-sm shadow-lg shadow-[#F4C24A]/25 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <span>{currentSlide.primaryCta}</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>

                  <button
                    onClick={onUploadRxClick}
                    className="px-6 py-3.5 rounded-2xl bg-white/15 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-bold text-sm shadow-sm active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <FileUp className="w-4 h-4 text-[#F4C24A]" />
                    <span>{currentSlide.secondaryCta}</span>
                  </button>
                </div>

                {/* Rating & Trust Row */}
                <div className="hero-reveal flex items-center gap-3 pt-2">
                  <div className="flex -space-x-2">
                    <img className="w-8 h-8 rounded-full border-2 border-[#123830] object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" alt="Customer" />
                    <img className="w-8 h-8 rounded-full border-2 border-[#123830] object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80" alt="Customer" />
                    <img className="w-8 h-8 rounded-full border-2 border-[#123830] object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80" alt="Customer" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[#F4C24A] text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-[#F4C24A]" />
                      <span>{home.ratingScore}</span>
                    </div>
                    <p className="text-[11px] text-emerald-100/70 font-medium">
                      {home.ratingSubtext}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: 3D Perspective Coverflow Card Deck + Number Controls Below */}
              <div className="lg:col-span-6 flex flex-col items-center gap-5">
                <div
                  className="relative w-full flex items-center justify-center min-h-[360px] sm:min-h-[420px]"
                  style={{ perspective: '1400px' }}
                >
                  <div
                    className="relative w-full max-w-[350px] aspect-[4/5] transition-transform duration-300 ease-out"
                    style={{
                      transformStyle: 'preserve-3d',
                      transform: `rotateX(${tilt.x * 0.55}deg) rotateY(${tilt.y * 0.55}deg)`
                    }}
                  >
                    {heroSlides.map((slide, idx) => {
                      const isCurrent = idx === activeSlide;
                      const isPrev = idx === prevSlideIdx;
                      const isNext = idx === nextSlideIdx;

                      let cardTransform = 'translate3d(0, 0, -260px) scale(0.72)';
                      let zIndex = 1;
                      let opacity = 0;

                      if (isCurrent) {
                        cardTransform = 'translate3d(0, 0, 40px) rotateY(0deg) scale(1)';
                        zIndex = 30;
                        opacity = 1;
                      } else if (isNext) {
                        cardTransform = 'translate3d(26%, 12px, -90px) rotateY(-18deg) scale(0.86)';
                        zIndex = 20;
                        opacity = 0.65;
                      } else if (isPrev) {
                        cardTransform = 'translate3d(-26%, 12px, -90px) rotateY(18deg) scale(0.86)';
                        zIndex = 20;
                        opacity = 0.55;
                      }

                      return (
                        <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); !isCurrent && setActiveSlide(idx); } }}
                          key={slide.id}
                          onClick={() => !isCurrent && setActiveSlide(idx)}
                          style={{
                            transform: cardTransform,
                            zIndex,
                            opacity,
                            transition:
                              'transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease'
                          }}
                          className={`absolute inset-0 rounded-[28px] overflow-hidden border-2 shadow-2xl ${
                            isCurrent
                              ? 'border-[#F4C24A]/60 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.75)]'
                              : 'border-white/15 cursor-pointer hover:opacity-90'
                          }`}
                        >
                          <img
                            src={slide.image}
                            alt={slide.spotlightTitle}
                            className="w-full h-full object-cover object-top"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#081A16] via-transparent to-black/20 opacity-80" />

                          {/* Top Floating 3D Pill */}
                          {isCurrent && (
                            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#F4C24A] text-[#1F1F24] text-[10px] font-black uppercase tracking-wider shadow-lg">
                              {slide.statBadge}
                            </div>
                          )}

                          {/* Bottom Floating Spotlight Pill */}
                          <div className="absolute bottom-4 left-4 right-4 p-3 rounded-2xl bg-[#143832]/90 backdrop-blur-md border border-white/20 text-white shadow-xl flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl shrink-0">
                                {slide.spotlightIcon}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate">{slide.spotlightTitle}</p>
                                <p className="text-[10px] text-emerald-300 font-semibold truncate">
                                  {slide.spotlightSub}
                                </p>
                              </div>
                            </div>
                            <span className="w-7 h-7 rounded-full bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center font-bold text-xs shrink-0">
                              ↗
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Number Controller Below Right Carousel Image */}
                <div className="inline-flex items-center gap-2 px-2 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 shadow-lg">
                  <button
                    type="button"
                    onClick={() => setActiveSlide(prevSlideIdx)}
                    aria-label="Previous slide"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#F4C24A] text-white hover:text-[#1F1F24] flex items-center justify-center transition-all cursor-pointer active:scale-95"
                  >
                    <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
                  </button>
                  <span className="px-3 font-mono text-xs font-extrabold tracking-wider text-white select-none">
                    <span className="text-[#F4C24A]">0{activeSlide + 1}</span>
                    <span className="text-white/40 mx-1">/</span>
                    <span className="text-white/75">0{heroSlides.length}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSlide(nextSlideIdx)}
                    aria-label="Next slide"
                    className="w-8 h-8 rounded-full bg-[#F4C24A] hover:bg-[#eab339] text-[#1F1F24] flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow-sm"
                  >
                    <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-24 py-10 sm:py-16">
        
        {/* 2. Shop by Category (Matching screenshot with "View Category →") */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
                Shop by Category
              </h2>
              <p className="text-xs text-[var(--muted)]">Explore medicines, daily healthcare, and everyday essentials</p>
            </div>
            <button
              onClick={() => onNavigateToProducts()}
              className="text-xs font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View Category</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {categoriesList.map(cat => (
              <button
                key={cat.label}
                onClick={() => onNavigateToProducts(cat.key)}
                className="flex flex-col items-center text-center p-4 rounded-3xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-[var(--edge)] hover:border-[#F4C24A] hover:shadow-lg hover:-translate-y-1 transition-all group cursor-pointer"
              >
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${cat.color} flex items-center justify-center text-3xl mb-3 group-hover:scale-110 transition-transform shadow-xs`}>
                  {cat.icon}
                </div>
                <span className="text-xs font-bold text-[var(--ink)] group-hover:text-[#86600A] dark:group-hover:text-[#F4C24A] transition-colors leading-tight">
                  {cat.label}
                </span>
                <span className="text-[10px] text-[var(--muted)] mt-1 font-medium line-clamp-1">
                  {cat.desc}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 3. Todays Best Deals (Curated 4 cards matching screenshot with "View all →") */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-rose-500 fill-rose-500" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
                {home.todaysDealsTitle}
              </h2>
            </div>
            <button
              onClick={() => onNavigateToProducts()}
              className="text-xs font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {todaysDeals.map(deal => {
              const inCart = cartItems.find(i => i.productId === deal.id);

              return (
                <div
                  key={deal.id}
                  className="group relative flex flex-col justify-between p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-[var(--edge)] hover:border-[#F4C24A] hover:shadow-lg hover:-translate-y-0.5 transition-all min-w-0"
                >
                  <div>
                    {/* Full-bleed Image with Overlaid Save & Rating Badges (Zero whitespace waste) */}
                    <div className="relative w-full h-28 sm:h-40 rounded-lg sm:rounded-xl bg-black/5 dark:bg-white/5 mb-2 sm:mb-2.5 overflow-hidden">
                      <img
                        src={deal.image}
                        alt={deal.name}
                        loading="lazy"
                        onError={e => {
                          (e.currentTarget as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80';
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-[#F4C24A] text-[#1F1F24] font-black text-[10px] shadow-xs">
                        Save ₹{deal.saveAmount}
                      </span>
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-[#1F1F24]/85 text-white backdrop-blur-xs font-bold text-[10px] flex items-center gap-1 shadow-xs">
                        <span className="text-[#F4C24A]">★</span> {deal.rating}
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      <p className="text-[9.5px] text-[var(--muted)] font-bold uppercase tracking-wider">{deal.category}</p>
                      <h3 className="text-xs sm:text-[13px] font-bold text-[var(--ink)] leading-snug line-clamp-2 min-h-[2.25rem]">
                        {deal.name}
                      </h3>
                      <p className="text-[10.5px] text-[var(--muted)]">{deal.unit}</p>
                    </div>
                  </div>

                  {/* Compact Price & Action */}
                  <div className="pt-2.5 border-t border-[var(--hair)] mt-2.5 flex items-center justify-between">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm sm:text-base font-extrabold text-[var(--ink)] font-heading font-mono">
                        ₹{deal.price.toFixed(0)}
                      </span>
                      <span className="text-[11px] text-[var(--muted)] line-through font-mono">
                        ₹{deal.mrp.toFixed(0)}
                      </span>
                    </div>

                    {inCart ? (
                      <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs shadow-xs">
                        <button
                          onClick={() => onUpdateCartQty(deal.id, -1)}
                          className="w-6 h-6 rounded-lg bg-black/10 hover:bg-black/20 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-4 text-center text-xs font-bold">{inCart.quantity}</span>
                        <button
                          onClick={() => onUpdateCartQty(deal.id, 1)}
                          className="w-6 h-6 rounded-lg bg-black/10 hover:bg-black/20 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="relative group/add shrink-0">
                        <button
                          type="button"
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
                          aria-label="Add to Cart"
                          className="w-9 h-9 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] transition-all cursor-pointer flex items-center justify-center shadow-xs hover:shadow-md active:scale-95 border border-[#d6a536]"
                        >
                          <ShoppingBag className="w-4 h-4 fill-[#1F1F24]/15 stroke-[2.2]" />
                        </button>

                        {/* Floating Tooltip */}
                        <div className="pointer-events-none absolute bottom-full mb-2 right-0 opacity-0 translate-y-1 group-hover/add:opacity-100 group-hover/add:translate-y-0 transition-all duration-150 flex flex-col items-end z-30">
                          <div className="px-2.5 py-1 rounded-lg bg-[#1F1F24] text-white text-[10px] font-bold shadow-lg whitespace-nowrap border border-white/10">
                            Add to Cart
                          </div>
                          <div className="w-2 h-2 bg-[#1F1F24] rotate-45 -mt-1 mr-3 border-r border-b border-white/10" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Dual Middle Promotional Cards (Matching screenshot) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Card 1: Maternal Wellness & Care */}
          <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-[#0e2a24] text-white overflow-hidden shadow-lg border border-emerald-800/40 flex items-center justify-between gap-4">
            <div className="space-y-3 z-10 max-w-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 font-bold text-[10px] uppercase tracking-wider">
                16% Discount
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold font-heading leading-tight">
                Maternal Wellness & Baby Care
              </h3>
              <p className="text-xs text-emerald-100/80 leading-relaxed">
                Prenatal supplements, gentle pediatric formulations, and organic baby care products.
              </p>
              <button
                onClick={() => onNavigateToProducts('Baby Care')}
                className="mt-2 px-5 py-2 rounded-xl bg-white text-[#123830] font-bold text-xs hover:bg-emerald-50 transition-colors cursor-pointer"
              >
                Shop Now →
              </button>
            </div>

            <div className="w-32 sm:w-40 aspect-square rounded-2xl overflow-hidden shrink-0 border border-white/15">
              <img
                src="https://images.unsplash.com/photo-1544126592-807ade215a0b?auto=format&fit=crop&w=400&q=80"
                alt="Maternal wellness"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Card 2: Migraine & Head Pain Relief */}
          <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#2D2412] via-[#241D0E] to-[#1A1408] text-white overflow-hidden shadow-lg border border-amber-900/40 flex items-center justify-between gap-4">
            <div className="space-y-3 z-10 max-w-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-[#F4C24A]/25 text-[#F4C24A] font-bold text-[10px] uppercase tracking-wider">
                20% Discount
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold font-heading leading-tight">
                Migraine & Chronic Pain Relief
              </h3>
              <p className="text-xs text-amber-100/80 leading-relaxed">
                Fast-acting analgesics, soothing herbal balms, and doctor-prescribed migraine therapies.
              </p>
              <button
                onClick={() => onNavigateToProducts('Medicines')}
                className="mt-2 px-5 py-2 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs hover:bg-[#eab339] transition-colors cursor-pointer"
              >
                Shop Now →
              </button>
            </div>

            <div className="w-32 sm:w-40 aspect-square rounded-2xl overflow-hidden shrink-0 border border-white/15">
              <img
                src="https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=400&q=80"
                alt="Head pain relief"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

        </section>

        {/* 5. Recent Products / Trending Highlights (Curated 4 items with "View all products →") */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
                Recent Formulations
              </h2>
              <p className="text-xs text-[var(--muted)]">Curated physician recommendations and popular essentials</p>
            </div>
            <button
              onClick={() => onNavigateToProducts()}
              className="text-xs font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View all products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {recentProducts.map(p => {
              const inCart = cartItems.find(i => i.productId === p.id);
              const price = p.sellingPrice || p.mrp || 120;
              const mrp = p.mrp || price * 1.15;

              return (
                <div
                  key={p.id}
                  className="group relative flex flex-col justify-between p-2.5 sm:p-4 rounded-2xl sm:rounded-3xl bg-[var(--card)] hover:bg-[var(--card-solid)] border border-[var(--edge)] hover:border-[#F4C24A] hover:shadow-xl hover:-translate-y-1 transition-all min-w-0"
                >
                  <div>
                    <div className="w-full aspect-[4/3] rounded-xl sm:rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-center p-3 sm:p-4 mb-2 sm:mb-3">
                      <div className="text-4xl">💊</div>
                    </div>
                    <p className="text-[10px] text-[var(--muted)] font-semibold uppercase">{p.category || 'Medicine'}</p>
                    <h3
                      onClick={() => onViewProductDetails(p)}
                      className="text-sm font-bold text-[var(--ink)] leading-snug line-clamp-2 cursor-pointer hover:text-[#F4C24A] transition-colors"
                    >
                      {p.name}
                    </h3>
                    <p className="text-[11px] text-[var(--muted)]">{p.unit || 'Pack'}</p>
                  </div>

                  <div className="pt-3 border-t border-[var(--hair)] mt-3 flex items-center justify-between">
                    <div>
                      <span className="text-base font-extrabold text-[var(--ink)] font-heading">
                        ₹{price.toFixed(2)}
                      </span>
                    </div>

                    {inCart ? (
                      <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs">
                        <button
                          onClick={() => onUpdateCartQty(p.id, -1)}
                          className="w-6 h-6 rounded-lg bg-black/10 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-4 text-center text-xs font-bold">{inCart.quantity}</span>
                        <button
                          onClick={() => onUpdateCartQty(p.id, 1)}
                          className="w-6 h-6 rounded-lg bg-black/10 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() =>
                          onAddToCart({
                            productId: p.id,
                            name: p.name,
                            brand: p.brand || 'Mediseba',
                            price,
                            mrp,
                            quantity: 1,
                            unit: p.unit || 'Pack',
                            requiresPrescription: !!p.requiresPrescription,
                            category: p.category || 'General'
                          })
                        }
                        className="px-3.5 py-2 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-[#F4C24A] text-[var(--ink)] hover:text-[#1F1F24] font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5"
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
        </section>

        {/* 6. Dedicated Coming Soon Products Showcase */}
        <PublicComingSoon onExploreAll={() => onNavigateToProducts()} />

        {/* 7. Why Choose Us Section (Adapted from hirelabour.netlify.app reference) */}
        <PublicWhyChooseSection
          onLearnMore={() => onNavigateToProducts()}
          onExploreProducts={() => onNavigateToProducts()}
        />

        {/* 8. What our Customers say (Matching screenshot) */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-heading tracking-tight">
            What our Customers say
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--edge)] space-y-3">
              <div className="flex text-amber-400 text-xs">★★★★★</div>
              <p className="text-xs text-[var(--ink)] leading-relaxed italic">
                "The consultation was on-time and the support team was super helpful. My prescription was approved within 5 minutes and delivered cold-chain in Worli."
              </p>
              <div className="pt-2 border-t border-[var(--hair)]">
                <p className="text-xs font-bold text-[var(--ink)]">Aarav Mehta</p>
                <p className="text-[10px] text-[var(--muted)]">Verified Chronic Care Patient</p>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--edge)] space-y-3">
              <div className="flex text-amber-400 text-xs">★★★★★</div>
              <p className="text-xs text-[var(--ink)] leading-relaxed italic">
                "Ordering my mother's cardiac medications and daily organic grocery supplies together saved so much hassle. 100% genuine DCGI batch seals."
              </p>
              <div className="pt-2 border-t border-[var(--hair)]">
                <p className="text-xs font-bold text-[var(--ink)]">Priyanka Sharma</p>
                <p className="text-[10px] text-[var(--muted)]">Verified Customer, Mumbai Central</p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. "Have Any Query? Feel Free to Contact / Get in Touch" Callout */}
        <PublicContactCallout onGetInTouchClick={onOpenContactModal} />

      </div>
    </div>
  );
};
