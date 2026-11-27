import { useState, useEffect } from 'react';
import { BlogPost, GalleryItem, FaqItem } from './types.js';
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_BLOGS,
  INITIAL_GALLERY,
  INITIAL_FAQS
} from './publicData.js';

export interface HomeDealItem {
  id: string;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  saveAmount: number;
  rating: number;
  unit: string;
  category: string;
  image: string;
}

export interface CmsHomeConfig {
  promoBannerText: string;
  promoBannerCode: string;
  heroBadge: string;
  heroTitle: string;
  heroTitleHighlight: string;
  heroTitleSuffix: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImageUrl: string;
  heroSpotlightTitle: string;
  heroSpotlightSubtitle: string;
  ratingScore: string;
  ratingSubtext: string;
  todaysDealsTitle: string;
  todaysDealsSubtitle: string;
  todaysDeals: HomeDealItem[];
}

export interface CmsTeamMember {
  id: string;
  name: string;
  role: string;
  qualification: string;
  license: string;
  experience: string;
  image: string;
  bio: string;
}

export interface CmsMilestone {
  id: string;
  target: number;
  suffix: string;
  label: string;
  sub: string;
}

export interface CmsAboutConfig {
  bannerBadge: string;
  bannerTitle: string;
  storyBadge: string;
  storyTitle: string;
  storyParagraph1: string;
  storyParagraph2: string;
  storyImageUrl: string;
  milestones: CmsMilestone[];
  teamMembers: CmsTeamMember[];
}

export interface CmsContactFooterConfig {
  brandName: string;
  brandBadge: string;
  brandTagline: string;
  drugLicenses: string;
  pciRegistration: string;
  phone: string;
  emergencyPhone: string;
  email: string;
  address: string;
  hours: string;
  contactBannerBadge: string;
  contactBannerTitle: string;
  copyrightText: string;
}

export interface CmsContent {
  home: CmsHomeConfig;
  about: CmsAboutConfig;
  announcements: string[];
  blogs: BlogPost[];
  gallery: GalleryItem[];
  faqs: FaqItem[];
  contactFooter: CmsContactFooterConfig;
}

export const CMS_STORAGE_KEY = 'mediseba_cms_content_v1';
export const CMS_UPDATED_EVENT = 'mediseba_cms_updated';

