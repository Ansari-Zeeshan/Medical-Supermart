import React, { useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Layers,
  FolderTree,
  Truck,
  Receipt,
  Users,
  Repeat,
  AlertTriangle,
  Clock,
  Sparkles,
  RotateCcw,
  Sliders,
  BarChart3,
  UserCheck,
  History,
  Settings,
  ChevronLeft,
  ChevronRight,
  UserCircle,
  Search,
  ArrowRight,
  HelpCircle,
  Mail,
  Store,
  Globe
} from 'lucide-react';
import { gsap } from 'gsap';
import { useAuth } from '../../context/AuthContext.js';
import { Tooltip } from './Tooltip.js';

export type NavItemKey =
  | 'dashboard'
  | 'pos'
  | 'inbox'
  | 'profile'
  | 'products'
  | 'inventory'
  | 'categories'
  | 'suppliers'
  | 'purchase_orders'
  | 'sales'
  | 'customers'
  | 'subscribers'
  | 'expiry'
  | 'low_stock'
  | 'out_of_stock'
  | 'upcoming'
  | 'returns'
  | 'adjustments'
  | 'reports'
  | 'revenue_analytics'
  | 'product_analytics'
  | 'customer_analytics'
  | 'staff'
  | 'activity_logs'
  | 'settings'
  | 'cms'
  | 'help'
  | 'customer_portal';

interface SidebarProps {
  currentTab: NavItemKey;
  onSelectTab: (tab: NavItemKey) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  isCustomerMode: boolean;
  onToggleCustomerMode: () => void;
}

interface NavSectionItem {
  key: NavItemKey;
  label: string;
  icon: any;
  highlight?: boolean;
  badge?: string | number;
}

