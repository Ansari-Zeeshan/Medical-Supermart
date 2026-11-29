import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag,
  User,
  Phone,
  MessageCircle,
  Menu,
  X,
  Truck,
  Sparkles,
  ShieldCheck,
  LogOut,
  Lock,
  Sun,
  Moon,
  Coins,
  Bookmark,
  ChevronDown,
  Images,
  Megaphone,
  HelpCircle,
  FileText
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.js';
import { PublicNavKey, CustomerProfile, calculatePointsDiscount } from './types.js';

interface PublicHeaderProps {
  currentTab: PublicNavKey;
  onNavigate: (tab: PublicNavKey) => void;
  cartCount: number;
  savedCount?: number;
  onOpenCart: () => void;
  customerUser: CustomerProfile | null;
  onOpenAuth: () => void;
  onLogoutCustomer: () => void;
  onSwitchToStaffTerminal: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({
  currentTab,
  onNavigate,
  cartCount,
  savedCount = 0,
  onOpenCart,
  customerUser,
  onOpenAuth,
  onLogoutCustomer,
  onSwitchToStaffTerminal
}) => {
  const { theme, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isPagesMenuOpen, setIsPagesMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const pagesMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAvatarError(false);
  }, [customerUser?.avatar]);

  const isPagesTabActive =
    currentTab === 'gallery' ||
    currentTab === 'announcements' ||
    currentTab === 'faq' ||
    currentTab === 'terms';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (pagesMenuRef.current && !pagesMenuRef.current.contains(e.target as Node)) {
        setIsPagesMenuOpen(false);
      }
    };
    if (isUserMenuOpen || isPagesMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isUserMenuOpen, isPagesMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--card-solid)]/95 backdrop-blur-md border-b border-[var(--edge)] transition-colors">
      {/* Top Ticker & Quick Links Bar */}
      <div className="bg-[#1F1F24] text-[#F4F3EE] text-[11px] py-1.5 px-3 sm:px-8 flex items-center justify-between gap-2 border-b border-white/10">
        <div className="flex items-center gap-2 sm:gap-3 overflow-hidden whitespace-nowrap min-w-0">
          <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 rounded-full bg-[#F4C24A] text-[#1F1F24] font-bold text-[9px] uppercase tracking-wider shrink-0">
            <Sparkles className="w-2.5 h-2.5" /> Express 2-Hr Delivery
          </span>
          <span className="hidden sm:inline text-white/80 font-medium truncate">
            Free Delivery on orders above ₹499 across Mumbai Central • Use code <strong className="text-[#F4C24A]">MEDI15</strong> for 15% OFF
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0 text-white/80">
          <a
            href="https://wa.me/919820011111?text=Hello%20Mediseba%20Pharmacy,%20I%20have%20an%20inquiry%20about..."
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-[#25D366] transition-colors"
            aria-label="WhatsApp Care"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
            <span className="hidden md:inline font-semibold">WhatsApp Care</span>
          </a>
          <span className="hidden md:inline text-white/30">•</span>
          <a href="tel:+919820011111" className="flex items-center gap-1 hover:text-[#F4C24A] transition-colors" aria-label="Call Helpline">
            <Phone className="w-3.5 h-3.5 text-[#F4C24A]" />
            <span className="hidden md:inline font-mono font-semibold">+91 98200 11111</span>
          </a>
          <span className="text-white/30">•</span>
          {/* Switch to Restricted Staff Terminal */}
          <button
            onClick={onSwitchToStaffTerminal}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-[#F4C24A] text-amber-300 hover:text-[#1F1F24] border border-amber-500/30 text-[10px] font-bold tracking-wide transition-all cursor-pointer"
            title="Restricted Staff & Management Console (Owner, Pharmacist, Cashier)"
          >
            <Lock className="w-3 h-3 shrink-0" />
            <span>Staff Portal</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo */}
        <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNavigate('home'); } }} className="flex items-center gap-2 sm:gap-3 min-w-0 cursor-pointer" onClick={() => onNavigate('home')}>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center shadow-md shadow-[#F4C24A]/20 shrink-0">
            <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-base sm:text-xl font-bold tracking-tight text-[var(--ink)] font-heading leading-none">
                Mediseba
              </span>
              <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Licensed
              </span>
            </div>
            <p className="text-[9.5px] sm:text-[10px] text-[var(--muted)] font-medium truncate">Pharmacy & Supermart</p>
          </div>
        </div>

        {/* Desktop Navigation Links: Home, Product, About Us, Contact */}
        <nav className="hidden md:flex items-center gap-1.5 text-xs font-semibold">
          <button
            onClick={() => onNavigate('home')}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
              currentTab === 'home' || currentTab === 'shop'
                ? 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold'
                : 'text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => onNavigate('products')}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
              currentTab === 'products'
                ? 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold'
                : 'text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            Product
          </button>
          <button
            onClick={() => onNavigate('about')}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
              currentTab === 'about'
                ? 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold'
                : 'text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            About Us
          </button>

          {/* 1-Level Hierarchy Dropdown: Pages */}
          <div
            className="relative"
            ref={pagesMenuRef}
            onMouseEnter={() => setIsPagesMenuOpen(true)}
            onMouseLeave={() => setIsPagesMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setIsPagesMenuOpen(prev => !prev)}
              className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                isPagesTabActive || isPagesMenuOpen
                  ? 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold'
                  : 'text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <span>Pages</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isPagesMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isPagesMenuOpen && (
              <div className="absolute left-0 top-full pt-1.5 z-50">
                <div className="w-56 rounded-2xl bg-[var(--card-solid)] border border-[var(--edge)] shadow-xl p-2 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                  {[
                    { key: 'gallery' as const, label: 'Gallery', icon: Images },
                    { key: 'announcements' as const, label: 'Announcement', icon: Megaphone },
                    { key: 'faq' as const, label: 'FAQ', icon: HelpCircle },
                    { key: 'terms' as const, label: 'Terms & Conditions', icon: FileText }
                  ].map(item => {
                    const Icon = item.icon;
                    const active = currentTab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          onNavigate(item.key);
                          setIsPagesMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold'
                            : 'text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A] shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('contact')}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
              currentTab === 'contact'
                ? 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold'
                : 'text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            Contact
          </button>
        </nav>

        {/* Right Actions: Theme Toggle, Cart & User Icon */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Theme Toggle Button (Light / Dark Mode) */}
          <button
            onClick={toggleTheme}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] hover:border-[#F4C24A] text-[var(--ink)] flex items-center justify-center transition-all cursor-pointer group"
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            aria-label="Toggle light or dark theme"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-[var(--ink)] group-hover:-rotate-12 transition-transform" />
            ) : (
              <Sun className="w-4 h-4 text-[#F4C24A] group-hover:rotate-45 transition-transform" />
            )}
          </button>

          {/* Cart Icon & Badge */}
          <button
            onClick={onOpenCart}
            className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] hover:border-[#F4C24A] text-[var(--ink)] flex items-center justify-center transition-all cursor-pointer group"
            title="View Shopping Cart"
            aria-label="View Shopping Cart"
          >
            <ShoppingBag className="w-4 h-4 text-[var(--ink)] group-hover:scale-110 transition-transform" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F4C24A] text-[#1F1F24] font-extrabold text-[9px] flex items-center justify-center shadow-sm animate-in zoom-in-50">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </button>

          {/* User Sign In / Icon-Only Profile Dropdown */}
          {customerUser ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-extrabold text-xs flex items-center justify-center shadow-xs hover:brightness-105 active:scale-95 transition-all cursor-pointer border border-[#d6a536] overflow-hidden"
                title={`${customerUser.name} • Account & Rewards`}
                aria-label="Account menu"
              >
                {customerUser.avatar && !avatarError ? (
                  <img
                    src={customerUser.avatar}
                    alt={customerUser.name}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  customerUser.name.charAt(0).toUpperCase()
                )}
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[var(--card-solid)] border border-[var(--edge)] shadow-xl p-2 space-y-1 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-[var(--hair)]">
                    <p className="text-xs font-bold text-[var(--ink)] truncate">{customerUser.name}</p>
                    <p className="text-[10px] text-[var(--muted)] truncate">{customerUser.email}</p>
                  </div>

                  {/* Loyalty Points Balance Row */}
                  <div className="mx-1 my-1 px-2.5 py-2 rounded-xl bg-[#F4C24A]/15 border border-[#F4C24A]/30 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[var(--ink)] flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                      <span>Loyalty Points</span>
                    </span>
                    <span className="text-xs font-black text-[#86600A] dark:text-[#F4C24A] font-mono">
                      {customerUser.loyaltyPoints} pts
                      <span className="text-[9px] font-semibold text-[var(--muted)] ml-1">
                        (₹{calculatePointsDiscount(customerUser.loyaltyPoints)})
                      </span>
                    </span>
                  </div>

                  {/* Saved for Later (Shown if user has saved items) */}
                  {savedCount > 0 && (
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenCart();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Bookmark className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A]" />
                        <span>Saved for Later</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded-full bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] font-extrabold text-[10px]">
                        {savedCount}
                      </span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      onNavigate('track_order');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 text-left cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5 text-blue-500" />
                    <span>Track Order</span>
                  </button>

                  <button
                    onClick={() => {
                      onNavigate('profile');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 text-left cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-[#F4C24A]" />
                    <span>My Account</span>
                  </button>

                  <div className="pt-1 border-t border-[var(--hair)]">
                    <button
                      onClick={() => {
                        onLogoutCustomer();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-[#F4C24A] text-[#1F1F24] font-bold text-[11px] sm:text-xs shadow-xs hover:brightness-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>Sign In</span>
            </button>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="md:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-black/5 dark:bg-white/5 text-[var(--ink)] flex items-center justify-center cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--edge)] bg-[var(--card-solid)] px-4 py-4 space-y-3 animate-in slide-in-from-top-2">
          <div className="flex flex-col gap-1.5 pt-1 text-xs font-semibold">
            <button
              onClick={() => {
                onNavigate('home');
                setIsMobileMenuOpen(false);
              }}
              className={`p-2.5 rounded-xl text-left transition-all ${
                currentTab === 'home'
                  ? 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold'
                  : 'bg-black/5 dark:bg-white/5 text-[var(--ink)]'
              }`}
            >
              🏠 Home
            </button>
            <button
              onClick={() => {
                onNavigate('products');
                setIsMobileMenuOpen(false);
              }}
              className={`p-2.5 rounded-xl text-left transition-all ${
                currentTab === 'products'
                  ? 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold'
                  : 'bg-black/5 dark:bg-white/5 text-[var(--ink)]'
              }`}
            >
              🛍️ Product
            </button>
            <button
              onClick={() => {
                onNavigate('about');
                setIsMobileMenuOpen(false);
              }}
              className={`p-2.5 rounded-xl text-left transition-all ${
                currentTab === 'about'
                  ? 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold'
                  : 'bg-black/5 dark:bg-white/5 text-[var(--ink)]'
              }`}
            >
              🏥 About Us
            </button>

            {/* Mobile 1-Level Pages Group */}
            <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] block px-1">
                Pages
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { key: 'gallery' as const, label: '🖼️ Gallery' },
                  { key: 'announcements' as const, label: '📢 Announcement' },
                  { key: 'faq' as const, label: '❓ FAQ' },
                  { key: 'terms' as const, label: '📄 Terms & Conditions' }
                ].map(item => (
                  <button
                    key={item.key}
                    onClick={() => {
                      onNavigate(item.key);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`p-2 rounded-lg text-left text-[11px] font-semibold transition-all ${
                      currentTab === item.key
                        ? 'bg-[#F4C24A]/20 text-[#86600A] dark:text-[#F4C24A] font-bold'
                        : 'bg-[var(--card)] text-[var(--ink)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                onNavigate('contact');
                setIsMobileMenuOpen(false);
              }}
              className={`p-2.5 rounded-xl text-left transition-all ${
                currentTab === 'contact'
                  ? 'bg-[#F4C24A]/15 text-[#86600A] dark:text-[#F4C24A] font-bold'
                  : 'bg-black/5 dark:bg-white/5 text-[var(--ink)]'
              }`}
            >
              📞 Contact
            </button>

            {/* Mobile Theme Switcher Row */}
            <div className="pt-2 border-t border-[var(--edge)] flex items-center justify-between">
              <span className="text-xs text-[var(--muted)] font-medium">Appearance</span>
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-bold text-[var(--ink)] cursor-pointer"
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[var(--ink)]" />
                    <span>Dark Mode</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#F4C24A]" />
                    <span>Light Mode</span>
                  </>
                )}
              </button>
            </div>
            <button
              onClick={() => {
                onSwitchToStaffTerminal();
                setIsMobileMenuOpen(false);
              }}
              className="p-2.5 rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-left font-bold flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Staff Portal</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
