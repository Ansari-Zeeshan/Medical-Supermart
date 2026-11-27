export interface StoreOffer {
  id: string;
  title: string;
  description: string;
  code: string;
  discountLabel: string;
  category: 'Sale' | 'Offer' | 'News';
  validTill: string;
  minOrder?: number;
  isActive: boolean;
  isAdminAdded?: boolean;
}

export const OFFERS_STORAGE_KEY = 'mediseba_store_offers';
export const OFFERS_UPDATED_EVENT = 'mediseba_offers_updated';

export const DEFAULT_STORE_OFFERS: StoreOffer[] = [
  {
    id: 'offer-medi15',
    title: 'Welcome & Refill Pharmacy Offer',
    description: 'Flat 15% OFF on prescription refills, chronic care medicines, and OTC wellness essentials.',
    code: 'MEDI15',
    discountLabel: '15% OFF',
    category: 'Offer',
    validTill: '31 Dec 2026',
    minOrder: 299,
    isActive: true,
    isAdminAdded: false
  },
  {
    id: 'offer-freeship',
    title: 'Free 2-Hour Express Cold-Chain Delivery',
    description: 'Zero delivery fee on insulated doorstep dispatch across Mumbai Central & Bhiwandi.',
    code: 'FREESHIP',
    discountLabel: 'FREE DELIVERY',
    category: 'Offer',
    validTill: '31 Dec 2026',
    minOrder: 0,
    isActive: true,
    isAdminAdded: false
  },
  {
    id: 'offer-immunity-sale',
    title: 'Seasonal Immunity & Vitamin Mega Sale',
    description: 'Save up to 20% on Vitamin C, Zinc, Multivitamins, and Pediatric Care packs.',
    code: 'IMMUNE20',
    discountLabel: '20% OFF',
    category: 'Sale',
    validTill: '15 Dec 2026',
    minOrder: 499,
    isActive: true,
    isAdminAdded: false
  },
  {
    id: 'offer-diabetic-care',
    title: 'Cardio & Diabetic Monthly Care Bundle',
    description: 'Extra ₹100 instant savings on glucometers, strips, and monthly diabetic strips above ₹999.',
    code: 'CARE100',
    discountLabel: '₹100 OFF',
    category: 'Sale',
    validTill: '31 Dec 2026',
    minOrder: 999,
    isActive: true,
    isAdminAdded: false
  }
];

export function getStoreOffers(): StoreOffer[] {
  try {
    const raw = localStorage.getItem(OFFERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_STORE_OFFERS;
}

export function saveStoreOffers(offers: StoreOffer[]): void {
  try {
    localStorage.setItem(OFFERS_STORAGE_KEY, JSON.stringify(offers));
    window.dispatchEvent(new Event(OFFERS_UPDATED_EVENT));
  } catch {
    // Ignore storage write errors
  }
}
