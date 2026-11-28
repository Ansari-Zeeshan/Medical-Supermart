import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Inbox,
  Mail,
  Clock,
  Send,
  Plus,
  Trash2,
  Star,
  ExternalLink,
  MessageSquare,
  Check,
  Paperclip,
  FileText,
  X,
  Download,
  MailCheck,
  AlertCircle
} from 'lucide-react';
import { Button } from '../common/Button.js';
import { SearchInput } from '../common/SearchInput.js';
import { useAuth } from '../../context/AuthContext.js';

export interface AttachedFile {
  name: string;
  size: number;
  type: string;
  url: string;
}

export interface MessageReply {
  sender: string;
  role: string;
  text: string;
  time: string;
  attachment?: AttachedFile;
}

export interface InboxMessage {
  id: string;
  sender: {
    name: string;
    role: string;
    avatar?: string;
  };
  category: 'Customer Queries' | 'Stock & Expiry' | 'Orders & Sales' | 'Suppliers' | 'Team Notes' | 'System';
  priority: 'Critical' | 'Warning' | 'Info' | 'Normal';
  subject: string;
  preview: string;
  body: string;
  timestamp: string;
  read: boolean;
  starred?: boolean;
  actionLink?: {
    label: string;
    tab: string;
  };
  attachments?: AttachedFile[];
  replies?: MessageReply[];
}

const initialMessages: InboxMessage[] = [
  {
    id: 'msg-1',
    sender: { name: 'Batch Monitor System', role: 'Automated Bot' },
    category: 'Stock & Expiry',
    priority: 'Critical',
    subject: 'Urgent: 14 units of Metformin 500mg (Batch #MT-2024-09) expiring in 18 days',
    preview: 'Automated FEFO quarantine notice: Batch #MT-2024-09 reaches threshold on 15 Dec 2026. Prioritize dispensing or initiate supplier return.',
    body: 'Automated Expiry & Quarantine Alert:\n\nBatch #MT-2024-09 of Metformin 500mg currently contains 14 units located in Rack B-04. The registered expiration date is 15 Dec 2026.\n\nRecommended Action:\n1. Apply 15% clearance discount at POS counter.\n2. Or generate a Supplier Return Challan to Sun Pharma Distributors before the 10-day return window expires.',
    timestamp: '12m ago',
    read: false,
    starred: true,
    actionLink: { label: 'Go to Expiry Management', tab: 'expiry' },
    replies: [
      { sender: 'Dr. Enzo Fernandez', role: 'Store Owner', text: 'Checked. If not sold by Friday, pack for supplier return.', time: '8m ago' }
    ]
  },
  {
    id: 'msg-2',
    sender: { name: 'Priya Sharma', role: 'Manager' },
    category: 'Team Notes',
    priority: 'Warning',
    subject: 'Morning Shift Handover: Apollo Tele-consult Rx pending doctor re-verification',
    preview: 'Customer Aarav Mehta uploaded Rx for Telmisartan 40mg + Hydrochlorothiazide. Doctor signature stamp was faded, waiting for digital re-issue.',
    body: 'Team Handover Notes:\n\nCustomer Aarav Mehta has an active subscription for Telmisartan. His recent prescription upload was slightly smudged. I contacted Apollo Tele-health desk (Dr. R. K. Joshi) and requested a signed digital PDF.\n\nDo not dispatch the delivery until the PDF verification badge is marked active.',
    timestamp: '45m ago',
    read: false,
    starred: false,
    actionLink: { label: 'Review Customer Portal', tab: 'customer_portal' }
  },
  {
    id: 'msg-3',
    sender: { name: 'Cipla Logistics Desk', role: 'Supplier Vendor' },
    category: 'Suppliers',
    priority: 'Info',
    subject: 'Purchase Order #PO-2026-088 Dispatched (Delivery Challan #DC-9102)',
    preview: 'Your shipment containing 200 boxes of Paracetamol 650mg and 50 Azithromycin 500mg has left the Bhiwandi Central Depot.',
    body: 'Commercial Dispatch Confirmation:\n\nPurchase Order Reference: PO-2026-088\nCarrier: Bluedart Pharma Cold-Chain Logistics\nTracking Ref: AWB-88192039\nExpected ETA: Today between 3:00 PM and 5:00 PM.\n\nPlease verify temperature logs upon receiving the cold-pack Azithromycin vials before signing the GRN.',
    timestamp: '2h ago',
    read: false,
    starred: true,
    actionLink: { label: 'Open Purchase Orders', tab: 'purchase_orders' }
  },
  {
    id: 'msg-4',
    sender: { name: 'Rahul Deshmukh', role: 'Cashier' },
    category: 'Orders & Sales',
    priority: 'Normal',
    subject: 'High Value Corporate Billing: Reliance Health Care Bill #MED-2026-1048',
    preview: 'Successfully processed bulk medicine requisition of ₹4,850 via Corporate UPI. Tax invoice printed with GSTIN.',
    body: 'POS Notification:\n\nSale Invoice: MED-2026-1048\nAmount: ₹4,850.00 (All Inclusive 12% GST)\nPayment Mode: Dynamic UPI Terminal\nCustomer: Reliance Wellness Desk\n\nAll items checked out without manual discount overrides.',
    timestamp: '4h ago',
    read: true,
    starred: false,
    actionLink: { label: 'View Orders & Sales', tab: 'sales' }
  },
  {
    id: 'msg-5',
    sender: { name: 'CDSCO Compliance Bot', role: 'System' },
    category: 'System',
    priority: 'Normal',
    subject: 'Monthly Drug Control Schedule H Register Reconciled (100% Balanced)',
    preview: 'Automated EOD audit reconciled 142 Schedule H dispensing records against physical doctor prescription uploads.',
    body: 'Regulatory Compliance Audit Summary:\n\nPeriod: November 2026\nSchedule H Records: 142 Bills\nNarcotics Schedule X Records: 0 (None Stocked)\nPrescription Doctor Stamps: 142/142 (100% verified)\n\nInspection readiness certificate generated and archived in immutable audit storage.',
    timestamp: 'Yesterday',
    read: true,
    starred: false,
    actionLink: { label: 'Inspect Activity Logs', tab: 'activity_logs' }
  },
  {
    id: 'msg-6',
    sender: { name: 'Sneha Kulkarni', role: 'Pharmacist' },
    category: 'Stock & Expiry',
    priority: 'Warning',
    subject: 'Low Stock Threshold Reached: Amoxicillin + Clavulanic Acid (Augmentin 625)',
    preview: 'Only 6 strips remaining in rack A-02. Reorder level is 15 units. High customer demand anticipated.',
    body: 'Stock Alert Notice:\n\nProduct: Augmentin 625mg (Amoxicillin & Potassium Clavulanate)\nManufacturer: GSK Pharmaceuticals\nCurrent Stock: 6 Strips (Warning: < 15 reorder limit)\nAverage Daily Run-rate: 4 Strips/day\n\nPlease approve Restock PO to avoid stock-out by tomorrow evening.',
    timestamp: 'Yesterday',
    read: true,
    starred: false,
    actionLink: { label: 'Inspect Low Stock Alerts', tab: 'low_stock' }
  }
];

