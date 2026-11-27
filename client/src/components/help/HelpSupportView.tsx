import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  HelpCircle,
  Search,
  MessageSquare,
  Mail,
  Phone,
  ChevronDown,
  CheckCircle2,
  ShieldCheck,
  Zap,
  FileText,
  Command,
  ArrowUpRight,
  Check,
  AlertCircle,
  Activity,
  Layers,
  ShoppingCart,
  BarChart3,
  Users,
  Lock,
  ExternalLink,
  Copy,
  RotateCcw,
  ArrowRight,
  Clock,
  ShieldAlert
} from 'lucide-react';
import { Button, Accordion, AccordionItemData } from '../common/index.js';

interface FaqItem {
  id: string;
  question: string;
  category: 'Billing & POS' | 'Returns & Refunds' | 'Stock & Inventory' | 'Prescriptions & Compliance' | 'Staff & Roles' | 'Reports & P&L';
  answer: string;
  relatedRole?: string;
}

const FAQ_ITEMS: FaqItem[] = [
  // Returns & Refunds (Dedicated)
  {
    id: 'ret-1',
    category: 'Returns & Refunds',
    question: 'How do I process a customer medicine return and issue a refund?',
    relatedRole: 'Store Manager & Pharmacist',
    answer: 'Navigate to "Returns & Refunds" from the sidebar (or click the quick-action banner above). Search for the original sales invoice number (e.g., MED-2026-0042) to retrieve the line items. Select the returned products, inspect the blister pack seal, and choose either "Restockable" or "Quarantine/Damaged". Select the refund tender (Cash, UPI refund, or Store Credit Voucher) and confirm to log an immutable return movement record.'
  },
  {
    id: 'ret-2',
    category: 'Returns & Refunds',
    question: 'What conditions qualify returned stock for FEFO restocking?',
    relatedRole: 'Pharmacist & Store Manager',
    answer: 'Pharmaceuticals can only be returned to active inventory if they are in unopened manufacturer blister strips or sealed containers, stored within labeled temperature thresholds, and have at least 90 days remaining before expiry. Cold-chain biologics (such as insulin) are non-returnable once they leave the pharmacy premises. Restocked items immediately credit the original batch in the movements ledger.'
  },
  {
    id: 'ret-3',
    category: 'Returns & Refunds',
    question: 'Can a cashier issue a cash or UPI refund without manager approval?',
    relatedRole: 'Cashier & Store Manager',
    answer: 'No. While counter cashiers can look up previous sales invoices, authorizing inventory restocking and issuing refunds requires clinical verification by a Pharmacist or permission by a Store Manager. Refunds exceeding ₹1,000 strictly trigger an electronic Manager Override dialog.'
  },
  {
    id: 'ret-4',
    category: 'Returns & Refunds',
    question: 'How are returns and refunds accounted for in daily revenue and P&L?',
    relatedRole: 'Store Owner & Viewer (Auditor)',
    answer: 'Returns are deducted from net revenue on the day they are approved (never backdated to the purchase date). Gross sales remain recorded, the return value is subtracted under Returns & Allowances, the inventory asset value is restored if restocked, and the cash/UPI register delta is adjusted accordingly.'
  },

  // Billing & POS
  {
    id: 'pos-1',
    category: 'Billing & POS',
    question: 'How do I process a sale with split payment (Cash + UPI)?',
    relatedRole: 'Cashier & Pharmacist',
    answer: 'Open POS, scan or select the cart items, and under Payment Tender select "Split". Enter the exact cash amount collected from the customer; the system will automatically calculate the remaining balance and display a dynamic UPI QR code on screen. Once the bank notification arrives, click "Complete Checkout" to generate the official tax invoice.'
  },
  {
    id: 'pos-2',
    category: 'Billing & POS',
    question: 'Can a cashier approve a cart discount over 10%?',
    relatedRole: 'Cashier & Store Manager',
    answer: 'No. Counter cashiers can apply standard promotional discounts up to 10%. Any cart discount exceeding 10% automatically prompts for a Manager Override. A Store Manager or Store Owner must enter their authorization to apply the high-value markdown.'
  },

  // Stock & Inventory
  {
    id: 'stock-1',
    category: 'Stock & Inventory',
    question: 'How does the FEFO (First Expired, First Out) engine work?',
    relatedRole: 'All Staff',
    answer: 'Mediseba enforces algorithmic FEFO sorting across all multi-batch pharmaceuticals. When an item is added to the cart, stock is deducted first from the batch with the nearest expiration date. Any batch past its expiration date is automatically hard-locked and quarantined, preventing it from ever being rung up at POS checkout.'
  },
  {
    id: 'stock-2',
    category: 'Stock & Inventory',
    question: 'How do I receive a supplier delivery into inventory?',
    relatedRole: 'Inventory Manager (Packer) & Pharmacist',
    answer: 'Go to "Purchase Orders", locate the approved PO, and click "Receive Delivery". Check each physical box against the invoice challan to record received quantity, batch number, manufacturing date, and expiry date. Confirming intake instantly updates on-hand stock and records a positive delta in the movements ledger.'
  },
  {
    id: 'stock-3',
    category: 'Stock & Inventory',
    question: 'What is the difference between Reorder Threshold and Par Level?',
    relatedRole: 'Store Manager',
    answer: 'The Reorder Threshold is the safety buffer: when shelf stock drops below this number, the product flags on the "Low Stock Alerts" dashboard. The Par Level is your target restocking ceiling, preventing working capital lock-in while ensuring adequate shelf capacity for weekly turnover.'
  },

  // Prescriptions & Compliance
  {
    id: 'comp-1',
    category: 'Prescriptions & Compliance',
    question: 'How are Schedule H, H1, and X controlled medications verified?',
    relatedRole: 'Pharmacist & Store Owner',
    answer: 'Dispensing Schedule H, H1, and X medications requires an authenticated Pharmacist (B.Pharm / D.Pharm) or Store Owner session. The POS billing modal prompts for the prescribing Doctor\'s registration number and patient details. Every transaction is immutably mirrored into the Schedule Drug Register for statutory FDA/drug inspector audits.'
  },
  {
    id: 'comp-2',
    category: 'Prescriptions & Compliance',
    question: 'Where can I inspect the tamper-evident security audit trail?',
    relatedRole: 'Store Owner & Viewer (Auditor)',
    answer: 'Go to "Team & Roles" and click the "Security Audit Trail" tab (or click "Activity Logs" in the sidebar). This append-only cryptographic ledger records all critical operations, including logins, price modifications, inventory quantity overrides, and staff role assignments with exact timestamps and IP addresses.'
  },

  // Staff & Roles
  {
    id: 'staff-1',
    category: 'Staff & Roles',
    question: 'How do I invite a new cashier, pharmacist, or manager?',
    relatedRole: 'Store Owner & Store Manager',
    answer: 'In "Team & Roles", click the "+ Invite teammate" button at top right. Enter the member\'s full legal name, email, phone number, and assign their initial role. The new staff member will appear in the People card with their default role access rights.'
  },
  {
    id: 'staff-2',
    category: 'Staff & Roles',
    question: 'Can I customize permissions for one person without altering the role preset?',
    relatedRole: 'Store Owner & Store Manager',
    answer: 'Yes. In "Team & Roles", click on the person in the People list. The right card will reactively load their individual permissions. You can toggle any specific capability on or off; the system stores this as a custom user override while preserving the global preset for other staff with that role.'
  },

  // Reports & Financials
  {
    id: 'rep-1',
    category: 'Reports & P&L',
    question: 'How is Net Profit calculated in the Financial Income Statement?',
    relatedRole: 'Store Owner & Store Manager',
    answer: 'Net Profit is calculated as: Gross Sales minus Customer Returns = Net Sales. From this, supplier Cost of Goods Sold (COGS) is deducted to determine Gross Profit. Subtracting operational overheads (OPEX, utility, salaries) yields EBITDA, from which statutory GST liability is accounted for to produce Net Profit After Tax.'
  },
  {
    id: 'rep-2',
    category: 'Reports & P&L',
    question: 'How do I export sales data for monthly statutory GST filing?',
    relatedRole: 'Store Owner & Viewer (Auditor)',
    answer: 'Open "Reports & P&L" and select the "GST & Tax Reconciliation" tab. Choose your filing month or quarterly period, and click "Export GST CSV". The generated file breaks down taxable turnover, CGST, SGST, and IGST by HSN code ready for upload to the GST portal or submission to your chartered accountant.'
  }
];

