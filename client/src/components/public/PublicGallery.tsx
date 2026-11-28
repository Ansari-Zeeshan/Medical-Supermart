import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import gsap from 'gsap';
import {
  Camera,
  MapPin,
  Calendar,
  Maximize2,
  ChevronRight
} from 'lucide-react';
import { GalleryItem } from './types.js';
import { Modal } from '../common/Modal.js';
import { SegmentTabs, TabItem } from '../common/SegmentTabs.js';
import { PageBanner } from '../common/PageBanner.js';
import { useCmsContent } from './cmsStore.js';

interface PublicGalleryProps {
  onNavigateToHome?: () => void;
}

export const PublicGallery: React.FC<PublicGalleryProps> = ({
  onNavigateToHome
}) => {
  const cms = useCmsContent();
  const gallery = cms.gallery;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeLightboxItem, setActiveLightboxItem] = useState<GalleryItem | null>(null);
  const [layoutTick, setLayoutTick] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const hasInitializedRef = useRef(false);

  const categories = [
    'All',
    'Flagship Stores',
    'Medical Camps',
    'Awards & Accreditations',
    'CSR & Community'
  ];

  const getCategoryCount = (cat: string) => {
    if (cat === 'All') return gallery.length;
    return gallery.filter(item => item.category === cat).length;
  };

  const galleryTabs: TabItem[] = categories.map(cat => ({
    key: cat,
    label: cat,
    badge: getCategoryCount(cat)
  }));

  const filteredItems = gallery.filter(item => {
    if (selectedCategory === 'All') return true;
    return item.category === selectedCategory;
  });

  // Recompute 2D layout on window resize
  useEffect(() => {
    const handleResize = () => setLayoutTick(t => t + 1);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // True Filterizr-style smooth 2D GSAP animation:
  // All items remain mounted; non-matching items smoothly scale down & fade out in place,
  // while matching items smoothly glide in 2D space into their new grid slots.
  useLayoutEffect(() => {
    const container = gridRef.current;
    if (!container) return;

    const cards = Array.from(container.children) as HTMLElement[];
    if (cards.length === 0) return;

    const containerWidth = container.clientWidth;
    if (containerWidth === 0) return;

    const cols = containerWidth >= 1024 ? 3 : containerWidth >= 640 ? 2 : 1;
    const gap = 28;
    const colWidth = (containerWidth - gap * (cols - 1)) / cols;

    // First set uniform column width so offsetHeight measures accurately
    cards.forEach(card => {
      card.style.width = `${colWidth}px`;
    });

    const cardHeight = Math.max(...cards.map(c => c.offsetHeight), 340);
    let matchIndex = 0;

    cards.forEach(card => {
      const cat = card.getAttribute('data-category') || '';
      const isMatch = selectedCategory === 'All' || cat === selectedCategory;

      if (isMatch) {
        const col = matchIndex % cols;
        const row = Math.floor(matchIndex / cols);
        const targetX = col * (colWidth + gap);
        const targetY = row * (cardHeight + gap);
        matchIndex++;

        card.style.pointerEvents = 'auto';
        card.style.zIndex = '2';

        if (!hasInitializedRef.current) {
          gsap.set(card, { x: targetX, y: targetY, scale: 1, opacity: 1 });
        } else {
          gsap.to(card, {
            x: targetX,
            y: targetY,
            scale: 1,
            opacity: 1,
            duration: 0.55,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        }
      } else {
        card.style.pointerEvents = 'none';
        card.style.zIndex = '1';

        if (!hasInitializedRef.current) {
          gsap.set(card, { scale: 0.25, opacity: 0 });
        } else {
          gsap.to(card, {
            scale: 0.25,
            opacity: 0,
            duration: 0.45,
            ease: 'power3.inOut',
            overwrite: 'auto'
          });
        }
      }
    });

    const rows = Math.ceil(matchIndex / cols);
    const totalHeight = rows > 0 ? rows * cardHeight + (rows - 1) * gap : 0;

    if (!hasInitializedRef.current) {
      container.style.height = `${totalHeight}px`;
      hasInitializedRef.current = true;
    } else {
      gsap.to(container, {
        height: totalHeight,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto'
      });
    }
  }, [selectedCategory, layoutTick]);

  return (
    <div className="w-full space-y-12 sm:space-y-14 animate-in fade-in duration-300">
      {/* 1. Common Unified Page Banner */}
      <PageBanner
        badgeText="Pharmaceutical Excellence & Clinical Archive"
        badgeIcon={<Camera className="w-3.5 h-3.5" />}
        title="OUR GALLERY"
        breadcrumbLabel="Gallery"
        onNavigateToHome={onNavigateToHome}
      />

      {/* 2. Main Title & Centered Filter Navigation (Modeled after hirelabour.netlify.app/gallery) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-[11px] font-bold text-[#86600A] dark:text-[#F4C24A] uppercase tracking-wider block">
            Visual Milestones &amp; Dispensing Cleanrooms
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)] font-heading">
            Clinical Supermarts, Camps &amp; Accreditations
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
            Witness our cleanroom compounding setups, neighborhood diabetic screenings, ISO/WHO-GPP accreditations, and community healthcare initiatives across Mumbai.
          </p>
        </div>

        {/* Centered Premium Animated Filter Bar */}
        <div className="flex flex-col items-center gap-3 pb-2">
          <div className="p-1.5 rounded-2xl bg-[var(--card)] border border-[var(--edge)] shadow-md backdrop-blur-md">
            <SegmentTabs
              tabs={galleryTabs}
              activeTab={selectedCategory}
              onChange={cat => setSelectedCategory(cat)}
              size="md"
              variant="brand"
            />
          </div>
          <p className="text-[11px] font-medium text-[var(--muted)]">
            Showing <strong className="text-[var(--ink)]">{filteredItems.length}</strong> of{' '}
            <strong className="text-[var(--ink)]">{gallery.length}</strong> clinical milestones
          </p>
        </div>

        {/* 3. Persistent 2D Animated Gallery Container (Filterizr-style smooth transform/opacity) */}
        <div className="pb-12">
          <div
            ref={gridRef}
            className="relative w-full"
          >
            {gallery.map(item => (
              <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveLightboxItem(item); } }}
                key={item.id}
                data-gallery-id={item.id}
                data-category={item.category}
                onClick={() => setActiveLightboxItem(item)}
                className="group absolute top-0 left-0 rounded-3xl overflow-hidden bg-[var(--card)] border border-[var(--edge)] hover:border-[#F4C24A] hover:shadow-2xl transition-colors duration-300 cursor-pointer flex flex-col justify-between shadow-[var(--shadow)] will-change-transform"
              >
              {/* Image Container with Hover Zoom & Slide-Up Translucent Overlay */}
              <div className="aspect-[16/11] overflow-hidden relative bg-black/5 dark:bg-white/5">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />

                {/* Subtle static category tag */}
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-black/60 backdrop-blur-md text-[10px] font-bold text-white uppercase tracking-wider border border-white/10">
                  {item.category}
                </div>

                {/* Slide-Up Translucent Hover Overlay (Exact HireLabour Gallery pattern) */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-400 flex flex-col justify-between p-5">
                  <div className="flex justify-end">
                    <div className="w-10 h-10 rounded-2xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                      <Maximize2 className="w-5 h-5 stroke-[2.2]" />
                    </div>
                  </div>

                  <div className="space-y-1 transform translate-y-3 group-hover:translate-y-0 transition-transform duration-300">
                    <span className="text-[10px] font-bold text-[#F4C24A] uppercase tracking-wider block">
                      {item.category}
                    </span>
                    <h4 className="text-sm font-extrabold text-white leading-tight font-heading">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-gray-300 flex items-center gap-1.5 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#F4C24A]" />
                      <span>{item.location}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Card Body & Information */}
              <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                      <span>{item.date}</span>
                    </span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Verified Event
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-[var(--ink)] font-heading group-hover:text-[#86600A] dark:group-hover:text-[#F4C24A] transition-colors leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs text-[var(--muted)] line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--hair)] flex items-center justify-between text-xs font-bold text-[#86600A] dark:text-[#F4C24A]">
                  <span className="flex items-center gap-1.5 text-[11px] text-[var(--muted)] font-normal">
                    <MapPin className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                    <span className="line-clamp-1">{item.location}</span>
                  </span>
                  <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0">
                    <span>Inspect</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          ))}
          </div>
        </div>
      </div>

      {/* 4. High-Resolution Animated Lightbox Modal (Uses Master Modal) */}
      {activeLightboxItem && (
        <Modal
          isOpen={!!activeLightboxItem}
          onClose={() => setActiveLightboxItem(null)}
          title={activeLightboxItem.title}
          subtitle={`${activeLightboxItem.category} • ${activeLightboxItem.location}`}
          icon={<Camera className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
          maxWidth="4xl"
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-[var(--muted)]">
                Recorded: <strong>{activeLightboxItem.date}</strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveLightboxItem(null)}
                className="px-5 py-2 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs cursor-pointer hover:bg-[#e0b040] transition-colors"
              >
                Close Preview
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black relative">
              <img
                src={activeLightboxItem.imageUrl}
                alt={activeLightboxItem.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] font-bold uppercase text-[10px]">
                  {activeLightboxItem.category}
                </span>
                <span className="text-[var(--muted)] flex items-center gap-1 font-mono">
                  <MapPin className="w-3.5 h-3.5 text-[#F4C24A]" />
                  <span>{activeLightboxItem.location}</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink)] leading-relaxed font-medium">
                {activeLightboxItem.description}
              </p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