const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15 MB in bytes

interface InboxViewProps {
  onNavigateTab?: (tab: string) => void;
}

export const InboxView: React.FC<InboxViewProps> = ({ onNavigateTab }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<InboxMessage[]>(initialMessages);
  const [selectedId, setSelectedId] = useState<string>(initialMessages[0].id);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Chat reply state
  const [replyText, setReplyText] = useState('');
  const [replyAttachment, setReplyAttachment] = useState<AttachedFile | null>(null);
  const [replyFileError, setReplyFileError] = useState<string | null>(null);
  const replyFileInputRef = useRef<HTMLInputElement>(null);

  // Compose note state
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newCategory, setNewCategory] = useState<InboxMessage['category']>('Team Notes');
  const [newPriority, setNewPriority] = useState<InboxMessage['priority']>('Normal');
  const [newBody, setNewBody] = useState('');
  const [composeAttachment, setComposeAttachment] = useState<AttachedFile | null>(null);
  const [composeFileError, setComposeFileError] = useState<string | null>(null);
  const composeFileInputRef = useRef<HTMLInputElement>(null);

  // Sync customer email/contact queries from backend (/api/inbox)
  useEffect(() => {
    let active = true;
    const loadCustomerQueries = async () => {
      try {
        const res = await fetch('/api/inbox');
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !Array.isArray(data?.queries)) return;
        const mapped: InboxMessage[] = data.queries.map((q: any) => ({
          id: q.id,
          sender: {
            name: q.name,
            role: `${q.email}${q.phone ? ` • ${q.phone}` : ''}`
          },
          category: 'Customer Queries',
          priority: 'Info',
          subject: `[${q.refCode}] ${q.subject}`,
          preview: q.message,
          body: `Customer Query Reference: ${q.refCode}\nFrom: ${q.name}\nEmail: ${q.email}${q.phone ? `\nPhone: ${q.phone}` : ''}${q.attachmentName ? `\nAttachment: ${q.attachmentName}` : ''}\n\nMessage:\n${q.message}`,
          timestamp: q.timestamp ? new Date(q.timestamp).toLocaleString() : 'Just now',
          read: !!q.read,
          starred: !!q.starred,
          replies: Array.isArray(q.replies) ? q.replies : []
        }));

        setMessages(prev => {
          const nonQueries = prev.filter(m => !m.id.startsWith('inq-'));
          return [...mapped, ...nonQueries];
        });
      } catch {
        // Ignore offline errors
      }
    };

    void loadCustomerQueries();
    window.addEventListener('mediseba_inbox_updated', loadCustomerQueries);
    return () => {
      active = false;
      window.removeEventListener('mediseba_inbox_updated', loadCustomerQueries);
    };
  }, []);

  // Counts
  const unreadCount = messages.filter(m => !m.read).length;
  const starredCount = messages.filter(m => m.starred).length;

  // Selected message
  const selectedMessage = messages.find(m => m.id === selectedId) || messages[0];

  // Mark as read when selected
  const handleSelectMessage = (msg: InboxMessage) => {
    setSelectedId(msg.id);
    if (!msg.read) {
      setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, read: true } : m));
      if (msg.id.startsWith('inq-')) {
        fetch(`/api/inbox/${msg.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ read: true })
        }).catch(() => {});
      }
    }
  };

  // Toggle star
  const handleToggleStar = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const target = messages.find(m => m.id === id);
    const nextStarred = !target?.starred;
    setMessages(prev => prev.map(m => m.id === id ? { ...m, starred: nextStarred } : m));
    if (id.startsWith('inq-')) {
      fetch(`/api/inbox/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ starred: nextStarred })
      }).catch(() => {});
    }
  };

  // Toggle read status explicitly
  const handleToggleRead = (id: string) => {
    const target = messages.find(m => m.id === id);
    const nextRead = !target?.read;
    setMessages(prev => prev.map(m => m.id === id ? { ...m, read: nextRead } : m));
    if (id.startsWith('inq-')) {
      fetch(`/api/inbox/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: nextRead })
      }).catch(() => {});
    }
  };

  // Delete message
  const handleDelete = (id: string) => {
    setMessages(prev => {
      const remaining = prev.filter(m => m.id !== id);
      if (selectedId === id && remaining.length > 0) {
        setSelectedId(remaining[0].id);
      }
      return remaining;
    });
    if (id.startsWith('inq-')) {
      fetch(`/api/inbox/${id}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  // Mark all read
  const handleMarkAllRead = () => {
    setMessages(prev => prev.map(m => ({ ...m, read: true })));
  };

  // Handle file selection with 15 MB limit validation
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFile: (file: AttachedFile | null) => void,
    setError: (err: string | null) => void
  ) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setError(`File size (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds the 15 MB limit. Please select a smaller file.`);
      e.target.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setFile({
      name: file.name,
      size: file.size,
      type: file.type,
      url: objectUrl
    });
    e.target.value = '';
  };

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Add reply with optional attachment
  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!replyText.trim() && !replyAttachment) || !selectedMessage) return;

    const newReply: MessageReply = {
      sender: user?.name || 'Dr. Enzo Fernandez',
      role: user?.role || 'Store Owner',
      text: replyText.trim(),
      time: 'Just now',
      attachment: replyAttachment || undefined
    };

    setMessages(prev => prev.map(m => {
      if (m.id === selectedMessage.id) {
        return {
          ...m,
          replies: [...(m.replies || []), newReply]
        };
      }
      return m;
    }));

    if (selectedMessage.id.startsWith('inq-')) {
      fetch(`/api/inbox/${selectedMessage.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply: newReply })
      }).catch(() => {});
    }

    setReplyText('');
    setReplyAttachment(null);
    setReplyFileError(null);
  };

  // Compose submit with optional attachment
  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newBody.trim()) return;

    const created: InboxMessage = {
      id: `msg-${Date.now()}`,
      sender: {
        name: user?.name || 'Dr. Enzo Fernandez',
        role: user?.role || 'Store Owner'
      },
      category: newCategory,
      priority: newPriority,
      subject: newSubject.trim(),
      preview: newBody.trim().slice(0, 100) + '...',
      body: newBody.trim(),
      timestamp: 'Just now',
      read: true,
      attachments: composeAttachment ? [composeAttachment] : undefined
    };

    setMessages(prev => [created, ...prev]);
    setSelectedId(created.id);
    setIsComposeOpen(false);
    setNewSubject('');
    setNewBody('');
    setComposeAttachment(null);
    setComposeFileError(null);
  };

  // Filter messages
  const filteredMessages = useMemo(() => {
    return messages.filter(m => {
      // Category filter
      if (activeCategory === 'Unread' && m.read) return false;
      if (activeCategory === 'Starred' && !m.starred) return false;
      if (activeCategory !== 'All' && activeCategory !== 'Unread' && activeCategory !== 'Starred' && m.category !== activeCategory) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          m.subject.toLowerCase().includes(q) ||
          m.preview.toLowerCase().includes(q) ||
          m.sender.name.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [messages, activeCategory, searchQuery]);

  const categoryTabs = [
    { id: 'All', label: `All (${messages.length})` },
    { id: 'Unread', label: `Unread (${unreadCount})` },
    { id: 'Customer Queries', label: `Customer Queries (${messages.filter(m => m.category === 'Customer Queries').length})` },
    { id: 'Starred', label: `Starred (${starredCount})`, icon: Star },
    { id: 'Stock & Expiry', label: 'Stock & Expiry' },
    { id: 'Orders & Sales', label: 'Orders & Sales' },
    { id: 'Suppliers', label: 'Suppliers' },
    { id: 'Team Notes', label: 'Team Notes' },
  ];

  const getPriorityBadge = (priority: InboxMessage['priority']) => {
    switch (priority) {
      case 'Critical':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-600 dark:text-red-400">Critical</span>;
      case 'Warning':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400">Warning</span>;
      case 'Info':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400">Info</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-200 dark:bg-neutral-800 text-[var(--muted)]">Notice</span>;
    }
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
              Operational Inbox & Alerts
            </h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F4C24A] text-[#1F1F24]">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--muted)] mt-1">
            Real-time batch expiry warnings, supplier PO dispatch notifications, and pharmacy team notes.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {unreadCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              icon={<Check className="w-3.5 h-3.5" />}
              onClick={handleMarkAllRead}
            >
              Mark all as read
            </Button>
          )}

          <Button
            variant="brand"
            size="sm"
            icon={<Plus className="w-4 h-4 stroke-[2.5]" />}
            onClick={() => setIsComposeOpen(true)}
          >
            + Compose Note
          </Button>
        </div>
      </div>

      {/* Main Dual-Pane Card: Shorter 1st column (w-[340px] xl:w-[360px]) and wide chat column (flex-1) */}
      <div className="rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md overflow-hidden flex flex-col lg:flex-row min-h-[660px]">
        {/* LEFT PANE: Compact Message Feed (Shorter column as requested) */}
        <div className="w-full lg:w-[340px] xl:w-[360px] shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--edge)] flex flex-col bg-white/30 dark:bg-white/[0.02]">
          {/* Search & Category Header */}
          <div className="p-3 border-b border-[var(--edge)] space-y-2.5 shrink-0">
            <SearchInput
              size="sm"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search alerts, batches..."
              containerClassName="w-full"
            />

            {/* Category Filter Pills (Now includes Starred) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              {categoryTabs.map(cat => {
                const isCatActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-full font-semibold shrink-0 transition-all text-[11px] cursor-pointer flex items-center gap-1 ${
                      isCatActive
                        ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-xs'
                        : 'bg-white/60 dark:bg-white/5 text-[var(--muted)] hover:text-[var(--ink)] border border-transparent hover:border-[var(--edge)]'
                    }`}
                  >
                    {cat.id === 'Starred' && (
                      <Star className={`w-3 h-3 ${isCatActive ? 'fill-current text-[#F4C24A]' : 'text-[#F4C24A]'}`} />
                    )}
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Messages Feed List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[var(--edge)] max-h-[600px]">
            {filteredMessages.length === 0 ? (
              <div className="p-8 text-center space-y-2 text-[var(--muted)]">
                <Inbox className="w-7 h-7 mx-auto opacity-40" />
                <p className="text-xs font-semibold">
                  {activeCategory === 'Starred' ? 'No starred alerts yet' : 'No messages found'}
                </p>
                <p className="text-[11px] opacity-75">
                  {activeCategory === 'Starred'
                    ? 'Click the star icon on any alert to bookmark it here.'
                    : 'All operational alerts and team handovers are up to date.'}
                </p>
              </div>
            ) : (
              filteredMessages.map(msg => {
                const isSelected = msg.id === selectedId;
                const isUnread = !msg.read;

                return (
                  <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleSelectMessage(msg); } }}
                    key={msg.id}
                    onClick={() => handleSelectMessage(msg)}
                    className={`p-3 transition-colors cursor-pointer relative flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-[#F4C24A]/10 dark:bg-[#F4C24A]/10 border-l-4 border-l-[#F4C24A]'
                        : isUnread
                        ? 'bg-white/80 dark:bg-white/[0.05] border-l-2 border-l-[#F4C24A]/60 font-semibold hover:bg-white/95 dark:hover:bg-white/10'
                        : 'hover:bg-white/40 dark:hover:bg-white/5 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 truncate">
                        {/* Clear Read/Unread Icon Indicator */}
                        {isUnread ? (
                          <span className="flex items-center gap-1 shrink-0" title="Unread alert">
                            <span className="w-2 h-2 rounded-full bg-[#F4C24A] shadow-xs" />
                            <Mail className="w-3.5 h-3.5 text-[#F4C24A] stroke-[2.5]" />
                          </span>
                        ) : (
                          <span title="Read alert" className="shrink-0">
                            <MailCheck className="w-3.5 h-3.5 text-[var(--muted)]/60" />
                          </span>
                        )}

                        <span className={`text-xs truncate ${isUnread ? 'font-bold text-[var(--ink)]' : 'text-[var(--ink)]'}`}>
                          {msg.sender.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] text-[var(--muted)]">
                          {msg.timestamp}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleToggleStar(e, msg.id)}
                          className="text-[var(--muted)] hover:text-[#F4C24A] transition-colors cursor-pointer p-0.5"
                          title={msg.starred ? 'Remove star' : 'Star message'}
                        >
                          <Star className={`w-3.5 h-3.5 ${msg.starred ? 'fill-[#F4C24A] text-[#F4C24A]' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <p className={`text-xs truncate ${isUnread ? 'font-bold text-[var(--ink)]' : 'text-[var(--ink)]'}`}>
                      {msg.subject}
                    </p>

                    <p className="text-[11px] text-[var(--muted)] line-clamp-1 font-normal">
                      {msg.preview}
                    </p>

                    <div className="flex items-center gap-1.5 pt-0.5 text-[10px]">
                      {getPriorityBadge(msg.priority)}
                      <span className="text-[var(--muted)] truncate">
                        {msg.category}
                      </span>
                      {msg.replies && msg.replies.length > 0 && (
                        <span className="text-[var(--muted)] flex items-center gap-1 ml-auto shrink-0">
                          <MessageSquare className="w-3 h-3" />
                          {msg.replies.length}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANE: Message Detail & Thread (Wide flexible column taking 65%+) */}
        <div className="flex-1 flex flex-col bg-[var(--card)] min-w-0">
          {selectedMessage ? (
            <div className="flex flex-col h-full">
              {/* Message Header Bar */}
              <div className="p-4 sm:p-5 border-b border-[var(--edge)] space-y-3 shrink-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getPriorityBadge(selectedMessage.priority)}
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/60 dark:bg-white/5 border border-[var(--edge)] text-[var(--muted)]">
                      {selectedMessage.category}
                    </span>
                  </div>

                  {/* Top Action Controls: Clear Read / Unread Status Button with Color Distinction */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleRead(selectedMessage.id)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                        selectedMessage.read
                          ? 'border-[var(--edge)] bg-white/40 dark:bg-white/5 text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--ink)]/30'
                          : 'border-[#F4C24A] bg-[#F4C24A] text-[#1F1F24] hover:bg-[#E5B53D]'
                      }`}
                      title={selectedMessage.read ? 'Click to mark as Unread' : 'Click to mark as Read'}
                    >
                      {selectedMessage.read ? (
                        <>
                          <MailCheck className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Mark Unread</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-3.5 h-3.5 text-[#1F1F24] stroke-[2.5]" />
                          <span>Mark Read</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-[#1F1F24] shrink-0" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleToggleStar(e, selectedMessage.id)}
                      className="p-2 rounded-xl border border-[var(--edge)] bg-white/40 dark:bg-white/5 text-[var(--muted)] hover:text-[#F4C24A] transition-colors cursor-pointer"
                      title={selectedMessage.starred ? 'Starred message' : 'Star message'}
                    >
                      <Star className={`w-4 h-4 ${selectedMessage.starred ? 'fill-[#F4C24A] text-[#F4C24A]' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(selectedMessage.id)}
                      className="p-2 rounded-xl border border-[var(--edge)] bg-white/40 dark:bg-white/5 text-[var(--muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                      title="Delete message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h2 className="text-base sm:text-lg font-bold text-[var(--ink)] leading-snug">
                  {selectedMessage.subject}
                </h2>

                {/* Sender card */}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-[var(--edge)]/60">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#F4C24A] text-[#1F1F24] font-bold flex items-center justify-center text-xs shrink-0">
                      {selectedMessage.sender.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-[var(--ink)] leading-tight">
                        {selectedMessage.sender.name}
                      </p>
                      <p className="text-[10px] text-[var(--muted)] leading-tight">
                        Role: {selectedMessage.sender.role}
                      </p>
                    </div>
                  </div>

                  <span className="text-[11px] text-[var(--muted)] flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-[#F4C24A]" />
                    {selectedMessage.timestamp}
                  </span>
                </div>
              </div>

              {/* Message Body Content */}
              <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-4 text-xs text-[var(--ink)] leading-relaxed">
                <div className="flex justify-start">
                  <div className="max-w-[85%] whitespace-pre-line p-4 rounded-2xl rounded-tl-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] border-l-4 border-l-emerald-500/70 shadow-xs">
                    {selectedMessage.body}
                  </div>
                </div>

                {/* Attachments if message has any */}
                {selectedMessage.attachments && selectedMessage.attachments.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold text-[var(--muted)] uppercase tracking-wider">
                      Attached Documents & Media ({selectedMessage.attachments.length})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedMessage.attachments.map((att, idx) => {
                        const isImg = att.type.startsWith('image/');
                        return (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl border border-[var(--edge)] bg-white/40 dark:bg-white/5 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 truncate">
                              {isImg ? (
                                <img src={att.url} alt={att.name} className="w-9 h-9 rounded-lg object-cover shrink-0 border border-[var(--edge)]" />
                              ) : (
                                <div className="w-9 h-9 rounded-lg bg-[#F4C24A]/15 text-[#F4C24A] flex items-center justify-center shrink-0">
                                  <FileText className="w-4 h-4" />
                                </div>
                              )}
                              <div className="truncate text-left">
                                <p className="text-xs font-semibold text-[var(--ink)] truncate">{att.name}</p>
                                <p className="text-[10px] text-[var(--muted)]">{formatFileSize(att.size)}</p>
                              </div>
                            </div>
                            <a
                              href={att.url}
                              download={att.name}
                              className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                              title="Download attachment"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Action Deep-link shortcut if applicable */}
                {selectedMessage.actionLink && (
                  <div className="p-3.5 rounded-2xl bg-[#F4C24A]/10 border border-[#F4C24A]/25 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-[var(--ink)]">Recommended Operational Action</p>
                      <p className="text-[11px] text-[var(--muted)]">Direct shortcut to resolve this notice</p>
                    </div>
                    <Button
                      variant="brand"
                      size="sm"
                      icon={<ExternalLink className="w-3.5 h-3.5 stroke-[2.5]" />}
                      onClick={() => {
                        if (onNavigateTab && selectedMessage.actionLink) {
                          onNavigateTab(selectedMessage.actionLink.tab);
                        }
                      }}
                    >
                      {selectedMessage.actionLink.label}
                    </Button>
                  </div>
                )}

                {/* Discussion Thread & Remarks (Zig-Zag Chat Hierarchy) */}
                {selectedMessage.replies && selectedMessage.replies.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <p className="text-[11px] font-bold text-[var(--muted)] uppercase tracking-wider">
                      Staff Handover Notes & Conversation ({selectedMessage.replies.length})
                    </p>
                    <div className="space-y-3">
                      {selectedMessage.replies.map((rep, idx) => {
                        const isOwnerOrSelf =
                          rep.role?.toLowerCase().includes('owner') ||
                          rep.role?.toLowerCase().includes('admin') ||
                          (user?.name && rep.sender === user.name);

                        return (
                          <div
                            key={idx}
                            className={`flex ${isOwnerOrSelf ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[82%] p-3.5 rounded-2xl space-y-1.5 shadow-xs border ${
                                isOwnerOrSelf
                                  ? 'rounded-tr-xs bg-[#F4C24A]/20 dark:bg-[#F4C24A]/15 border-[#F4C24A]/60'
                                  : 'rounded-tl-xs bg-black/5 dark:bg-white/5 border-[var(--edge)]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3 text-[11px]">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span
                                    className={`font-extrabold ${
                                      isOwnerOrSelf
                                        ? 'text-[#6D4E06] dark:text-[#F4C24A]'
                                        : 'text-[var(--ink)]'
                                    }`}
                                  >
                                    {rep.sender}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                      isOwnerOrSelf
                                        ? 'bg-[#F4C24A] text-[#1F1F24]'
                                        : 'bg-black/10 dark:bg-white/10 text-[var(--muted)]'
                                    }`}
                                  >
                                    {rep.role}
                                  </span>
                                </div>
                                <span className="text-[10px] text-[var(--muted)] font-mono shrink-0">
                                  {rep.time}
                                </span>
                              </div>

                              {rep.text && (
                                <p className="text-xs text-[var(--ink)] whitespace-pre-wrap leading-relaxed">
                                  {rep.text}
                                </p>
                              )}

                          {/* Render Reply Attachment */}
                          {rep.attachment && (
                            <div className="pt-1">
                              {rep.attachment.type.startsWith('image/') ? (
                                <div className="space-y-1">
                                  <a href={rep.attachment.url} target="_blank" rel="noopener noreferrer">
                                    <img
                                      src={rep.attachment.url}
                                      alt={rep.attachment.name}
                                      className="max-h-48 max-w-sm rounded-xl border border-[var(--edge)] object-cover shadow-xs hover:opacity-90 transition-opacity"
                                    />
                                  </a>
                                  <span className="text-[10px] text-[var(--muted)] block">
                                    {rep.attachment.name} ({formatFileSize(rep.attachment.size)})
                                  </span>
                                </div>
                              ) : (
                                <a
                                  href={rep.attachment.url}
                                  download={rep.attachment.name}
                                  className="inline-flex items-center gap-2 p-2 rounded-xl border border-[var(--edge)] bg-white/60 dark:bg-white/10 text-xs font-semibold hover:border-[#F4C24A] transition-colors"
                                >
                                  <FileText className="w-4 h-4 text-[#F4C24A]" />
                                  <span className="truncate max-w-xs">{rep.attachment.name}</span>
                                  <span className="text-[10px] text-[var(--muted)]">({formatFileSize(rep.attachment.size)})</span>
                                  <Download className="w-3.5 h-3.5 ml-1 text-[var(--muted)]" />
                                </a>
                              )}
                            </div>
                          )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Reply & File Upload Bar */}
              <div className="p-3.5 border-t border-[var(--edge)] bg-white/40 dark:bg-white/[0.02] space-y-2">
                {/* File Upload Error Alert */}
                {replyFileError && (
                  <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {replyFileError}
                    </span>
                    <button onClick={() => setReplyFileError(null)} className="text-xs hover:opacity-75">✕</button>
                  </div>
                )}

                {/* Attached File Preview Chip */}
                {replyAttachment && (
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-white/10 border border-[var(--edge)] w-fit text-xs">
                    {replyAttachment.type.startsWith('image/') ? (
                      <img src={replyAttachment.url} alt="preview" className="w-8 h-8 rounded-lg object-cover" />
                    ) : (
                      <FileText className="w-5 h-5 text-[#F4C24A]" />
                    )}
                    <div>
                      <p className="font-bold text-[var(--ink)] truncate max-w-[200px]">{replyAttachment.name}</p>
                      <p className="text-[10px] text-[var(--muted)]">{formatFileSize(replyAttachment.size)} • Max 15MB</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReplyAttachment(null)}
                      className="p-1 rounded-full text-[var(--muted)] hover:text-red-500 transition-colors cursor-pointer"
                      title="Remove attachment"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Reply Form */}
                <form onSubmit={handleSendReply} className="flex items-center gap-2">
                  {/* Hidden file input supporting all types & images with 15MB limit */}
                  <input
                    type="file"
                    ref={replyFileInputRef}
                    onChange={(e) => handleFileChange(e, setReplyAttachment, setReplyFileError)}
                    className="hidden"
                    accept="image/*,.pdf,.doc,.docx,.txt,.csv,.xlsx,.xls,.zip"
                  />

                  {/* Attachment Button */}
                  <button
                    type="button"
                    onClick={() => replyFileInputRef.current?.click()}
                    className="p-2 rounded-xl border border-[var(--edge)] bg-white/60 dark:bg-white/5 text-[var(--muted)] hover:text-[var(--ink)] hover:border-[#F4C24A] transition-colors cursor-pointer shrink-0"
                    title="Upload file or image (Max 15 MB)"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  <input
                    type="text"
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder="Type an internal handover note or attach file (up to 15 MB)..."
                    className="flex-1 px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)] focus:outline-hidden focus:border-[#F4C24A]"
                  />

                  <Button
                    type="submit"
                    variant="brand"
                    size="sm"
                    icon={<Send className="w-3.5 h-3.5 stroke-[2.5]" />}
                  >
                    Reply
                  </Button>
                </form>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center text-[var(--muted)] space-y-2">
              <Mail className="w-10 h-10 opacity-30" />
              <p className="text-sm font-bold text-[var(--ink)]">Select a message</p>
              <p className="text-xs max-w-xs">
                Select an alert from the left panel to review expiry notices, PO tracking, and internal team remarks.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Compose Note Modal with File Attachment */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--edge)] pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#F4C24A]/15 text-[#F4C24A] flex items-center justify-center">
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">Compose Internal Note / Alert</h3>
                  <p className="text-[11px] text-[var(--muted)]">Broadcast to pharmacy staff terminal</p>
                </div>
              </div>
              <button
                onClick={() => setIsComposeOpen(false)}
                className="text-[var(--muted)] hover:text-[var(--ink)] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {composeFileError && (
              <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center justify-between">
                <span>{composeFileError}</span>
                <button onClick={() => setComposeFileError(null)} className="text-xs">✕</button>
              </div>
            )}

            <form onSubmit={handleCreateNote} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label htmlFor="field-inboxview-980" className="font-semibold text-[var(--ink)]">Alert / Note Subject</label>
                <input id="field-inboxview-980"
                  type="text"
                  value={newSubject}
                  onChange={e => setNewSubject(e.target.value)}
                  placeholder="e.g. Schedule H Verification Handover for Evening Shift"
                  required
                  className="w-full px-3.5 py-2 bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="field-inboxview-993" className="font-semibold text-[var(--ink)]">Category</label>
                  <select id="field-inboxview-993"
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2 bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                  >
                    <option value="Team Notes">Team Notes</option>
                    <option value="Stock & Expiry">Stock & Expiry</option>
                    <option value="Orders & Sales">Orders & Sales</option>
                    <option value="Suppliers">Suppliers</option>
                    <option value="System">System Notice</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="field-inboxview-1008" className="font-semibold text-[var(--ink)]">Priority</label>
                  <select id="field-inboxview-1008"
                    value={newPriority}
                    onChange={e => setNewPriority(e.target.value as any)}
                    className="w-full px-3.5 py-2 bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Info">Info</option>
                    <option value="Warning">Warning</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="field-inboxview-1023" className="font-semibold text-[var(--ink)]">Note Body & Operational Guidance</label>
                <textarea id="field-inboxview-1023"
                  rows={4}
                  value={newBody}
                  onChange={e => setNewBody(e.target.value)}
                  placeholder="Provide batch numbers, rack location, doctor references, or specific instructions for the team..."
                  required
                  className="w-full px-3.5 py-2 bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              {/* Attachment in Compose Modal */}
              <div className="space-y-1.5">
                <label htmlFor="field-inboxview-1036" className="font-semibold text-[var(--ink)] flex items-center justify-between">
                  <span>Attach File or Prescription Scan</span>
                  <span className="text-[10px] text-[var(--muted)]">All file types supported • Max 15 MB</span>
                </label>

                <input id="field-inboxview-1036"
                  type="file"
                  ref={composeFileInputRef}
                  onChange={(e) => handleFileChange(e, setComposeAttachment, setComposeFileError)}
                  className="hidden"
                  accept="image/*,.pdf,.doc,.docx,.txt,.csv,.xlsx,.xls,.zip"
                />

                {composeAttachment ? (
                  <div className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--edge)] bg-white/40 dark:bg-white/5">
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 text-[#F4C24A] shrink-0" />
                      <span className="truncate">{composeAttachment.name}</span>
                      <span className="text-[10px] text-[var(--muted)]">({formatFileSize(composeAttachment.size)})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setComposeAttachment(null)}
                      className="text-red-500 hover:text-red-600 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => composeFileInputRef.current?.click()}
                    className="w-full py-2.5 border border-dashed border-[var(--edge)] hover:border-[#F4C24A] rounded-xl text-[var(--muted)] hover:text-[var(--ink)] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Paperclip className="w-4 h-4" />
                    <span>Choose document, report, or image (Max 15 MB)</span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--edge)]">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsComposeOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="brand"
                  size="sm"
                  icon={<Send className="w-3.5 h-3.5 stroke-[2.5]" />}
                >
                  Post Note
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
