import { Product, ProductVariant } from '../../types/index.js';

export type PublicNavKey = 
  | 'home'
  | 'shop'
  | 'products'
  | 'about'
  | 'contact'
  | 'announcements' 
  | 'gallery' 
  | 'track_order' 
  | 'checkout' 
  | 'profile' 
  | 'faq' 
  | 'terms' 
  | 'privacy';

export interface PublicCartItem {
  id?: string;
  productId: string;
  variantId?: string;
  variantName?: string;
  flavor?: string;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  quantity: number;
  unit: string;
  requiresPrescription: boolean;
  category: string;
  image?: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  loyaltyPoints: number;
  savedAddresses: CustomerAddress[];
}

export interface CustomerAddress {
  id: string;
  type: 'Home' | 'Work' | 'Parents' | 'Other';
  name: string;
  phone: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  authorRole: string;
  date: string;
  readTime: string;
  imageUrl: string;
  featured?: boolean;
  tags: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Flagship Stores' | 'Medical Camps' | 'Awards & Accreditations' | 'CSR & Community';
  date: string;
  location: string;
  imageUrl: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'Orders & Prescriptions' | 'Delivery & Shipping' | 'Payments & Refunds' | 'Storage & Safety';
}

export interface OrderTrackingInfo {
  orderId: string;
  date: string;
  estimatedDelivery: string;
  status: 'placed' | 'verified' | 'packed' | 'out_for_delivery' | 'delivered';
  currentStep: number; // 1 to 5
  deliveryRider?: {
    name: string;
    phone: string;
    vehicle: string;
  };
  address: CustomerAddress;
  items: PublicCartItem[];
  subtotal: number;
  discount: number;
  pointsDiscount?: number;
  pointsRedeemed?: number;
  pointsEarned?: number;
  deliveryFee: number;
  tax: number;
  grandTotal: number;
  paymentMethod: string;
  prescriptionUploaded?: boolean;
}

export type SavedForLaterItem = PublicCartItem;

// Loyalty Points Configuration Constants & Calculation
export const POINTS_PER_RUPEE = 5; // 5 points = 1 rupee discount
export const NEW_USER_WELCOME_POINTS = 50; // New user welcome gift (50 points = ₹10 off)

export const calculateEarnedPoints = (orderValue: number): number => {
  if (orderValue <= 0) return 0;
  if (orderValue <= 500) return 3; // Up to ₹500 amount: 3 points
  if (orderValue <= 1000) return 5; // Between ₹500 to ₹1000: 5 points
  return 15; // Above ₹1000: 15 points
};

export const calculatePointsDiscount = (points: number): number => {
  return Math.floor(points / POINTS_PER_RUPEE);
};

export const getEffectiveVariants = (prod: Product): ProductVariant[] => {
  if (prod.variants && prod.variants.length > 0) {
    return prod.variants;
  }
  const basePrice = Number(prod.sellingPrice || prod.mrp || 100);
  const baseMrp = Number(prod.mrp || basePrice * 1.2);
  const baseUnit = prod.unit || 'Pack';

  return [
    {
      id: `${prod.id}-std`,
      name: `Standard ${baseUnit}`,
      packSize: `1 ${baseUnit}`,
      sellingPrice: basePrice,
      mrp: baseMrp,
      discountPercent: baseMrp > basePrice ? Math.round(((baseMrp - basePrice) / baseMrp) * 100) : 0,
      stock: prod.stock || 50,
      unitPriceLabel: `Standard Unit`,
      isDefault: true,
      sku: prod.sku
    },
    {
      id: `${prod.id}-2x`,
      name: `Duo Saver Pack (2 x ${baseUnit})`,
      packSize: `2 x ${baseUnit}`,
      sellingPrice: Math.round(basePrice * 1.88),
      mrp: Math.round(baseMrp * 2),
      discountPercent: Math.round(((baseMrp * 2 - basePrice * 1.88) / (baseMrp * 2)) * 100),
      stock: Math.floor((prod.stock || 50) / 2),
      unitPriceLabel: `Save extra 6%`,
      sku: `${prod.sku}-2X`
    },
    {
      id: `${prod.id}-bulk`,
      name: `Family Bulk Pack (4 x ${baseUnit})`,
      packSize: `4 x ${baseUnit}`,
      sellingPrice: Math.round(basePrice * 3.6),
      mrp: Math.round(baseMrp * 4),
      discountPercent: Math.round(((baseMrp * 4 - basePrice * 3.6) / (baseMrp * 4)) * 100),
      stock: Math.floor((prod.stock || 50) / 4),
      unitPriceLabel: `Save extra 10%`,
      sku: `${prod.sku}-4X`
    }
  ];
};