const CATEGORIES = [
  'All',
  'Billing & POS',
  'Returns & Refunds',
  'Stock & Inventory',
  'Prescriptions & Compliance',
  'Staff & Roles',
  'Reports & P&L'
] as const;

interface HelpSupportViewProps {
  onNavigateTab?: (tab: string) => void;
}

export const HelpSupportView: React.FC<HelpSupportViewProps> = ({ onNavigateTab }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>('ret-1');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [chatToast, setChatToast] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (containerRef.current && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const cards = containerRef.current.querySelectorAll('.wharf-card');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 16, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out', clearProps: 'transform' }
        );
      }
    }
  }, []);

  const filteredFaqs = FAQ_ITEMS.filter(faq => {
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (faq.relatedRole && faq.relatedRole.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const accordionItems: AccordionItemData[] = filteredFaqs.map(faq => ({
    id: faq.id,
    title: faq.question,
    badge: (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-black/5 dark:bg-white/10 text-[var(--muted)] border border-[var(--edge)]/40 whitespace-nowrap">
        {faq.category.split(' ')[0]}
      </span>
    ),
    content: (
      <div className="space-y-2.5">
        <p className="text-xs sm:text-[13px] text-[var(--muted)] leading-relaxed max-w-[70ch]">
          {faq.answer}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--edge)]/40 text-[11px] text-[var(--muted)]">
          {faq.relatedRole && (
            <span>
              Applicable role: <strong className="text-[var(--ink)] font-medium">{faq.relatedRole}</strong>
            </span>
          )}
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => {
                if (faq.category === 'Billing & POS') onNavigateTab('pos');
                else if (faq.category === 'Returns & Refunds') onNavigateTab('returns');
                else if (faq.category === 'Stock & Inventory') onNavigateTab('inventory');
                else if (faq.category === 'Staff & Roles') onNavigateTab('staff');
                else if (faq.category === 'Reports & P&L') onNavigateTab('reports');
              }}
              className="inline-flex items-center gap-1 font-bold text-[#F4C24A] hover:underline cursor-pointer ml-auto"
            >
              <span>Go to {faq.category}</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    )
  }));

  const toggleFaq = (id: string) => {
    setExpandedFaqId(prev => (prev === id ? null : id));
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const triggerChat = () => {
    setChatToast(true);
    setTimeout(() => setChatToast(false), 4500);
  };

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification for Chat */}
      {chatToast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-[#1F1F24] text-white border border-white/10 shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="w-8 h-8 rounded-full bg-[#10B981]/20 text-[#10B981] flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">Pharmacist & Staff Desk Active</p>
            <p className="text-[11px] text-white/70">An internal operations specialist will respond in ~4 minutes.</p>
          </div>
        </div>
      )}

      {/* Header Banner (Wharf Style) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
              Help & support
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-[#F4C24A]/15 text-[#86600A] dark:text-[#FBE4A6] border border-[#F4C24A]/30">
              STAFF & ADMIN ONLY
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Operating guides, compliance protocols, and direct escalation channels for pharmacy personnel.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            icon={<Activity className="w-3.5 h-3.5 text-[#10B981]" />}
            onClick={() => {
              const el = document.getElementById('service-status-card');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            System Status: 99.98%
          </Button>
          <Button
            variant="brand"
            size="sm"
            icon={<MessageSquare className="w-3.5 h-3.5" />}
            onClick={triggerChat}
          >
            Live Support Desk
          </Button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* RETURNS & REFUNDS COMPONENT / ACTION BANNER                               */}
      {/* ========================================================================= */}
      <div className="wharf-card p-4 sm:p-5 rounded-[24px] border border-[#F4C24A]/35 bg-[#F4C24A]/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#F4C24A]/50 transition-all shadow-xs">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-2xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center shrink-0 shadow-xs">
            <RotateCcw className="w-5 h-5 stroke-[2.5]" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-['Bricolage_Grotesque'] text-sm sm:text-base font-bold text-[var(--ink)]">
                Returns & Refunds Management
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold font-mono bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                ACTIVE WORKFLOW
              </span>
            </div>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Lookup sales invoices, inspect blister packs, restore FEFO batch stock, and issue cash or UPI refund vouchers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="brand"
            size="sm"
            icon={<ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />}
            onClick={() => onNavigateTab && onNavigateTab('returns')}
          >
            Launch Returns & Refunds
          </Button>
        </div>
      </div>

      {/* 2-Column Grid: Left FAQ Accordion (7 cols) + Right Sidecards (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: Common Questions Card (Wharf Layout)                         */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 wharf-card p-5 sm:p-6 rounded-[24px] space-y-5">
          {/* Card Head */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--edge)]">
            <div>
              <h2 className="font-['Bricolage_Grotesque'] text-lg font-bold text-[var(--ink)]">
                Common questions
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                <span className="font-bold text-[var(--ink)]">{filteredFaqs.length}</span> verified operational answers
              </p>
            </div>

            {/* Live Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="text"
                placeholder="Search staff questions..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)] focus:outline-hidden focus:border-[#F4C24A]/60 transition-colors"
              />
            </div>
          </div>

          {/* Topic Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {CATEGORIES.map(cat => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer select-none ${
                    isActive
                      ? 'bg-[#1F1F24] text-white dark:bg-[#F1F0EA] dark:text-[#1F1F24] font-bold shadow-xs'
                      : 'bg-black/5 dark:bg-white/5 text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/10 dark:hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Master Common Accordion Component (Wharf Smooth Behavior) */}
          {filteredFaqs.length === 0 ? (
            <div className="py-12 text-center text-[var(--muted)]">
              <HelpCircle className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#F4C24A]" />
              <p className="text-sm font-bold text-[var(--ink)]">No matching staff questions found</p>
              <p className="text-xs mt-1">Try clearing the search query or selecting "All" categories.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-3 px-3 py-1 text-xs font-semibold rounded-lg bg-black/5 dark:bg-white/5 text-[var(--ink)] hover:bg-black/10 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <Accordion
              items={accordionItems}
              variant="flush"
              allowMultiple={false}
              defaultExpanded="ret-1"
            />
          )}
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: Talk to us + Shortcuts + Service Status (Wharf Layout)       */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card 1: Talk to us */}
          <div className="wharf-card p-5 sm:p-6 rounded-[24px] space-y-4">
            <div className="pb-3 border-b border-[var(--edge)]">
              <h2 className="font-['Bricolage_Grotesque'] text-lg font-bold text-[var(--ink)]">
                Talk to us
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Weekdays, 8:00 AM to 8:00 PM IST • Dedicated Staff Escalations
              </p>
            </div>

            <ul className="space-y-3">
              {/* Channel 1: Live Chat */}
              <li className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)]/60 flex items-center justify-between gap-3 hover:border-[#F4C24A]/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#F4C24A]/15 text-[#86600A] dark:text-[#FBE4A6] flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </span>
                  <div>
                    <b className="text-xs font-bold text-[var(--ink)] block">Internal Store Desk</b>
                    <small className="text-[11px] text-[var(--muted)]">Usually answered in ~4 minutes</small>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={triggerChat}
                  className="px-3 py-1 rounded-xl text-xs font-bold bg-[#1F1F24] text-white dark:bg-[#F1F0EA] dark:text-[#1F1F24] hover:opacity-90 transition-opacity cursor-pointer shrink-0 shadow-xs"
                >
                  Open
                </button>
              </li>

              {/* Channel 2: Email */}
              <li className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)]/60 flex items-center justify-between gap-3 hover:border-[#F4C24A]/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div>
                    <b className="text-xs font-bold text-[var(--ink)] block">Compliance & Regulatory</b>
                    <small className="text-[11px] text-[var(--muted)]">compliance@mediseba.com • Within 24 h</small>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('compliance@mediseba.com', 'email')}
                  className="px-3 py-1 rounded-xl text-xs font-bold border border-[var(--edge)] bg-[var(--card)] hover:bg-black/5 text-[var(--ink)] transition-colors cursor-pointer shrink-0"
                >
                  {copiedKey === 'email' ? 'Copied!' : 'Copy'}
                </button>
              </li>

              {/* Channel 3: Priority Phone */}
              <li className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)]/60 flex items-center justify-between gap-3 hover:border-[#F4C24A]/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-green-500/15 text-green-500 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div>
                    <b className="text-xs font-bold text-[var(--ink)] block">Store Owner Hotline</b>
                    <small className="text-[11px] text-[var(--muted)]">+91 98200 00100 • Critical emergency</small>
                  </div>
                </div>
                <a
                  href="tel:+919820000100"
                  className="px-3 py-1 rounded-xl text-xs font-bold border border-[var(--edge)] bg-[var(--card)] hover:bg-black/5 text-[var(--ink)] transition-colors cursor-pointer shrink-0 inline-block text-center"
                >
                  Call
                </a>
              </li>
            </ul>
          </div>

          {/* Card 2: Keyboard shortcuts (Wharf Layout) */}
          <div className="wharf-card p-5 sm:p-6 rounded-[24px] space-y-4">
            <div className="pb-3 border-b border-[var(--edge)]">
              <h2 className="font-['Bricolage_Grotesque'] text-lg font-bold text-[var(--ink)]">
                Keyboard shortcuts
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Staff productivity hotkeys for rapid billing & navigation
              </p>
            </div>

            <ul className="space-y-2 text-xs">
              <li className="flex items-center justify-between py-1.5 border-b border-[var(--edge)]/40">
                <span className="text-[var(--ink)]">Search products & bills</span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">Ctrl</kbd>
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">K</kbd>
                </span>
              </li>

              <li className="flex items-center justify-between py-1.5 border-b border-[var(--edge)]/40">
                <span className="text-[var(--ink)]">Open Point of Sale (POS)</span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">g</kbd>
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">p</kbd>
                </span>
              </li>

              <li className="flex items-center justify-between py-1.5 border-b border-[var(--edge)]/40">
                <span className="text-[var(--ink)]">Returns & Refunds</span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">g</kbd>
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">u</kbd>
                </span>
              </li>

              <li className="flex items-center justify-between py-1.5 border-b border-[var(--edge)]/40">
                <span className="text-[var(--ink)]">Stock & Inventory</span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">g</kbd>
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">s</kbd>
                </span>
              </li>

              <li className="flex items-center justify-between py-1.5 border-b border-[var(--edge)]/40">
                <span className="text-[var(--ink)]">Purchase Orders</span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">g</kbd>
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">r</kbd>
                </span>
              </li>

              <li className="flex items-center justify-between py-1.5 border-b border-[var(--edge)]/40">
                <span className="text-[var(--ink)]">Team & Permissions</span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">g</kbd>
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">t</kbd>
                </span>
              </li>

              <li className="flex items-center justify-between py-1.5">
                <span className="text-[var(--ink)]">Quick New Sale Modal</span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-black/10 dark:bg-white/10 text-[var(--ink)] border border-[var(--edge)]">n</kbd>
                </span>
              </li>
            </ul>
          </div>

          {/* Card 3: Service status (Wharf Layout) */}
          <div id="service-status-card" className="wharf-card p-5 sm:p-6 rounded-[24px] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--edge)]">
              <div>
                <h2 className="font-['Bricolage_Grotesque'] text-lg font-bold text-[var(--ink)]">
                  Service status
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  All pharmacy systems normal
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                Normal
              </span>
            </div>

            <p className="text-xs text-[var(--muted)] leading-relaxed">
              POS offline sync, GST E-Invoice API gateway, and tamper-evident compliance audit ledgers have operated without incident for <strong className="text-[var(--ink)]">48 consecutive days</strong>.
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
              <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)]/60">
                <span className="text-[var(--muted)] block">Cloud Sync Latency</span>
                <span className="font-bold text-[var(--ink)] font-mono text-xs">18 ms</span>
              </div>
              <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)]/60">
                <span className="text-[var(--muted)] block">GST Gateway Uptime</span>
                <span className="font-bold text-[#10B981] font-mono text-xs">99.98%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default HelpSupportView;
