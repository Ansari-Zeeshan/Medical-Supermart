import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Header } from "./components/common/Header.js";
import { Sidebar, NavItemKey } from "./components/common/Sidebar.js";
import { ReceiptModal } from "./components/common/ReceiptModal.js";
import { NotificationsDrawer } from "./components/common/NotificationsDrawer.js";
import { AdminDashboard } from "./components/dashboard/AdminDashboard.js";
import { PointOfSale } from "./components/pos/PointOfSale.js";
import { ProductsList } from "./components/products/ProductsList.js";
import { ProductFormModal } from "./components/products/ProductFormModal.js";
import { ProductDetailsModal } from "./components/products/ProductDetailsModal.js";
import { CategoriesView } from "./components/categories/CategoriesView.js";
import { InventoryOverview } from "./components/inventory/InventoryOverview.js";
import { ExpiryManagementView } from "./components/inventory/ExpiryManagementView.js";
import { StockAlertsView } from "./components/inventory/StockAlertsView.js";
import { UpcomingProductsView } from "./components/inventory/UpcomingProductsView.js";
import { StockAdjustmentModal } from "./components/inventory/StockAdjustmentModal.js";
import { SuppliersView } from "./components/suppliers/SuppliersView.js";
import { PurchaseOrdersView } from "./components/purchaseOrders/PurchaseOrdersView.js";
import { CreatePoModal } from "./components/purchaseOrders/CreatePoModal.js";
import { SalesView } from "./components/sales/SalesView.js";
import { CustomersView } from "./components/customers/CustomersView.js";
import { AddCustomerModal } from "./components/customers/AddCustomerModal.js";
import { SubscribersView } from "./components/subscribers/SubscribersView.js";
import { ReturnsView } from "./components/returns/ReturnsView.js";
import { ReportsView } from "./components/reports/ReportsView.js";
import { StaffView } from "./components/staff/StaffView.js";
import { SettingsView } from "./components/settings/SettingsView.js";
import { CmsManagementView } from "./components/cms/CmsManagementView.js";
import { HelpSupportView } from "./components/help/HelpSupportView.js";
import { PublicStorefront } from "./components/public/PublicStorefront.js";
import { LoginView } from "./components/auth/LoginView.js";
import { ProfileView } from "./components/profile/ProfileView.js";
import { InboxView } from "./components/inbox/InboxView.js";

import { api } from "./services/api.js";
import {
  Product,
  Category,
  Supplier,
  SaleInvoice,
  NotificationItem,
  StoreSettings,
} from "./types/index.js";
import { useAuth } from "./context/AuthContext.js";

const VALID_STAFF_TABS: NavItemKey[] = [
  "dashboard",
  "pos",
  "products",
  "categories",
  "inventory",
  "expiry",
  "low_stock",
  "out_of_stock",
  "upcoming",
  "suppliers",
  "purchase_orders",
  "sales",
  "returns",
  "customers",
  "subscribers",
  "customer_portal",
  "reports",
  "staff",
  "settings",
  "cms",
  "help",
  "profile",
  "inbox",
  "activity_logs",
];

const parseUrlRoute = (): { mode: "public" | "staff"; tab: NavItemKey } => {
  if (typeof window === "undefined")
    return { mode: "public", tab: "dashboard" };
  const path = window.location.pathname.toLowerCase();

  if (
    path === "/admin" ||
    path.startsWith("/admin/") ||
    path === "/staff" ||
    path.startsWith("/staff/")
  ) {
    const parts = path.split("/").filter(Boolean);
    const sub = parts[1] as NavItemKey;
    const tab: NavItemKey = VALID_STAFF_TABS.includes(sub) ? sub : "dashboard";
    return { mode: "staff", tab };
  }

  return { mode: "public", tab: "dashboard" };
};

