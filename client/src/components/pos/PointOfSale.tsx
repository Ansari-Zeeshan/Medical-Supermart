import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ShoppingCart,
  Plus,
  Minus,
  QrCode,
  CreditCard,
  Banknote,
  Split,
  Printer,
  AlertTriangle,
  User,
  RotateCcw,
  Barcode,
  Package
} from 'lucide-react';
import { api } from '../../services/api.js';
import { Product, CartItem, Customer, SaleInvoice } from '../../types/index.js';
import { useAuth } from '../../context/AuthContext.js';
import { SearchInput, useDebouncedValue, Button, SelectDropdown } from '../common/index.js';

interface PointOfSaleProps {
  onSaleCompleted: (invoice: SaleInvoice) => void;
  onOpenAddCustomer: () => void;
}

export const PointOfSale: React.FC<PointOfSaleProps> = ({
  onSaleCompleted,
  onOpenAddCustomer
}) => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 100);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(false);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartDiscountPercent, setCartDiscountPercent] = useState<number>(0);

  // Customer State
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('walk-in');

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'UPI' | 'Card' | 'Split' | null>(null);
  const [amountReceived, setAmountReceived] = useState<string>('');
  const [prescriptionVerified, setPrescriptionVerified] = useState<boolean>(false);
  const [processing, setProcessing] = useState(false);
  const [saleError, setSaleError] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes, custRes] = await Promise.all([
          api.searchPosProducts(''),
          api.getCategories(),
          api.getCustomers({ limit: 100 })
        ]);
        setProducts(prodRes || []);
        setCategories(catRes || []);
        setCustomers(custRes.customers || []);
      } catch (err) {
        console.error('Failed to load POS data:', err);
      } finally {
        setLoading(false);
      }
    };
    void init();
  }, []);

  // Search products when debounced distinct query changes (100ms)
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await api.searchPosProducts(debouncedSearchQuery);
        if (active) setProducts(res || []);
      } catch (err) {
        console.error('POS search error:', err);
      }
    })();
    return () => { active = false; };
  }, [debouncedSearchQuery]);

  // Filter products by selected category
  const filteredProducts = products.filter(p => {
    if (selectedCategory !== 'All' && p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
      return false;
    }
    return true;
  });

  const productsGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (productsGridRef.current) {
      const cards = productsGridRef.current.querySelectorAll('.pos-product-card');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 12, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.35, stagger: 0.02, ease: 'power2.out' }
        );
      }
    }
  }, [filteredProducts.length, selectedCategory]);

  // Add product to cart (enforcing configured sellingPolicy & unit pricing)
  const addToCart = (product: Product) => {
    setSaleError(null);
    if (
      product.isArchived ||
      product.status === 'Coming Soon' ||
      product.status === 'Discontinued' ||
      product.status === 'Archived' ||
      product.status === 'Inactive'
    ) {
      setSaleError(`Cannot add ${product.name}: Status is ${product.status}.`);
      return;
    }

    if (product.stock <= 0) {
      setSaleError(`Cannot add ${product.name}: Out of stock.`);
      return;
    }

    if (product.expiryTrackingRequired !== false && product.expiryDate && new Date(product.expiryDate) <= new Date()) {
      setSaleError(`Cannot add ${product.name}: Expired batch quarantined.`);
      return;
    }

    const policy = product.sellingPolicy;
    const minQty = policy?.minSellingQty || 1;
    const increment = policy?.qtyIncrement || 1;
    const selectedUnit = policy?.allowedUnits?.[0] || product.packaging?.packUnit || product.unit;
    const unitPrice = policy?.unitPrices?.[selectedUnit] ?? product.sellingPrice;

    setCart(prev => {
      const existingIdx = prev.findIndex(item => item.productId === product.id);
      if (existingIdx !== -1) {
        const item = prev[existingIdx];
        const newQty = item.quantity + increment;
        if (newQty > product.stock) {
          setSaleError(`Cannot exceed available stock (${product.stock}) for ${product.name}.`);
          return prev;
        }
        const updated = [...prev];
        const lineGross = item.unitPrice * newQty;
        const lineDiscount = (lineGross * item.discountPercent) / 100;
        const lineNet = lineGross - lineDiscount;
        const lineTax = (lineNet * item.gstRate) / (100 + item.gstRate);

        updated[existingIdx] = {
          ...item,
          quantity: newQty,
          discountAmount: Number(lineDiscount.toFixed(2)),
          taxAmount: Number(lineTax.toFixed(2)),
          total: Number(lineNet.toFixed(2))
        };
        return updated;
      }

      // New item
      const qty = minQty;
      const discPercent = product.discountPercent || 0;
      const gstRate = product.taxConfig?.gstRate ?? product.gstRate ?? 12;
      const gross = unitPrice * qty;
      const disc = (gross * discPercent) / 100;
      const net = gross - disc;
      const tax = (net * gstRate) / (100 + gstRate);

      const newItem: CartItem = {
        productId: product.id,
        productName: product.name,
        brand: product.brand,
        sku: product.sku,
        barcode: product.barcode,
        batchNumber: product.batchNumber || 'BTH-2026',
        expiryDate: product.expiryDate || '2028-12-31',
        unit: selectedUnit,
        quantity: qty,
        unitPrice,
        mrp: product.mrp,
        discountPercent: discPercent,
        discountAmount: Number(disc.toFixed(2)),
        gstRate,
        taxAmount: Number(tax.toFixed(2)),
        total: Number(net.toFixed(2)),
        requiresPrescription: product.requiresPrescription
      };
      return [...prev, newItem];
    });
  };

  // Modify item quantity directly
  const updateQuantity = (productId: string, delta: number) => {
    setSaleError(null);
    setCart(prev => {
      return prev.map(item => {
        if (item.productId === productId) {
          const prod = products.find(p => p.id === productId);
          const maxStock = prod ? prod.stock : 999;
          const newQty = Math.max(1, Math.min(maxStock, item.quantity + delta));
          const lineGross = item.unitPrice * newQty;
          const lineDiscount = (lineGross * item.discountPercent) / 100;
          const lineNet = lineGross - lineDiscount;
          const lineTax = (lineNet * item.gstRate) / (100 + item.gstRate);

          return {
            ...item,
            quantity: newQty,
            discountAmount: Number(lineDiscount.toFixed(2)),
            taxAmount: Number(lineTax.toFixed(2)),
            total: Number(lineNet.toFixed(2))
          };
        }
        return item;
      });
    });
  };

  // Remove item from cart
  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
    setPaymentMethod(null);
    setAmountReceived('');
    setSaleError(null);
  };

  // Financial Calculations
  const subtotal = cart.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);
  const totalItemDiscounts = cart.reduce((acc, item) => acc + item.discountAmount, 0);
  const totalTax = cart.reduce((acc, item) => acc + item.taxAmount, 0);
  const cartDiscountAmount = ((subtotal - totalItemDiscounts) * cartDiscountPercent) / 100;
  const grandTotal = Math.max(0, subtotal - totalItemDiscounts - cartDiscountAmount);

  // Selected customer details
  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  // Check if any product in cart requires prescription
  const hasPrescriptionItems = cart.some(i => i.requiresPrescription);

  // Auto set amount received for exact UPI / Card / Cash
  useEffect(() => {
    if (paymentMethod === 'UPI' || paymentMethod === 'Card') {
      setAmountReceived(grandTotal.toFixed(2));
    } else if (paymentMethod === 'Cash' && (!amountReceived || Number(amountReceived) < grandTotal)) {
      setAmountReceived(Math.ceil(grandTotal).toString());
    }
  }, [grandTotal, paymentMethod]);

  const changeReturned = Math.max(0, (Number(amountReceived) || 0) - grandTotal);

  // Finalize Sale
  const handleCheckout = async () => {
    setSaleError(null);
    if (!cart.length) {
      setSaleError('Cart is empty. Add products to bill.');
      return;
    }

    if (!paymentMethod) {
      setSaleError('Please select a payment method (UPI, Cash, Card, or Split) to proceed.');
      return;
    }

    if (hasPrescriptionItems && !prescriptionVerified) {
      setSaleError('Prescription verification is mandatory for Schedule H medicines in this cart.');
      return;
    }

    if (paymentMethod === 'Cash' && (Number(amountReceived) || 0) < grandTotal) {
      setSaleError('Amount received cannot be less than grand total.');
      return;
    }

    try {
      setProcessing(true);
      const checkoutPayload = {
        customerId: selectedCustomer ? selectedCustomer.id : 'walk-in',
        customerName: selectedCustomer ? selectedCustomer.name : 'Walk-in Customer',
        customerPhone: selectedCustomer ? selectedCustomer.phone : '+91 99999 00000',
        customerEmail: selectedCustomer?.email || '',
        items: cart,
        subtotal: Number(subtotal.toFixed(2)),
        itemDiscounts: Number(totalItemDiscounts.toFixed(2)),
        cartDiscount: Number(cartDiscountAmount.toFixed(2)),
        taxAmount: Number(totalTax.toFixed(2)),
        additionalCharges: 0,
        grandTotal: Number(grandTotal.toFixed(2)),
        amountReceived: Number(amountReceived || grandTotal),
        changeReturned: Number(changeReturned.toFixed(2)),
        paymentMethod,
        paymentDetails: paymentMethod === 'UPI'
          ? { upiRefId: `UPI-${Date.now().toString().slice(-6)}` }
          : paymentMethod === 'Card'
          ? { cardLast4: '8821' }
          : {},
        staffId: user?.id || 'usr-4',
        staffName: user?.name || 'Cashier Desk',
        prescriptionVerified
      };

      const res = await api.checkout(checkoutPayload);
      if (res && res.sale) {
        clearCart();
        onSaleCompleted(res.sale);
      }
    } catch (err: any) {
      setSaleError(err.message || 'Checkout failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col lg:flex-row gap-4 p-4 overflow-hidden bg-[var(--backdrop)] text-[var(--ink)]">
      {/* LEFT PANEL: Product Catalog & Fast Search (60% width on Desktop) */}
      <div className="flex-1 flex flex-col rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md overflow-hidden">
        {/* Search & Category Header */}
        <div className="p-4 border-b border-[var(--edge)] space-y-3 shrink-0 bg-white/40 dark:bg-[#1B1C25]/40">
          <div className="flex items-center gap-3">
            {/* Master SearchInput Component */}
            <SearchInput
              size="md"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Scan barcode, SKU, brand, medicine name..."
              shortcut="⌘ K"
              containerClassName="w-full sm:w-[280px] max-w-[300px]"
              autoFocus
            />

            {/* Quick barcode simulation button */}
            <Button
              variant="secondary"
              size="md"
              icon={<Barcode className="w-4 h-4 text-[#F4C24A]" />}
              onClick={() => setSearchQuery('8901033100234')} // Augmentin Barcode
              className="hidden sm:inline-flex shrink-0 text-[#F4C24A] hover:border-[#F4C24A]/40"
              title="Simulate Barcode Scanner"
            >
              Scan Augmentin
            </Button>
          </div>

          {/* Category Chips Bar (Wharf Segment Pills) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-1.5 rounded-full font-semibold shrink-0 transition-all ${
                selectedCategory === 'All'
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-xs'
                  : 'bg-white/60 dark:bg-white/5 text-[var(--muted)] hover:text-[var(--ink)] border border-transparent hover:border-[var(--edge)]'
              }`}
            >
              All Segments
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-3.5 py-1.5 rounded-full font-semibold shrink-0 transition-all ${
                  selectedCategory === cat.name
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-xs'
                    : 'bg-white/60 dark:bg-white/5 text-[var(--muted)] hover:text-[var(--ink)] border border-transparent hover:border-[var(--edge)]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div ref={productsGridRef} className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 animate-pulse">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="h-44 bg-white/40 dark:bg-white/5 rounded-2xl border border-[var(--edge)]" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20 text-[var(--muted)]">
              <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-semibold">No products found</p>
              <p className="text-xs mt-1">Try searching by generic formula or barcode number.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {filteredProducts.map(product => {
                const isOutOfStock = product.stock <= 0;

                return (
                  <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); !isOutOfStock && addToCart(product); } }}
                    key={product.id}
                    onClick={() => !isOutOfStock && addToCart(product)}
                    className={`pos-product-card rounded-2xl p-3 border border-[var(--edge)] bg-white/70 dark:bg-white/5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group select-none ${
                      isOutOfStock
                        ? 'opacity-50 cursor-not-allowed bg-red-500/5'
                        : 'cursor-pointer hover:border-[#7866F5]/50'
                    }`}
                  >
                    <div>
                      {/* Product Thumbnail & Badges */}
                      <div className="relative h-24 w-full bg-black/5 dark:bg-white/5 rounded-xl overflow-hidden mb-2">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {/* Prescription Tag */}
                        {product.requiresPrescription && (
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#EF4444] text-white uppercase tracking-wider shadow-xs">
                            Rx
                          </span>
                        )}
                        {/* Stock status chip */}
                        <span
                          className={`absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold shadow-xs ${
                            isOutOfStock
                              ? 'bg-red-600 text-white'
                              : product.stock <= product.minStockLevel
                              ? 'bg-amber-500 text-white'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {isOutOfStock ? 'Out of Stock' : `${product.stock} in stock`}
                        </span>
                      </div>

                      {/* Product Details */}
                      <p className="text-xs font-bold text-[var(--ink)] line-clamp-1 leading-snug">
                        {product.name}
                      </p>
                      <p className="text-[10px] text-[var(--muted)] truncate mt-0.5">
                        {product.brand} • {product.unit}
                      </p>
                    </div>

                    <div className="mt-2 pt-2 border-t border-[var(--edge)] flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold font-mono text-[#F4C24A]">
                          ₹{product.sellingPrice.toFixed(2)}
                        </span>
                        {product.mrp > product.sellingPrice && (
                          <span className="text-[10px] text-[var(--muted)] line-through ml-1.5">
                            ₹{product.mrp.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <span className="w-6 h-6 rounded-full bg-[#F4C24A]/15 group-hover:bg-[#F4C24A] text-[#F4C24A] group-hover:text-[#1F1F24] flex items-center justify-center transition-all shadow-xs">
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Shopping Cart & Register Checkout (40% width on Desktop) */}
      <div className="w-full lg:w-[420px] xl:w-[460px] rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md flex flex-col shrink-0 h-full overflow-hidden">
        {/* Cart Header & Customer Selector */}
        <div className="p-4 border-b border-[var(--edge)] space-y-3 shrink-0 bg-white/40 dark:bg-[#1B1C25]/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#F4C24A]" />
              <h2 className="text-sm font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
                Billing Cart ({cart.length} items)
              </h2>
            </div>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs font-semibold text-[#EF4444] hover:underline flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Customer Selection Row */}
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <SelectDropdown
                size="md"
                className="w-full"
                align="left"
                value={selectedCustomerId}
                onChange={val => setSelectedCustomerId(val)}
                searchable={true}
                placeholder="Select or search customer..."
                options={[
                  { value: 'walk-in', label: 'Walk-in Customer' },
                  ...customers.map(c => ({
                    value: c.id,
                    label: `${c.name} (${c.phone})`,
                    badge: c.loyaltyTier
                  }))
                ]}
              />
            </div>
            <button
              onClick={onOpenAddCustomer}
              className="p-2 bg-white/80 dark:bg-white/5 border border-[var(--edge)] rounded-full text-[#F4C24A] hover:bg-[#F4C24A]/10 shadow-xs transition-colors shrink-0 cursor-pointer"
              title="Add New Customer"
            >
              <User className="w-4 h-4" />
            </button>
          </div>

          {/* Customer Info Pill if registered */}
          {selectedCustomer && (
            <div className="px-3 py-1.5 bg-[#F4C24A]/15 border border-[#F4C24A]/30 rounded-xl flex items-center justify-between text-xs">
              <span className="font-bold text-[#F4C24A]">
                {selectedCustomer.loyaltyTier} Member
              </span>
              <span className="text-[11px] text-[var(--muted)] font-medium">
                {selectedCustomer.loyaltyPoints} Loyalty Points
              </span>
            </div>
          )}
        </div>

        {/* Prescription Verification Warning if required */}
        {hasPrescriptionItems && (
          <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Contains Schedule H Medicine (Rx)</span>
            </div>
            <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-[var(--ink)]">
              <input
                type="checkbox"
                checked={prescriptionVerified}
                onChange={e => setPrescriptionVerified(e.target.checked)}
                className="w-4 h-4 rounded text-[#7866F5] focus:ring-[#7866F5]"
              />
              <span>Rx Verified</span>
            </label>
          </div>
        )}

        {/* Error message banner */}
        {saleError && (
          <div className="px-4 py-2 bg-red-500/10 border-b border-red-500/20 text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{saleError}</span>
          </div>
        )}

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[var(--edge)] p-3 space-y-2">
          {cart.length === 0 ? (
            <div className="text-center py-24 text-[var(--muted)]">
              <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-40 text-[#F4C24A]" />
              <p className="text-xs font-semibold">Cart is currently empty</p>
              <p className="text-[11px] mt-1 text-[var(--muted)]">Click on any product or scan barcode to add.</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.productId} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[var(--ink)] truncate">
                    {item.productName}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-[var(--muted)] font-mono mt-0.5">
                    <span>Rate: ₹{item.unitPrice}</span>
                    <span>•</span>
                    <span>GST: {item.gstRate}%</span>
                    {item.discountPercent > 0 && (
                      <span className="text-[#10B981] font-bold">-{item.discountPercent}%</span>
                    )}
                  </div>
                </div>

                {/* Quantity Stepper */}
                <div className="flex items-center gap-1.5 bg-white/60 dark:bg-white/5 rounded-full p-0.5 border border-[var(--edge)]">
                  <button
                    onClick={() => updateQuantity(item.productId, -1)}
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold font-mono text-[var(--ink)]">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.productId, 1)}
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                {/* Line Total & Remove */}
                <div className="text-right shrink-0 w-16">
                  <p className="text-xs font-bold font-mono text-[var(--ink)]">
                    ₹{item.total.toFixed(2)}
                  </p>
                  <button
                    onClick={() => removeFromCart(item.productId)}
                    className="text-[10px] text-[#EF4444] hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Bottom Summary & Checkout Actions */}
        <div className="p-4 border-t border-[var(--edge)] bg-white/40 dark:bg-[#1B1C25]/40 space-y-3 shrink-0">
          {/* Calculations Summary */}
          <div className="space-y-1.5 text-xs text-[var(--muted)] font-mono">
            <div className="flex justify-between">
              <span className="font-sans">Subtotal (MRP gross):</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            {totalItemDiscounts > 0 && (
              <div className="flex justify-between text-[#10B981]">
                <span className="font-sans">Item Discounts:</span>
                <span>- ₹{totalItemDiscounts.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-[11px]">
              <span className="font-sans">Extra Cart Discount %:</span>
              <SelectDropdown
                size="sm"
                align="right"
                value={String(cartDiscountPercent)}
                onChange={val => setCartDiscountPercent(Number(val))}
                options={[
                  { value: '0', label: '0%' },
                  { value: '5', label: '5% (Senior / Member)' },
                  { value: '10', label: '10% (Festival Offer)' },
                  { value: '15', label: '15% (Staff / Bulk)' }
                ]}
              />
            </div>
            <div className="flex justify-between">
              <span className="font-sans">Included GST Tax:</span>
              <span>₹{totalTax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-baseline text-lg font-bold font-['Bricolage_Grotesque'] text-[var(--ink)] pt-2 border-t border-[var(--edge)]">
              <span className="text-xs uppercase tracking-wider text-[var(--muted)] font-sans">Grand Total:</span>
              <span className="text-2xl text-[#F4C24A] font-mono">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Conditional Checkout & Tender Area */}
          {cart.length === 0 ? (
            <div className="py-3.5 px-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-dashed border-[var(--edge)] text-center text-xs text-[var(--muted)] flex items-center justify-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#F4C24A]" />
              <span>Add products to cart to select tender and checkout</span>
            </div>
          ) : (
            <div className="space-y-3 pt-2 border-t border-[var(--edge)]">
              {/* Payment Tender Selection */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--muted)] uppercase tracking-wider mb-1.5">
                  <span>Select Payment Tender</span>
                  {paymentMethod && (
                    <span className="text-[#F4C24A] lowercase font-mono">({paymentMethod} ready)</span>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: 'UPI', label: 'UPI / QR', icon: QrCode },
                    { id: 'Cash', label: 'Cash', icon: Banknote },
                    { id: 'Card', label: 'Card', icon: CreditCard },
                    { id: 'Split', label: 'Split', icon: Split }
                  ].map(m => {
                    const Icon = m.icon;
                    const isSelected = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id as any)}
                        className={`py-2 px-1 rounded-xl text-center flex flex-col items-center justify-center gap-1 border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#F4C24A] text-[#1F1F24] border-[#F4C24A] font-bold shadow-xs scale-[1.02]'
                            : 'bg-white/60 dark:bg-white/5 text-[var(--muted)] border-[var(--edge)] hover:border-[#F4C24A]/50 hover:text-[var(--ink)]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-semibold">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Tender Assistants */}
              {paymentMethod === 'Cash' && (
                <div className="space-y-2 p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)]">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setAmountReceived(grandTotal.toFixed(2))}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-[#F4C24A]/20 text-[#F4C24A] border border-[#F4C24A]/40 hover:bg-[#F4C24A] hover:text-[#1F1F24] transition-all cursor-pointer"
                    >
                      Exact (₹{grandTotal.toFixed(2)})
                    </button>
                    {[100, 200, 500, 2000].filter(d => d >= grandTotal).slice(0, 3).map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setAmountReceived(amt.toString())}
                        className="px-2 py-1 text-[11px] font-mono font-semibold rounded-lg bg-white/80 dark:bg-black/30 border border-[var(--edge)] text-[var(--ink)] hover:border-[#F4C24A] transition-all cursor-pointer"
                      >
                        ₹{amt}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="field-pointofsale-721" className="block text-[10px] text-[var(--muted)] font-semibold mb-0.5">Amount Tendered (₹)</label>
                      <input id="field-pointofsale-721"
                        type="number"
                        value={amountReceived}
                        onChange={e => setAmountReceived(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-mono font-bold bg-white/80 dark:bg-black/30 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                        placeholder="₹ Cash given"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-[var(--muted)] font-semibold mb-0.5">Change to Return (₹)</span>
                      <div className="w-full px-2.5 py-1.5 text-xs font-mono font-bold text-[#10B981] bg-white/80 dark:bg-black/30 border border-[var(--edge)] rounded-xl">
                        ₹{changeReturned.toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'UPI' && (
                <div className="p-2.5 rounded-xl bg-[#F4C24A]/10 border border-[#F4C24A]/25 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#F4C24A] flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5" /> Dynamic QR Code Ready
                  </span>
                  <span className="font-mono text-[11px] text-[var(--muted)]">VPA: mediseba@icici</span>
                </div>
              )}

              {paymentMethod === 'Card' && (
                <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#F4C24A]" /> Terminal Connected
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">PineLabs POS • Tap or Insert</span>
                </div>
              )}

              {paymentMethod === 'Split' && (
                <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs text-[var(--muted)]">
                  Split settlement: Cash partial balance + instant digital UPI reference.
                </div>
              )}

              {/* Final Complete Payment Button */}
              <button
                onClick={handleCheckout}
                disabled={processing || !paymentMethod || (paymentMethod === 'Cash' && Number(amountReceived) < grandTotal)}
                className={`w-full py-3.5 rounded-full font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] ${
                  !paymentMethod
                    ? 'bg-black/10 dark:bg-white/10 text-[var(--muted)] cursor-not-allowed shadow-none'
                    : processing
                    ? 'bg-[#E5B53D] text-[#1F1F24] cursor-wait'
                    : 'bg-[#F4C24A] hover:bg-[#E5B53D] text-[#1F1F24] shadow-[#F4C24A]/25 cursor-pointer'
                }`}
              >
                {processing ? (
                  <span>Finalizing Transaction...</span>
                ) : !paymentMethod ? (
                  <span>Select Payment Tender Above to Pay</span>
                ) : (
                  <>
                    <Printer className="w-4 h-4" />
                    <span>Complete {paymentMethod} Payment & Print Bill (₹{grandTotal.toFixed(2)})</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