interface NavSection {
  title: string;
  items: NavSectionItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  isCustomerMode,
  onToggleCustomerMode
}) => {
  const { user, hasPermission } = useAuth();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const isFirstMountRef = useRef(true);
  const prevCollapsedRef = useRef(collapsed);

  const canAccessTab = (key: NavItemKey): boolean => {
    if (!user) return true;
    if (user.role === 'Store Owner' || user.role === 'Super Admin') return true;
    if (user.permissions?.includes('all') || user.permissions?.includes('*')) return true;

    switch (key) {
      case 'dashboard':
      case 'inbox':
      case 'help':
      case 'profile':
        return true;
      case 'pos':
        return hasPermission('manage_pos');
      case 'sales':
        return hasPermission('view_sales') || hasPermission('manage_pos');
      case 'returns':
        return hasPermission('manage_pos') || hasPermission('manage_inventory') || hasPermission('stock_adjustments');
      case 'inventory':
      case 'expiry':
      case 'low_stock':
        return hasPermission('view_inventory') || hasPermission('manage_inventory');
      case 'reports':
        return hasPermission('view_reports');
      case 'products':
      case 'categories':
      case 'upcoming':
        return hasPermission('view_products') || hasPermission('manage_products');
      case 'suppliers':
        return hasPermission('manage_suppliers') || hasPermission('manage_inventory');
      case 'purchase_orders':
        return hasPermission('manage_purchase_orders') || hasPermission('manage_inventory');
      case 'customers':
      case 'subscribers':
        return hasPermission('manage_customers') || hasPermission('create_customer') || hasPermission('manage_pos');
      case 'adjustments':
        return hasPermission('stock_adjustments') || hasPermission('manage_inventory');
      case 'staff':
        return hasPermission('manage_staff');
      case 'settings':
        return hasPermission('manage_settings');
      case 'cms':
        return hasPermission('manage_settings') || hasPermission('manage_products');
      case 'activity_logs':
        return hasPermission('view_reports') || hasPermission('manage_staff');
      default:
        return true;
    }
  };

  const navSections: NavSection[] = [
    {
      title: 'Operations',
      items: [
        { key: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { key: 'pos', label: 'Point of Sale (POS)', icon: ShoppingCart, highlight: true },
        { key: 'inbox', label: 'Inbox & Alerts', icon: Mail, badge: 3 },
        { key: 'sales', label: 'Orders & Sales', icon: Receipt, badge: 7 },
        { key: 'returns', label: 'Returns & Refunds', icon: RotateCcw },
        { key: 'inventory', label: 'Stock & Inventory', icon: Layers, badge: 4 },
        { key: 'reports', label: 'Reports & P&L', icon: BarChart3 },
      ]
    },
    {
      title: 'Records',
      items: [
        { key: 'products', label: 'Products', icon: Package },
        { key: 'categories', label: 'Categories', icon: FolderTree },
        { key: 'suppliers', label: 'Suppliers', icon: Truck },
        { key: 'purchase_orders', label: 'Purchase Orders', icon: Receipt },
        { key: 'customers', label: 'Customers', icon: Users },
        { key: 'subscribers', label: 'Refill Subscribers', icon: Repeat },
        { key: 'staff', label: 'Team & Roles', icon: UserCheck },
      ]
    },
    {
      title: 'Store Management',
      items: [
        { key: 'cms', label: 'Website CMS', icon: Globe },
        { key: 'expiry', label: 'Expiry Management', icon: Clock, badge: '8' },
        { key: 'low_stock', label: 'Low & Out of Stock', icon: AlertTriangle, badge: '3' },
        { key: 'upcoming', label: 'Upcoming Products', icon: Sparkles, badge: '6' },
        { key: 'adjustments', label: 'Stock Adjustments', icon: Sliders },
      ]
    },
    {
      title: 'Account',
      items: [
        { key: 'settings', label: 'Settings', icon: Settings },
        { key: 'activity_logs', label: 'Activity Logs', icon: History },
        { key: 'help', label: 'Help & Support', icon: HelpCircle },
      ]
    }
  ];

  const filteredNavSections = navSections
    .map(section => ({
      ...section,
      items: section.items.filter(item => canAccessTab(item.key))
    }))
    .filter(section => section.items.length > 0);

  // Guard active navigation item if role changes
  useEffect(() => {
    if (user && !canAccessTab(currentTab)) {
      onSelectTab('dashboard');
    }
  }, [user?.role, user?.permissions, currentTab]);

  // Animate sidebar links entrance on mount (Wharf style)
  useEffect(() => {
    if (navContainerRef.current) {
      const items = navContainerRef.current.querySelectorAll('.wharf-nav-item');
      gsap.fromTo(
        items,
        { x: -14, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.35, stagger: 0.02, ease: 'power3.out', clearProps: 'transform' }
      );
    }
  }, [collapsed]);

  // Magnetic gliding pill animation with elastic stretch physics (Wharf exact formula)
  useEffect(() => {
    if (!navContainerRef.current || !indicatorRef.current) return;

    const updateIndicator = (animate = true) => {
      if (!navContainerRef.current || !indicatorRef.current) return;
      const activeEl = navContainerRef.current.querySelector<HTMLElement>(`[data-nav-key="${currentTab}"]`);
      if (activeEl) {
        const parentRect = navContainerRef.current.getBoundingClientRect();
        const activeRect = activeEl.getBoundingClientRect();
        const targetTop = activeRect.top - parentRect.top + navContainerRef.current.scrollTop;
        const targetHeight = activeRect.height || 36;
        
        // When collapsed, center a 40px pill directly behind the active icon
        const collapsedPillWidth = 40;
        const targetWidth = collapsed ? collapsedPillWidth : activeRect.width;
        const targetLeft = collapsed
          ? Math.max(4, Math.round((activeRect.width - collapsedPillWidth) / 2 + (activeRect.left - parentRect.left)))
          : (activeRect.left - parentRect.left);

        const prevTop = (indicatorRef.current as any)._lastTop ?? targetTop;
        const distance = Math.abs(targetTop - prevTop);
        (indicatorRef.current as any)._lastTop = targetTop;

        if (!animate) {
          gsap.set(indicatorRef.current, {
            top: targetTop,
            left: targetLeft,
            width: targetWidth,
            height: targetHeight,
            opacity: 1
          });
          return;
        }

        // 1. Move pill with power3.inOut (translating from prevTop to targetTop)
        gsap.to(indicatorRef.current, {
          top: targetTop,
          left: targetLeft,
          width: targetWidth,
          height: targetHeight,
          opacity: 1,
          duration: 0.32,
          ease: 'power3.inOut',
          overwrite: 'auto'
        });

        // 2. Elastic stretch & squash physics during travel
        if (distance > 8 && !collapsed) {
          const stretch = Math.min(distance / 45, 3.5) * 0.32;
          gsap.to(indicatorRef.current, {
            keyframes: {
              scaleY: [1, 1 + stretch, 1],
              scaleX: [1, Math.max(0.75, 1 - stretch * 0.25), 1]
            },
            duration: 0.32,
            ease: 'power2.inOut',
            transformOrigin: targetTop > prevTop ? '50% 0%' : '50% 100%'
          });
        }
      } else {
        gsap.to(indicatorRef.current, { opacity: 0, width: 0, duration: 0.2 });
      }
    };

    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      prevCollapsedRef.current = collapsed;
      updateIndicator(false);
      return;
    }

    if (prevCollapsedRef.current !== collapsed) {
      prevCollapsedRef.current = collapsed;
      updateIndicator(false);
      const timer = setTimeout(() => updateIndicator(true), 320);
      return () => clearTimeout(timer);
    }

    // Active tab changed: smoothly translate and animate to new position!
    updateIndicator(true);
  }, [currentTab, collapsed]);

  return (
    <aside
      className={`relative flex flex-col justify-between shrink-0 h-screen sticky top-0 z-40 transition-[width] duration-300 ease-out border-r border-[var(--hair)] bg-[var(--side)] overflow-x-hidden ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Header / Brand Logo (Wharf Style) */}
      <div className={`flex flex-col gap-3 ${collapsed ? 'p-2.5 items-center' : 'p-4'}`}>
        <div className={`flex items-center w-full ${collapsed ? 'flex-col gap-2.5 items-center justify-center' : 'justify-between'}`}>
          <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectTab('dashboard'); } }}
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group shrink-0"
          >
            {/* Wharf styled wave/medical emblem */}
            <div className="w-9 h-9 rounded-xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center font-black shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M4 14.5c2 0 3-1 5-1s3 1 5 1 3-1 5-1 3 1 5 1v-2c-2 0-3-1-5-1s-3 1-5 1-3-1-5-1-3 1-5 1zm0-4c2 0 3-1 5-1s3 1 5 1 3-1 5-1 3 1 5 1V8.5c-2 0-3-1-5-1s-3 1-5 1-3-1-5-1-3 1-5 1z" />
              </svg>
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <span className="font-display text-lg font-bold tracking-tight text-[var(--ink)] block leading-none">
                  Mediseba
                </span>
                <span className="text-[10px] font-semibold text-[var(--muted)] tracking-wider uppercase block mt-1">
                  Supermart & Pharmacy
                </span>
              </div>
            )}
          </div>

          <button
            onClick={onToggleCollapse}
            className="w-7 h-7 rounded-lg border border-[var(--hair)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Quick Search Activity Pill (Ctrl K) */}
        {!collapsed && (
          <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.getElementById('global-search-input')?.focus(); } }}
            onClick={() => {
              const searchInput = document.getElementById('global-search-input');
              if (searchInput) searchInput.focus();
            }}
            className="flex items-center justify-between px-3 py-2 bg-[var(--card)] border border-[var(--edge)] rounded-xl cursor-pointer hover:border-[#F4C24A]/60 transition-all text-xs text-[var(--muted)] shadow-xs"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              <span>Search activity</span>
            </div>
            <kbd className="px-1.5 py-0.5 text-[10px] font-medium bg-black/5 dark:bg-white/10 rounded-md">
              Ctrl K
            </kbd>
          </div>
        )}

        {/* Customer Portal Switcher Pill */}
        {!collapsed && (
          <button
            onClick={onToggleCustomerMode}
            className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
              isCustomerMode
                ? 'bg-[#F4C24A] text-[#1F1F24] shadow-sm'
                : 'bg-black/5 dark:bg-white/5 text-[var(--ink)] hover:bg-black/10 dark:hover:bg-white/10'
            }`}
          >
            <div className="flex items-center gap-2">
              <UserCircle className="w-4 h-4" />
              <span>{isCustomerMode ? 'Switch to Admin' : 'Customer Account'}</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Navigation Sections with Magnetic Gliding Indicator */}
      <div ref={navContainerRef} className={`relative flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar ${collapsed ? 'px-2' : 'px-3'} py-1 space-y-4`}>
        {/* Floating Magnetic Pill Indicator that smoothly moves across active links */}
        <div
          ref={indicatorRef}
          className="absolute z-0 rounded-xl bg-[#1F1F24] dark:bg-[#F4F3EE] shadow-md pointer-events-none opacity-0 max-w-[calc(100%-8px)]"
          style={{ height: '36px', top: 0, left: 0 }}
        />

        {filteredNavSections.map(section => (
          <div key={section.title} className="space-y-1 relative z-10">
            {!collapsed && (
              <p className="px-3 text-[11px] font-semibold text-[var(--muted)] tracking-wider mb-1">
                {section.title}
              </p>
            )}
            {section.items.map(item => {
              const Icon = item.icon;
              const isActive = currentTab === item.key;
              return (
                <Tooltip
                  key={item.key}
                  content={collapsed ? item.label : undefined}
                  position="right"
                  className="w-full"
                >
                  <button
                    data-nav-key={item.key}
                    onClick={() => onSelectTab(item.key)}
                    className={`wharf-nav-item w-full flex items-center ${
                      collapsed ? 'justify-center px-0' : 'gap-2.5 px-3'
                    } py-2 rounded-xl text-xs font-semibold transition-colors duration-150 group cursor-pointer relative z-10 ${
                      isActive
                        ? 'text-white dark:text-[#1F1F24]'
                        : 'text-[var(--ink)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive
                          ? 'text-[#F4C24A] dark:text-[#1F1F24]'
                          : 'text-[var(--muted)] group-hover:text-[var(--ink)]'
                      }`}
                    />
                    {!collapsed && (
                      <span className="truncate flex-1 text-left">{item.label}</span>
                    )}
                    {!collapsed && item.badge && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                          isActive
                            ? 'bg-[#F4C24A] text-[#1F1F24]'
                            : 'bg-[#F4C24A]/20 text-[#86600A] dark:text-[#FBE4A6]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                </Tooltip>
              );
            })}
          </div>
        ))}
      </div>

      {/* Public Storefront Directive Trigger */}
      <div className="px-3 pb-2">
        <button
          onClick={onToggleCustomerMode}
          className={`w-full flex items-center ${
            collapsed ? 'justify-center p-2' : 'justify-between px-3 py-2.5'
          } rounded-2xl bg-[#F4C24A]/15 hover:bg-[#F4C24A] text-[#86600A] dark:text-[#F4C24A] hover:text-[#1F1F24] border border-[#F4C24A]/30 text-xs font-bold transition-all cursor-pointer shadow-xs group`}
          title="Open Public E-Commerce Storefront"
        >
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
            {!collapsed && <span>Public Storefront</span>}
          </div>
          {!collapsed && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F4C24A]/30 text-[#86600A] dark:text-[#1F1F24] font-extrabold">
              Open ↗
            </span>
          )}
        </button>
      </div>

      {/* Bottom Supermart Plan Card (Wharf Style) */}
      {!collapsed && (
        <div className="p-3 mx-3 mb-3 bg-[#FBE4A6]/40 dark:bg-[#FBE4A6]/10 border border-[#F4C24A]/30 rounded-2xl">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--ink)] mb-1">
            <span>Supermart plan</span>
            <button
              onClick={() => onSelectTab('settings')}
              className="text-[11px] text-[#86600A] dark:text-[#FBE4A6] hover:underline cursor-pointer"
            >
              Manage
            </button>
          </div>
          <div className="w-full bg-black/10 dark:bg-white/10 h-1.5 rounded-full overflow-hidden my-2">
            <div className="bg-[#F4C24A] h-full rounded-full" style={{ width: '64%' }} />
          </div>
          <p className="text-[10px] text-[var(--muted)]">
            <strong className="text-[var(--ink)]">1,284</strong> of 2,000 monthly orders
          </p>
        </div>
      )}
    </aside>
  );
};
