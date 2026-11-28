import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ShieldCheck,
  UserCheck,
  Plus,
  Check,
  Trash2,
  History,
  Sparkles,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { api } from '../../services/api.js';
import { User, AuditLog } from '../../types/index.js';
import { Modal } from '../common/Modal.js';
import { Button, SegmentTabs, SelectDropdown, Accordion, AccordionItemData } from '../common/index.js';

interface StaffViewProps {
  initialTab?: 'team' | 'staff' | 'hierarchy' | 'matrix' | 'audit';
}

interface PermissionDef {
  key: string;
  label: string;
  description: string;
  category: string;
}

const PERMISSION_DEFINITIONS: PermissionDef[] = [
  {
    key: 'orders',
    label: 'Create and edit orders',
    description: 'Process POS billing transactions, apply discounts, and generate official tax invoices',
    category: 'Sales & POS'
  },
  {
    key: 'pack',
    label: 'Pack and ship orders',
    description: 'Verify prescription drugs, assemble chronic care deliveries, and mark fulfillment',
    category: 'Fulfillment'
  },
  {
    key: 'stock',
    label: 'Adjust stock levels',
    description: 'Perform stock reconciliations, record physical audit discrepancies, and update counts',
    category: 'Inventory'
  },
  {
    key: 'products',
    label: 'Edit products and prices',
    description: 'Add new formulations, update MRP/cost pricing, change GST tax rates, and manage SKUs',
    category: 'Catalog'
  },
  {
    key: 'reports',
    label: 'See reports and revenue',
    description: 'Access P&L income statements, gross profit margins, and tender breakdown analytics',
    category: 'Financials'
  },
  {
    key: 'billing',
    label: 'Manage billing and the plan',
    description: 'Configure store profile, GSTIN tax credentials, payment gateways, and subscription tier',
    category: 'Store Admin'
  },
  {
    key: 'team',
    label: 'Invite and remove people',
    description: 'Manage staff accounts, assign granular role boundaries, and review access logs',
    category: 'Security'
  }
];

const DEFAULT_ROLE_MATRIX: Record<string, Record<string, boolean>> = {
  Manager: {
    orders: false,
    pack: true,
    stock: true,
    products: true,
    reports: true,
    billing: false,
    team: false
  },
  Pharmacist: {
    orders: false,
    pack: true,
    stock: true,
    products: false,
    reports: false,
    billing: false,
    team: false
  },
  Cashier: {
    orders: true,
    pack: false,
    stock: false,
    products: false,
    reports: false,
    billing: false,
    team: false
  },
  'Inventory Manager': {
    orders: false,
    pack: true,
    stock: true,
    products: false,
    reports: false,
    billing: false,
    team: false
  },
  Viewer: {
    orders: false,
    pack: false,
    stock: false,
    products: false,
    reports: true,
    billing: false,
    team: false
  }
};

interface RoleCriteria {
  role: string;
  badge: string;
  description: string;
  canDo: string[];
  cannotDo: string[];
}

