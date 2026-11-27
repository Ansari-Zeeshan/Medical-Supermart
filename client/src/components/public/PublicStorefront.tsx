import React, { useState, useEffect } from 'react';
import {
  PublicNavKey,
  PublicCartItem,
  CustomerProfile,
  OrderTrackingInfo
} from './types.js';
import { DEMO_SAVED_ADDRESSES } from './publicData.js';
import { PublicHeader } from './PublicHeader.js';
import { PublicHero } from './PublicHero.js';
import { PublicProductGrid } from './PublicProductGrid.js';
import { ProductDetailModal } from './ProductDetailModal.js';
import { PublicCartDrawer } from './PublicCartDrawer.js';
import { PublicCheckout } from './PublicCheckout.js';
import { PublicOrderTracker } from './PublicOrderTracker.js';
import { PublicUserProfile } from './PublicUserProfile.js';
import { PublicAuthModal } from './PublicAuthModal.js';
import { PublicAnnouncementsBlogs } from './PublicAnnouncementsBlogs.js';
import { PublicGallery } from './PublicGallery.js';
import { PublicFaq } from './PublicFaq.js';
import { PublicLegal } from './PublicLegal.js';
import { PublicChatbot } from './PublicChatbot.js';
import { PublicSubscribe } from './PublicSubscribe.js';
import { PublicFooter } from './PublicFooter.js';
import { PublicFlashDeals } from './PublicFlashDeals.js';
import { PublicAboutSection } from './PublicAboutSection.js';
import { PublicContactCallout } from './PublicContactCallout.js';
import { PublicContactModal } from './PublicContactModal.js';
import { PublicCheckoutModal } from './PublicCheckoutModal.js';
import { PublicHomeView } from './PublicHomeView.js';
import { PublicProductsCatalogView } from './PublicProductsCatalogView.js';
import { PublicAboutView } from './PublicAboutView.js';
import { PublicContactView } from './PublicContactView.js';
import { Product } from '../../types/index.js';
import { api } from '../../services/api.js';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../../config/firebase.js';
import { Zap, ArrowRight, Tag, Mail, Send, Check } from 'lucide-react';
import { PublicPromoAdModal } from './PublicPromoAdModal.js';
import { StoreOffer, getStoreOffers, OFFERS_UPDATED_EVENT } from './offersStore.js';

interface PublicStorefrontProps {
  onSwitchToStaffTerminal: () => void;
  initialTab?: PublicNavKey;
}

