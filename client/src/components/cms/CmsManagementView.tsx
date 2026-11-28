import React, { useState, useEffect } from 'react';
import {
  Globe,
  Home,
  Building2,
  Bell,
  Camera,
  HelpCircle,
  Tag,
  Phone,
  Plus,
  Trash2,
  Edit3,
  Save,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  Star,
  AlertCircle,
  Clock,
  ShieldAlert
} from 'lucide-react';
import { Button } from '../common/Button.js';
import { Modal } from '../common/Modal.js';
import { ConfirmDialog } from '../common/ConfirmDialog.js';
import { SegmentTabs, TabItem } from '../common/SegmentTabs.js';
import { SelectDropdown } from '../common/SelectDropdown.js';
import { ImageUploadField } from '../common/ImageUploadField.js';
import {
  CmsContent,
  HomeDealItem,
  CmsTeamMember,
  CmsTrashGroup,
  CmsTrashItem,
  getCmsContent,
  saveCmsContent,
  resetCmsContent,
  getCmsTrash,
  saveCmsTrash,
  addToCmsTrash,
  TRASH_RETENTION_DAYS
} from '../public/cmsStore.js';
import { BlogPost, GalleryItem, FaqItem } from '../public/types.js';
import {
  StoreOffer,
  getStoreOffers,
  saveStoreOffers,
  DEFAULT_STORE_OFFERS
} from '../public/offersStore.js';

type CmsSectionTab =
  | 'home'
  | 'about'
  | 'announcements_blogs'
  | 'gallery'
  | 'faq'
  | 'offers'
  | 'contact_footer'
  | 'trash';

interface PendingTrashDelete {
  group: CmsTrashGroup;
  category?: string;
  title: string;
  subtitle?: string;
  image?: string;
  payload: unknown;
  onRemove: () => void;
}

interface CmsManagementViewProps {
  onPreviewStorefront?: () => void;
}