export const DEFAULT_CMS_CONTENT: CmsContent = {
  home: {
    promoBannerText: 'New customers save 15% OFF + Free 2-Hour Express Delivery over ₹499 • Use code:',
    promoBannerCode: 'MEDI15',
    heroBadge: 'Licensed Healthcare Pharmacy & Neighborhood Supermart',
    heroTitle: 'Your Trusted',
    heroTitleHighlight: 'Online Pharmacy',
    heroTitleSuffix: 'for Every Need',
    heroSubtitle:
      'Order medicines, consult certified doctors and pharmacists online, and get cold-chain doorstep delivery within 2 hours across Mumbai Central.',
    heroPrimaryCta: 'Shop Now',
    heroSecondaryCta: 'Upload Prescription',
    heroImageUrl:
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
    heroSpotlightTitle: 'Quantrox Nutrition Acid',
    heroSpotlightSubtitle: '100% Genuine DCGI Batch',
    ratingScore: '4.9 / 5.0',
    ratingSubtext: 'Rated by 50,000+ satisfied families',
    todaysDealsTitle: 'Todays Best Deals',
    todaysDealsSubtitle: 'Limited-time clinical & wellness savings curated by our pharmacists',
    todaysDeals: [
      {
        id: 'deal-1',
        name: 'AllerEase Relief Fast Action Tablets 30s',
        brand: 'Zydus Health',
        price: 180.0,
        mrp: 240.0,
        saveAmount: 60,
        rating: 4.9,
        unit: '30 Tablets',
        category: 'Medicines',
        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80'
      },
      {
        id: 'deal-2',
        name: 'Glucofactor Sugar Balance Botanical Complex',
        brand: 'NutriCare',
        price: 380.0,
        mrp: 480.0,
        saveAmount: 100,
        rating: 4.8,
        unit: '60 Capsules',
        category: 'Diabetic Care',
        image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=400&q=80'
      },
      {
        id: 'deal-3',
        name: 'Advanced Daily Immunity Booster Zinc & Vit C',
        brand: 'HealthPure',
        price: 260.0,
        mrp: 320.0,
        saveAmount: 60,
        rating: 4.8,
        unit: 'Bottle of 60',
        category: 'Vitamins',
        image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'deal-4',
        name: 'Prenatal & Maternal Daily Calcium + DHA',
        brand: 'MaternalCare',
        price: 450.0,
        mrp: 580.0,
        saveAmount: 130,
        rating: 4.9,
        unit: 'Strip of 30',
        category: 'Baby Care',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=400&q=80'
      }
    ]
  },
  about: {
    bannerBadge: 'Licensed Pharmacy & Healthcare Depot',
    bannerTitle: 'ABOUT MEDISEBA',
    storyBadge: 'Our Clinical Heritage',
    storyTitle: 'Built on Trust, Precision Dispensing & Neighborhood Care',
    storyParagraph1:
      'Founded in Mumbai Central, Mediseba bridges the gap between strict clinical pharmacy standards and modern neighborhood convenience. Every prescription is double-checked by registered B.Pharm pharmacists before leaving our temperature-monitored cleanrooms.',
    storyParagraph2:
      'From 2°C–8°C cold-chain insulin logistics to everyday family wellness essentials, our mission is to make authentic, DCGI-certified healthcare accessible within 2 hours.',
    storyImageUrl:
      'https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=900&q=80',
    milestones: [
      { id: 'ms-1', target: 10000, suffix: '+', label: 'Genuine Formulations', sub: '100% DCGI Approved' },
      { id: 'ms-2', target: 125000, suffix: '+', label: 'Prescriptions Dispensed', sub: 'Zero Dispensing Errors' },
      { id: 'ms-3', target: 50000, suffix: '+', label: 'Happy Families Served', sub: 'Across Mumbai Central' },
      { id: 'ms-4', target: 18, suffix: '+', label: 'Pharmacy & Quality Awards', sub: 'WHO-GMP & State Honors' }
    ],
    teamMembers: [
      {
        id: 'tm-1',
        name: 'Dr. Enzo Fernandez',
        role: 'Chief Pharmacist & Store Founder',
        qualification: 'B.Pharm, Pharm.D (Hon)',
        license: 'PCI-MH-2018-8841',
        experience: '15+ Years Clinical Practice',
        image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80',
        bio: 'Pioneered cold-chain delivery protocols and clinical pharmacovigilance across South Mumbai.'
      },
      {
        id: 'tm-2',
        name: 'Sneha Kulkarni',
        role: 'Lead Dispensing Pharmacist',
        qualification: 'B.Pharm (Mumbai University)',
        license: 'PCI-MH-2021-3920',
        experience: '8+ Years Dispensing Lead',
        image: 'https://images.unsplash.com/photo-1594824813639-65230983cf46?auto=format&fit=crop&w=600&q=80',
        bio: 'Specialist in Schedule H antibiotic verification, pediatric dosages, and drug-drug interactions.'
      },
      {
        id: 'tm-3',
        name: 'Rahul Deshmukh',
        role: 'POS & Patient Care Specialist',
        qualification: 'D.Pharm, Regd. Dispenser',
        license: 'DISP-MH-2023-010',
        experience: '6+ Years Customer Service',
        image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80',
        bio: 'Oversees walk-in consultations, insurance tax invoices, and chronic care prescription schedules.'
      },
      {
        id: 'tm-4',
        name: 'Manish Pandey',
        role: 'Cold-Chain & Logistics Manager',
        qualification: 'Supply Chain & Bio-Storage Cert',
        license: 'INV-MH-2022-811',
        experience: '10+ Years Pharma Logistics',
        image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
        bio: 'Manages 2°C–8°C biologic insulin refrigeration and the 2-hour neighborhood fulfillment fleet.'
      }
    ]
  },
  announcements: INITIAL_ANNOUNCEMENTS,
  blogs: INITIAL_BLOGS,
  gallery: INITIAL_GALLERY,
  faqs: INITIAL_FAQS,
  contactFooter: {
    brandName: 'Mediseba',
    brandBadge: 'Licensed',
    brandTagline:
      'Your premier licensed pharmaceutical supermart and neighborhood wellness depot. Committed to 100% genuine DCGI medications, cold-chain integrity, compassionate patient care, and 2-hour doorstep delivery.',
    drugLicenses: 'MH-20B-99214 & MH-21B-99215',
    pciRegistration: 'MH-2018-8841',
    phone: '+91 22 4890 1200',
    emergencyPhone: '+91 98200 11223',
    email: 'care@mediseba.in',
    address: '42, Ground Floor, Health Plaza, Mumbai Central, Mumbai 400008',
    hours: 'Open 24×7 (Express 2-Hr Dispatch)',
    contactBannerBadge: '24/7 Clinical Care Helpline & Patient Desk',
    contactBannerTitle: 'CONTACT US',
    copyrightText: '© 2026 Mediseba Medical Supermart & Pharmacy. All rights reserved.'
  }
};

