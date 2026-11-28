import React, { useState } from 'react';
import {
  Mail,
  Phone,
  Shield,
  Building,
  CheckCircle2,
  Lock,
  LogOut,
  Edit3,
  Save,
  AlertTriangle,
  FileText,
  BadgeCheck,
  Laptop,
  Tablet,
  Check,
  QrCode,
  Copy,
  X,
  ShieldCheck,
  Loader2,
  Info
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { Button } from '../common/Button.js';
import { SegmentTabs } from '../common/SegmentTabs.js';
import { api } from '../../services/api.js';
import { validatePasswordStrength } from '../../utils/passwordPolicy.js';

interface ProfileViewProps {
  onLogout?: () => void;
  onNavigateTab?: (tab: any) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ onLogout }) => {
  const { user, updateUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'personal' | 'license' | 'security' | 'preferences'>('personal');
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Form states initialized with user data
  const [name, setName] = useState(user?.name || 'Dr. Enzo Fernandez');
  const [email, setEmail] = useState(user?.email || 'drenzo@mediseba.com');
  const [phone, setPhone] = useState(user?.phone || '+91 98200 11111');
  const [emergencyContact, setEmergencyContact] = useState(user?.emergencyContact || '+91 98200 99999');
  const [branchName, setBranchName] = useState(user?.branchName || 'Mediseba Flagship — Mumbai Central');
  const [address, setAddress] = useState(user?.address || 'Flat 402, Sea Green Heights, Worli Sea Face, Mumbai 400018');
  const [bio, setBio] = useState(user?.bio || 'Registered Chief Pharmacist & Store Owner with 14+ years of clinical pharmaceutical dispensing experience.');
  const [licenseNumber] = useState(user?.licenseNumber || 'PCI-MH-2018-8841');

  // Security Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Preferences
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [autoPrintReceipts, setAutoPrintReceipts] = useState(true);
  const [smsReceipts, setSmsReceipts] = useState(true);
  const [dailyEodReport, setDailyEodReport] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(user?.twoFactorEnabled ?? false);

  // 2FA Interactive Setup Modal States
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [qrCodeData, setQrCodeData] = useState<string | null>(null);
  const [secretKey, setSecretKey] = useState<string>('');
  const [otpCode, setOtpCode] = useState('');
  const [totpLoading, setTotpLoading] = useState(false);
  const [totpError, setTotpError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  // 2FA Verification Modal for Changing Password
  const [show2FAVerifyModal, setShow2FAVerifyModal] = useState(false);
  const [authOtpCode, setAuthOtpCode] = useState('');
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);

  const passwordValidation = validatePasswordStrength(newPassword);

  // Active Sessions
  const [sessions, setSessions] = useState([
    { id: 'sess-1', device: 'Chrome on Windows 11 (Current Terminal)', location: 'Mumbai, India', ip: '103.21.54.90', current: true, time: 'Active now' },
    { id: 'sess-2', device: 'Safari on iPad Pro (POS Terminal 2)', location: 'Mumbai Central Counter', ip: '192.168.1.104', current: false, time: '2 hours ago' },
    { id: 'sess-3', device: 'Mediseba Mobile App (Pixel 8)', location: 'Mumbai, India', ip: '103.21.54.91', current: false, time: 'Yesterday at 8:45 PM' }
  ]);

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      name,
      email,
      phone,
      emergencyContact,
      branchName,
      address,
      bio,
      licenseNumber,
      twoFactorEnabled
    });

    setIsEditing(false);
    setSaveSuccess('Profile and professional credentials saved successfully.');
    setTimeout(() => setSaveSuccess(null), 3500);
  };

  const handleChangePassword = async (e?: React.FormEvent, customOtp?: string) => {
    if (e) e.preventDefault();
    setPasswordMsg(null);
    setOtpError(null);

    if (!currentPassword) {
      setPasswordMsg({ type: 'error', text: 'Current password is required before setting a new password.' });
      return;
    }

    // Validate password policy: at least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special symbol
    const validation = validatePasswordStrength(newPassword);
    if (!validation.isValid) {
      setPasswordMsg({ type: 'error', text: validation.message || 'Password does not meet required security criteria.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setIsChangingPassword(true);
    setOtpVerifying(true);
    try {
      const res = await api.changePassword({
        email: user?.email,
        currentPassword,
        newPassword,
        otp: customOtp || authOtpCode
      });

      if (res?.requires2FA) {
        setShow2FAVerifyModal(true);
        setIsChangingPassword(false);
        setOtpVerifying(false);
        return;
      }

      setPasswordMsg({ type: 'success', text: res.message || 'Terminal security password updated and re-hashed successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShow2FAVerifyModal(false);
      setAuthOtpCode('');
      setTimeout(() => setPasswordMsg(null), 4000);
    } catch (err: any) {
      if (show2FAVerifyModal) {
        setOtpError(err.message || 'Invalid Authenticator OTP code. Please check your app.');
      } else {
        setPasswordMsg({ type: 'error', text: err.message || 'Failed to update password. Please check your current password.' });
      }
    } finally {
      setIsChangingPassword(false);
      setOtpVerifying(false);
    }
  };

  const handleInitiate2FASetup = async () => {
    setTotpLoading(true);
    setTotpError(null);
    setOtpCode('');
    try {
      const res = await api.setup2FA(user?.email);
      setQrCodeData(res.qrCode);
      setSecretKey(res.secret);
      setShow2FAModal(true);
    } catch (err: any) {
      setPasswordMsg({ type: 'error', text: err.message || 'Failed to initiate 2FA QR code generator.' });
    } finally {
      setTotpLoading(false);
    }
  };

  const handleVerifyAndEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.trim().length !== 6) {
      setTotpError('Please enter a valid 6-digit numeric OTP code.');
      return;
    }

    setTotpLoading(true);
    setTotpError(null);
    try {
      await api.enable2FA({
        email: user?.email,
        secret: secretKey,
        token: otpCode.trim()
      });
      setTwoFactorEnabled(true);
      updateUser({ twoFactorEnabled: true });
      setShow2FAModal(false);
      setSaveSuccess('Two-Factor Authentication (2FA) is now verified and active!');
      setTimeout(() => setSaveSuccess(null), 4000);
    } catch (err: any) {
      setTotpError(err.message || 'Invalid verification code. Please check your authenticator clock and try again.');
    } finally {
      setTotpLoading(false);
    }
  };

  const handleDisable2FA = async () => {
    if (!window.confirm('Are you sure you want to disable 2FA? Your terminal will only require email and password.')) {
      return;
    }
    setTotpLoading(true);
    try {
      await api.disable2FA(user?.email);
      setTwoFactorEnabled(false);
      updateUser({ twoFactorEnabled: false });
      setSaveSuccess('Two-Factor Authentication has been disabled.');
      setTimeout(() => setSaveSuccess(null), 3000);
    } catch (err: any) {
      setPasswordMsg({ type: 'error', text: err.message || 'Failed to disable 2FA.' });
    } finally {
      setTotpLoading(false);
    }
  };

  const handleCopySecret = () => {
    if (secretKey) {
      void navigator.clipboard.writeText(secretKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2500);
    }
  };

  const handleRevokeOtherSessions = () => {
    setSessions(prev => prev.filter(s => s.current));
    setSaveSuccess('All other terminal sessions revoked successfully.');
    setTimeout(() => setSaveSuccess(null), 3000);
  };

  const handleSignOut = () => {
    if (window.confirm('Are you sure you want to log out from this pharmacy terminal?')) {
      logout();
      if (onLogout) onLogout();
    }
  };

  const tabs = [
    { key: 'personal', label: 'Personal & Contact' },
    { key: 'license', label: 'License & Regulatory' },
    { key: 'security', label: 'Security & 2FA' },
    { key: 'preferences', label: 'System Preferences' },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner Profile Card */}
      <div className="rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] p-6 sm:p-8 backdrop-blur-md relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#F4C24A]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            {/* Avatar with status indicator */}
            <div className="relative">
              <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-[#F4C24A] text-[#1F1F24] font-extrabold flex items-center justify-center text-xl sm:text-2xl shadow-md shadow-[#F4C24A]/20">
                {name ? name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'EF'}
              </div>
              <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-[var(--card)]" title="Online & Active" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
                  {name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F4C24A] text-[#1F1F24]">
                  {user?.role || 'Store Owner'}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  Verified Practicing Pharmacist
                </span>
              </div>

              <p className="text-xs text-[var(--muted)] flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  {email}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" />
                  {phone}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  Reg #{licenseNumber}
                </span>
              </p>

              <p className="text-[11px] text-[var(--muted)] flex items-center gap-1.5 pt-0.5">
                <Building className="w-3.5 h-3.5 text-[#F4C24A]" />
                <span>{branchName}</span>
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 shrink-0 self-start md:self-center">
            <Button
              variant={isEditing ? 'brand' : 'secondary'}
              size="sm"
              icon={isEditing ? <Save className="w-4 h-4 stroke-[2.5]" /> : <Edit3 className="w-4 h-4" />}
              onClick={() => {
                if (isEditing) {
                  updateUser({ name, email, phone, emergencyContact, branchName, address, bio, licenseNumber });
                  setIsEditing(false);
                  setSaveSuccess('Profile details saved.');
                  setTimeout(() => setSaveSuccess(null), 3000);
                } else {
                  setIsEditing(true);
                }
              }}
            >
              {isEditing ? 'Save Changes' : 'Edit Profile'}
            </Button>

            <Button
              variant="destructive"
              size="sm"
              icon={<LogOut className="w-4 h-4" />}
              onClick={handleSignOut}
            >
              Sign Out
            </Button>
          </div>
        </div>

        {/* Operational Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[var(--edge)]">
          <div className="p-3 rounded-xl bg-white/40 dark:bg-white/5 border border-[var(--edge)]">
            <span className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider block">
              Invoices Dispensed
            </span>
            <span className="text-lg font-bold text-[var(--ink)] mt-0.5 block">
              4,820 Bills
            </span>
          </div>

          <div className="p-3 rounded-xl bg-white/40 dark:bg-white/5 border border-[var(--edge)]">
            <span className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider block">
              Schedule H Verified
            </span>
            <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
              1,240 Rx
            </span>
          </div>

          <div className="p-3 rounded-xl bg-white/40 dark:bg-white/5 border border-[var(--edge)]">
            <span className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider block">
              Audit Score
            </span>
            <span className="text-lg font-bold text-[var(--ink)] mt-0.5 block">
              99.8% Compliant
            </span>
          </div>

          <div className="p-3 rounded-xl bg-white/40 dark:bg-white/5 border border-[var(--edge)]">
            <span className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider block">
              Staff Tenure
            </span>
            <span className="text-lg font-bold text-[var(--ink)] mt-0.5 block">
              Since Jan 2025
            </span>
          </div>
        </div>
      </div>

      {/* Save Success Alert */}
      {saveSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* SegmentTabs Navigation */}
      <div className="flex items-center">
        <SegmentTabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={(key) => setActiveTab(key as any)}
          size="md"
        />
      </div>

      {/* TAB 1: Personal & Contact */}
      {activeTab === 'personal' && (
        <div className="rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] p-6 sm:p-8 backdrop-blur-md space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--edge)] pb-4">
            <div>
              <h2 className="text-base font-bold text-[var(--ink)]">
                Personal & Contact Information
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Official store contact info displayed on invoices and purchase order authorizations.
              </p>
            </div>
            {!isEditing && (
              <Button
                variant="secondary"
                size="sm"
                icon={<Edit3 className="w-3.5 h-3.5" />}
                onClick={() => setIsEditing(true)}
              >
                Modify
              </Button>
            )}
          </div>

          <form onSubmit={handleSaveChanges} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="field-profileview-426" className="text-xs font-semibold text-[var(--ink)]">Full Legal Name</label>
                <input id="field-profileview-426"
                  type="text"
                  value={name}
                  disabled={!isEditing}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] disabled:opacity-75 focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="field-profileview-437" className="text-xs font-semibold text-[var(--ink)]">Official Pharmacy Email</label>
                <input id="field-profileview-437"
                  type="email"
                  value={email}
                  disabled={!isEditing}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] disabled:opacity-75 focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="field-profileview-448" className="text-xs font-semibold text-[var(--ink)]">Primary Phone Number</label>
                <input id="field-profileview-448"
                  type="text"
                  value={phone}
                  disabled={!isEditing}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] disabled:opacity-75 focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="field-profileview-459" className="text-xs font-semibold text-[var(--ink)]">Emergency Contact Hotline</label>
                <input id="field-profileview-459"
                  type="text"
                  value={emergencyContact}
                  disabled={!isEditing}
                  onChange={e => setEmergencyContact(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] disabled:opacity-75 focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-profileview-471" className="text-xs font-semibold text-[var(--ink)]">Designated Store Branch</label>
              <input id="field-profileview-471"
                type="text"
                value={branchName}
                disabled={!isEditing}
                onChange={e => setBranchName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] disabled:opacity-75 focus:outline-hidden focus:border-[#F4C24A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-profileview-482" className="text-xs font-semibold text-[var(--ink)]">Residential / Clinic Address</label>
              <input id="field-profileview-482"
                type="text"
                value={address}
                disabled={!isEditing}
                onChange={e => setAddress(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] disabled:opacity-75 focus:outline-hidden focus:border-[#F4C24A]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-profileview-493" className="text-xs font-semibold text-[var(--ink)]">Professional Biography & Scope</label>
              <textarea id="field-profileview-493"
                rows={3}
                value={bio}
                disabled={!isEditing}
                onChange={e => setBio(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] disabled:opacity-75 focus:outline-hidden focus:border-[#F4C24A]"
              />
            </div>

            {isEditing && (
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="brand"
                  size="sm"
                  icon={<Check className="w-4 h-4 stroke-[2.5]" />}
                >
                  Save Profile Changes
                </Button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* TAB 2: License & Regulatory */}
      {activeTab === 'license' && (
        <div className="rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] p-6 sm:p-8 backdrop-blur-md space-y-6">
          <div className="border-b border-[var(--edge)] pb-4">
            <h2 className="text-base font-bold text-[var(--ink)]">
              Pharmacy Regulatory Licenses & CDSCO Filings
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Mandatory credentials required for Schedule H & Schedule X narcotics dispensing audits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-[var(--edge)] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#F4C24A]" />
                  <span className="text-xs font-bold text-[var(--ink)]">Pharmacist Registration</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  Active & Compliant
                </span>
              </div>
              <div className="space-y-1 text-xs">
                <p className="text-[var(--muted)]">License Number: <span className="font-mono font-bold text-[var(--ink)]">{licenseNumber}</span></p>
                <p className="text-[var(--muted)]">Issuing Authority: <span className="font-medium text-[var(--ink)]">Maharashtra State Pharmacy Council (MSPC)</span></p>
                <p className="text-[var(--muted)]">Renewal Validity: <span className="font-medium text-[var(--ink)]">31 Dec 2028</span></p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/40 dark:bg-white/5 border border-[var(--edge)] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#F4C24A]" />
                  <span className="text-xs font-bold text-[var(--ink)]">Narcotics & Schedule H Permit</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  Granted
                </span>
              </div>
              <div className="space-y-1 text-xs">
                <p className="text-[var(--muted)]">Permit ID: <span className="font-mono font-bold text-[var(--ink)]">CDSCO-FD-2024-9912</span></p>
                <p className="text-[var(--muted)]">Drug Authority: <span className="font-medium text-[var(--ink)]">FDA Maharashtra Drug Control</span></p>
                <p className="text-[var(--muted)]">Inspection Status: <span className="font-medium text-[var(--ink)]">Zero Adverse Violations</span></p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-400 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Statutory Pharmacy Compliance Reminder</p>
              <p className="text-[11px] opacity-90 mt-0.5">
                As per Drugs and Cosmetics Act 1940, all Schedule H1 prescriptions dispensed by Dr. Enzo Fernandez must record patient details and prescribing doctor RMP registration in the immutable register.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Security & 2FA */}
      {activeTab === 'security' && (
        <div className="rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] p-6 sm:p-8 backdrop-blur-md space-y-8">
          {/* Two-Factor Authentication Toggle */}
          <div className="space-y-4">
            <div className="border-b border-[var(--edge)] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[var(--ink)]">
                    Two-Factor Authentication (2FA)
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      twoFactorEnabled
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {twoFactorEnabled ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Protect pharmacy terminal access with RFC 6238 TOTP (Google Authenticator, Microsoft Authenticator, or 1Password).
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                {twoFactorEnabled ? (
                  <Button
                    variant="destructive"
                    size="sm"
                    icon={<Shield className="w-3.5 h-3.5" />}
                    onClick={handleDisable2FA}
                    disabled={totpLoading}
                  >
                    {totpLoading ? 'Disabling...' : 'Disable 2FA'}
                  </Button>
                ) : (
                  <Button
                    variant="brand"
                    size="sm"
                    icon={<ShieldCheck className="w-4 h-4 stroke-[2.5]" />}
                    onClick={handleInitiate2FASetup}
                    disabled={totpLoading}
                  >
                    {totpLoading ? 'Loading QR...' : 'Enable 2FA'}
                  </Button>
                )}
              </div>
            </div>

            {/* Security Advisory Note for 2FA */}
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3 text-xs">
              <Info className="w-4.5 h-4.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-amber-800 dark:text-amber-300">
                  Recommended Terminal Protection
                </p>
                <p className="text-[11px] text-amber-900/85 dark:text-amber-200/85 leading-relaxed">
                  <strong>Note:</strong> It is strongly recommended to enable Two-Factor Authentication (2FA) for heightened pharmacy terminal safety. Once enabled, whenever you change your password or recover a forgotten password, you must verify your identity using your Authenticator app (Google Authenticator, Microsoft Authenticator, Authy, or 1Password).
                </p>
              </div>
            </div>

            {twoFactorEnabled ? (
              <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col sm:flex-row items-center gap-4">
                <div className="p-2.5 rounded-xl bg-white text-emerald-600 border border-emerald-200 dark:border-emerald-800 shadow-xs">
                  <ShieldCheck className="w-10 h-10" />
                </div>
                <div className="space-y-1 text-xs text-center sm:text-left flex-1">
                  <p className="font-bold text-[var(--ink)]">TOTP Authenticator Protection Enabled</p>
                  <p className="text-[var(--muted)]">
                    All terminal sign-ins for <span className="font-medium text-[var(--ink)]">{user?.email}</span> require a 6-digit verification code from your authenticator app.
                  </p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 pt-1 justify-center sm:justify-start">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Zero-trust brute-force hardened with rate limiting
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<QrCode className="w-3.5 h-3.5" />}
                  onClick={handleInitiate2FASetup}
                >
                  View QR Code
                </Button>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex flex-col sm:flex-row items-center gap-4">
                <div className="p-2.5 rounded-xl bg-white text-amber-600 border border-amber-200 dark:border-amber-800 shadow-xs">
                  <QrCode className="w-10 h-10" />
                </div>
                <div className="space-y-1 text-xs text-center sm:text-left flex-1">
                  <p className="font-bold text-[var(--ink)]">Two-Factor Authentication is Recommended</p>
                  <p className="text-[var(--muted)]">
                    Scan a TOTP QR code or enter manual base32 secret to protect billing, narcotic Schedule H registers, and patient records.
                  </p>
                </div>
                <Button
                  variant="brand"
                  size="sm"
                  icon={<ShieldCheck className="w-3.5 h-3.5 stroke-[2.5]" />}
                  onClick={handleInitiate2FASetup}
                  disabled={totpLoading}
                >
                  Configure Now
                </Button>
              </div>
            )}
          </div>

          {/* Change Password */}
          <div className="space-y-4 pt-4 border-t border-[var(--edge)]">
            <div>
              <h2 className="text-base font-bold text-[var(--ink)]">
                Change Terminal Security Password
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Passwords must be at least 8 characters with 1 uppercase, 1 lowercase, 1 number, and 1 special symbol. Stored as salted bcrypt hashes with httpOnly session token security.
              </p>
            </div>

            {passwordMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  passwordMsg.type === 'success'
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : 'bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400'
                }`}
              >
                {passwordMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3 max-w-md">
              <div className="space-y-1.5">
                <label htmlFor="field-profileview-725" className="text-xs font-semibold text-[var(--ink)]">Current Password</label>
                <input id="field-profileview-725"
                  type="password"
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  placeholder="Enter existing password"
                  className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="field-profileview-736" className="text-xs font-semibold text-[var(--ink)]">New Password</label>
                <input id="field-profileview-736"
                  type="password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="e.g. Pharma@Secure2026"
                  className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              {/* Real-time Password Strength Criteria */}
              {newPassword.length > 0 && (
                <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] space-y-2 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--ink)]">Password Policy Checklist</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${passwordValidation.isValid ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'}`}>
                      {passwordValidation.isValid ? 'All Criteria Met' : 'Incomplete'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <span className={`flex items-center gap-1.5 ${passwordValidation.checks.hasMinLength ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-[var(--muted)]'}`}>
                      <Check className={`w-3.5 h-3.5 ${passwordValidation.checks.hasMinLength ? 'opacity-100' : 'opacity-25'}`} />
                      At least 8 characters
                    </span>
                    <span className={`flex items-center gap-1.5 ${passwordValidation.checks.hasUpperCase ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-[var(--muted)]'}`}>
                      <Check className={`w-3.5 h-3.5 ${passwordValidation.checks.hasUpperCase ? 'opacity-100' : 'opacity-25'}`} />
                      1 Uppercase letter (A-Z)
                    </span>
                    <span className={`flex items-center gap-1.5 ${passwordValidation.checks.hasLowerCase ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-[var(--muted)]'}`}>
                      <Check className={`w-3.5 h-3.5 ${passwordValidation.checks.hasLowerCase ? 'opacity-100' : 'opacity-25'}`} />
                      1 Lowercase letter (a-z)
                    </span>
                    <span className={`flex items-center gap-1.5 ${passwordValidation.checks.hasNumber ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-[var(--muted)]'}`}>
                      <Check className={`w-3.5 h-3.5 ${passwordValidation.checks.hasNumber ? 'opacity-100' : 'opacity-25'}`} />
                      1 Number (0-9)
                    </span>
                    <span className={`flex items-center gap-1.5 sm:col-span-2 ${passwordValidation.checks.hasSpecialChar ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-[var(--muted)]'}`}>
                      <Check className={`w-3.5 h-3.5 ${passwordValidation.checks.hasSpecialChar ? 'opacity-100' : 'opacity-25'}`} />
                      1 Special symbol (!@#$%^&*()_+-=[]&#123;&#125;)
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="field-profileview-781" className="text-xs font-semibold text-[var(--ink)]">Confirm New Password</label>
                <input id="field-profileview-781"
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Re-type new password"
                  className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="brand"
                  size="sm"
                  icon={<Lock className="w-3.5 h-3.5 stroke-[2.5]" />}
                  className="mt-2"
                  disabled={isChangingPassword || !currentPassword || !passwordValidation.isValid || newPassword !== confirmPassword}
                >
                  {isChangingPassword ? 'Hashing & Updating...' : 'Update Password'}
                </Button>
                {(!currentPassword || !passwordValidation.isValid || (confirmPassword.length > 0 && newPassword !== confirmPassword)) && (
                  <p className="text-[11px] text-[var(--muted)] mt-1.5">
                    {!currentPassword
                      ? 'Current password is required before a new password can be set.'
                      : !passwordValidation.isValid
                      ? 'New password must fulfill all 5 policy criteria above.'
                      : 'Confirmation password must match new password.'}
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Active Terminal Sessions */}
          <div className="space-y-3 pt-4 border-t border-[var(--edge)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--ink)]">Active Terminal Sessions</h3>
                <p className="text-[11px] text-[var(--muted)]">Devices currently logged into this pharmacist account</p>
              </div>
              {sessions.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRevokeOtherSessions}
                  className="text-red-500 hover:text-red-600 hover:bg-red-500/10 text-xs"
                >
                  Revoke Other Sessions
                </Button>
              )}
            </div>

            <div className="space-y-2">
              {sessions.map(s => (
                <div
                  key={s.id}
                  className="p-3 rounded-xl border border-[var(--edge)] bg-white/40 dark:bg-white/5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-[#F4C24A]/10 text-[#F4C24A]">
                      {s.device.includes('iPad') ? <Tablet className="w-4 h-4" /> : <Laptop className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="font-bold text-[var(--ink)] flex items-center gap-2">
                        {s.device}
                        {s.current && (
                          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            Current Device
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-[var(--muted)]">
                        {s.location} • IP {s.ip} • {s.time}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Preferences */}
      {activeTab === 'preferences' && (
        <div className="rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] p-6 sm:p-8 backdrop-blur-md space-y-6">
          <div className="border-b border-[var(--edge)] pb-4">
            <h2 className="text-base font-bold text-[var(--ink)]">
              Operational & Terminal Preferences
            </h2>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Customize POS billing sounds, automated receipt printing, and notification dispatch.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--edge)] bg-white/40 dark:bg-white/5">
              <div>
                <p className="text-xs font-bold text-[var(--ink)]">Barcode Scan & POS Beep Alerts</p>
                <p className="text-[11px] text-[var(--muted)]">Play audio confirmation tone when barcode is scanned at checkout</p>
              </div>
              <input
                type="checkbox"
                checked={soundAlerts}
                onChange={e => setSoundAlerts(e.target.checked)}
                className="rounded border-[var(--edge)] accent-[#F4C24A] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--edge)] bg-white/40 dark:bg-white/5">
              <div>
                <p className="text-xs font-bold text-[var(--ink)]">Auto-Print Thermal Receipt on Sale</p>
                <p className="text-[11px] text-[var(--muted)]">Instantly trigger 80mm thermal receipt print command after checkout</p>
              </div>
              <input
                type="checkbox"
                checked={autoPrintReceipts}
                onChange={e => setAutoPrintReceipts(e.target.checked)}
                className="rounded border-[var(--edge)] accent-[#F4C24A] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--edge)] bg-white/40 dark:bg-white/5">
              <div>
                <p className="text-xs font-bold text-[var(--ink)]">SMS GST Invoice Link to Customers</p>
                <p className="text-[11px] text-[var(--muted)]">Send digital tax invoice link via SMS to customer's mobile number</p>
              </div>
              <input
                type="checkbox"
                checked={smsReceipts}
                onChange={e => setSmsReceipts(e.target.checked)}
                className="rounded border-[var(--edge)] accent-[#F4C24A] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--edge)] bg-white/40 dark:bg-white/5">
              <div>
                <p className="text-xs font-bold text-[var(--ink)]">Daily EOD Financial Summary Email</p>
                <p className="text-[11px] text-[var(--muted)]">Receive daily End-of-Day cash reconciliation and P&L audit at 10 PM</p>
              </div>
              <input
                type="checkbox"
                checked={dailyEodReport}
                onChange={e => setDailyEodReport(e.target.checked)}
                className="rounded border-[var(--edge)] accent-[#F4C24A] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* 2FA Setup Interactive Modal */}
      {show2FAModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--card)] border border-[var(--edge)] rounded-[24px] shadow-2xl max-w-md w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[var(--edge)] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F4C24A]/20 text-[#1F1F24] dark:text-[#F4C24A] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">Two-Factor Authentication Setup</h3>
                  <p className="text-[11px] text-[var(--muted)]">Scan with Google Authenticator or 1Password</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShow2FAModal(false)}
                className="w-7 h-7 rounded-lg border border-[var(--edge)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Error Message */}
            {totpError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{totpError}</span>
              </div>
            )}

            {/* Step 1: Scan QR Code */}
            <div className="space-y-2 text-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                Step 1: Scan QR Code
              </span>
              <div className="p-3 rounded-2xl bg-white inline-block border border-neutral-200 shadow-xs">
                {qrCodeData ? (
                  <img src={qrCodeData} alt="TOTP QR Code" className="w-40 h-40 object-contain mx-auto" />
                ) : (
                  <div className="w-40 h-40 flex items-center justify-center text-neutral-400">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                )}
              </div>
            </div>

            {/* Step 2: Manual Key Entry */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                Step 2: Or Enter Key Manually
              </span>
              <div className="flex items-center gap-2">
                <div className="flex-1 px-3 py-2 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl font-mono text-xs font-bold text-[var(--ink)] tracking-wider overflow-x-auto select-all">
                  {secretKey || 'Generating secret...'}
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  onClick={handleCopySecret}
                >
                  {copiedKey ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>

            {/* Step 3: Enter 6-digit OTP */}
            <form onSubmit={handleVerifyAndEnable2FA} className="space-y-4 pt-2 border-t border-[var(--edge)]">
              <div className="space-y-1.5">
                <label htmlFor="field-profileview-1004" className="text-xs font-bold text-[var(--ink)] block">
                  Step 3: Enter 6-Digit Authenticator Code
                </label>
                <input id="field-profileview-1004"
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={e => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000 000"
                  className="w-full text-center tracking-[0.4em] font-mono text-xl font-bold py-2.5 px-4 bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShow2FAModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="brand"
                  size="sm"
                  icon={totpLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />}
                  disabled={totpLoading || otpCode.trim().length !== 6}
                >
                  {totpLoading ? 'Verifying...' : 'Verify & Activate 2FA'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2FA Verification Modal to Authorize Password Change */}
      {show2FAVerifyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--card)] border border-[var(--edge)] rounded-[24px] shadow-2xl max-w-sm w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between border-b border-[var(--edge)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F4C24A]/20 text-[#1F1F24] dark:text-[#F4C24A] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">2FA Verification Required</h3>
                  <p className="text-[11px] text-[var(--muted)]">Google / Microsoft Authenticator</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShow2FAVerifyModal(false)}
                className="w-7 h-7 rounded-lg border border-[var(--edge)] text-[var(--muted)] hover:text-[var(--ink)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--muted)] leading-relaxed">
              For your terminal safety, enter the 6-digit verification code from your Authenticator app to authorize this password change.
            </p>

            {otpError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{otpError}</span>
              </div>
            )}

            <form onSubmit={e => { e.preventDefault(); void handleChangePassword(undefined, authOtpCode); }} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="field-profileview-1077" className="text-xs font-bold text-[var(--ink)] block text-center">
                  6-Digit Authenticator Code
                </label>
                <input id="field-profileview-1077"
                  type="text"
                  maxLength={6}
                  value={authOtpCode}
                  onChange={e => setAuthOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000 000"
                  className="w-full text-center tracking-[0.4em] font-mono text-xl font-bold py-2.5 px-4 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShow2FAVerifyModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="brand"
                  size="sm"
                  disabled={otpVerifying || authOtpCode.trim().length !== 6}
                >
                  {otpVerifying ? 'Verifying OTP...' : 'Confirm & Set Password'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