export function App() {
  const { user, logout } = useAuth();
  const initialRoute = parseUrlRoute();
  const [currentTab, setCurrentTab] = useState<NavItemKey>(initialRoute.tab);
  const [collapsed, setCollapsed] = useState(false);
  const [viewMode, setViewMode] = useState<"public" | "staff">(
    initialRoute.mode,
  );

  // Sync browser URL whenever viewMode or tab changes
  const navigateToTab = (tab: NavItemKey) => {
    setCurrentTab(tab);
    if (viewMode === "staff") {
      const targetPath = tab === "dashboard" ? "/admin" : `/admin/${tab}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, "", targetPath);
      }
    }
  };

  const switchToStaff = (tab: NavItemKey = "dashboard") => {
    setViewMode("staff");
    setCurrentTab(tab);
    const targetPath = tab === "dashboard" ? "/admin" : `/admin/${tab}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, "", targetPath);
    }
  };

  const switchToPublic = () => {
    setViewMode("public");
    if (window.location.pathname !== "/") {
      window.history.pushState(null, "", "/");
    }
  };

  // Popstate event listener for browser Back / Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const route = parseUrlRoute();
      setViewMode(route.mode);
      setCurrentTab(route.tab);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // When admin logs in, navigate directly to dashboard
  const handleLoginSuccess = () => {
    setCurrentTab("dashboard");
    if (window.location.pathname !== "/admin") {
      window.history.replaceState(null, "", "/admin");
    }
  };

  const handleLogout = () => {
    logout();
    switchToPublic();
  };

  // Global Datasets for Modals
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [storeSettings, setStoreSettings] = useState<
    StoreSettings | undefined
  >();

  // Modals visibility
  const [activeReceipt, setActiveReceipt] = useState<SaleInvoice | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);

  const [productToView, setProductToView] = useState<Product | null>(null);
  const [isProductDetailsOpen, setIsProductDetailsOpen] = useState(false);

  const [isAdjustmentOpen, setIsAdjustmentOpen] = useState(false);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isCreatePoOpen, setIsCreatePoOpen] = useState(false);
  const [preselectedPoProductId, setPreselectedPoProductId] = useState<
    string | undefined
  >();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [returnInvoice, setReturnInvoice] = useState<SaleInvoice | null>(null);
  const mainViewRef = useRef<HTMLDivElement>(null);

  // Smooth GSAP view transition when navigating to another component (deduplicated)
  useEffect(() => {
    if (mainViewRef.current) {
      gsap.killTweensOf(mainViewRef.current);
      gsap.fromTo(
        mainViewRef.current,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          ease: "power2.out",
          clearProps: "all",
        },
      );
    }
  }, [currentTab]);

  // Load global lookups
  const loadLookups = async () => {
    try {
      const [cats, sups, prods, notifs, sets] = await Promise.all([
        api.getCategories(),
        api.getSuppliers(""),
        api.getProducts({ limit: 120 }),
        api.getNotifications(),
        api.getSettings(),
      ]);
      setCategories(cats || []);
      setSuppliers(sups || []);
      setProducts(prods.products || []);
      setNotifications(notifs.notifications || []);
      setUnreadNotifCount(notifs.unreadCount || 0);
      setStoreSettings(sets);
    } catch (err) {
      console.error("Failed to load lookups:", err);
    }
  };

  useEffect(() => {
    void loadLookups();
  }, []);

  // Sync mode if user switches to Customer role
  useEffect(() => {
    if (user?.role === "Customer") {
      setViewMode("public");
    }
  }, [user?.role]);

  const handleOpenReceipt = (invoice: SaleInvoice) => {
    setActiveReceipt(invoice);
    setIsReceiptOpen(true);
  };

  const handleSaleCompleted = (invoice: SaleInvoice) => {
    setActiveReceipt(invoice);
    setIsReceiptOpen(true);
    void loadLookups();
  };

  const handleOpenAddProduct = () => {
    setProductToEdit(null);
    setIsProductFormOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setProductToEdit(prod);
    setIsProductFormOpen(true);
  };

  const handleOpenViewProduct = (prod: Product) => {
    setProductToView(prod);
    setIsProductDetailsOpen(true);
  };

  const handleOpenCreatePo = (productId?: string) => {
    setPreselectedPoProductId(productId);
    setIsCreatePoOpen(true);
  };

  const handleInitiateReturn = (inv: SaleInvoice) => {
    setReturnInvoice(inv);
    navigateToTab("returns");
  };

  const handleMarkNotifRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      void loadLookups();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllNotifRead = async () => {
    try {
      await api.markAllNotificationsRead();
      void loadLookups();
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearNotif = async () => {
    try {
      await api.clearNotifications();
      void loadLookups();
    } catch (err) {
      console.error(err);
    }
  };

  const renderActiveView = () => {
    switch (currentTab) {
      case "dashboard":
        return (
          <AdminDashboard
            onOpenPos={() => setCurrentTab("pos")}
            onOpenAddProduct={handleOpenAddProduct}
            onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
            onOpenCreatePo={() => handleOpenCreatePo()}
            onOpenAdjustment={() => setIsAdjustmentOpen(true)}
            onViewInvoice={handleOpenReceipt}
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        );

      case "pos":
        return (
          <PointOfSale
            onSaleCompleted={handleSaleCompleted}
            onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
          />
        );

      case "products":
        return (
          <ProductsList
            onOpenAddProduct={handleOpenAddProduct}
            onEditProduct={handleOpenEditProduct}
            onViewProduct={handleOpenViewProduct}
            onAddToCart={() => {
              setCurrentTab("pos");
            }}
          />
        );

      case "categories":
        return <CategoriesView />;

      case "inventory":
        return (
          <InventoryOverview
            initialTab="overview"
            onOpenAdjustment={() => setIsAdjustmentOpen(true)}
            onOpenCreatePo={handleOpenCreatePo}
            onViewProduct={handleOpenViewProduct}
          />
        );

      case "low_stock":
        return (
          <StockAlertsView
            initialFilter="all"
            onOpenAdjustment={() => setIsAdjustmentOpen(true)}
            onOpenCreatePo={handleOpenCreatePo}
            onViewProduct={handleOpenViewProduct}
          />
        );

      case "out_of_stock":
        return (
          <StockAlertsView
            initialFilter="out_of_stock"
            onOpenAdjustment={() => setIsAdjustmentOpen(true)}
            onOpenCreatePo={handleOpenCreatePo}
            onViewProduct={handleOpenViewProduct}
          />
        );

      case "expiry":
        return (
          <ExpiryManagementView
            onOpenAdjustment={() => setIsAdjustmentOpen(true)}
            onOpenCreatePo={handleOpenCreatePo}
            onViewProduct={handleOpenViewProduct}
          />
        );

      case "upcoming":
        return (
          <UpcomingProductsView
            onOpenCreatePo={handleOpenCreatePo}
            onViewProduct={handleOpenViewProduct}
          />
        );

      case "adjustments":
        return (
          <InventoryOverview
            initialTab="adjustments"
            onOpenAdjustment={() => setIsAdjustmentOpen(true)}
            onOpenCreatePo={handleOpenCreatePo}
            onViewProduct={handleOpenViewProduct}
          />
        );

      case "suppliers":
        return <SuppliersView />;

      case "purchase_orders":
        return (
          <PurchaseOrdersView onOpenCreatePo={() => handleOpenCreatePo()} />
        );

      case "sales":
        return (
          <SalesView
            onViewInvoice={handleOpenReceipt}
            onInitiateReturn={handleInitiateReturn}
          />
        );

      case "customers":
        return (
          <CustomersView onOpenAddCustomer={() => setIsAddCustomerOpen(true)} />
        );

      case "subscribers":
        return <SubscribersView />;

      case "returns":
        return <ReturnsView initialInvoiceToReturn={returnInvoice} />;

      case "reports":
        return <ReportsView initialTab="revenue" />;

      case "revenue_analytics":
        return <ReportsView initialTab="revenue" />;

      case "product_analytics":
        return <ReportsView initialTab="products" />;

      case "customer_analytics":
        return <ReportsView initialTab="overview" />;

      case "staff":
        return <StaffView initialTab="staff" />;

      case "activity_logs":
        return <StaffView initialTab="audit" />;

      case "settings":
        return <SettingsView />;

      case "cms":
        return <CmsManagementView onPreviewStorefront={switchToPublic} />;

      case "profile":
        return (
          <ProfileView
            onLogout={handleLogout}
            onNavigateTab={(tab) => navigateToTab(tab as any)}
          />
        );

      case "inbox":
        return <InboxView onNavigateTab={(tab) => navigateToTab(tab as any)} />;

      case "help":
        return (
          <HelpSupportView onNavigateTab={(tab) => navigateToTab(tab as any)} />
        );

      default:
        return (
          <AdminDashboard
            onOpenPos={() => navigateToTab("pos")}
            onOpenAddProduct={handleOpenAddProduct}
            onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
            onOpenCreatePo={() => handleOpenCreatePo()}
            onOpenAdjustment={() => setIsAdjustmentOpen(true)}
            onViewInvoice={handleOpenReceipt}
            onNavigateTab={(tab) => navigateToTab(tab)}
          />
        );
    }
  };

  if (viewMode === "public") {
    return (
      <PublicStorefront
        onSwitchToStaffTerminal={() => switchToStaff("dashboard")}
      />
    );
  }

  if (!user) {
    return (
      <LoginView
        onLoginSuccess={handleLoginSuccess}
        onBackToPublic={switchToPublic}
      />
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--backdrop)] text-[var(--ink)] transition-colors">
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={(tab) => navigateToTab(tab)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        isCustomerMode={false}
        onToggleCustomerMode={switchToPublic}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          unreadNotificationsCount={unreadNotifCount}
          onSearchGlobal={(q) => {
            if (q.trim()) {
              navigateToTab("products");
            }
          }}
          onNavigateTab={(tab) => navigateToTab(tab as any)}
          onTogglePublicStorefront={switchToPublic}
          onLogoutStaff={handleLogout}
        />

        <main className="flex-1 overflow-y-auto">
          <div ref={mainViewRef} key={currentTab} className="h-full">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Modals & Drawers */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        invoice={activeReceipt}
        settings={storeSettings}
      />

      <ProductFormModal
        isOpen={isProductFormOpen}
        onClose={() => setIsProductFormOpen(false)}
        productToEdit={productToEdit}
        categories={categories}
        suppliers={suppliers}
        onSaved={loadLookups}
      />

      <ProductDetailsModal
        isOpen={isProductDetailsOpen}
        onClose={() => setIsProductDetailsOpen(false)}
        product={productToView}
        onAddToCart={() => {
          navigateToTab("pos");
        }}
        onEdit={handleOpenEditProduct}
      />

      <StockAdjustmentModal
        isOpen={isAdjustmentOpen}
        onClose={() => setIsAdjustmentOpen(false)}
        products={products}
        onSaved={loadLookups}
      />

      <AddCustomerModal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
        onSaved={loadLookups}
      />

      <CreatePoModal
        isOpen={isCreatePoOpen}
        onClose={() => setIsCreatePoOpen(false)}
        suppliers={suppliers}
        products={products}
        preselectedProductId={preselectedPoProductId}
        onSaved={loadLookups}
      />

      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkRead={handleMarkNotifRead}
        onMarkAllRead={handleMarkAllNotifRead}
        onClearAll={handleClearNotif}
        onNavigateTo={(link) => {
          if (link.includes("low-stock")) navigateToTab("low_stock");
          else if (link.includes("out-of-stock")) navigateToTab("out_of_stock");
          else if (link.includes("expiry")) navigateToTab("expiry");
          else if (link.includes("purchase-orders"))
            navigateToTab("purchase_orders");
          else if (link.includes("subscribers")) navigateToTab("subscribers");
          else if (link.includes("sales")) navigateToTab("sales");
        }}
      />
    </div>
  );
}
export default App;