const ROLE_CRITERIA_LIST: RoleCriteria[] = [
  {
    role: 'Store Owner & Super Admin',
    badge: 'Executive Root',
    description: 'Sovereign administrative and operational authority across all stores, accounts, taxes, and personnel.',
    canDo: [
      'Full unrestricted access to all POS billing, inventory, and supplier channels',
      'Authorize high-value inventory write-offs and statutory tax filing reports',
      'Invite, promote, reassign roles, or terminate staff accounts',
      'Modify system configurations, drug licensing numbers, and GST brackets',
      'Inspect immutable cryptographic security audit trails and override locks'
    ],
    cannotDo: [
      'No system restrictions (unrestricted root privileges)'
    ]
  },
  {
    role: 'Store Manager',
    badge: 'Operations Lead',
    description: 'Direct operational supervision over counter shifts, stock intake, returns, and daily financial closing.',
    canDo: [
      'Supervise counter cashiers and approve extra customer cart discounts (>10%)',
      'Authorize customer medicine returns, refunds, and restock dispositions',
      'Approve supplier purchase orders (POs) and inventory receipt shipments',
      'View daily revenue, payment tender splits, and shift summary reports'
    ],
    cannotDo: [
      'Cannot delete or truncate immutable security audit logs',
      'Cannot alter core company tax identification or delete store owner accounts',
      'Cannot reconfigure statutory GST slab tax rates'
    ]
  },
  {
    role: 'Pharmacist (B.Pharm / D.Pharm)',
    badge: 'Clinical Authority',
    description: 'Licensed clinical supervision, prescription verification, drug interactions, and batch expiry stewardship.',
    canDo: [
      'Clinical verification of Schedule H, H1, and X prescription medications',
      'FEFO batch allocation and quarantine for expired formulations (30/60/90 days)',
      'Record patient clinical notes and dosage frequency advisories',
      'Inspect medication composition, generic equivalents, and therapeutic classes'
    ],
    cannotDo: [
      'Cannot view executive P&L income statements or gross profit margins',
      'Cannot modify employee payroll credentials or alter staff roles',
      'Cannot reconfigure payment gateways or bank account settings'
    ]
  },
  {
    role: 'Cashier',
    badge: 'Front-Desk Counter',
    description: 'High-speed customer checkout, multi-tender transactions, barcode scanning, and invoice printing.',
    canDo: [
      'Create and process POS counter sales with barcode scanning',
      'Accept multi-tender payments: Cash change calculator, UPI QR, and Card',
      'Reprint official duplicate tax invoices and customer cash memos',
      'Register new walk-in pharmacy customers and enroll in loyalty program'
    ],
    cannotDo: [
      'Cannot alter product MRP or cost price margins',
      'Cannot adjust physical inventory batch stock counts',
      'Cannot issue unverified cash refunds without manager override',
      'Cannot view overall business analytics or supplier purchase costs'
    ]
  },
  {
    role: 'Inventory Manager (Packer)',
    badge: 'Logistics & Stock',
    description: 'Warehouse goods receipt, supplier purchase order tracking, batch intake, and physical shelf audits.',
    canDo: [
      'Receive supplier stock deliveries against approved Purchase Orders',
      'Log new batch intake with manufacturing dates, expiry dates, and lot numbers',
      'Perform periodic cycle counts and record inventory audit corrections',
      'Assemble and pack recurring chronic prescription refill delivery boxes'
    ],
    cannotDo: [
      'Cannot conduct point-of-sale customer retail billing',
      'Cannot modify selling prices or alter customer discount coupons',
      'Cannot view store net revenue or executive financial yields'
    ]
  },
  {
    role: 'Viewer (Compliance Auditor)',
    badge: 'Read-Only Audit',
    description: 'Read-only observer role for external statutory accountants, drug inspectors, and corporate auditors.',
    canDo: [
      'Inspect stock availability, batch codes, and shelf thresholds',
      'Review historical sales invoices and printable cash memos',
      'Examine complete tamper-evident compliance audit trail records',
      'Export statutory sales tax statements for GST filing reconciliation'
    ],
    cannotDo: [
      'Cannot execute sales checkout or create customer bills',
      'Cannot adjust inventory quantities or receive stock batches',
      'Cannot add, modify, or remove staff accounts',
      'Cannot alter store configuration or pricing rules'
    ]
  }
];

const AVATAR_COLORS = [
  '#f1c7a3',
  '#c9e4d4',
  '#cdd9f3',
  '#f4dcb2',
  '#e3d2f1',
  '#c4e6ea',
  '#ffd6d6',
  '#d5e8d4'
];

const getAvatarColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const getInitials = (name: string) => {
  return name
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

export const StaffView: React.FC<StaffViewProps> = ({ initialTab = 'team' }) => {
  const getNormalizedTab = (tab?: string): 'team' | 'hierarchy' | 'audit' => {
    if (tab === 'audit') return 'audit';
    if (tab === 'hierarchy' || tab === 'matrix') return 'hierarchy';
    return 'team';
  };

  const [activeTab, setActiveTab] = useState<'team' | 'hierarchy' | 'audit'>(getNormalizedTab(initialTab));
  const [staff, setStaff] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');
  
  // Custom per-user permission overrides: userId -> { permKey: boolean }
  const [userPermissions, setUserPermissions] = useState<Record<string, Record<string, boolean>>>({});
  // Role Matrix for global role definitions
  const [roleMatrix, setRoleMatrix] = useState<Record<string, Record<string, boolean>>>(DEFAULT_ROLE_MATRIX);
  // Role criteria accordion expanded state (using common Accordion module)
  const [expandedRoleIds, setExpandedRoleIds] = useState<string[]>([
    'Store Owner & Super Admin',
    'Store Manager'
  ]);

  const expandAllRoles = () => {
    setExpandedRoleIds(ROLE_CRITERIA_LIST.map(r => r.role));
  };

  const collapseAllRoles = () => {
    setExpandedRoleIds([]);
  };

  const [, setLoading] = useState(true);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const hasAnimatedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<string>('Pharmacist');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setActiveTab(getNormalizedTab(initialTab));
  }, [initialTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [staffRes, auditRes] = await Promise.all([
        api.getStaff(),
        api.getAuditLogs()
      ]);
      const validStaff = (staffRes || []).filter(u => u.role !== ('Customer' as any));
      setStaff(validStaff);
      setAuditLogs(auditRes?.data || []);

      // Default select the first member if none selected
      if (validStaff.length > 0 && !selectedStaffId) {
        setSelectedStaffId(validStaff[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  // Filter out any customer accounts
  const staffMembers = staff.filter(m => m.role !== ('Customer' as any));
  const selectedMember = staffMembers.find(m => m.id === selectedStaffId) || staffMembers[0];

  // GSAP 3-stage Entrance
  useEffect(() => {
    if (containerRef.current && staffMembers.length > 0 && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const cards = containerRef.current.querySelectorAll('.wharf-card');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 16, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' }
        );
      }
    }
  }, [staffMembers]);

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    try {
      setSubmitting(true);
      await api.createStaff({ name, email, role, phone });
      setIsInviteOpen(false);
      setName('');
      setEmail('');
      setPhone('');
      setRole('Pharmacist');
      await loadData();
    } catch (err) {
      console.error('Failed to invite teammate:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    try {
      // Optimistic update
      setStaff(prev => prev.map(m => (m.id === memberId ? { ...m, role: newRole as any } : m)));
      await api.updateStaff(memberId, { role: newRole });
    } catch (err) {
      console.error('Failed to update role:', err);
      void loadData();
    }
  };

  const handleDeleteStaff = async (memberId: string, memberName: string) => {
    if (window.confirm(`Are you sure you want to remove ${memberName} from your team?`)) {
      try {
        setStaff(prev => prev.filter(m => m.id !== memberId));
        if (selectedStaffId === memberId) {
          const remaining = staffMembers.filter(m => m.id !== memberId);
          if (remaining.length > 0) setSelectedStaffId(remaining[0].id);
        }
        await api.deleteStaff(memberId);
      } catch (err) {
        console.error('Failed to remove teammate:', err);
        void loadData();
      }
    }
  };

  // Check if a permission is enabled for a given member
  const isPermissionEnabledForMember = (member: User, permKey: string): boolean => {
    if (member.role === 'Store Owner' || member.role === ('Super Admin' as any)) {
      return true;
    }
    // Check specific user override if set
    if (userPermissions[member.id] && userPermissions[member.id][permKey] !== undefined) {
      return userPermissions[member.id][permKey];
    }
    // Fall back to role default
    const normalizedRole = member.role === 'Inventory Manager' ? 'Inventory Manager' : member.role;
    return roleMatrix[normalizedRole]?.[permKey] ?? false;
  };

  const handleToggleMemberPermission = (member: User, permKey: string) => {
    if (member.role === 'Store Owner' || member.role === ('Super Admin' as any)) {
      return; // Owners have locked master permissions
    }

    const currentVal = isPermissionEnabledForMember(member, permKey);
    setUserPermissions(prev => ({
      ...prev,
      [member.id]: {
        ...(prev[member.id] || {}),
        [permKey]: !currentVal
      }
    }));
  };

  const handleToggleRoleMatrixPermission = (roleName: string, permKey: string) => {
    setRoleMatrix(prev => ({
      ...prev,
      [roleName]: {
        ...prev[roleName],
        [permKey]: !prev[roleName]?.[permKey]
      }
    }));
  };

  const maxSeats = Math.max(8, staffMembers.length + 2);

  const roleCriteriaAccordionItems: AccordionItemData[] = ROLE_CRITERIA_LIST.map((item, idx) => {
    const assignedCount = staffMembers.filter(m =>
      m.role.toLowerCase().includes(item.role.split(' ')[0].toLowerCase())
    ).length;

    return {
      id: item.role,
      title: item.role,
      subtitle: item.description,
      badge: (
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/5 dark:bg-white/10 text-[var(--muted)] font-mono">
            {item.badge}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F4C24A]/10 text-[#F4C24A] font-mono">
            {assignedCount} {assignedCount === 1 ? 'member' : 'members'}
          </span>
        </div>
      ),
      icon: (
        <span className="w-8 h-8 rounded-full bg-[#F4C24A]/15 text-[#F4C24A] font-mono text-xs font-bold flex items-center justify-center shrink-0 border border-[#F4C24A]/30">
          T{idx + 1}
        </span>
      ),
      content: (
        <div className="space-y-4 pt-1">
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
            {item.description}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {/* What They CAN Do */}
            <div className="p-4 rounded-2xl bg-[#10B981]/5 border border-[#10B981]/20 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#10B981] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>What they can do</span>
              </p>
              <ul className="space-y-2 pl-0.5">
                {item.canDo.map((c, i) => (
                  <li key={i} className="text-xs text-[var(--ink)] flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span className="leading-relaxed">{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* What They CANNOT Do */}
            <div className="p-4 rounded-2xl bg-[#EF4444]/5 border border-[#EF4444]/20 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#EF4444] flex items-center gap-1.5">
                <XCircle className="w-4 h-4" />
                <span>What they cannot do</span>
              </p>
              <ul className="space-y-2 pl-0.5">
                {item.cannotDo.map((c, i) => (
                  <li key={i} className="text-xs text-[var(--muted)] flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444] shrink-0 mt-1.5" />
                    <span className="leading-relaxed">{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )
    };
  });

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Title & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--edge)]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Bricolage_Grotesque'] tracking-tight text-[var(--ink)]">
            Team & roles
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
            Who has access, what each person can do, and role governance criteria.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="brand"
            icon={<Plus className="w-4 h-4 stroke-[2.5]" />}
            onClick={() => setIsInviteOpen(true)}
          >
            Invite teammate
          </Button>
        </div>
      </div>

      {/* Navigation Sub-Tabs using Master SegmentTabs */}
      <SegmentTabs
        tabs={[
          { key: 'team', label: 'Team & Roles', icon: <UserCheck className="w-3.5 h-3.5" />, badge: staffMembers.length },
          { key: 'hierarchy', label: 'Role Hierarchy & Criteria', icon: <ShieldCheck className="w-3.5 h-3.5" />, badge: ROLE_CRITERIA_LIST.length },
          { key: 'audit', label: 'Security Audit Trail', icon: <History className="w-3.5 h-3.5" />, badge: auditLogs.length }
        ]}
        activeTab={activeTab}
        onChange={t => setActiveTab(t as any)}
      />

      <div key={activeTab} className="tab-panel-translate">
      {/* ========================================================================= */}
      {/* TAB 1: Main Wharf 2-Column Team View (People + Selected Person's Access)   */}
      {/* ========================================================================= */}
      {activeTab === 'team' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: People Card */}
          <div className="lg:col-span-5 wharf-card p-5 sm:p-6 rounded-[24px] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--edge)]">
              <div>
                <h2 className="font-['Bricolage_Grotesque'] text-lg font-bold text-[var(--ink)]">
                  People
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  <span className="font-semibold text-[var(--ink)]">{staffMembers.length} of {maxSeats}</span> seats used • Click person to view permissions
                </p>
              </div>
            </div>

            {/* Members List */}
            <ul className="space-y-1.5 divide-y divide-[var(--edge)]/60">
              {staffMembers.map((member, idx) => {
                const isOwner = member.role === 'Store Owner' || member.role === ('Super Admin' as any);
                const isSelected = selectedMember?.id === member.id;
                const activityAgo = idx === 0 ? 'Active now' : idx === 1 ? 'Active now' : idx === 2 ? 'Active 1 h ago' : idx === 3 ? 'Active 1 d ago' : idx === 4 ? 'Active 2 d ago' : 'Active 8 d ago';

                return (
                  <li
                    key={member.id}
                    onClick={() => setSelectedStaffId(member.id)}
                    className={`pt-2.5 first:pt-0 flex items-center justify-between gap-3 p-2.5 rounded-2xl cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-black/8 dark:bg-white/10 ring-1 ring-[#F4C24A]/50 shadow-xs'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {/* Avatar with Initials & Pastel Color */}
                      <span
                        className="w-[38px] h-[38px] rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none text-[#1F1F24] shadow-2xs relative"
                        style={{ backgroundColor: getAvatarColor(member.name) }}
                        aria-hidden="true"
                      >
                        {getInitials(member.name)}
                        {isSelected && (
                          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#F4C24A] border-2 border-[var(--card)]" />
                        )}
                      </span>

                      {/* Name & Email */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-xs sm:text-sm text-[var(--ink)] truncate leading-snug">
                            {member.name}
                          </p>
                          {isSelected && (
                            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-[#F4C24A]/20 text-[#F4C24A] shrink-0">
                              Selected
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[var(--muted)] truncate">
                          {member.email}
                        </p>
                      </div>
                    </div>

                    {/* Role & Actions Controls */}
                    <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); } }} className="flex items-center gap-3 shrink-0" onClick={e => e.stopPropagation()}>
                      <div className="w-[105px] flex items-center justify-end shrink-0">
                        {isOwner ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 bg-[#F4C24A]/15 text-[#F4C24A] border border-[#F4C24A]/30 shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#F4C24A]" />
                            Owner
                          </span>
                        ) : (
                          <div className="w-full">
                            <SelectDropdown
                              size="xs"
                              align="right"
                              value={member.role}
                              onChange={newRole => handleRoleChange(member.id, newRole)}
                              options={[
                                { value: 'Manager', label: 'Manager' },
                                { value: 'Pharmacist', label: 'Pharmacist' },
                                { value: 'Cashier', label: 'Cashier' },
                                { value: 'Inventory Manager', label: 'Packer' },
                                { value: 'Viewer', label: 'Viewer' }
                              ]}
                            />
                          </div>
                        )}
                      </div>

                      <div className="w-[85px] sm:w-[95px] text-right shrink-0 hidden sm:block">
                        <span className="text-[11px] text-[var(--muted)] whitespace-nowrap">
                          {activityAgo}
                        </span>
                      </div>

                      <div className="w-7 flex items-center justify-center shrink-0">
                        {!isOwner ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteStaff(member.id, member.name)}
                            className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                            title={`Remove ${member.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right Column: Selected Person's Permission Records Card */}
          <div className="lg:col-span-7 wharf-card p-5 sm:p-6 rounded-[24px] space-y-5 overflow-hidden">
            {selectedMember ? (
              <>
                {/* Person Header Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--edge)]">
                  <div className="flex items-center gap-3.5">
                    <span
                      className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 select-none text-[#1F1F24] shadow-sm"
                      style={{ backgroundColor: getAvatarColor(selectedMember.name) }}
                    >
                      {getInitials(selectedMember.name)}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-['Bricolage_Grotesque'] text-lg font-bold text-[var(--ink)]">
                          {selectedMember.name}
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F4C24A]/15 text-[#F4C24A] border border-[#F4C24A]/30">
                          {selectedMember.role}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--muted)] mt-0.5">
                        {selectedMember.email} • {selectedMember.phone || 'No phone recorded'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--muted)]">
                      {selectedMember.role === 'Store Owner' || selectedMember.role === ('Super Admin' as any)
                        ? 'Master Authority'
                        : 'Configurable Access'}
                    </span>
                  </div>
                </div>

                {/* Owner Unrestricted Alert Banner if Owner */}
                {(selectedMember.role === 'Store Owner' || selectedMember.role === ('Super Admin' as any)) && (
                  <div className="p-3.5 rounded-2xl bg-[#F4C24A]/10 border border-[#F4C24A]/25 flex items-start gap-3 text-xs">
                    <Sparkles className="w-4 h-4 text-[#F4C24A] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[var(--ink)]">Full Sovereign Privileges (Owner)</p>
                      <p className="text-[11px] text-[var(--muted)] mt-0.5">
                        As a Store Owner, this account possesses permanent master authority across all financial registers, statutory filing disclosures, drug catalogues, and audit ledgers. Permissions cannot be restricted.
                      </p>
                    </div>
                  </div>
                )}

                {/* Permissions List for Selected Person */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--muted)] px-3 pb-1 border-b border-[var(--edge)]/40">
                    <span>Permission Scope & Description</span>
                    <span>Access Granted</span>
                  </div>

                  <div className="divide-y divide-[var(--edge)]/50">
                    {PERMISSION_DEFINITIONS.map(perm => {
                      const isOwner = selectedMember.role === 'Store Owner' || selectedMember.role === ('Super Admin' as any);
                      const isEnabled = isPermissionEnabledForMember(selectedMember, perm.key);

                      return (
                        <div
                          key={perm.key}
                          className="py-3 px-3 flex items-center justify-between gap-4 hover:bg-black/5 dark:hover:bg-white/5 rounded-2xl transition-colors"
                        >
                          <div className="min-w-0 flex-1 pr-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs sm:text-sm text-[var(--ink)]">
                                {perm.label}
                              </span>
                              <span className="px-1.5 py-0.2 rounded-md text-[9px] font-mono uppercase bg-black/5 dark:bg-white/5 text-[var(--muted)] border border-[var(--edge)]/60">
                                {perm.category}
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--muted)] mt-0.5 leading-relaxed">
                              {perm.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {isOwner ? (
                              <div
                                className="w-[22px] h-[22px] rounded-full bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center shadow-xs"
                                title="Always allowed for Owner"
                              >
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className={`text-[11px] font-bold ${isEnabled ? 'text-[#10B981]' : 'text-[var(--muted)]'}`}>
                                  {isEnabled ? 'Allowed' : 'Restricted'}
                                </span>
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={isEnabled}
                                  onClick={() => handleToggleMemberPermission(selectedMember, perm.key)}
                                  className={`relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-hidden ${
                                    isEnabled
                                      ? 'bg-[#1F1F24] dark:bg-[#F1F0EA]'
                                      : 'bg-black/15 dark:bg-white/15 hover:bg-black/25 dark:hover:bg-white/25'
                                  }`}
                                >
                                  <span
                                    className={`pointer-events-none inline-block h-[18px] w-[18px] transform rounded-full shadow-sm transition duration-200 ease-in-out my-auto ${
                                      isEnabled
                                        ? 'translate-x-[17px] bg-white dark:bg-[#1F1F24]'
                                        : 'translate-x-[2px] bg-white/80 dark:bg-white/50'
                                    }`}
                                  />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-12 text-center text-[var(--muted)]">
                <UserCheck className="w-10 h-10 mx-auto mb-2 opacity-30 text-[#F4C24A]" />
                <p className="font-bold text-[var(--ink)]">Select a team member</p>
                <p className="text-xs mt-1">Click any person from the People list to view and configure their individual permissions.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: Role Hierarchy & Access Criteria Tab                               */}
      {/* ========================================================================= */}
      {activeTab === 'hierarchy' && (
        <div className="space-y-6">
          {/* Header Explanation */}
          <div className="wharf-card p-5 sm:p-6 rounded-[24px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-['Bricolage_Grotesque'] text-lg font-bold text-[var(--ink)]">
                Role Hierarchy & Operating Criteria
              </h2>
              <p className="text-xs sm:text-sm text-[var(--muted)] mt-0.5">
                Defines explicit operational boundaries: what each role is authorized to perform versus what is strictly restricted.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#F4C24A]/15 text-[#F4C24A] border border-[#F4C24A]/30 self-start sm:self-auto">
              RBAC GOVERNANCE V2
            </span>
          </div>

          {/* Section 1: Full Comparative Role Matrix Table Card */}
          <div className="wharf-card p-5 sm:p-6 rounded-[24px] space-y-4 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--edge)]">
              <div>
                <h3 className="font-['Bricolage_Grotesque'] text-lg font-bold text-[var(--ink)]">
                  Role-Wide Permission Presets Matrix
                </h3>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Default access boundaries applied automatically when a teammate is assigned to a role
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--edge)] text-[var(--muted)] font-semibold">
                    <th className="py-2.5 px-3 text-left">Permission Name</th>
                    <th className="py-2.5 px-2.5 text-center">Owner</th>
                    <th className="py-2.5 px-2.5 text-center">Manager</th>
                    <th className="py-2.5 px-2.5 text-center">Pharmacist</th>
                    <th className="py-2.5 px-2.5 text-center">Cashier</th>
                    <th className="py-2.5 px-2.5 text-center">Packer</th>
                    <th className="py-2.5 px-2.5 text-center">Viewer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--edge)]/50">
                  {PERMISSION_DEFINITIONS.map(perm => (
                    <tr key={perm.key} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3 px-3 font-semibold text-[var(--ink)] text-xs">
                        <div>
                          <span>{perm.label}</span>
                          <span className="text-[10px] text-[var(--muted)] block font-normal mt-0.5">{perm.description}</span>
                        </div>
                      </td>

                      {/* Owner locked checkmark */}
                      <td className="py-3 px-2.5 text-center">
                        <div
                          className="w-[22px] h-[22px] rounded-full bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center mx-auto shadow-xs"
                          title="Always allowed for Owner"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      </td>

                      {/* Manager Switch */}
                      <td className="py-3 px-2.5 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={roleMatrix.Manager?.[perm.key] ?? false}
                          onClick={() => handleToggleRoleMatrixPermission('Manager', perm.key)}
                          className={`relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-hidden ${
                            roleMatrix.Manager?.[perm.key]
                              ? 'bg-[#1F1F24] dark:bg-[#F1F0EA]'
                              : 'bg-black/15 dark:bg-white/15 hover:bg-black/25 dark:hover:bg-white/25'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-[18px] w-[18px] transform rounded-full shadow-sm transition duration-200 ease-in-out my-auto ${
                              roleMatrix.Manager?.[perm.key]
                                ? 'translate-x-[17px] bg-white dark:bg-[#1F1F24]'
                                : 'translate-x-[2px] bg-white/80 dark:bg-white/50'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Pharmacist Switch */}
                      <td className="py-3 px-2.5 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={roleMatrix.Pharmacist?.[perm.key] ?? false}
                          onClick={() => handleToggleRoleMatrixPermission('Pharmacist', perm.key)}
                          className={`relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-hidden ${
                            roleMatrix.Pharmacist?.[perm.key]
                              ? 'bg-[#1F1F24] dark:bg-[#F1F0EA]'
                              : 'bg-black/15 dark:bg-white/15 hover:bg-black/25 dark:hover:bg-white/25'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-[18px] w-[18px] transform rounded-full shadow-sm transition duration-200 ease-in-out my-auto ${
                              roleMatrix.Pharmacist?.[perm.key]
                                ? 'translate-x-[17px] bg-white dark:bg-[#1F1F24]'
                                : 'translate-x-[2px] bg-white/80 dark:bg-white/50'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Cashier Switch */}
                      <td className="py-3 px-2.5 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={roleMatrix.Cashier?.[perm.key] ?? false}
                          onClick={() => handleToggleRoleMatrixPermission('Cashier', perm.key)}
                          className={`relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-hidden ${
                            roleMatrix.Cashier?.[perm.key]
                              ? 'bg-[#1F1F24] dark:bg-[#F1F0EA]'
                              : 'bg-black/15 dark:bg-white/15 hover:bg-black/25 dark:hover:bg-white/25'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-[18px] w-[18px] transform rounded-full shadow-sm transition duration-200 ease-in-out my-auto ${
                              roleMatrix.Cashier?.[perm.key]
                                ? 'translate-x-[17px] bg-white dark:bg-[#1F1F24]'
                                : 'translate-x-[2px] bg-white/80 dark:bg-white/50'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Packer / Inventory Manager Switch */}
                      <td className="py-3 px-2.5 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={roleMatrix['Inventory Manager']?.[perm.key] ?? false}
                          onClick={() => handleToggleRoleMatrixPermission('Inventory Manager', perm.key)}
                          className={`relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-hidden ${
                            roleMatrix['Inventory Manager']?.[perm.key]
                              ? 'bg-[#1F1F24] dark:bg-[#F1F0EA]'
                              : 'bg-black/15 dark:bg-white/15 hover:bg-black/25 dark:hover:bg-white/25'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-[18px] w-[18px] transform rounded-full shadow-sm transition duration-200 ease-in-out my-auto ${
                              roleMatrix['Inventory Manager']?.[perm.key]
                                ? 'translate-x-[17px] bg-white dark:bg-[#1F1F24]'
                                : 'translate-x-[2px] bg-white/80 dark:bg-white/50'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Viewer Switch */}
                      <td className="py-3 px-2.5 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={roleMatrix.Viewer?.[perm.key] ?? false}
                          onClick={() => handleToggleRoleMatrixPermission('Viewer', perm.key)}
                          className={`relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-hidden ${
                            roleMatrix.Viewer?.[perm.key]
                              ? 'bg-[#1F1F24] dark:bg-[#F1F0EA]'
                              : 'bg-black/15 dark:bg-white/15 hover:bg-black/25 dark:hover:bg-white/25'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-[18px] w-[18px] transform rounded-full shadow-sm transition duration-200 ease-in-out my-auto ${
                              roleMatrix.Viewer?.[perm.key]
                                ? 'translate-x-[17px] bg-white dark:bg-[#1F1F24]'
                                : 'translate-x-[2px] bg-white/80 dark:bg-white/50'
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Role Operating Criteria Accordion (Placed Below Matrix) */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
              <div>
                <h3 className="font-['Bricolage_Grotesque'] text-lg font-bold text-[var(--ink)]">
                  Role Operating Criteria & Authority Boundaries
                </h3>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Click on any role to inspect or collapse what actions they can perform versus strict system prohibitions
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={expandAllRoles}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--ink)] transition-colors cursor-pointer"
                >
                  Expand all
                </button>
                <button
                  type="button"
                  onClick={collapseAllRoles}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                >
                  Collapse all
                </button>
              </div>
            </div>

            {/* Master Common Accordion Component (Role Criteria Cards) */}
            <Accordion
              items={roleCriteriaAccordionItems}
              variant="card"
              allowMultiple={true}
              expandedIds={expandedRoleIds}
              onChange={setExpandedRoleIds}
            />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: Security Audit Trail Tab                                           */}
      {/* ========================================================================= */}
      {activeTab === 'audit' && (
        <div className="wharf-card rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-md p-5 sm:p-6 space-y-4 overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--edge)]">
            <div>
              <h3 className="text-base font-bold font-['Bricolage_Grotesque'] text-[var(--ink)]">
                Mandatory Security & Operational Audit Trail
              </h3>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Immutable, append-only security ledger tracking all mutations, logins, price updates, and overrides
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20">
              TAMPER-EVIDENT ACTIVE
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--edge)] bg-white/30 dark:bg-white/5 text-[var(--muted)] font-semibold">
                  <th className="py-3 px-3">Timestamp (UTC+5:30)</th>
                  <th className="py-3 px-3">Action Event</th>
                  <th className="py-3 px-3">Actor / Staff User</th>
                  <th className="py-3 px-3">Resource Target</th>
                  <th className="py-3 px-3">Audit Details</th>
                  <th className="py-3 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--edge)]">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[var(--muted)]">
                      No security audit events recorded.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map(log => (
                    <tr key={log.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3 px-3 font-mono text-[11px] text-[var(--muted)]">
                        {new Date(log.timestamp).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-[var(--ink)] font-mono text-[11px]">
                          {log.eventType}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-[#7866F5] dark:text-[#A99CFB]">
                          {log.actorName} {log.actorRole ? `(${log.actorRole})` : ''}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[var(--muted)] font-mono text-[11px]">
                        {log.entityType || log.ipAddress || 'SYSTEM'}
                      </td>
                      <td className="py-3 px-3 text-[var(--muted)] max-w-xs truncate" title={log.details}>
                        {log.details}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            log.severity === 'info'
                              ? 'bg-[#10B981]/15 text-[#10B981]'
                              : log.severity === 'warning'
                              ? 'bg-amber-500/15 text-amber-500'
                              : 'bg-[#EF4444]/15 text-[#EF4444]'
                          }`}
                        >
                          {log.severity.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      </div>

      {/* Invite Teammate Modal */}
      <Modal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        title="Invite Teammate"
        subtitle="Add a new pharmacist, cashier, or manager to your supermart team"
        maxWidth="md"
      >
        <form onSubmit={handleInviteSubmit} className="space-y-4">
          <div className="modal-stagger">
            <label htmlFor="field-staffview-1119" className="block text-xs font-bold mb-1 text-[var(--ink)]">
              Full Name *
            </label>
            <input id="field-staffview-1119"
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="w-full px-3.5 py-2 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#F4C24A]"
            />
          </div>

          <div className="modal-stagger">
            <label htmlFor="field-staffview-1133" className="block text-xs font-bold mb-1 text-[var(--ink)]">
              Work Email *
            </label>
            <input id="field-staffview-1133"
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="rahul@mediseba.com"
              className="w-full px-3.5 py-2 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#F4C24A]"
            />
          </div>

          <div className="modal-stagger">
            <span className="block text-xs font-bold mb-1 text-[var(--ink)]">
              Assigned Role *
            </span>
            <SelectDropdown
              className="w-full"
              align="left"
              value={role}
              onChange={val => setRole(val)}
              options={[
                { value: 'Manager', label: 'Manager' },
                { value: 'Pharmacist', label: 'Pharmacist' },
                { value: 'Cashier', label: 'Cashier' },
                { value: 'Inventory Manager', label: 'Packer' },
                { value: 'Viewer', label: 'Viewer' }
              ]}
            />
          </div>

          <div className="modal-stagger">
            <label htmlFor="field-staffview-1166" className="block text-xs font-bold mb-1 text-[var(--ink)]">
              Contact Phone (Optional)
            </label>
            <input id="field-staffview-1166"
              type="text"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+91 98200 00000"
              className="w-full px-3.5 py-2 text-xs font-mono bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)]/60 focus:outline-hidden focus:border-[#F4C24A]"
            />
          </div>

          <div className="pt-3 border-t border-[var(--edge)] flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsInviteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="brand"
              loading={submitting}
            >
              Send Invite
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
