import React, { useState, useEffect } from 'react';
import {
  Bell,
  Sparkles,
  BookOpen,
  Clock,
  Tag,
  X,
  Share2,
  Check,
  Copy,
  Zap,
  Pin
} from 'lucide-react';
import { BlogPost } from './types.js';
import { PageBanner } from '../common/PageBanner.js';
import { SearchInput } from '../common/SearchInput.js';
import { SegmentTabs, TabItem } from '../common/SegmentTabs.js';
import {
  StoreOffer,
  getStoreOffers,
  OFFERS_UPDATED_EVENT
} from './offersStore.js';
import { useCmsContent } from './cmsStore.js';

interface PublicAnnouncementsBlogsProps {
  onNavigateToHome?: () => void;
}

export const PublicAnnouncementsBlogs: React.FC<PublicAnnouncementsBlogsProps> = ({
  onNavigateToHome
}) => {
  const cms = useCmsContent();
  const blogs = cms.blogs;
  const announcements = cms.announcements;
  const [offers, setOffers] = useState<StoreOffer[]>(() =>
    getStoreOffers().filter(o => o.isActive)
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeReadingBlog, setActiveReadingBlog] = useState<BlogPost | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // Pinning support for Announcements & Clinical Articles
  const [pinnedAnnouncements, setPinnedAnnouncements] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('mediseba_pinned_announcements');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [pinnedBlogIds, setPinnedBlogIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('mediseba_pinned_blogs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const togglePinAnnouncement = (ann: string) => {
    setPinnedAnnouncements(prev => {
      const next = prev.includes(ann) ? prev.filter(a => a !== ann) : [ann, ...prev];
      try {
        localStorage.setItem('mediseba_pinned_announcements', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const togglePinBlog = (e: React.MouseEvent, blogId: string) => {
    e.stopPropagation();
    setPinnedBlogIds(prev => {
      const next = prev.includes(blogId) ? prev.filter(id => id !== blogId) : [blogId, ...prev];
      try {
        localStorage.setItem('mediseba_pinned_blogs', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const sortedAnnouncements = [...announcements].sort((a, b) => {
    const aPinned = pinnedAnnouncements.includes(a) ? 0 : 1;
    const bPinned = pinnedAnnouncements.includes(b) ? 0 : 1;
    return aPinned - bPinned;
  });

  useEffect(() => {
    const syncOffers = () => setOffers(getStoreOffers().filter(o => o.isActive));
    window.addEventListener(OFFERS_UPDATED_EVENT, syncOffers);
    window.addEventListener('storage', syncOffers);
    return () => {
      window.removeEventListener(OFFERS_UPDATED_EVENT, syncOffers);
      window.removeEventListener('storage', syncOffers);
    };
  }, []);

  const categories = ['All', 'Live Offers', 'Seasonal Care', 'Storage & Safety', 'Prescription Guide', 'First Aid'];

  const tabs: TabItem[] = categories.map(cat => ({
    key: cat,
    label: cat,
    badge: cat === 'Live Offers' ? offers.length : undefined
  }));

  const filteredOffers = offers.filter(o => {
    if (selectedCategory !== 'Live Offers' && selectedCategory !== 'All') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        o.title.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.code.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredBlogs = blogs
    .filter(b => {
      if (selectedCategory === 'Live Offers') return false;
      if (selectedCategory !== 'All' && b.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return b.title.toLowerCase().includes(q) || b.excerpt.toLowerCase().includes(q) || b.tags.some(t => t.toLowerCase().includes(q));
      }
      return true;
    })
    .sort((a, b) => {
      const aPinned = pinnedBlogIds.includes(a.id) ? 0 : 1;
      const bPinned = pinnedBlogIds.includes(b.id) ? 0 : 1;
      return aPinned - bPinned;
    });

  const handleCopyCode = (id: string, code: string) => {
    void navigator.clipboard?.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const featuredBlog = blogs.find(b => b.featured) || blogs[0];

  const handleShare = () => {
    void navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="w-full space-y-10">
      <PageBanner
        badgeText="Clinical Health Library & Official Notices"
        badgeIcon={<BookOpen className="w-3.5 h-3.5" />}
        title="ANNOUNCEMENTS & BLOGS"
        breadcrumbLabel="Announcements"
        onNavigateToHome={onNavigateToHome}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 space-y-8">
      {/* Top Section: Compact 4-Card Official Pharmacy Announcements Row */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#F4C24A]" />
            <h2 className="text-sm font-bold text-[var(--ink)]">Official Pharmacy Announcements &amp; Store News</h2>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {announcements.length} Live Notices
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {sortedAnnouncements.slice(0, 4).map((ann, idx) => {
            const isPinned = pinnedAnnouncements.includes(ann);
            return (
              <div
                key={idx}
                className={`p-3 rounded-xl border flex items-start justify-between gap-2 shadow-2xs transition-all ${
                  isPinned
                    ? 'bg-[#F4C24A]/10 border-[#F4C24A] ring-1 ring-[#F4C24A]/30'
                    : 'bg-[var(--card)] border-[var(--edge)] hover:border-[#F4C24A]'
                }`}
              >
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center shrink-0 text-[11px] mt-0.5">
                    📢
                  </div>
                  <div className="min-w-0">
                    {isPinned && (
                      <span className="inline-block text-[9px] font-black uppercase text-[#86600A] dark:text-[#F4C24A] mb-0.5">
                        Pinned Notice
                      </span>
                    )}
                    <p className="text-[11px] text-[var(--ink)] font-semibold leading-snug line-clamp-2">
                      {ann}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => togglePinAnnouncement(ann)}
                  title={isPinned ? 'Unpin announcement' : 'Pin announcement'}
                  aria-label={isPinned ? 'Unpin announcement' : 'Pin announcement'}
                  className={`p-1 rounded-lg transition-colors cursor-pointer shrink-0 ${
                    isPinned
                      ? 'bg-[#F4C24A] text-[#1F1F24]'
                      : 'text-[var(--muted)] hover:text-[#86600A] dark:hover:text-[#F4C24A] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  <Pin className={`w-3 h-3 ${isPinned ? 'fill-current' : ''}`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Blog & Offers Header */}
      <div className="space-y-4 pt-4 border-t border-[var(--edge)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] text-xs font-bold uppercase tracking-wider mb-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Clinical Health Library &amp; Live Sales</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)] font-heading">
              Pharmacy Health News, Guides &amp; Offers
            </h2>
          </div>

          {/* Common Module SearchInput */}
          <div className="w-full sm:w-72">
            <SearchInput
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              placeholder="Search guides, sales, or promo codes..."
              size="sm"
              containerClassName="w-full"
            />
          </div>
        </div>

        {/* Common SegmentTabs Filter Bar including Live Offers */}
        <div className="overflow-x-auto pb-1">
          <SegmentTabs
            tabs={tabs}
            activeTab={selectedCategory}
            onChange={cat => setSelectedCategory(cat)}
            size="sm"
            variant="brand"
          />
        </div>
      </div>

      {/* Live Offers & Sales Grid (Shown when All or Live Offers tab is selected) */}
      {(selectedCategory === 'Live Offers' || selectedCategory === 'All') && filteredOffers.length > 0 && (
        <div className="space-y-3">
          {selectedCategory === 'All' && (
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#F4C24A] fill-current" />
                <span>Live Sales &amp; Offers ({filteredOffers.length})</span>
              </h3>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredOffers.map(offer => {
                const isCopied = copiedCodeId === offer.id;
                return (
                  <div
                    key={offer.id}
                    className="p-4 rounded-2xl bg-[var(--card)] border border-[var(--edge)] hover:border-[#F4C24A] transition-all flex flex-col justify-between gap-3 shadow-xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F4C24A] text-[#1F1F24] font-black text-[9.5px] uppercase">
                          <Zap className="w-2.5 h-2.5 fill-current" />
                          {offer.discountLabel}
                        </span>
                        <span className="text-[9.5px] font-semibold text-[var(--muted)]">
                          Till {offer.validTill}
                        </span>
                      </div>
                      <h3 className="text-xs font-bold text-[var(--ink)] font-heading line-clamp-1">{offer.title}</h3>
                      <p className="text-[11px] text-[var(--muted)] leading-snug line-clamp-2">{offer.description}</p>
                    </div>

                    <div className="pt-2.5 border-t border-[var(--hair)] flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#F4C24A]/15 border border-[#F4C24A]/30 text-[11px] font-black font-mono text-[#86600A] dark:text-[#F4C24A]">
                        {offer.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(offer.id, offer.code)}
                        className="px-2.5 py-1 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-[#F4C24A] text-[var(--ink)] hover:text-[#1F1F24] text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                      >
                        {isCopied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        <span>{isCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
        </div>
      )}

      {selectedCategory === 'Live Offers' && filteredOffers.length === 0 && (
        <div className="p-10 rounded-3xl bg-[var(--card)] border border-[var(--edge)] text-center text-xs text-[var(--muted)]">
          No live offers matched your search.
        </div>
      )}

      {/* Featured Big Article */}
      {selectedCategory === 'All' && !searchQuery && featuredBlog && (
        <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveReadingBlog(featuredBlog); } }}
          onClick={() => setActiveReadingBlog(featuredBlog)}
          className="wharf-card rounded-[28px] overflow-hidden border border-[var(--edge)] cursor-pointer group hover:border-[#F4C24A] transition-all grid grid-cols-1 lg:grid-cols-12 shadow-[var(--shadow)]"
        >
          <div className="lg:col-span-7 h-64 lg:h-auto overflow-hidden relative">
            <img
              src={featuredBlog.imageUrl}
              alt={featuredBlog.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#1F1F24]/80 text-[#F4C24A] font-bold text-xs backdrop-blur-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Featured Clinical Guide
            </span>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <span className="font-bold text-[#86600A] dark:text-[#F4C24A] uppercase text-[10px] tracking-wider">
                  {featuredBlog.category}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {featuredBlog.readTime}</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink)] font-heading leading-snug group-hover:text-[#86600A] dark:group-hover:text-[#F4C24A] transition-colors">
                {featuredBlog.title}
              </h2>

              <p className="text-xs text-[var(--muted)] leading-relaxed line-clamp-3">
                {featuredBlog.excerpt}
              </p>
            </div>

            <div className="pt-4 border-t border-[var(--hair)] flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[var(--ink)]">{featuredBlog.author}</p>
                <p className="text-[10px] text-[var(--muted)]">{featuredBlog.authorRole}</p>
              </div>
              <span className="text-xs font-bold text-[#86600A] dark:text-[#F4C24A] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Read Article →
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Articles (4 cards per row on desktop, with Pin support) */}
      {filteredBlogs.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredBlogs.map(blog => {
            const isPinned = pinnedBlogIds.includes(blog.id);
            return (
              <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveReadingBlog(blog); } }}
                key={blog.id}
                onClick={() => setActiveReadingBlog(blog)}
                className={`wharf-card rounded-[22px] overflow-hidden border cursor-pointer group hover:-translate-y-1 transition-all flex flex-col justify-between shadow-[var(--shadow)] ${
                  isPinned
                    ? 'border-[#F4C24A] ring-1 ring-[#F4C24A]/40'
                    : 'border-[var(--edge)] hover:border-[#F4C24A]'
                }`}
              >
                <div className="h-36 overflow-hidden relative">
                  <img
                    src={blog.imageUrl}
                    alt={blog.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/65 text-white font-bold text-[9.5px] backdrop-blur-xs">
                    {blog.category}
                  </span>
                  <button
                    type="button"
                    onClick={e => togglePinBlog(e, blog.id)}
                    title={isPinned ? 'Unpin guide' : 'Pin guide'}
                    aria-label={isPinned ? 'Unpin guide' : 'Pin guide'}
                    className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                      isPinned
                        ? 'bg-[#F4C24A] text-[#1F1F24]'
                        : 'bg-black/55 text-white hover:bg-[#F4C24A] hover:text-[#1F1F24]'
                    }`}
                  >
                    <Pin className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[10px] text-[var(--muted)]">
                      <span>{blog.date}</span>
                      <span>•</span>
                      <span>{blog.readTime}</span>
                    </div>
                    <h3 className="text-xs sm:text-[13px] font-bold text-[var(--ink)] leading-snug group-hover:text-[#86600A] dark:group-hover:text-[#F4C24A] transition-colors line-clamp-2">
                      {blog.title}
                    </h3>
                    <p className="text-[11px] text-[var(--muted)] line-clamp-2 leading-relaxed">
                      {blog.excerpt}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[var(--hair)] flex items-center justify-between text-xs">
                    <span className="text-[10.5px] font-bold text-[var(--ink)] truncate max-w-[120px]">
                      {blog.author}
                    </span>
                    <span className="text-[11px] font-bold text-[#86600A] dark:text-[#F4C24A] flex items-center gap-1 shrink-0">
                      Read →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Article Reading Modal */}
      {activeReadingBlog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--card)] border border-[var(--edge)] rounded-[28px] shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-10 space-y-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[var(--hair)] pb-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] font-bold text-xs uppercase tracking-wider">
                  {activeReadingBlog.category}
                </span>
                <span className="text-xs text-[var(--muted)]">• {activeReadingBlog.readTime}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleShare}
                  className="p-2 rounded-xl border border-[var(--hair)] hover:border-[#F4C24A] text-xs font-bold text-[var(--ink)] flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
                  <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
                </button>
                <button
                  onClick={() => setActiveReadingBlog(null)}
                  className="w-8 h-8 rounded-xl border border-[var(--hair)] text-[var(--muted)] hover:text-[var(--ink)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)] font-heading leading-tight">
                {activeReadingBlog.title}
              </h1>

              <div className="flex items-center gap-3 text-xs text-[var(--muted)] pb-2">
                <span>By <strong className="text-[var(--ink)]">{activeReadingBlog.author}</strong> ({activeReadingBlog.authorRole})</span>
                <span>•</span>
                <span>Published on {activeReadingBlog.date}</span>
              </div>
            </div>

            <div className="w-full h-64 sm:h-80 rounded-2xl overflow-hidden">
              <img
                src={activeReadingBlog.imageUrl}
                alt={activeReadingBlog.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="prose prose-neutral dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed space-y-4 text-[var(--ink)] whitespace-pre-line">
              {activeReadingBlog.content}
            </div>

            {/* Tags */}
            <div className="pt-4 border-t border-[var(--hair)] flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[var(--muted)] flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" /> Tags:
              </span>
              {activeReadingBlog.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-lg bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[11px] font-semibold text-[var(--ink)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