function mergeCmsContent(parsed: any): CmsContent {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_CMS_CONTENT;
  return {
    home: { ...DEFAULT_CMS_CONTENT.home, ...(parsed.home || {}) },
    about: { ...DEFAULT_CMS_CONTENT.about, ...(parsed.about || {}) },
    announcements: Array.isArray(parsed.announcements)
      ? parsed.announcements
      : DEFAULT_CMS_CONTENT.announcements,
    blogs: Array.isArray(parsed.blogs) ? parsed.blogs : DEFAULT_CMS_CONTENT.blogs,
    gallery: Array.isArray(parsed.gallery) ? parsed.gallery : DEFAULT_CMS_CONTENT.gallery,
    faqs: Array.isArray(parsed.faqs) ? parsed.faqs : DEFAULT_CMS_CONTENT.faqs,
    contactFooter: {
      ...DEFAULT_CMS_CONTENT.contactFooter,
      ...(parsed.contactFooter || {})
    }
  };
}

export function getCmsContent(): CmsContent {
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (raw) {
      return mergeCmsContent(JSON.parse(raw));
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_CMS_CONTENT;
}

export function saveCmsContent(content: CmsContent): boolean {
  try {
    localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(content));
    window.dispatchEvent(new Event(CMS_UPDATED_EVENT));
    // Persist CMS content (with Firebase CDN URLs) to backend server
    fetch('/api/cms', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    }).catch(() => {
      // Ignore network errors; localStorage cache remains active
    });
    return true;
  } catch {
    return false;
  }
}

export function resetCmsContent(): CmsContent {
  try {
    localStorage.removeItem(CMS_STORAGE_KEY);
    window.dispatchEvent(new Event(CMS_UPDATED_EVENT));
    fetch('/api/cms', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: DEFAULT_CMS_CONTENT })
    }).catch(() => {});
  } catch {
    // Ignore
  }
  return DEFAULT_CMS_CONTENT;
}

export function useCmsContent(): CmsContent {
  const [content, setContent] = useState<CmsContent>(() => getCmsContent());

  useEffect(() => {
    let active = true;
    const sync = () => setContent(getCmsContent());
    window.addEventListener(CMS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);

    // Fetch latest CMS content & Firebase CDN media URLs from server
    fetch('/api/cms')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!active || !data?.content) return;
        const merged = mergeCmsContent(data.content);
        try {
          localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(merged));
        } catch {}
        setContent(merged);
      })
      .catch(() => {
        // Offline / fallback to localStorage
      });

    return () => {
      active = false;
      window.removeEventListener(CMS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return content;
}

// ---------------------------------------------------------------------------
// 7-Day Trash / Recovery Store for Deleted CMS & Offer Items
// ---------------------------------------------------------------------------

export type CmsTrashGroup =
  | 'Homepage Deals'
  | 'Team Members'
  | 'Announcements'
  | 'Health Blogs'
  | 'Gallery'
  | 'FAQ'
  | 'Offers & Sales';

export interface CmsTrashItem {
  trashId: string;
  group: CmsTrashGroup;
  category?: string;
  title: string;
  subtitle?: string;
  image?: string;
  payload: unknown;
  deletedAt: number;
  expiresAt: number;
}

export const CMS_TRASH_STORAGE_KEY = 'mediseba_cms_trash_v1';
export const TRASH_RETENTION_DAYS = 7;
export const TRASH_RETENTION_MS = TRASH_RETENTION_DAYS * 24 * 60 * 60 * 1000;

export function getCmsTrash(): CmsTrashItem[] {
  try {
    const raw = localStorage.getItem(CMS_TRASH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    // Auto-purge items older than 7 days
    const active = parsed.filter(
      (item: CmsTrashItem) => item && typeof item.expiresAt === 'number' && item.expiresAt > now
    );
    if (active.length !== parsed.length) {
      localStorage.setItem(CMS_TRASH_STORAGE_KEY, JSON.stringify(active));
    }
    return active;
  } catch {
    return [];
  }
}

export function saveCmsTrash(items: CmsTrashItem[]): void {
  try {
    const now = Date.now();
    const active = items.filter(item => item.expiresAt > now);
    localStorage.setItem(CMS_TRASH_STORAGE_KEY, JSON.stringify(active));
  } catch {
    // Ignore storage write errors
  }
}

export function addToCmsTrash(
  entry: Omit<CmsTrashItem, 'trashId' | 'deletedAt' | 'expiresAt'>
): CmsTrashItem[] {
  const now = Date.now();
  const newItem: CmsTrashItem = {
    ...entry,
    trashId: `trash-${now}-${Math.random().toString(36).slice(2, 7)}`,
    deletedAt: now,
    expiresAt: now + TRASH_RETENTION_MS
  };
  const current = getCmsTrash();
  const next = [newItem, ...current];
  saveCmsTrash(next);
  return next;
}