export const PublicStorefront: React.FC<PublicStorefrontProps> = ({
  onSwitchToStaffTerminal,
  initialTab = 'home'
}) => {
  const [currentTab, setCurrentTab] = useState<PublicNavKey>(initialTab);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const INACTIVITY_LIMIT_MS = 60 * 60 * 1000; // 1 hour
  const CUSTOMER_ACTIVITY_KEY = 'mediseba_customer_last_activity';
  const GUEST_CART_KEY = 'mediseba_guest_cart';
  const GUEST_SESSION_KEY = 'mediseba_guest_session';
  const getUserCartKey = (uid: string) => `mediseba_user_cart_${uid}`;

  // Customer authentication state (no default auto-login; respects explicit logout & 1-hour inactivity timeout)
  const [customerUser, setCustomerUser] = useState<CustomerProfile | null>(() => {
    try {
      const saved = localStorage.getItem('mediseba_customer_profile');
      if (!saved || saved === 'null') return null;
      const lastActivity = Number(localStorage.getItem(CUSTOMER_ACTIVITY_KEY) || 0);
      if (lastActivity && Date.now() - lastActivity > INACTIVITY_LIMIT_MS) {
        localStorage.setItem('mediseba_customer_profile', 'null');
        localStorage.removeItem(CUSTOMER_ACTIVITY_KEY);
        return null;
      }
      return JSON.parse(saved);
    } catch {
      return null;
    }
  });

  // Cart state:
  // - Empty by default when landed without sign-in
  // - Guest cart persists in localStorage across refreshes, cleared when browser closes (tracked via sessionStorage)
  // - Signed-in user cart persists in localStorage per user until cleared or checkout completed
  const [cartItems, setCartItems] = useState<PublicCartItem[]>(() => {
    try {
      const savedUserRaw = localStorage.getItem('mediseba_customer_profile');
      if (savedUserRaw && savedUserRaw !== 'null') {
        const parsedUser = JSON.parse(savedUserRaw) as CustomerProfile;
        if (parsedUser?.id) {
          const userCartRaw = localStorage.getItem(getUserCartKey(parsedUser.id));
          return userCartRaw ? JSON.parse(userCartRaw) : [];
        }
      }

      // Guest session: keep localStorage cart on refresh, clear if browser was closed
      const hasSession = sessionStorage.getItem(GUEST_SESSION_KEY) === '1';
      if (hasSession) {
        const guestRaw = localStorage.getItem(GUEST_CART_KEY);
        return guestRaw ? JSON.parse(guestRaw) : [];
      } else {
        localStorage.removeItem(GUEST_CART_KEY);
        sessionStorage.setItem(GUEST_SESSION_KEY, '1');
        return [];
      }
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  // Persist cartItems according to auth state
  useEffect(() => {
    try {
      if (customerUser?.id) {
        localStorage.setItem(getUserCartKey(customerUser.id), JSON.stringify(cartItems));
      } else {
        sessionStorage.setItem(GUEST_SESSION_KEY, '1');
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cartItems));
      }
    } catch {}
  }, [cartItems, customerUser?.id]);

  // Active product details modal
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeVariantId, setActiveVariantId] = useState<string | undefined>(undefined);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  // Save for Later state with persistence
  const [savedForLaterItems, setSavedForLaterItems] = useState<PublicCartItem[]>(() => {
    try {
      const saved = localStorage.getItem('mediseba_saved_for_later');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('mediseba_saved_for_later', JSON.stringify(savedForLaterItems));
    } catch {}
  }, [savedForLaterItems]);

  useEffect(() => {
    try {
      if (customerUser) {
        const safeSessionProfile = {
          id: customerUser.id,
          name: customerUser.name,
          email: customerUser.email,
          loyaltyPoints: customerUser.loyaltyPoints,
          avatar: customerUser.avatar
        };
        localStorage.setItem('mediseba_customer_profile', JSON.stringify(safeSessionProfile));
        localStorage.setItem(CUSTOMER_ACTIVITY_KEY, String(Date.now()));
      } else {
        localStorage.setItem('mediseba_customer_profile', 'null');
        localStorage.removeItem(CUSTOMER_ACTIVITY_KEY);
      }
    } catch {}
  }, [customerUser]);

  // Auto-logout customer after 1 hour of inactivity
  useEffect(() => {
    if (!customerUser) return;
    const touchActivity = () => {
      try {
        localStorage.setItem(CUSTOMER_ACTIVITY_KEY, String(Date.now()));
      } catch {}
    };
    const events: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];
    events.forEach(ev => window.addEventListener(ev, touchActivity, { passive: true }));

    const interval = window.setInterval(() => {
      const last = Number(localStorage.getItem(CUSTOMER_ACTIVITY_KEY) || 0);
      if (last && Date.now() - last > INACTIVITY_LIMIT_MS) {
        if (isFirebaseConfigured) signOut(auth).catch(() => {});
        setCustomerUser(null);
      }
    }, 30000);

    return () => {
      events.forEach(ev => window.removeEventListener(ev, touchActivity));
      window.clearInterval(interval);
    };
  }, [customerUser]);

  // Sync Firebase user's photoURL (avatar) into active customer profile if available
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsubscribe = onAuthStateChanged(auth, fbUser => {
      if (fbUser?.photoURL) {
        setCustomerUser(prev =>
          prev ? { ...prev, avatar: fbUser.photoURL || prev.avatar } : prev
        );
      }
    });
    return () => unsubscribe();
  }, []);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [pendingCheckoutAction, setPendingCheckoutAction] = useState<'page' | 'modal' | null>(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  const requireAuthForCheckout = (target: 'page' | 'modal'): boolean => {
    if (customerUser) return true;
    setIsCartOpen(false);
    setPendingCheckoutAction(target);
    setAuthNotice('Please sign in to checkout');
    setIsAuthModalOpen(true);
    return false;
  };

  // Live Storefront Offers & Sales (synced with Admin Dashboard)
  const [activeOffers, setActiveOffers] = useState<StoreOffer[]>(() =>
    getStoreOffers().filter(o => o.isActive)
  );
  useEffect(() => {
    const syncOffers = () => setActiveOffers(getStoreOffers().filter(o => o.isActive));
    window.addEventListener(OFFERS_UPDATED_EVENT, syncOffers);
    window.addEventListener('storage', syncOffers);
    return () => {
      window.removeEventListener(OFFERS_UPDATED_EVENT, syncOffers);
      window.removeEventListener('storage', syncOffers);
    };
  }, []);

  // Landing Page Advertisement Modal: Opens 15s after page load, auto-fades after 15s
  const [isAdOpen, setIsAdOpen] = useState(false);
  const [isAdFading, setIsAdFading] = useState(false);
  const [adSecondsLeft, setAdSecondsLeft] = useState(15);

  const handleCloseAd = () => {
    setIsAdFading(true);
    setTimeout(() => {
      setIsAdOpen(false);
      setIsAdFading(false);
    }, 450);
  };

  useEffect(() => {
    if (currentTab !== 'home' && currentTab !== 'shop') return;
    if (sessionStorage.getItem('mediseba_ad_shown') === '1') return;

    let openTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleAd = () => {
      openTimer = setTimeout(() => {
        sessionStorage.setItem('mediseba_ad_shown', '1');
        setAdSecondsLeft(15);
        setIsAdFading(false);
        setIsAdOpen(true);
      }, 15000);
    };

    if (document.readyState === 'complete') {
      scheduleAd();
    } else {
      window.addEventListener('load', scheduleAd, { once: true });
    }

    return () => {
      if (openTimer) clearTimeout(openTimer);
      window.removeEventListener('load', scheduleAd);
    };
  }, [currentTab]);

  useEffect(() => {
    if (!isAdOpen || isAdFading) return;
    if (adSecondsLeft <= 0) {
      handleCloseAd();
      return;
    }
    const timer = setTimeout(() => setAdSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [isAdOpen, isAdFading, adSecondsLeft]);

  // Order tracking state
  const [activeTrackOrder, setActiveTrackOrder] = useState<OrderTrackingInfo | null>(null);

  // Global search & category filter in shop
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Load products and categories from backend
  useEffect(() => {
    const loadStorefrontData = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes] = await Promise.all([
          api.getProducts({ limit: 120 }),
          api.getCategories()
        ]);
        setProducts(prodRes.products || []);
        setCategories(catRes || []);
      } catch (err) {
        console.error('Failed to load storefront data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadStorefrontData();
  }, []);

  // Cart operations with multi-variant support
  const handleAddToCart = (newItem: PublicCartItem) => {
    setCartItems(prev => {
      const itemKey =
        newItem.id ||
        (newItem.variantId
          ? `${newItem.productId}::${newItem.variantId}${newItem.flavor ? `::${newItem.flavor}` : ''}`
          : newItem.productId);

      const existingIndex = prev.findIndex(i => {
        const key =
          i.id ||
          (i.variantId
            ? `${i.productId}::${i.variantId}${i.flavor ? `::${i.flavor}` : ''}`
            : i.productId);
        return key === itemKey;
      });

      if (existingIndex > -1) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      }
      return [...prev, { ...newItem, id: itemKey }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (keyOrId: string, delta: number) => {
    setCartItems(prev => {
      return prev
        .map(i => {
          const itemKey =
            i.id ||
            (i.variantId
              ? `${i.productId}::${i.variantId}${i.flavor ? `::${i.flavor}` : ''}`
              : i.productId);

          if (itemKey === keyOrId || i.productId === keyOrId) {
            const nextQty = i.quantity + delta;
            return nextQty > 0 ? { ...i, quantity: nextQty } : null;
          }
          return i;
        })
        .filter(Boolean) as PublicCartItem[];
    });
  };

  const handleRemoveCartItem = (keyOrId: string) => {
    setCartItems(prev =>
      prev.filter(i => {
        const itemKey =
          i.id ||
          (i.variantId
            ? `${i.productId}::${i.variantId}${i.flavor ? `::${i.flavor}` : ''}`
            : i.productId);
        return itemKey !== keyOrId && i.productId !== keyOrId;
      })
    );
  };

  // Save for Later handlers
  const handleSaveForLater = (itemToSave: PublicCartItem) => {
    const itemKey =
      itemToSave.id ||
      (itemToSave.variantId
        ? `${itemToSave.productId}::${itemToSave.variantId}${itemToSave.flavor ? `::${itemToSave.flavor}` : ''}`
        : itemToSave.productId);

    // 1. Remove from active cart
    setCartItems(prev =>
      prev.filter(i => {
        const key =
          i.id ||
          (i.variantId
            ? `${i.productId}::${i.variantId}${i.flavor ? `::${i.flavor}` : ''}`
            : i.productId);
        return key !== itemKey && i.productId !== itemKey;
      })
    );

    // 2. Add to saved list
    setSavedForLaterItems(prev => {
      const exists = prev.some(i => {
        const key =
          i.id ||
          (i.variantId
            ? `${i.productId}::${i.variantId}${i.flavor ? `::${i.flavor}` : ''}`
            : i.productId);
        return key === itemKey;
      });
      if (exists) return prev;
      return [...prev, { ...itemToSave, id: itemKey }];
    });
  };

  const handleMoveToCart = (itemToMove: PublicCartItem) => {
    const itemKey =
      itemToMove.id ||
      (itemToMove.variantId
        ? `${itemToMove.productId}::${itemToMove.variantId}${itemToMove.flavor ? `::${itemToMove.flavor}` : ''}`
        : itemToMove.productId);

    // 1. Remove from saved list
    setSavedForLaterItems(prev =>
      prev.filter(i => {
        const key =
          i.id ||
          (i.variantId
            ? `${i.productId}::${i.variantId}${i.flavor ? `::${i.flavor}` : ''}`
            : i.productId);
        return key !== itemKey && i.productId !== itemKey;
      })
    );

    // 2. Add to active cart
    handleAddToCart(itemToMove);
  };

  const handleRemoveSavedItem = (keyOrId: string) => {
    setSavedForLaterItems(prev =>
      prev.filter(i => {
        const key =
          i.id ||
          (i.variantId
            ? `${i.productId}::${i.variantId}${i.flavor ? `::${i.flavor}` : ''}`
            : i.productId);
        return key !== keyOrId && i.productId !== keyOrId;
      })
    );
  };

  const handleOrderPlaced = (order: OrderTrackingInfo) => {
    setActiveTrackOrder(order);
    setCartItems([]);
    if (customerUser) {
      const currentPts = customerUser.loyaltyPoints || 0;
      const ptsRedeemed = order.pointsRedeemed || 0;
      const ptsEarned = order.pointsEarned || 0;
      const nextPts = Math.max(0, currentPts - ptsRedeemed + ptsEarned);
      const updatedProfile = { ...customerUser, loyaltyPoints: nextPts };
      setCustomerUser(updatedProfile);
    }
    setCurrentTab('track_order');
  };

  const handleViewProductDetails = (prod: Product, initialVariantId?: string) => {
    setActiveProduct(prod);
    setActiveVariantId(initialVariantId);
    setIsProductModalOpen(true);
  };

  const cartTotalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--backdrop)] text-[var(--ink)] font-sans transition-colors selection:bg-[#F4C24A]/30">
      {/* Public Header */}
      <PublicHeader
        currentTab={currentTab}
        onNavigate={tab => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cartTotalCount}
        savedCount={savedForLaterItems.length}
        onOpenCart={() => setIsCartOpen(true)}
        customerUser={customerUser}
        onOpenAuth={() => {
          setAuthNotice(null);
          setPendingCheckoutAction(null);
          setIsAuthModalOpen(true);
        }}
        onLogoutCustomer={() => {
          if (isFirebaseConfigured) signOut(auth).catch(() => {});
          setCustomerUser(null);
          setCartItems([]);
          try {
            localStorage.removeItem(GUEST_CART_KEY);
          } catch {}
        }}
        onSwitchToStaffTerminal={onSwitchToStaffTerminal}
        searchQuery={searchQuery}
        onSearchChange={q => {
          setSearchQuery(q);
          if (currentTab !== 'products') setCurrentTab('products');
        }}
      />

      {/* Main Content Router */}
      <main className="flex-1">
        {/* 1. Curated Home Page (Matches screenshot media_1795629108877_e8fd0576.png) */}
        {currentTab === 'home' && (
          <PublicHomeView
            products={products}
            cartItems={cartItems}
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onViewProductDetails={handleViewProductDetails}
            onNavigateToProducts={(category) => {
              if (category) setSelectedCategory(category);
              setCurrentTab('products');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onUploadRxClick={() => {
              if (cartItems.length > 0) {
                setCurrentTab('checkout');
              } else {
                if (products[0]) {
                  handleAddToCart({
                    productId: products[0].id,
                    name: products[0].name,
                    brand: products[0].brand || 'Mediseba',
                    price: products[0].sellingPrice || 120,
                    mrp: products[0].mrp || 150,
                    quantity: 1,
                    unit: products[0].unit || 'strip',
                    requiresPrescription: true,
                    category: products[0].category || 'Medicines'
                  });
                }
                setCurrentTab('checkout');
              }
            }}
            onOpenContactModal={() => setIsContactModalOpen(true)}
          />
        )}

        {/* 2. Dedicated Products Collection Page (Full 100+ items catalog with filters) */}
        {(currentTab === 'products' || currentTab === 'shop') && (
          <PublicProductsCatalogView
            products={products}
            categories={categories}
            cartItems={cartItems}
            savedForLaterItems={savedForLaterItems}
            initialCategory={selectedCategory}
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onSaveForLater={handleSaveForLater}
            onViewProductDetails={handleViewProductDetails}
            onNavigateToHome={() => setCurrentTab('home')}
          />
        )}

        {/* 3. Dedicated About Us Page (Inspired by hirelabour.netlify.app/about) */}
        {currentTab === 'about' && (
          <PublicAboutView
            onNavigateToProducts={() => setCurrentTab('products')}
            onOpenContact={() => setIsContactModalOpen(true)}
            onNavigateToHome={() => {
              setCurrentTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* 4. Dedicated Gallery Page */}
        {currentTab === 'gallery' && (
          <PublicGallery
            onNavigateToHome={() => {
              setCurrentTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* 5. Dedicated FAQ Page */}
        {currentTab === 'faq' && (
          <PublicFaq
            onNavigateToHome={() => {
              setCurrentTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* 6. Dedicated Terms & Conditions / Privacy Legal Page */}
        {(currentTab === 'terms' || currentTab === 'privacy') && (
          <PublicLegal
            initialTab={currentTab}
            onNavigateToHome={() => {
              setCurrentTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* 7. Dedicated Contact Page */}
        {currentTab === 'contact' && (
          <PublicContactView
            onNavigateToHome={() => {
              setCurrentTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentTab === 'announcements' && (
          <PublicAnnouncementsBlogs
            onNavigateToHome={() => {
              setCurrentTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentTab === 'track_order' && (
          <PublicOrderTracker
            initialOrder={activeTrackOrder}
            onBackToShop={() => setCurrentTab('shop')}
          />
        )}

        {currentTab === 'checkout' && (
          customerUser ? (
            <PublicCheckout
              cartItems={cartItems}
              savedForLaterItems={savedForLaterItems}
              appliedCoupon={appliedCoupon}
              customerUser={customerUser}
              onOrderPlaced={handleOrderPlaced}
              onBackToShop={() => setCurrentTab('shop')}
              onMoveToCart={handleMoveToCart}
              onUpdateCartQty={handleUpdateCartQty}
              onApplyCoupon={code => setAppliedCoupon(code)}
              onRemoveCoupon={() => setAppliedCoupon(null)}
            />
          ) : (
            <div className="p-16 text-center space-y-4">
              <h2 className="text-xl font-bold text-[var(--ink)]">Please sign in to checkout</h2>
              <p className="text-xs text-[var(--muted)] max-w-md mx-auto">
                Sign in or create an account to complete your pharmacy order and delivery details.
              </p>
              <button
                onClick={() => {
                  setPendingCheckoutAction('page');
                  setAuthNotice('Please sign in to checkout');
                  setIsAuthModalOpen(true);
                }}
                className="px-6 py-3 rounded-2xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs cursor-pointer"
              >
                Sign In to Checkout
              </button>
            </div>
          )
        )}

        {currentTab === 'profile' && (
          customerUser ? (
            <PublicUserProfile
              customer={customerUser}
              savedForLaterItems={savedForLaterItems}
              onMoveToCart={handleMoveToCart}
              onRemoveSavedItem={handleRemoveSavedItem}
              onUpdateProfile={updated => setCustomerUser(prev => prev ? { ...prev, ...updated } : null)}
              onTrackOrder={orderId => {
                setCurrentTab('track_order');
              }}
            />
          ) : (
            <div className="p-16 text-center space-y-4">
              <h2 className="text-xl font-bold text-[var(--ink)]">Please sign in to view your patient account</h2>
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-6 py-3 rounded-2xl bg-[#F4C24A] text-[#1F1F24] font-bold text-xs"
              >
                Sign In Now
              </button>
            </div>
          )
        )}
      </main>

      {/* Pre-Footer Banner Section: Our Newsletter + Live Offer */}
      <section className="w-full bg-gradient-to-r from-[#123830] via-[#171B1E] to-[#1F1F24] text-white border-t border-b border-[#F4C24A]/30 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Our Newsletter */}
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#F4C24A] text-[11px] font-bold uppercase tracking-wider">
              <Mail className="w-3.5 h-3.5" />
              <span>Our Newsletter</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
              Join Our Health Bulletin &amp; Get Exclusive Pharmacy Savings
            </h3>
            <p className="text-xs text-emerald-100/80 max-w-xl">
              Subscribe to receive clinical wellness tips, seasonal allergy guides, and instant 15% discount alerts delivered straight to your inbox.
            </p>
            <form
              onSubmit={e => {
                e.preventDefault();
                if (newsletterEmail.trim() && newsletterEmail.includes('@')) {
                  setNewsletterSuccess(true);
                  setNewsletterEmail('');
                  setTimeout(() => setNewsletterSuccess(false), 4000);
                }
              }}
              className="flex flex-col sm:flex-row gap-2.5 max-w-lg pt-1"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={e => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-2.5 text-xs rounded-xl bg-white/10 border border-white/20 focus:border-[#F4C24A] text-white placeholder-gray-400 outline-hidden transition-colors"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#F4C24A] hover:bg-[#eab339] text-[#1F1F24] font-bold text-xs shadow-md active:scale-95 transition-all inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Join Health Bulletin</span>
              </button>
            </form>
            {newsletterSuccess && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Thank you! You are now subscribed to the Health Bulletin.</span>
              </div>
            )}
          </div>

          {/* Right: Live Offer / Sales Going On */}
          {activeOffers.length > 0 && (
            <div className="lg:col-span-5 p-5 rounded-2xl bg-white/5 border border-[#F4C24A]/35 backdrop-blur-sm space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4C24A] text-[#1F1F24] font-black text-[10px] uppercase tracking-wider shadow-xs">
                  <Zap className="w-3 h-3 fill-current" />
                  <span>Live Offer • Sales Going On</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 font-mono text-[11px] font-bold text-[#F4C24A]">
                  <Tag className="w-3 h-3" />
                  {activeOffers[0].code}
                </span>
              </div>
              <div>
                <p className="text-sm sm:text-base font-extrabold text-white">
                  {activeOffers[0].title} —{' '}
                  <span className="text-[#F4C24A]">{activeOffers[0].discountLabel}</span>
                </p>
                <p className="text-xs text-gray-300 mt-1 line-clamp-2">
                  {activeOffers[0].description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCurrentTab('products');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <span>Shop Live Offers</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Public Footer */}
      <PublicFooter
        onNavigate={tab => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSwitchToStaffTerminal={onSwitchToStaffTerminal}
      />

      {/* Slide-over Cart Drawer */}
      <PublicCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        savedForLaterItems={savedForLaterItems}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onSaveForLater={handleSaveForLater}
        onMoveToCart={handleMoveToCart}
        onRemoveSavedItem={handleRemoveSavedItem}
        onProceedToCheckout={() => {
          if (!requireAuthForCheckout('page')) return;
          setCurrentTab('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenCheckoutModal={() => {
          if (!requireAuthForCheckout('modal')) return;
          setIsCheckoutModalOpen(true);
        }}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={code => setAppliedCoupon(code)}
        onRemoveCoupon={() => setAppliedCoupon(null)}
      />

      {/* Dedicated Checkout Modal Dialog */}
      <PublicCheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        cartItems={cartItems}
        savedForLaterItems={savedForLaterItems}
        appliedCoupon={appliedCoupon}
        customerUser={customerUser}
        onOrderPlaced={handleOrderPlaced}
        onMoveToCart={handleMoveToCart}
        onExpandToFullPage={() => {
          setCurrentTab('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={activeProduct}
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setActiveVariantId(undefined);
        }}
        onAddToCart={handleAddToCart}
        onSaveForLater={handleSaveForLater}
        initialVariantId={activeVariantId}
        cartItem={activeProduct ? cartItems.find(i => i.productId === activeProduct.id) : undefined}
      />

      {/* Customer Auth Modal (Google, Facebook, OTP, Password) */}
      <PublicAuthModal
        isOpen={isAuthModalOpen}
        notice={authNotice}
        onClose={() => {
          setIsAuthModalOpen(false);
          setAuthNotice(null);
          setPendingCheckoutAction(null);
        }}
        onLoginSuccess={user => {
          // Merge any guest bag items with the signed-in user's persisted cart
          let mergedCart: PublicCartItem[] = [];
          try {
            const savedRaw = localStorage.getItem(getUserCartKey(user.id));
            const savedUserCart: PublicCartItem[] = savedRaw ? JSON.parse(savedRaw) : [];
            const map = new Map<string, PublicCartItem>();
            for (const item of savedUserCart) {
              const key = item.variantId ? `${item.productId}::${item.variantId}` : item.productId;
              map.set(key, { ...item });
            }
            for (const gItem of cartItems) {
              const key = gItem.variantId ? `${gItem.productId}::${gItem.variantId}` : gItem.productId;
              const existing = map.get(key);
              if (existing) {
                map.set(key, { ...existing, quantity: existing.quantity + gItem.quantity });
              } else {
                map.set(key, { ...gItem });
              }
            }
            mergedCart = Array.from(map.values());
            localStorage.setItem(getUserCartKey(user.id), JSON.stringify(mergedCart));
            localStorage.removeItem(GUEST_CART_KEY);
          } catch {
            mergedCart = cartItems;
          }

          setCustomerUser(user);
          setCartItems(mergedCart);
          setAuthNotice(null);
          if (pendingCheckoutAction === 'page') {
            setCurrentTab('checkout');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else if (pendingCheckoutAction === 'modal') {
            setIsCheckoutModalOpen(true);
          }
          setPendingCheckoutAction(null);
        }}
      />

      {/* Interactive Get in Touch / Contact Modal */}
      <PublicContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />

      {/* Interactive Floating Pharmacy AI Chatbot */}
      <PublicChatbot />

      {/* 15s Delayed Auto-Fading Advertisement Modal */}
      {activeOffers[0] && (
        <PublicPromoAdModal
          isOpen={isAdOpen}
          isFadingOut={isAdFading}
          secondsLeft={adSecondsLeft}
          featuredOffer={activeOffers[0]}
          onClose={handleCloseAd}
          onShopOffer={() => {
            setCurrentTab('products');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </div>
  );
};