export const CmsManagementView: React.FC<CmsManagementViewProps> = ({
  onPreviewStorefront
}) => {
  const [cms, setCms] = useState<CmsContent>(() => getCmsContent());
  const [offers, setOffers] = useState<StoreOffer[]>(() => getStoreOffers());
  const [trash, setTrash] = useState<CmsTrashItem[]>(() => getCmsTrash());
  const [trashGroupFilter, setTrashGroupFilter] = useState<'All' | CmsTrashGroup>('All');
  const [activeTab, setActiveTab] = useState<CmsSectionTab>('home');
  const [saveBanner, setSaveBanner] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<PendingTrashDelete | null>(null);
  const [pendingPermanentDelete, setPendingPermanentDelete] = useState<CmsTrashItem | null>(null);
  const [isEmptyTrashConfirmOpen, setIsEmptyTrashConfirmOpen] = useState(false);

  // Modal states for array items
  const [editingDeal, setEditingDeal] = useState<HomeDealItem | null>(null);
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);

  const [editingMember, setEditingMember] = useState<CmsTeamMember | null>(null);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);

  const [newAnnouncementText, setNewAnnouncementText] = useState('');
  const [editingAnnouncementIdx, setEditingAnnouncementIdx] = useState<number | null>(null);

  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
  const [blogTitleError, setBlogTitleError] = useState<string | null>(null);

  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);

  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);

  const [editingOffer, setEditingOffer] = useState<StoreOffer | null>(null);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);

  useEffect(() => {
    if (!saveBanner && !saveError) return;
    const t = setTimeout(() => {
      setSaveBanner(null);
      setSaveError(null);
    }, 3500);
    return () => clearTimeout(t);
  }, [saveBanner, saveError]);

  const persistCms = (nextCms: CmsContent, msg = 'Storefront content updated & published live!') => {
    setCms(nextCms);
    const ok = saveCmsContent(nextCms);
    if (ok) {
      setSaveBanner(msg);
      setSaveError(null);
    } else {
      setSaveError('Storage quota exceeded! Try using smaller images or direct image URLs.');
    }
  };

  const persistOffers = (nextOffers: StoreOffer[], msg = 'Offers & promo codes updated live!') => {
    setOffers(nextOffers);
    saveStoreOffers(nextOffers);
    setSaveBanner(msg);
  };

  const handleResetAll = () => {
    const defaults = resetCmsContent();
    setCms(defaults);
    saveStoreOffers(DEFAULT_STORE_OFFERS);
    setOffers(DEFAULT_STORE_OFFERS);
    setIsResetConfirmOpen(false);
    setSaveBanner('All CMS pages & offers restored to factory defaults.');
  };

  const confirmMoveToTrash = () => {
    if (!pendingDelete) return;
    const nextTrash = addToCmsTrash({
      group: pendingDelete.group,
      category: pendingDelete.category,
      title: pendingDelete.title,
      subtitle: pendingDelete.subtitle,
      image: pendingDelete.image,
      payload: pendingDelete.payload
    });
    setTrash(nextTrash);
    pendingDelete.onRemove();
    setPendingDelete(null);
    setSaveBanner(`Moved to Trash. Recoverable for ${TRASH_RETENTION_DAYS} days.`);
  };

  const handleRestoreTrashItem = (item: CmsTrashItem) => {
    switch (item.group) {
      case 'Homepage Deals': {
        const deal = item.payload as HomeDealItem;
        const exists = cms.home.todaysDeals.some(d => d.id === deal.id);
        const nextDeals = exists ? cms.home.todaysDeals : [deal, ...cms.home.todaysDeals];
        persistCms({ ...cms, home: { ...cms.home, todaysDeals: nextDeals } }, `Restored "${item.title}" to Homepage Deals.`);
        break;
      }
      case 'Team Members': {
        const member = item.payload as CmsTeamMember;
        const exists = cms.about.teamMembers.some(m => m.id === member.id);
        const nextMembers = exists ? cms.about.teamMembers : [...cms.about.teamMembers, member];
        persistCms({ ...cms, about: { ...cms.about, teamMembers: nextMembers } }, `Restored "${item.title}" to Team Members.`);
        break;
      }
      case 'Announcements': {
        const text = item.payload as string;
        persistCms({ ...cms, announcements: [text, ...cms.announcements] }, 'Restored announcement.');
        break;
      }
      case 'Health Blogs': {
        const blog = item.payload as BlogPost;
        const exists = cms.blogs.some(b => b.id === blog.id);
        const nextBlogs = exists ? cms.blogs : [blog, ...cms.blogs];
        persistCms({ ...cms, blogs: nextBlogs }, `Restored "${item.title}" to Health Blogs.`);
        break;
      }
      case 'Gallery': {
        const gal = item.payload as GalleryItem;
        const exists = cms.gallery.some(g => g.id === gal.id);
        const nextGallery = exists ? cms.gallery : [gal, ...cms.gallery];
        persistCms({ ...cms, gallery: nextGallery }, `Restored "${item.title}" to Gallery.`);
        break;
      }
      case 'FAQ': {
        const faq = item.payload as FaqItem;
        const exists = cms.faqs.some(f => f.id === faq.id);
        const nextFaqs = exists ? cms.faqs : [...cms.faqs, faq];
        persistCms({ ...cms, faqs: nextFaqs }, 'Restored FAQ item.');
        break;
      }
      case 'Offers & Sales': {
        const offer = item.payload as StoreOffer;
        const exists = offers.some(o => o.id === offer.id);
        const nextOffers = exists ? offers : [offer, ...offers];
        persistOffers(nextOffers, `Restored "${item.title}" to Offers & Sales.`);
        break;
      }
    }
    const remainingTrash = trash.filter(t => t.trashId !== item.trashId);
    saveCmsTrash(remainingTrash);
    setTrash(remainingTrash);
  };

  const handlePermanentDeleteItem = () => {
    if (!pendingPermanentDelete) return;
    const nextTrash = trash.filter(t => t.trashId !== pendingPermanentDelete.trashId);
    saveCmsTrash(nextTrash);
    setTrash(nextTrash);
    setPendingPermanentDelete(null);
    setSaveBanner('Item permanently deleted forever.');
  };

  const handleEmptyTrash = () => {
    saveCmsTrash([]);
    setTrash([]);
    setIsEmptyTrashConfirmOpen(false);
    setSaveBanner('Trash emptied permanently.');
  };

  const formatRemainingTime = (expiresAt: number) => {
    const diffMs = Math.max(0, expiresAt - Date.now());
    const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    const hours = Math.floor((diffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    if (days > 0) return `${days}d ${hours}h left`;
    return `${Math.max(1, hours)}h left`;
  };

  const sectionTabs: TabItem[] = [
    { key: 'home', label: 'Homepage', icon: <Home className="w-3.5 h-3.5" /> },
    { key: 'about', label: 'About Us', icon: <Building2 className="w-3.5 h-3.5" /> },
    {
      key: 'announcements_blogs',
      label: 'Announcements & Blogs',
      icon: <Bell className="w-3.5 h-3.5" />,
      badge: cms.announcements.length + cms.blogs.length
    },
    {
      key: 'gallery',
      label: 'Gallery',
      icon: <Camera className="w-3.5 h-3.5" />,
      badge: cms.gallery.length
    },
    {
      key: 'faq',
      label: 'FAQ',
      icon: <HelpCircle className="w-3.5 h-3.5" />,
      badge: cms.faqs.length
    },
    {
      key: 'offers',
      label: 'Offers & Sales',
      icon: <Tag className="w-3.5 h-3.5" />,
      badge: offers.filter(o => o.isActive).length
    },
    { key: 'contact_footer', label: 'Contact & Footer', icon: <Phone className="w-3.5 h-3.5" /> },
    {
      key: 'trash',
      label: 'Trash',
      icon: <Trash2 className="w-3.5 h-3.5" />,
      badge: trash.length
    }
  ];

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-[var(--edge)] bg-[var(--card)] text-xs text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[#F4C24A]/50 focus:border-[#F4C24A]';
  const labelClass = 'block text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1';

  return (
    <div className="space-y-6 pb-10">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-5 shadow-xs">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center shrink-0 shadow-sm">
            <Globe className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-extrabold text-[var(--ink)] font-heading">
                Website CMS & Content Manager
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                <Sparkles className="w-3 h-3" />
                Live Sync Active
              </span>
            </div>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Control every public webpage — Homepage, About, Announcements, Blogs, Gallery, FAQ, Offers, and Footer. Upload images from your computer or paste any image URL.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onPreviewStorefront && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onPreviewStorefront}
              icon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              View Live Storefront
            </Button>
          )}
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsResetConfirmOpen(true)}
            icon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Reset Defaults
          </Button>
        </div>
      </div>

      {/* Feedback Banners */}
      {saveBanner && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-xs font-bold animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveBanner}</span>
        </div>
      )}
      {saveError && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-bold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* CMS Page Selector Tabs */}
      <div className="overflow-x-auto pb-1">
        <SegmentTabs
          tabs={sectionTabs}
          activeTab={activeTab}
          onChange={(k) => setActiveTab(k as CmsSectionTab)}
        />
      </div>

      {/* 1. HOMEPAGE TAB */}
      {activeTab === 'home' && (
        <div className="space-y-6">
          <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--hair)] pb-4">
              <div>
                <h2 className="text-base font-extrabold text-[var(--ink)] font-heading">
                  Hero Banner & Top Promo Ribbon
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Customize the main landing hero headline, CTAs, and featured doctor/pharmacist image.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => persistCms(cms, 'Homepage hero settings published!')}
                icon={<Save className="w-3.5 h-3.5" />}
              >
                Save Homepage
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label htmlFor="field-cmsmanagementview-379" className={labelClass}>Top Promo Ribbon Text</label>
                <input id="field-cmsmanagementview-379"
                  type="text"
                  value={cms.home.promoBannerText}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, promoBannerText: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-390" className={labelClass}>Promo Code Badge</label>
                <input id="field-cmsmanagementview-390"
                  type="text"
                  value={cms.home.promoBannerCode}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, promoBannerCode: e.target.value.toUpperCase() } })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="field-cmsmanagementview-404" className={labelClass}>Hero Title Prefix</label>
                <input id="field-cmsmanagementview-404"
                  type="text"
                  value={cms.home.heroTitle}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, heroTitle: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-415" className={labelClass}>Highlighted Gold Text</label>
                <input id="field-cmsmanagementview-415"
                  type="text"
                  value={cms.home.heroTitleHighlight}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, heroTitleHighlight: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-426" className={labelClass}>Hero Title Suffix</label>
                <input id="field-cmsmanagementview-426"
                  type="text"
                  value={cms.home.heroTitleSuffix}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, heroTitleSuffix: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="field-cmsmanagementview-439" className={labelClass}>Hero Badge</label>
              <input id="field-cmsmanagementview-439"
                type="text"
                value={cms.home.heroBadge}
                onChange={e =>
                  setCms({ ...cms, home: { ...cms.home, heroBadge: e.target.value } })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="field-cmsmanagementview-451" className={labelClass}>Hero Subtitle / Description</label>
              <textarea id="field-cmsmanagementview-451"
                rows={3}
                value={cms.home.heroSubtitle}
                onChange={e =>
                  setCms({ ...cms, home: { ...cms.home, heroSubtitle: e.target.value } })
                }
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="field-cmsmanagementview-464" className={labelClass}>Primary CTA Label</label>
                <input id="field-cmsmanagementview-464"
                  type="text"
                  value={cms.home.heroPrimaryCta}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, heroPrimaryCta: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-475" className={labelClass}>Secondary CTA Label</label>
                <input id="field-cmsmanagementview-475"
                  type="text"
                  value={cms.home.heroSecondaryCta}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, heroSecondaryCta: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-486" className={labelClass}>Rating Score</label>
                <input id="field-cmsmanagementview-486"
                  type="text"
                  value={cms.home.ratingScore}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, ratingScore: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-497" className={labelClass}>Rating Subtext</label>
                <input id="field-cmsmanagementview-497"
                  type="text"
                  value={cms.home.ratingSubtext}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, ratingSubtext: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="field-cmsmanagementview-511" className={labelClass}>Spotlight Card Title</label>
                <input id="field-cmsmanagementview-511"
                  type="text"
                  value={cms.home.heroSpotlightTitle}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, heroSpotlightTitle: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-522" className={labelClass}>Spotlight Card Subtitle</label>
                <input id="field-cmsmanagementview-522"
                  type="text"
                  value={cms.home.heroSpotlightSubtitle}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, heroSpotlightSubtitle: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <ImageUploadField
              label="Hero Pharmacist / Specialist Image"
              aspectHint="Portrait 4:5 recommended"
              value={cms.home.heroImageUrl}
              onChange={url =>
                setCms({ ...cms, home: { ...cms.home, heroImageUrl: url } })
              }
            />
          </div>

          {/* Today's Best Deals Manager */}
          <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--hair)] pb-4">
              <div>
                <h2 className="text-base font-extrabold text-[var(--ink)] font-heading">
                  Today's Best Deals ({cms.home.todaysDeals.length})
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Featured homepage deal cards with image, pricing, and savings badge.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={cms.home.todaysDealsTitle}
                  onChange={e =>
                    setCms({ ...cms, home: { ...cms.home, todaysDealsTitle: e.target.value } })
                  }
                  placeholder="Section Heading"
                  className="px-3 py-1.5 rounded-xl border border-[var(--edge)] bg-[var(--backdrop)] text-xs text-[var(--ink)]"
                />
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => {
                    setEditingDeal({
                      id: `deal-${Date.now()}`,
                      name: '',
                      brand: 'Mediseba Care',
                      price: 199,
                      mrp: 250,
                      saveAmount: 51,
                      rating: 4.8,
                      unit: 'Pack of 30',
                      category: 'Medicines',
                      image: ''
                    });
                    setIsDealModalOpen(true);
                  }}
                >
                  Add Deal
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {cms.home.todaysDeals.map(deal => (
                <div
                  key={deal.id}
                  className="p-3 rounded-xl border border-[var(--hair)] bg-[var(--backdrop)]/60 flex flex-col justify-between gap-3"
                >
                  <div>
                    <img
                      src={deal.image || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80'}
                      alt={deal.name}
                      className="w-full h-28 object-cover rounded-lg mb-2"
                    />
                    <p className="text-[10px] font-bold uppercase text-[var(--muted)]">{deal.category}</p>
                    <p className="text-xs font-bold text-[var(--ink)] line-clamp-2">{deal.name}</p>
                    <p className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                      ₹{deal.price} <span className="line-through text-[var(--muted)] font-normal">₹{deal.mrp}</span>
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--hair)]">
                    <button
                      onClick={() => {
                        setEditingDeal({ ...deal });
                        setIsDealModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--edge)] text-xs font-bold text-[var(--ink)] hover:border-[#F4C24A] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() =>
                        setPendingDelete({
                          group: 'Homepage Deals',
                          category: deal.category,
                          title: deal.name,
                          subtitle: `₹${deal.price} (MRP ₹${deal.mrp})`,
                          image: deal.image,
                          payload: deal,
                          onRemove: () => {
                            const next = {
                              ...cms,
                              home: {
                                ...cms.home,
                                todaysDeals: cms.home.todaysDeals.filter(d => d.id !== deal.id)
                              }
                            };
                            persistCms(next, 'Deal moved to Trash.');
                          }
                        })
                      }
                      className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 cursor-pointer"
                      title="Delete Deal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. ABOUT PAGE TAB */}
      {activeTab === 'about' && (
        <div className="space-y-6">
          <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--hair)] pb-4">
              <div>
                <h2 className="text-base font-extrabold text-[var(--ink)] font-heading">
                  About Us Page Content
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Edit page banner, pharmacy story, milestones, and clinical team.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => persistCms(cms, 'About Us page published!')}
                icon={<Save className="w-3.5 h-3.5" />}
              >
                Save About Page
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="field-cmsmanagementview-677" className={labelClass}>Banner Badge</label>
                <input id="field-cmsmanagementview-677"
                  type="text"
                  value={cms.about.bannerBadge}
                  onChange={e =>
                    setCms({ ...cms, about: { ...cms.about, bannerBadge: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-688" className={labelClass}>Banner Title</label>
                <input id="field-cmsmanagementview-688"
                  type="text"
                  value={cms.about.bannerTitle}
                  onChange={e =>
                    setCms({ ...cms, about: { ...cms.about, bannerTitle: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="field-cmsmanagementview-701" className={labelClass}>Story Heading</label>
              <input id="field-cmsmanagementview-701"
                type="text"
                value={cms.about.storyTitle}
                onChange={e =>
                  setCms({ ...cms, about: { ...cms.about, storyTitle: e.target.value } })
                }
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="field-cmsmanagementview-714" className={labelClass}>Story Paragraph 1</label>
                <textarea id="field-cmsmanagementview-714"
                  rows={4}
                  value={cms.about.storyParagraph1}
                  onChange={e =>
                    setCms({ ...cms, about: { ...cms.about, storyParagraph1: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-725" className={labelClass}>Story Paragraph 2</label>
                <textarea id="field-cmsmanagementview-725"
                  rows={4}
                  value={cms.about.storyParagraph2}
                  onChange={e =>
                    setCms({ ...cms, about: { ...cms.about, storyParagraph2: e.target.value } })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <ImageUploadField
              label="About Page Feature Image"
              value={cms.about.storyImageUrl}
              onChange={url =>
                setCms({ ...cms, about: { ...cms.about, storyImageUrl: url } })
              }
            />

            {/* Milestones */}
            <div className="pt-2 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                Milestone Counters
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {cms.about.milestones.map((ms, idx) => (
                  <div key={ms.id} className="p-3 rounded-xl border border-[var(--hair)] bg-[var(--backdrop)]/60 space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={ms.target}
                        onChange={e => {
                          const next = [...cms.about.milestones];
                          next[idx] = { ...ms, target: Number(e.target.value) || 0 };
                          setCms({ ...cms, about: { ...cms.about, milestones: next } });
                        }}
                        className={inputClass}
                        placeholder="Target"
                      />
                      <input
                        type="text"
                        value={ms.suffix}
                        onChange={e => {
                          const next = [...cms.about.milestones];
                          next[idx] = { ...ms, suffix: e.target.value };
                          setCms({ ...cms, about: { ...cms.about, milestones: next } });
                        }}
                        className="w-16 px-2 py-2 rounded-xl border border-[var(--edge)] bg-[var(--card)] text-xs text-[var(--ink)]"
                        placeholder="+"
                      />
                    </div>
                    <input
                      type="text"
                      value={ms.label}
                      onChange={e => {
                        const next = [...cms.about.milestones];
                        next[idx] = { ...ms, label: e.target.value };
                        setCms({ ...cms, about: { ...cms.about, milestones: next } });
                      }}
                      className={inputClass}
                      placeholder="Label"
                    />
                    <input
                      type="text"
                      value={ms.sub}
                      onChange={e => {
                        const next = [...cms.about.milestones];
                        next[idx] = { ...ms, sub: e.target.value };
                        setCms({ ...cms, about: { ...cms.about, milestones: next } });
                      }}
                      className={inputClass}
                      placeholder="Subtitle"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--hair)] pb-4">
              <div>
                <h2 className="text-base font-extrabold text-[var(--ink)] font-heading">
                  Clinical & Pharmacy Team ({cms.about.teamMembers.length})
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Manage pharmacist profiles, credentials, and portraits.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => {
                  setEditingMember({
                    id: `tm-${Date.now()}`,
                    name: '',
                    role: '',
                    qualification: '',
                    license: '',
                    experience: '',
                    image: '',
                    bio: ''
                  });
                  setIsMemberModalOpen(true);
                }}
              >
                Add Team Member
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {cms.about.teamMembers.map(member => (
                <div
                  key={member.id}
                  className="p-3.5 rounded-xl border border-[var(--hair)] bg-[var(--backdrop)]/60 flex flex-col justify-between gap-3"
                >
                  <div>
                    <img
                      src={member.image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80'}
                      alt={member.name}
                      className="w-full h-32 object-cover object-top rounded-lg mb-2.5"
                    />
                    <p className="text-xs font-extrabold text-[var(--ink)]">{member.name}</p>
                    <p className="text-[11px] font-semibold text-[#86600A] dark:text-[#F4C24A]">{member.role}</p>
                    <p className="text-[10px] text-[var(--muted)] mt-1">{member.license}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--hair)]">
                    <button
                      onClick={() => {
                        setEditingMember({ ...member });
                        setIsMemberModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--edge)] text-xs font-bold text-[var(--ink)] hover:border-[#F4C24A] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() =>
                        setPendingDelete({
                          group: 'Team Members',
                          category: member.role,
                          title: member.name,
                          subtitle: member.license,
                          image: member.image,
                          payload: member,
                          onRemove: () => {
                            const next = {
                              ...cms,
                              about: {
                                ...cms.about,
                                teamMembers: cms.about.teamMembers.filter(m => m.id !== member.id)
                              }
                            };
                            persistCms(next, 'Team member moved to Trash.');
                          }
                        })
                      }
                      className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 cursor-pointer"
                      title="Delete Member"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. ANNOUNCEMENTS & BLOGS TAB */}
      {activeTab === 'announcements_blogs' && (
        <div className="space-y-6">
          {/* Announcements Ticker */}
          <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-4">
            <div className="border-b border-[var(--hair)] pb-3">
              <h2 className="text-base font-extrabold text-[var(--ink)] font-heading">
                Official Pharmacy Announcements ({cms.announcements.length})
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Displayed in the Announcements page and store ticker.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={newAnnouncementText}
                onChange={e => setNewAnnouncementText(e.target.value)}
                placeholder="Write a pharmacy announcement or service notice..."
                className={inputClass}
              />
              <Button
                variant="primary"
                size="sm"
                className="shrink-0 whitespace-nowrap"
                icon={editingAnnouncementIdx !== null ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                onClick={() => {
                  const trimmed = newAnnouncementText.trim();
                  if (!trimmed) return;
                  const nextList = [...cms.announcements];
                  if (editingAnnouncementIdx !== null) {
                    nextList[editingAnnouncementIdx] = trimmed;
                    setEditingAnnouncementIdx(null);
                  } else {
                    nextList.unshift(trimmed);
                  }
                  setNewAnnouncementText('');
                  persistCms({ ...cms, announcements: nextList }, 'Announcements updated!');
                }}
              >
                {editingAnnouncementIdx !== null ? 'Update' : 'Add Notice'}
              </Button>
            </div>

            <div className="space-y-2">
              {cms.announcements.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--hair)] bg-[var(--backdrop)]/60"
                >
                  <p className="text-xs text-[var(--ink)] flex-1">{item}</p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        setNewAnnouncementText(item);
                        setEditingAnnouncementIdx(idx);
                      }}
                      className="p-1.5 rounded-lg bg-[var(--card)] border border-[var(--edge)] text-[var(--ink)] hover:border-[#F4C24A] cursor-pointer"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        setPendingDelete({
                          group: 'Announcements',
                          category: 'Store Ticker',
                          title: item.slice(0, 80) + (item.length > 80 ? '…' : ''),
                          payload: item,
                          onRemove: () => {
                            const nextList = cms.announcements.filter((_, i) => i !== idx);
                            persistCms({ ...cms, announcements: nextList }, 'Announcement moved to Trash.');
                          }
                        })
                      }
                      className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Health Blogs */}
          <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--hair)] pb-4">
              <div>
                <h2 className="text-base font-extrabold text-[var(--ink)] font-heading">
                  Health & Clinical Blog Articles ({cms.blogs.length})
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Publish articles with cover images (upload from computer or URL).
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => {
                  setEditingBlog({
                    id: `blog-${Date.now()}`,
                    title: '',
                    excerpt: '',
                    content: '',
                    category: 'Seasonal Care',
                    author: 'Dr. Enzo Fernandez, PharmD',
                    authorRole: 'Chief Clinical Pharmacist',
                    date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
                    readTime: '4 min read',
                    imageUrl: '',
                    featured: false,
                    tags: ['Healthcare']
                  });
                  setIsBlogModalOpen(true);
                }}
              >
                New Article
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cms.blogs.map(blog => (
                <div
                  key={blog.id}
                  className="p-4 rounded-xl border border-[var(--hair)] bg-[var(--backdrop)]/60 flex gap-3.5 items-start"
                >
                  <img
                    src={blog.imageUrl || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&auto=format&fit=crop&q=80'}
                    alt={blog.title}
                    className="w-24 h-24 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A]">
                        {blog.category}
                      </span>
                      {blog.featured && (
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-current" /> Featured
                        </span>
                      )}
                    </div>
                    <h3 className="text-xs font-extrabold text-[var(--ink)] line-clamp-2">{blog.title}</h3>
                    <p className="text-[11px] text-[var(--muted)] line-clamp-2">{blog.excerpt}</p>
                    <div className="flex items-center gap-2 pt-1.5">
                      <button
                        onClick={() => {
                          setEditingBlog({ ...blog });
                          setIsBlogModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--edge)] text-[11px] font-bold text-[var(--ink)] hover:border-[#F4C24A] flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() =>
                          setPendingDelete({
                            group: 'Health Blogs',
                            category: blog.category,
                            title: blog.title,
                            subtitle: `${blog.author} • ${blog.date}`,
                            image: blog.imageUrl,
                            payload: blog,
                            onRemove: () =>
                              persistCms(
                                { ...cms, blogs: cms.blogs.filter(b => b.id !== blog.id) },
                                'Article moved to Trash.'
                              )
                          })
                        }
                        className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 cursor-pointer"
                        title="Delete Article"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. GALLERY TAB */}
      {activeTab === 'gallery' && (
        <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--hair)] pb-4">
            <div>
              <h2 className="text-base font-extrabold text-[var(--ink)] font-heading">
                Store & Community Gallery ({cms.gallery.length})
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Add or edit gallery photos using local image upload or direct image URLs.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => {
                setEditingGallery({
                  id: `gal-${Date.now()}`,
                  title: '',
                  category: 'Flagship Stores',
                  date: 'March 2026',
                  location: 'Mumbai Central',
                  imageUrl: '',
                  description: ''
                });
                setIsGalleryModalOpen(true);
              }}
            >
              Add Gallery Photo
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cms.gallery.map(item => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-[var(--hair)] bg-[var(--backdrop)]/60 flex flex-col justify-between gap-3"
              >
                <div>
                  <img
                    src={item.imageUrl || 'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=600&auto=format&fit=crop&q=80'}
                    alt={item.title}
                    className="w-full h-36 object-cover rounded-lg mb-2.5"
                  />
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A]">
                    {item.category}
                  </span>
                  <h3 className="text-xs font-extrabold text-[var(--ink)] mt-1.5 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-[var(--muted)] mt-0.5">{item.location} • {item.date}</p>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--hair)]">
                  <button
                    onClick={() => {
                      setEditingGallery({ ...item });
                      setIsGalleryModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--edge)] text-xs font-bold text-[var(--ink)] hover:border-[#F4C24A] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    onClick={() =>
                      setPendingDelete({
                        group: 'Gallery',
                        category: item.category,
                        title: item.title,
                        subtitle: `${item.location} • ${item.date}`,
                        image: item.imageUrl,
                        payload: item,
                        onRemove: () =>
                          persistCms(
                            { ...cms, gallery: cms.gallery.filter(g => g.id !== item.id) },
                            'Gallery photo moved to Trash.'
                          )
                      })
                    }
                    className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. FAQ TAB */}
      {activeTab === 'faq' && (
        <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--hair)] pb-4">
            <div>
              <h2 className="text-base font-extrabold text-[var(--ink)] font-heading">
                Frequently Asked Questions ({cms.faqs.length})
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Add, edit, or remove customer helpdesk Q&As.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => {
                setEditingFaq({
                  id: `faq-${Date.now()}`,
                  question: '',
                  answer: '',
                  category: 'Orders & Prescriptions'
                });
                setIsFaqModalOpen(true);
              }}
            >
              Add FAQ
            </Button>
          </div>

          <div className="space-y-3">
            {cms.faqs.map(faq => (
              <div
                key={faq.id}
                className="p-4 rounded-xl border border-[var(--hair)] bg-[var(--backdrop)]/60 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="space-y-1 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#86600A] dark:text-[#F4C24A]">
                    {faq.category}
                  </span>
                  <p className="text-xs font-extrabold text-[var(--ink)]">{faq.question}</p>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{faq.answer}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setEditingFaq({ ...faq });
                      setIsFaqModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--edge)] text-xs font-bold text-[var(--ink)] hover:border-[#F4C24A] flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    onClick={() =>
                      setPendingDelete({
                        group: 'FAQ',
                        category: faq.category,
                        title: faq.question,
                        subtitle: faq.answer.slice(0, 90),
                        payload: faq,
                        onRemove: () =>
                          persistCms(
                            { ...cms, faqs: cms.faqs.filter(f => f.id !== faq.id) },
                            'FAQ moved to Trash.'
                          )
                      })
                    }
                    className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. OFFERS & SALES TAB */}
      {activeTab === 'offers' && (
        <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--hair)] pb-4">
            <div>
              <h2 className="text-base font-extrabold text-[var(--ink)] font-heading">
                Store Offers, Sales & Promo Codes ({offers.length})
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Syncs with the Checkout Available Offers popup, Footer Sales Strip, Promo Ad Modal, and Customer Profile.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => {
                setEditingOffer({
                  id: `offer-${Date.now()}`,
                  title: '',
                  description: '',
                  code: '',
                  discountLabel: '15% OFF',
                  category: 'Sale',
                  validTill: '31 Dec 2026',
                  minOrder: 299,
                  isActive: true,
                  isAdminAdded: true
                });
                setIsOfferModalOpen(true);
              }}
            >
              Add Offer / Sale
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map(offer => (
              <div
                key={offer.id}
                className={`p-4 rounded-xl border transition-all space-y-2.5 ${
                  offer.isActive
                    ? 'border-[#F4C24A]/50 bg-[#F4C24A]/5'
                    : 'border-[var(--hair)] bg-[var(--backdrop)]/40 opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-[#1F1F24] text-[#F4C24A] font-mono text-[11px] font-bold">
                        {offer.code}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                        {offer.discountLabel}
                      </span>
                      <span className="text-[10px] font-bold uppercase text-[var(--muted)]">
                        {offer.category}
                      </span>
                    </div>
                    <h3 className="text-xs font-extrabold text-[var(--ink)] mt-1.5">{offer.title}</h3>
                  </div>
                  <button
                    onClick={() => {
                      const next = offers.map(o =>
                        o.id === offer.id ? { ...o, isActive: !o.isActive } : o
                      );
                      persistOffers(next, `Offer ${offer.code} ${offer.isActive ? 'paused' : 'activated'}.`);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                      offer.isActive
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-gray-500/20 text-gray-500'
                    }`}
                  >
                    {offer.isActive ? 'Active' : 'Paused'}
                  </button>
                </div>

                <p className="text-[11px] text-[var(--muted)]">{offer.description}</p>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--hair)] text-[10px] text-[var(--muted)]">
                  <span>
                    Min Order: ₹{offer.minOrder || 0} • Valid till {offer.validTill}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setEditingOffer({ ...offer });
                        setIsOfferModalOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--edge)] text-[11px] font-bold text-[var(--ink)] hover:border-[#F4C24A] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() =>
                        setPendingDelete({
                          group: 'Offers & Sales',
                          category: offer.category,
                          title: `${offer.code} — ${offer.title}`,
                          subtitle: `${offer.discountLabel} • Min ₹${offer.minOrder || 0}`,
                          payload: offer,
                          onRemove: () =>
                            persistOffers(
                              offers.filter(o => o.id !== offer.id),
                              'Offer moved to Trash.'
                            )
                        })
                      }
                      className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 cursor-pointer"
                      title="Delete Offer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. CONTACT & FOOTER TAB */}
      {activeTab === 'contact_footer' && (
        <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--hair)] pb-4">
            <div>
              <h2 className="text-base font-extrabold text-[var(--ink)] font-heading">
                Contact Information & Footer Settings
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Update pharmacy licensing details, helpline numbers, email, and address across the Footer and Contact page.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => persistCms(cms, 'Contact & Footer details published!')}
              icon={<Save className="w-3.5 h-3.5" />}
            >
              Save Contact & Footer
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="field-cmsmanagementview-1402" className={labelClass}>Store Brand Name</label>
              <input id="field-cmsmanagementview-1402"
                type="text"
                value={cms.contactFooter.brandName}
                onChange={e =>
                  setCms({
                    ...cms,
                    contactFooter: { ...cms.contactFooter, brandName: e.target.value }
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-1416" className={labelClass}>Brand Status Badge</label>
              <input id="field-cmsmanagementview-1416"
                type="text"
                value={cms.contactFooter.brandBadge}
                onChange={e =>
                  setCms({
                    ...cms,
                    contactFooter: { ...cms.contactFooter, brandBadge: e.target.value }
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-1430" className={labelClass}>Dispensing Hours</label>
              <input id="field-cmsmanagementview-1430"
                type="text"
                value={cms.contactFooter.hours}
                onChange={e =>
                  setCms({
                    ...cms,
                    contactFooter: { ...cms.contactFooter, hours: e.target.value }
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="field-cmsmanagementview-1446" className={labelClass}>Footer Brand Tagline</label>
            <textarea id="field-cmsmanagementview-1446"
              rows={2}
              value={cms.contactFooter.brandTagline}
              onChange={e =>
                setCms({
                  ...cms,
                  contactFooter: { ...cms.contactFooter, brandTagline: e.target.value }
                })
              }
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="field-cmsmanagementview-1462" className={labelClass}>Drug Licenses</label>
              <input id="field-cmsmanagementview-1462"
                type="text"
                value={cms.contactFooter.drugLicenses}
                onChange={e =>
                  setCms({
                    ...cms,
                    contactFooter: { ...cms.contactFooter, drugLicenses: e.target.value }
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-1476" className={labelClass}>PCI Pharmacist Registration</label>
              <input id="field-cmsmanagementview-1476"
                type="text"
                value={cms.contactFooter.pciRegistration}
                onChange={e =>
                  setCms({
                    ...cms,
                    contactFooter: { ...cms.contactFooter, pciRegistration: e.target.value }
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="field-cmsmanagementview-1493" className={labelClass}>Primary Helpline Phone</label>
              <input id="field-cmsmanagementview-1493"
                type="text"
                value={cms.contactFooter.phone}
                onChange={e =>
                  setCms({
                    ...cms,
                    contactFooter: { ...cms.contactFooter, phone: e.target.value }
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-1507" className={labelClass}>Emergency Refill Phone</label>
              <input id="field-cmsmanagementview-1507"
                type="text"
                value={cms.contactFooter.emergencyPhone}
                onChange={e =>
                  setCms({
                    ...cms,
                    contactFooter: { ...cms.contactFooter, emergencyPhone: e.target.value }
                  })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-1521" className={labelClass}>Support Email</label>
              <input id="field-cmsmanagementview-1521"
                type="email"
                value={cms.contactFooter.email}
                onChange={e =>
                  setCms({
                    ...cms,
                    contactFooter: { ...cms.contactFooter, email: e.target.value }
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="field-cmsmanagementview-1537" className={labelClass}>Store Address</label>
            <input id="field-cmsmanagementview-1537"
              type="text"
              value={cms.contactFooter.address}
              onChange={e =>
                setCms({
                  ...cms,
                  contactFooter: { ...cms.contactFooter, address: e.target.value }
                })
              }
              className={inputClass}
            />
          </div>
        </div>
      )}

      {/* 8. TRASH TAB (7-Day Recovery Bin) */}
      {activeTab === 'trash' && (
        <div className="bg-[var(--card)] border border-[var(--hair)] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--hair)] pb-4">
            <div>
              <h2 className="text-base font-extrabold text-[var(--ink)] font-heading flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-red-500" />
                <span>CMS Trash & 7-Day Recovery ({trash.length})</span>
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Deleted items stay recoverable for {TRASH_RETENTION_DAYS} days. Items older than {TRASH_RETENTION_DAYS} days are automatically deleted forever.
              </p>
            </div>
            {trash.length > 0 && (
              <Button
                variant="destructive"
                size="sm"
                icon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => setIsEmptyTrashConfirmOpen(true)}
              >
                Empty Trash
              </Button>
            )}
          </div>

          {/* Security / Retention Info Banner */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Accidental Delete Protection:</strong> Restore any item below to immediately return it to its original CMS section & live storefront, or choose <strong>Delete Forever</strong> to permanently erase it.
            </span>
          </div>

          {/* Group Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                'All',
                'Homepage Deals',
                'Team Members',
                'Announcements',
                'Health Blogs',
                'Gallery',
                'FAQ',
                'Offers & Sales'
              ] as const
            ).map(group => {
              const count =
                group === 'All' ? trash.length : trash.filter(t => t.group === group).length;
              const isSelected = trashGroupFilter === group;
              return (
                <button
                  key={group}
                  onClick={() => setTrashGroupFilter(group)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 border ${
                    isSelected
                      ? 'bg-[#1F1F24] text-[#F4C24A] border-[#1F1F24] dark:bg-[#F4C24A] dark:text-[#1F1F24] dark:border-[#F4C24A]'
                      : 'bg-[var(--backdrop)] text-[var(--muted)] border-[var(--hair)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{group}</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/10">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Trashed Items List */}
          {(() => {
            const visibleTrash =
              trashGroupFilter === 'All'
                ? trash
                : trash.filter(t => t.group === trashGroupFilter);
            if (visibleTrash.length === 0) {
              return (
                <div className="py-12 text-center space-y-2 border border-dashed border-[var(--hair)] rounded-2xl bg-[var(--backdrop)]/40">
                  <Trash2 className="w-8 h-8 text-[var(--muted)] opacity-40 mx-auto" />
                  <p className="text-sm font-bold text-[var(--ink)]">
                    {trash.length === 0
                      ? 'Trash is empty'
                      : `No deleted items in "${trashGroupFilter}"`}
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    Items deleted from any CMS section will appear here for {TRASH_RETENTION_DAYS} days.
                  </p>
                </div>
              );
            }
            return (
              <div className="space-y-3">
                {visibleTrash.map(item => (
                  <div
                    key={item.trashId}
                    className="p-4 rounded-xl border border-[var(--hair)] bg-[var(--backdrop)]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-16 h-16 rounded-lg object-cover shrink-0 border border-[var(--hair)]"
                        />
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded bg-[#1F1F24] text-[#F4C24A] text-[10px] font-bold uppercase">
                            {item.group}
                          </span>
                          {item.category && (
                            <span className="px-2 py-0.5 rounded bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] text-[10px] font-bold">
                              {item.category}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                            <Clock className="w-3 h-3" />
                            {formatRemainingTime(item.expiresAt)}
                          </span>
                        </div>
                        <p className="text-xs font-extrabold text-[var(--ink)] line-clamp-1">
                          {item.title}
                        </p>
                        {item.subtitle && (
                          <p className="text-[11px] text-[var(--muted)] line-clamp-1">
                            {item.subtitle}
                          </p>
                        )}
                        <p className="text-[10px] text-[var(--muted)]">
                          Deleted on {new Date(item.deletedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 justify-end">
                      <Button
                        variant="primary"
                        size="sm"
                        icon={<RotateCcw className="w-3.5 h-3.5" />}
                        onClick={() => handleRestoreTrashItem(item)}
                      >
                        Restore
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        icon={<Trash2 className="w-3.5 h-3.5" />}
                        onClick={() => setPendingPermanentDelete(item)}
                      >
                        Delete Forever
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* MODALS */}
      {/* Deal Modal */}
      <Modal
        isOpen={isDealModalOpen && !!editingDeal}
        onClose={() => setIsDealModalOpen(false)}
        title="Edit Homepage Deal Card"
        maxWidth="lg"
      >
        {editingDeal && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="field-cmsmanagementview-1725" className={labelClass}>Product / Deal Name</label>
                <input id="field-cmsmanagementview-1725"
                  type="text"
                  value={editingDeal.name}
                  onChange={e => setEditingDeal({ ...editingDeal, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-1734" className={labelClass}>Category</label>
                <input id="field-cmsmanagementview-1734"
                  type="text"
                  value={editingDeal.category}
                  onChange={e => setEditingDeal({ ...editingDeal, category: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-1743" className={labelClass}>Offer Price (₹)</label>
                <input id="field-cmsmanagementview-1743"
                  type="number"
                  value={editingDeal.price}
                  onChange={e => {
                    const price = Number(e.target.value) || 0;
                    setEditingDeal({
                      ...editingDeal,
                      price,
                      saveAmount: Math.max(0, editingDeal.mrp - price)
                    });
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-1759" className={labelClass}>MRP (₹)</label>
                <input id="field-cmsmanagementview-1759"
                  type="number"
                  value={editingDeal.mrp}
                  onChange={e => {
                    const mrp = Number(e.target.value) || 0;
                    setEditingDeal({
                      ...editingDeal,
                      mrp,
                      saveAmount: Math.max(0, mrp - editingDeal.price)
                    });
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-1775" className={labelClass}>Pack Unit</label>
                <input id="field-cmsmanagementview-1775"
                  type="text"
                  value={editingDeal.unit}
                  onChange={e => setEditingDeal({ ...editingDeal, unit: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-1784" className={labelClass}>Rating (1–5)</label>
                <input id="field-cmsmanagementview-1784"
                  type="number"
                  step="0.1"
                  max="5"
                  value={editingDeal.rating}
                  onChange={e => setEditingDeal({ ...editingDeal, rating: Number(e.target.value) || 4.8 })}
                  className={inputClass}
                />
              </div>
            </div>

            <ImageUploadField
              label="Deal Product Image"
              value={editingDeal.image}
              onChange={url => setEditingDeal({ ...editingDeal, image: url })}
            />

            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--hair)]">
              <Button variant="secondary" size="sm" onClick={() => setIsDealModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (!editingDeal.name.trim()) return;
                  const exists = cms.home.todaysDeals.some(d => d.id === editingDeal.id);
                  const nextDeals = exists
                    ? cms.home.todaysDeals.map(d => (d.id === editingDeal.id ? editingDeal : d))
                    : [editingDeal, ...cms.home.todaysDeals];
                  persistCms({ ...cms, home: { ...cms.home, todaysDeals: nextDeals } }, 'Homepage deal saved!');
                  setIsDealModalOpen(false);
                }}
              >
                Save Deal
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Team Member Modal */}
      <Modal
        isOpen={isMemberModalOpen && !!editingMember}
        onClose={() => setIsMemberModalOpen(false)}
        title="Team Member Profile"
        maxWidth="lg"
      >
        {editingMember && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="field-cmsmanagementview-1837" className={labelClass}>Full Name</label>
                <input id="field-cmsmanagementview-1837"
                  type="text"
                  value={editingMember.name}
                  onChange={e => setEditingMember({ ...editingMember, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-1846" className={labelClass}>Role / Title</label>
                <input id="field-cmsmanagementview-1846"
                  type="text"
                  value={editingMember.role}
                  onChange={e => setEditingMember({ ...editingMember, role: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-1855" className={labelClass}>Qualification</label>
                <input id="field-cmsmanagementview-1855"
                  type="text"
                  value={editingMember.qualification}
                  onChange={e => setEditingMember({ ...editingMember, qualification: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-1864" className={labelClass}>License ID</label>
                <input id="field-cmsmanagementview-1864"
                  type="text"
                  value={editingMember.license}
                  onChange={e => setEditingMember({ ...editingMember, license: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-1874" className={labelClass}>Experience</label>
              <input id="field-cmsmanagementview-1874"
                type="text"
                value={editingMember.experience}
                onChange={e => setEditingMember({ ...editingMember, experience: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-1883" className={labelClass}>Short Bio</label>
              <textarea id="field-cmsmanagementview-1883"
                rows={2}
                value={editingMember.bio}
                onChange={e => setEditingMember({ ...editingMember, bio: e.target.value })}
                className={inputClass}
              />
            </div>
            <ImageUploadField
              label="Portrait Photo"
              value={editingMember.image}
              onChange={url => setEditingMember({ ...editingMember, image: url })}
            />
            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--hair)]">
              <Button variant="secondary" size="sm" onClick={() => setIsMemberModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (!editingMember.name.trim()) return;
                  const exists = cms.about.teamMembers.some(m => m.id === editingMember.id);
                  const nextMembers = exists
                    ? cms.about.teamMembers.map(m => (m.id === editingMember.id ? editingMember : m))
                    : [...cms.about.teamMembers, editingMember];
                  persistCms({ ...cms, about: { ...cms.about, teamMembers: nextMembers } }, 'Team member saved!');
                  setIsMemberModalOpen(false);
                }}
              >
                Save Member
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Blog Article Modal */}
      <Modal
        isOpen={isBlogModalOpen && !!editingBlog}
        onClose={() => {
          setBlogTitleError(null);
          setIsBlogModalOpen(false);
        }}
        title="Health Blog Article Editor"
        maxWidth="xl"
      >
        {editingBlog && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="field-cmsmanagementview-1934" className={labelClass}>
                  Article Title <span className="text-red-500">*</span>
                </label>
                <input id="field-cmsmanagementview-1934"
                  type="text"
                  required
                  value={editingBlog.title}
                  onChange={e => {
                    if (blogTitleError) setBlogTitleError(null);
                    setEditingBlog({ ...editingBlog, title: e.target.value });
                  }}
                  placeholder="Enter a clear, descriptive article title..."
                  className={`${inputClass} ${blogTitleError ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''}`}
                />
                {blogTitleError && (
                  <p className="text-[11px] font-semibold text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{blogTitleError}</span>
                  </p>
                )}
              </div>
              <div>
                <span className={labelClass}>Category</span>
                <SelectDropdown
                  value={editingBlog.category}
                  onChange={val => setEditingBlog({ ...editingBlog, category: val })}
                  align="left"
                  size="sm"
                  className="w-full"
                  options={[
                    { value: 'Seasonal Care', label: 'Seasonal Care' },
                    { value: 'Storage & Safety', label: 'Storage & Safety' },
                    { value: 'Prescription Guide', label: 'Prescription Guide' },
                    { value: 'First Aid', label: 'First Aid' },
                    { value: 'Wellness & Nutrition', label: 'Wellness & Nutrition' },
                    { value: 'Chronic Care', label: 'Chronic Care' }
                  ]}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-1974" className={labelClass}>Author</label>
                <input id="field-cmsmanagementview-1974"
                  type="text"
                  value={editingBlog.author}
                  onChange={e => setEditingBlog({ ...editingBlog, author: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-1984" className={labelClass}>Excerpt</label>
              <textarea id="field-cmsmanagementview-1984"
                rows={2}
                value={editingBlog.excerpt}
                onChange={e => setEditingBlog({ ...editingBlog, excerpt: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-1993" className={labelClass}>Full Content</label>
              <textarea id="field-cmsmanagementview-1993"
                rows={5}
                value={editingBlog.content}
                onChange={e => setEditingBlog({ ...editingBlog, content: e.target.value })}
                className={inputClass}
              />
            </div>
            <ImageUploadField
              label="Article Cover Image"
              value={editingBlog.imageUrl}
              onChange={url => setEditingBlog({ ...editingBlog, imageUrl: url })}
            />
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={!!editingBlog.featured}
                onChange={e => setEditingBlog({ ...editingBlog, featured: e.target.checked })}
                className="rounded border-[var(--edge)]"
              />
              <span>Mark as Featured Article</span>
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--hair)]">
              <Button variant="secondary" size="sm" onClick={() => setIsBlogModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (!editingBlog.title.trim()) {
                    setBlogTitleError('Article title is mandatory.');
                    return;
                  }
                  setBlogTitleError(null);
                  const exists = cms.blogs.some(b => b.id === editingBlog.id);
                  const nextBlogs = exists
                    ? cms.blogs.map(b => (b.id === editingBlog.id ? editingBlog : b))
                    : [editingBlog, ...cms.blogs];
                  persistCms({ ...cms, blogs: nextBlogs }, 'Blog article published!');
                  setIsBlogModalOpen(false);
                }}
              >
                Save Article
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Gallery Modal */}
      <Modal
        isOpen={isGalleryModalOpen && !!editingGallery}
        onClose={() => setIsGalleryModalOpen(false)}
        title="Gallery Photo Editor"
        maxWidth="lg"
      >
        {editingGallery && (
          <div className="space-y-4">
            <div>
              <label htmlFor="field-cmsmanagementview-2053" className={labelClass}>Photo Title</label>
              <input id="field-cmsmanagementview-2053"
                type="text"
                value={editingGallery.title}
                onChange={e => setEditingGallery({ ...editingGallery, title: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <span className={labelClass}>Category</span>
                <SelectDropdown
                  value={editingGallery.category}
                  onChange={val =>
                    setEditingGallery({
                      ...editingGallery,
                      category: val as GalleryItem['category']
                    })
                  }
                  align="left"
                  size="sm"
                  className="w-full"
                  options={[
                    { value: 'Flagship Stores', label: 'Flagship Stores' },
                    { value: 'Medical Camps', label: 'Medical Camps' },
                    { value: 'Awards & Accreditations', label: 'Awards & Accreditations' },
                    { value: 'CSR & Community', label: 'CSR & Community' }
                  ]}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-2084" className={labelClass}>Date</label>
                <input id="field-cmsmanagementview-2084"
                  type="text"
                  value={editingGallery.date}
                  onChange={e => setEditingGallery({ ...editingGallery, date: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-2093" className={labelClass}>Location</label>
                <input id="field-cmsmanagementview-2093"
                  type="text"
                  value={editingGallery.location}
                  onChange={e => setEditingGallery({ ...editingGallery, location: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-2103" className={labelClass}>Description</label>
              <textarea id="field-cmsmanagementview-2103"
                rows={3}
                value={editingGallery.description}
                onChange={e => setEditingGallery({ ...editingGallery, description: e.target.value })}
                className={inputClass}
              />
            </div>
            <ImageUploadField
              label="Gallery Photo"
              value={editingGallery.imageUrl}
              onChange={url => setEditingGallery({ ...editingGallery, imageUrl: url })}
            />
            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--hair)]">
              <Button variant="secondary" size="sm" onClick={() => setIsGalleryModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (!editingGallery.title.trim()) return;
                  const exists = cms.gallery.some(g => g.id === editingGallery.id);
                  const nextGallery = exists
                    ? cms.gallery.map(g => (g.id === editingGallery.id ? editingGallery : g))
                    : [editingGallery, ...cms.gallery];
                  persistCms({ ...cms, gallery: nextGallery }, 'Gallery photo saved!');
                  setIsGalleryModalOpen(false);
                }}
              >
                Save Photo
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* FAQ Modal */}
      <Modal
        isOpen={isFaqModalOpen && !!editingFaq}
        onClose={() => setIsFaqModalOpen(false)}
        title="FAQ Item Editor"
        maxWidth="lg"
      >
        {editingFaq && (
          <div className="space-y-4">
            <div>
              <span className={labelClass}>Category</span>
              <SelectDropdown
                value={editingFaq.category}
                onChange={val =>
                  setEditingFaq({
                    ...editingFaq,
                    category: val as FaqItem['category']
                  })
                }
                align="left"
                size="sm"
                className="w-full"
                options={[
                  { value: 'Orders & Prescriptions', label: 'Orders & Prescriptions' },
                  { value: 'Delivery & Shipping', label: 'Delivery & Shipping' },
                  { value: 'Payments & Refunds', label: 'Payments & Refunds' },
                  { value: 'Storage & Safety', label: 'Storage & Safety' }
                ]}
              />
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-2171" className={labelClass}>Question</label>
              <input id="field-cmsmanagementview-2171"
                type="text"
                value={editingFaq.question}
                onChange={e => setEditingFaq({ ...editingFaq, question: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-2180" className={labelClass}>Answer</label>
              <textarea id="field-cmsmanagementview-2180"
                rows={4}
                value={editingFaq.answer}
                onChange={e => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--hair)]">
              <Button variant="secondary" size="sm" onClick={() => setIsFaqModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (!editingFaq.question.trim()) return;
                  const exists = cms.faqs.some(f => f.id === editingFaq.id);
                  const nextFaqs = exists
                    ? cms.faqs.map(f => (f.id === editingFaq.id ? editingFaq : f))
                    : [...cms.faqs, editingFaq];
                  persistCms({ ...cms, faqs: nextFaqs }, 'FAQ updated!');
                  setIsFaqModalOpen(false);
                }}
              >
                Save FAQ
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Offer / Sale Modal */}
      <Modal
        isOpen={isOfferModalOpen && !!editingOffer}
        onClose={() => setIsOfferModalOpen(false)}
        title="Offer / Promo Code Editor"
        maxWidth="lg"
      >
        {editingOffer && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="field-cmsmanagementview-2223" className={labelClass}>Offer Title</label>
                <input id="field-cmsmanagementview-2223"
                  type="text"
                  value={editingOffer.title}
                  onChange={e => setEditingOffer({ ...editingOffer, title: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-2232" className={labelClass}>Promo Code</label>
                <input id="field-cmsmanagementview-2232"
                  type="text"
                  value={editingOffer.code}
                  onChange={e =>
                    setEditingOffer({ ...editingOffer, code: e.target.value.toUpperCase() })
                  }
                  className={inputClass}
                  placeholder="e.g. SAVE20"
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-2244" className={labelClass}>Discount Badge Label</label>
                <input id="field-cmsmanagementview-2244"
                  type="text"
                  value={editingOffer.discountLabel}
                  onChange={e => setEditingOffer({ ...editingOffer, discountLabel: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. 20% OFF or ₹100 OFF"
                />
              </div>
              <div>
                <span className={labelClass}>Category</span>
                <SelectDropdown
                  value={editingOffer.category}
                  onChange={val =>
                    setEditingOffer({
                      ...editingOffer,
                      category: val as StoreOffer['category']
                    })
                  }
                  align="left"
                  size="sm"
                  className="w-full"
                  options={[
                    { value: 'Sale', label: 'Sale' },
                    { value: 'Offer', label: 'Offer' },
                    { value: 'News', label: 'News' }
                  ]}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-2274" className={labelClass}>Minimum Order (₹)</label>
                <input id="field-cmsmanagementview-2274"
                  type="number"
                  value={editingOffer.minOrder || 0}
                  onChange={e =>
                    setEditingOffer({ ...editingOffer, minOrder: Number(e.target.value) || 0 })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="field-cmsmanagementview-2285" className={labelClass}>Valid Till</label>
                <input id="field-cmsmanagementview-2285"
                  type="text"
                  value={editingOffer.validTill}
                  onChange={e => setEditingOffer({ ...editingOffer, validTill: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="field-cmsmanagementview-2295" className={labelClass}>Description</label>
              <textarea id="field-cmsmanagementview-2295"
                rows={2}
                value={editingOffer.description}
                onChange={e => setEditingOffer({ ...editingOffer, description: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--hair)]">
              <Button variant="secondary" size="sm" onClick={() => setIsOfferModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (!editingOffer.title.trim() || !editingOffer.code.trim()) return;
                  const exists = offers.some(o => o.id === editingOffer.id);
                  const nextOffers = exists
                    ? offers.map(o => (o.id === editingOffer.id ? editingOffer : o))
                    : [editingOffer, ...offers];
                  persistOffers(nextOffers, 'Offer saved & synced with Storefront!');
                  setIsOfferModalOpen(false);
                }}
              >
                Save Offer
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Move to Trash Confirmation */}
      <ConfirmDialog
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmMoveToTrash}
        title="Are you sure you want to delete?"
        message={
          pendingDelete
            ? `Delete "${pendingDelete.title}" from ${pendingDelete.group}? Note: Once deleted, it will move to Trash and can be recovered within ${TRASH_RETENTION_DAYS} days. After ${TRASH_RETENTION_DAYS} days, it will be automatically deleted forever.`
            : ''
        }
        confirmText="Move to Trash"
        type="warning"
      />

      {/* Permanent Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!pendingPermanentDelete}
        onClose={() => setPendingPermanentDelete(null)}
        onConfirm={handlePermanentDeleteItem}
        title="Delete Forever?"
        message={
          pendingPermanentDelete
            ? `Permanently delete "${pendingPermanentDelete.title}" from Trash? This action cannot be undone and the item cannot be recovered.`
            : ''
        }
        confirmText="Delete Forever"
        type="danger"
      />

      {/* Empty Trash Confirmation */}
      <ConfirmDialog
        isOpen={isEmptyTrashConfirmOpen}
        onClose={() => setIsEmptyTrashConfirmOpen(false)}
        onConfirm={handleEmptyTrash}
        title="Empty Entire Trash?"
        message={`Permanently delete all ${trash.length} item(s) in Trash? Once deleted, they cannot be recovered.`}
        confirmText="Empty Trash Forever"
        type="danger"
      />

      {/* Reset Confirmation */}
      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleResetAll}
        title="Reset All CMS Content?"
        message="This will restore Homepage, About, Announcements, Blogs, Gallery, FAQ, Offers, and Footer content back to factory defaults."
        confirmText="Yes, Reset Everything"
        type="danger"
      />
    </div>
  );
};
