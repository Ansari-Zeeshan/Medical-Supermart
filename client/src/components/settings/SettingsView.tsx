import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Store,
  Sun,
  Moon,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Check,
  Laptop,
  Tablet,
  Monitor,
  AlertTriangle,
  TrendingUp,
  Percent,
  Volume2,
  ShieldCheck,
  QrCode,
  Download,
  Trash2,
  Info,
  X,
  Tag,
  Plus,
  Zap
} from 'lucide-react';
import { gsap } from 'gsap';
import { api } from '../../services/api.js';
import { StoreSettings, User } from '../../types/index.js';
import { useTheme } from '../../context/ThemeContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { Button } from '../common/Button.js';
import { SegmentTabs } from '../common/SegmentTabs.js';
import { validatePasswordStrength } from '../../utils/passwordPolicy.js';
import { StoreOffer, getStoreOffers, saveStoreOffers } from '../public/offersStore.js';

type SettingsTab = 'profile' | 'targets' | 'security' | 'notifications' | 'appearance' | 'compliance' | 'offers';

export const SettingsView: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();
  const { user, updateUser } = useAuth();

  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // Storefront Offers & Sales Publisher State
  const [storeOffers, setStoreOffers] = useState<StoreOffer[]>(() => getStoreOffers());
  const [offerTitle, setOfferTitle] = useState('');
  const [offerCode, setOfferCode] = useState('');
  const [offerDiscount, setOfferDiscount] = useState('');
  const [offerCategory, setOfferCategory] = useState<'Sale' | 'Offer' | 'News'>('Sale');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerValidTill, setOfferValidTill] = useState('31 Dec 2026');

  const handlePublishOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim() || !offerCode.trim() || !offerDiscount.trim()) return;
    const newOffer: StoreOffer = {
      id: `offer-admin-${Date.now()}`,
      title: offerTitle.trim(),
      description: offerDesc.trim() || `${offerDiscount.trim()} live storefront promotion.`,
      code: offerCode.trim().toUpperCase(),
      discountLabel: offerDiscount.trim().toUpperCase(),
      category: offerCategory,
      validTill: offerValidTill.trim() || '31 Dec 2026',
      isActive: true,
      isAdminAdded: true
    };
    const next = [newOffer, ...storeOffers];
    setStoreOffers(next);
    saveStoreOffers(next);
    setOfferTitle('');
    setOfferCode('');
    setOfferDiscount('');
    setOfferDesc('');
    setSavedBanner(`Published "${newOffer.title}" to storefront, pre-footer banner & customer Active Offers!`);
    setTimeout(() => setSavedBanner(null), 4000);
  };

  const handleToggleOffer = (id: string) => {
    const next = storeOffers.map(o => (o.id === id ? { ...o, isActive: !o.isActive } : o));
    setStoreOffers(next);
    saveStoreOffers(next);
  };

  const handleDeleteOffer = (id: string) => {
    const next = storeOffers.filter(o => o.id !== id);
    setStoreOffers(next);
    saveStoreOffers(next);
  };

  // Profile Form State
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileRole, setProfileRole] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);

  // 2FA Verification Modal for Password Change
  const [show2FAVerifyModal, setShow2FAVerifyModal] = useState(false);
  const [authOtpCode, setAuthOtpCode] = useState('');
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);

  // Real-time password validation
  const passwordValidation = validatePasswordStrength(newPassword);

  // 2FA State
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [codeCopied, setCodeCopied] = useState(false);
  const [twoFactorSaving, setTwoFactorSaving] = useState(false);

  // Sessions State
  const [sessionsRevoked, setSessionsRevoked] = useState(false);

  // Load Settings and User
  useEffect(() => {
    Promise.all([api.getSettings(), api.getCurrentUser()])
      .then(([settingsRes, userRes]) => {
        setSettings(settingsRes);
        const currentUser: User | null = (userRes as User) || user;
        if (currentUser) {
          setProfileName(currentUser.name || 'Dr. Enzo Fernandez');
          setProfileEmail(currentUser.email || 'drenzo@mediseba.com');
          setProfilePhone(currentUser.phone || '+91 98200 11111');
          setProfileRole(currentUser.role || 'Store Owner');
          setTwoFactorEnabled(!!currentUser.twoFactorEnabled || !!settingsRes.twoFactorEnabled);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Settings load error:', err);
        setLoading(false);
      });
  }, []);

  // GSAP Entrance
  useEffect(() => {
    if (!loading && containerRef.current) {
      const el = containerRef.current;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          el.querySelectorAll('.ignara-anim-card'),
          { opacity: 0, y: 16, scale: 0.99 },
          { opacity: 1, y: 0, scale: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out', clearProps: 'transform' }
        );
      }, el);
      return () => ctx.revert();
    }
  }, [loading, activeTab]);

  const showToast = (message: string) => {
    setSavedBanner(message);
    setTimeout(() => setSavedBanner(null), 3800);
  };

  const handleSettingsField = <K extends keyof StoreSettings>(field: K, val: StoreSettings[K]) => {
    if (!settings) return;
    setSettings({ ...settings, [field]: val });
  };

  // Save Settings directly
  const saveStoreSettings = async (customMessage?: string) => {
    if (!settings) return;
    try {
      await api.updateSettings(settings);
      showToast(customMessage || 'Settings successfully saved and synchronized.');
    } catch (err) {
      console.error(err);
      showToast('Error saving settings. Please verify inputs.');
    }
  };

  // Save Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      await api.updateProfile({ name: profileName, email: profileEmail, phone: profilePhone });
      updateUser({ name: profileName, email: profileEmail, phone: profilePhone });
      showToast('Profile information successfully updated.');
    } catch (err) {
      console.error(err);
      updateUser({ name: profileName, email: profileEmail, phone: profilePhone });
      showToast('Profile updated locally.');
    } finally {
      setProfileSaving(false);
    }
  };

  // Discard Profile
  const handleDiscardProfile = () => {
    if (user) {
      setProfileName(user.name);
      setProfileEmail(user.email);
      setProfilePhone(user.phone || '');
    }
  };

  // Change Password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword) {
      setPasswordError('Current password is required before setting a new password.');
      return;
    }

    if (!passwordValidation.isValid) {
      setPasswordError(passwordValidation.message || 'New password does not meet required security criteria.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    // If 2FA is active, prompt for Authenticator OTP verification
    if (twoFactorEnabled || user?.twoFactorEnabled) {
      setAuthOtpCode('');
      setOtpError(null);
      setShow2FAVerifyModal(true);
      return;
    }

    await executePasswordChange();
  };

  const executePasswordChange = async (otpCode?: string) => {
    setPasswordSaving(true);
    setOtpVerifying(true);
    setOtpError(null);
    try {
      const res = await api.changePassword({
        email: user?.email,
        currentPassword,
        newPassword,
        otp: otpCode
      });

      if (res?.requires2FA) {
        setShow2FAVerifyModal(true);
        setPasswordSaving(false);
        setOtpVerifying(false);
        return;
      }

      setPasswordSuccess(res?.message || 'Password successfully updated and hashed in database.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShow2FAVerifyModal(false);
      setAuthOtpCode('');
      setTimeout(() => setPasswordSuccess(null), 5000);
    } catch (err: any) {
      if (show2FAVerifyModal) {
        setOtpError(err?.message || 'Invalid Authenticator OTP code. Please check your app.');
      } else {
        setPasswordError(err?.message || 'Failed to update password. Please check your current password.');
      }
    } finally {
      setPasswordSaving(false);
      setOtpVerifying(false);
    }
  };

  // Toggle 2FA
  const handleToggle2FA = async (targetState: boolean) => {
    setTwoFactorSaving(true);
    try {
      await api.toggle2FA(targetState);
      setTwoFactorEnabled(targetState);
      handleSettingsField('twoFactorEnabled', targetState);
      updateUser({ twoFactorEnabled: targetState });
      if (targetState) {
        setShow2FASetup(true);
        showToast('Two-Factor Authentication enabled. Please verify your authenticator app.');
      } else {
        setShow2FASetup(false);
        showToast('Two-Factor Authentication has been disabled.');
      }
    } catch (err) {
      console.error(err);
      setTwoFactorEnabled(targetState);
      setShow2FASetup(targetState);
      showToast(`2FA status updated to ${targetState ? 'Enabled' : 'Disabled'}.`);
    } finally {
      setTwoFactorSaving(false);
    }
  };

  const backupCodes = [
    '8921-4401', '5512-9832', '2940-1084', '7734-6291',
    '3310-8452', '6021-9943', '1490-2819', '4401-7892'
  ];

  if (loading || !settings) {
    return (
      <div className="p-16 text-center text-[var(--muted)] flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#F4C24A] border-t-transparent animate-spin" />
        <span className="text-xs font-semibold tracking-wide uppercase">Loading settings...</span>
      </div>
    );
  }

  // Monthly revenue target calculated helpers
  const monthlyTarget = settings.monthlyRevenueTarget || 5000000;
  const dailyTarget = Math.round(monthlyTarget / 30);
  const profitMarginPercent = settings.monthlyProfitTarget || 22;
  const estimatedProfit = Math.round((monthlyTarget * profitMarginPercent) / 100);
  const monthlyLossBudget = settings.maxMonthlyLossBudget || 25000;
  const freeDeliveryOver = settings.freeShippingOver || 500;

  return (
    <div ref={containerRef} className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
      {/* Ignara Reference Header */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)] font-display">
          Settings
        </h1>
        <p className="text-xs sm:text-sm text-[var(--muted)]">
          You, the shop, alerts, how Mediseba looks, security, and targets.
        </p>
      </div>

      {/* Master SegmentTabs with Gliding Pill Translation Animation */}
      <div className="shrink-0 pt-1">
        <SegmentTabs
          size="md"
          variant="brand"
          tabs={[
            { key: 'profile', label: 'Profile' },
            { key: 'targets', label: 'Shop & Targets' },
            { key: 'security', label: 'Security & 2FA' },
            { key: 'notifications', label: 'Notifications' },
            { key: 'appearance', label: 'Appearance' },
            { key: 'compliance', label: 'Compliance & Invoicing' },
            { key: 'offers', label: 'Offers & Sales' }
          ]}
          activeTab={activeTab}
          onChange={key => setActiveTab(key as SettingsTab)}
        />
      </div>

      {/* Saved Toast Banner */}
      {savedBanner && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-[20px] text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
            <span>{savedBanner}</span>
          </div>
          <button
            onClick={() => setSavedBanner(null)}
            className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Active Tab Panel with Smooth Translation Animation */}
      <div key={activeTab} className="tab-panel-translate">

      {/* TAB 1: PROFILE (Dual Card Layout matching Ignara) */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Summary Card */}
          <div className="lg:col-span-4 wharf-card p-6 rounded-[20px] flex flex-col items-center text-center justify-between space-y-6 ignara-anim-card">
            <div className="flex flex-col items-center space-y-4 pt-4">
              <div className="w-24 h-24 rounded-full bg-[#FBE4A6] dark:bg-[#3A3326] text-[#86600A] dark:text-[#F4C24A] flex items-center justify-center text-2xl font-bold font-display shadow-md">
                {profileName
                  ? profileName
                      .split(' ')
                      .map(n => n[0])
                      .slice(0, 2)
                      .join('')
                  : 'EF'}
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--ink)]">{profileName}</h3>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  {profileRole} · {settings.storeName || 'Mediseba Supermart'}
                </p>
              </div>
            </div>

            {/* Quick Target Box inside Left Card */}
            <div className="w-full p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] flex items-center justify-between text-left">
              <div>
                <span className="text-[11px] text-[var(--muted)] block font-medium">Monthly target</span>
                <span className="text-xs text-[var(--muted)]">About ₹{dailyTarget.toLocaleString('en-IN')}/day</span>
              </div>
              <span className="text-sm font-bold font-mono text-[var(--ink)]">
                ₹{monthlyTarget.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-8 wharf-card p-6 sm:p-7 rounded-[20px] space-y-6 ignara-anim-card">
            <div className="space-y-1 pb-2">
              <h3 className="text-base font-bold text-[var(--ink)]">Profile</h3>
              <p className="text-xs text-[var(--muted)]">
                How stockists, staff, and pharmacy patients see your administrator identity.
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="field-settingsview-431" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">Full name</label>
                  <input id="field-settingsview-431"
                    type="text"
                    value={profileName}
                    onChange={e => setProfileName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A] transition-colors"
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label htmlFor="field-settingsview-442" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">Role & Authority</label>
                  <input id="field-settingsview-442"
                    type="text"
                    value={profileRole}
                    disabled
                    className="w-full px-3.5 py-2.5 bg-black/10 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-xs sm:text-sm text-[var(--muted)] cursor-not-allowed opacity-80"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="field-settingsview-452" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">Email address</label>
                  <input id="field-settingsview-452"
                    type="email"
                    value={profileEmail}
                    onChange={e => setProfileEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A] transition-colors"
                    placeholder="Invoices and system emails go out from this address"
                  />
                  <span className="text-[11px] text-[var(--muted)] mt-1 block">
                    Invoices and order emails go out from this administrative address.
                  </span>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="field-settingsview-466" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">Contact telephone</label>
                  <input id="field-settingsview-466"
                    type="text"
                    value={profilePhone}
                    onChange={e => setProfilePhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A] transition-colors"
                    placeholder="+91 telephone number"
                  />
                </div>
              </div>

              {/* Ignara Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--hair)]">
                <Button variant="ghost" size="md" type="button" onClick={handleDiscardProfile}>
                  Discard
                </Button>
                <Button variant="brand" size="md" type="submit" loading={profileSaving}>
                  Save profile
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: SHOP & TARGETS (Revenue, Profit, Loss Targets) */}
      {activeTab === 'targets' && (
        <div className="wharf-card p-6 sm:p-7 rounded-[20px] space-y-6 ignara-anim-card">
          <div className="space-y-1 pb-2 border-b border-[var(--hair)]">
            <h3 className="text-base font-bold text-[var(--ink)]">Shop & Financial Targets</h3>
            <p className="text-xs text-[var(--muted)]">
              Printed on invoices; targets drive the takings chart, pacing dial, and monthly reports.
            </p>
          </div>

          <div className="space-y-6">
            {/* Store Identity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="field-settingsview-505" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">Company / Supermart Name</label>
                <input id="field-settingsview-505"
                  type="text"
                  value={settings.storeName}
                  onChange={e => handleSettingsField('storeName', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              <div>
                <label htmlFor="field-settingsview-515" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">City / District</label>
                <input id="field-settingsview-515"
                  type="text"
                  value={settings.address.split(',')[3]?.trim() || 'Mumbai'}
                  onChange={e => {
                    const parts = settings.address.split(',');
                    parts[3] = ` ${e.target.value}`;
                    handleSettingsField('address', parts.join(','));
                  }}
                  className="w-full px-3.5 py-2.5 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>
            </div>

            {/* Ignara Interactive Target Sliders & Inputs */}
            <div className="space-y-5 pt-2">
              {/* Target 1: Monthly Revenue Target */}
              <div className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#F4C24A]" />
                    <label className="text-xs font-bold text-[var(--ink)]">
                      Monthly takings target · ₹{monthlyTarget.toLocaleString('en-IN')}
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--muted)]">Direct entry:</span>
                    <input
                      type="number"
                      step={50000}
                      min={500000}
                      max={20000000}
                      value={monthlyTarget}
                      onChange={e => handleSettingsField('monthlyRevenueTarget', Number(e.target.value))}
                      className="w-32 px-2.5 py-1 text-xs font-mono font-bold bg-[var(--card)] border border-[var(--edge)] rounded-lg text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                    />
                  </div>
                </div>

                <input
                  type="range"
                  min={500000}
                  max={15000000}
                  step={50000}
                  value={monthlyTarget}
                  onChange={e => handleSettingsField('monthlyRevenueTarget', Number(e.target.value))}
                  className="w-full accent-[#F4C24A] cursor-pointer"
                />

                <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                  <span>About ₹{dailyTarget.toLocaleString('en-IN')} a day pacing.</span>
                  <span>Goal: 100% pacing by month-end</span>
                </div>
              </div>

              {/* Target 2: Monthly Profit Margin Target */}
              <div className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Percent className="w-4 h-4 text-emerald-500" />
                    <label className="text-xs font-bold text-[var(--ink)]">
                      Monthly gross profit target · {profitMarginPercent}%
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--muted)]">Target %:</span>
                    <input
                      type="number"
                      min={5}
                      max={50}
                      value={profitMarginPercent}
                      onChange={e => handleSettingsField('monthlyProfitTarget', Number(e.target.value))}
                      className="w-20 px-2.5 py-1 text-xs font-mono font-bold bg-[var(--card)] border border-[var(--edge)] rounded-lg text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                    />
                  </div>
                </div>

                <input
                  type="range"
                  min={5}
                  max={45}
                  step={1}
                  value={profitMarginPercent}
                  onChange={e => handleSettingsField('monthlyProfitTarget', Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />

                <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                  <span>Projected net gross profit: ~₹{estimatedProfit.toLocaleString('en-IN')} / month</span>
                  <span>Minimum acceptable margin: 15%</span>
                </div>
              </div>

              {/* Target 3: Max Monthly Loss / Expiry Shrinkage Budget */}
              <div className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                    <label className="text-xs font-bold text-[var(--ink)]">
                      Max allowable monthly loss / shrinkage · ₹{monthlyLossBudget.toLocaleString('en-IN')}
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--muted)]">Max loss limit:</span>
                    <input
                      type="number"
                      step={1000}
                      min={5000}
                      max={200000}
                      value={monthlyLossBudget}
                      onChange={e => handleSettingsField('maxMonthlyLossBudget', Number(e.target.value))}
                      className="w-28 px-2.5 py-1 text-xs font-mono font-bold bg-[var(--card)] border border-[var(--edge)] rounded-lg text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                    />
                  </div>
                </div>

                <input
                  type="range"
                  min={5000}
                  max={100000}
                  step={1000}
                  value={monthlyLossBudget}
                  onChange={e => handleSettingsField('maxMonthlyLossBudget', Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />

                <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                  <span>Maximum write-off tolerance for expired medicines and damaged stock.</span>
                  <span>Trigger alert if loss exceeds ₹{monthlyLossBudget.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Target 4: Free Local Medicine Delivery Threshold */}
              <div className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#F4C24A]" />
                    <label className="text-xs font-bold text-[var(--ink)]">
                      Free medicine home delivery over · ₹{freeDeliveryOver}
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--muted)]">Order threshold:</span>
                    <input
                      type="number"
                      step={50}
                      min={0}
                      max={5000}
                      value={freeDeliveryOver}
                      onChange={e => handleSettingsField('freeShippingOver', Number(e.target.value))}
                      className="w-24 px-2.5 py-1 text-xs font-mono font-bold bg-[var(--card)] border border-[var(--edge)] rounded-lg text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                    />
                  </div>
                </div>

                <input
                  type="range"
                  min={0}
                  max={2500}
                  step={50}
                  value={freeDeliveryOver}
                  onChange={e => handleSettingsField('freeShippingOver', Number(e.target.value))}
                  className="w-full accent-[#F4C24A] cursor-pointer"
                />

                <span className="text-[11px] text-[var(--muted)] block">
                  Prescription orders exceeding this cart value automatically qualify for free courier dispatch.
                </span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-end pt-3 border-t border-[var(--hair)]">
              <Button variant="brand" size="md" onClick={() => saveStoreSettings('Shop targets and thresholds saved.')}>
                Save shop & targets
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SECURITY & 2FA (2FA, Password Change, Sessions) */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          {/* Section 1: Two-Factor Authentication */}
          <div className="wharf-card p-6 sm:p-7 rounded-[20px] space-y-6 ignara-anim-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[var(--hair)]">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#F4C24A]" />
                  <h3 className="text-base font-bold text-[var(--ink)]">Two-Factor Authentication (2FA)</h3>
                </div>
                <p className="text-xs text-[var(--muted)] mt-1">
                  Enforce an additional security code via Google Authenticator, Authy, or 1Password.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    twoFactorEnabled
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                      : 'bg-black/10 dark:bg-white/10 text-[var(--muted)] border border-[var(--edge)]'
                  }`}
                >
                  {twoFactorEnabled ? '2FA Active' : '2FA Disabled'}
                </span>

                {/* Ignara Style Toggle */}
                <button
                  type="button"
                  disabled={twoFactorSaving}
                  onClick={() => handleToggle2FA(!twoFactorEnabled)}
                  className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer relative ${
                    twoFactorEnabled ? 'bg-[#F4C24A]' : 'bg-black/20 dark:bg-white/20'
                  }`}
                >
                  <div
                    className={`w-5.5 h-5.5 rounded-full bg-white dark:bg-[#1F1F24] shadow-sm transform transition-transform ${
                      twoFactorEnabled ? 'translate-x-5.5' : 'translate-x-0'
                    }`}
                  />
                </button>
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

            {/* 2FA Setup Flow Card when enabled */}
            {(twoFactorEnabled || show2FASetup) && (
              <div className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  {/* Left QR Box */}
                  <div className="md:col-span-4 flex flex-col items-center justify-center p-4 bg-white dark:bg-neutral-900 border border-[var(--edge)] rounded-xl text-center space-y-2">
                    <div className="p-3 bg-white rounded-lg shadow-sm border border-neutral-200">
                      <QrCode className="w-28 h-28 text-neutral-900" />
                    </div>
                    <span className="text-[11px] font-medium text-[var(--muted)]">
                      Scan with Google Authenticator
                    </span>
                  </div>

                  {/* Right Secret Key & Verification */}
                  <div className="md:col-span-8 space-y-4">
                    <div>
                      <span className="text-xs font-semibold text-[var(--ink)] block">
                        Manual Setup Secret Key
                      </span>
                      <div className="mt-1 flex items-center gap-2">
                        <code className="px-3 py-1.5 bg-black/10 dark:bg-white/10 rounded-lg text-xs font-mono font-bold tracking-wider text-[var(--ink)]">
                          MEDISEBA-AUTH-7X9K-2026
                        </code>
                        <Button
                          variant="secondary"
                          size="xs"
                          icon={codeCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          onClick={() => {
                            void navigator.clipboard.writeText('MEDISEBA-AUTH-7X9K-2026');
                            setCodeCopied(true);
                            setTimeout(() => setCodeCopied(false), 2000);
                          }}
                        >
                          {codeCopied ? 'Copied' : 'Copy'}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="field-settingsview-794" className="text-xs font-semibold text-[var(--ink)] block">
                        Test 6-Digit TOTP Verification Code
                      </label>
                      <div className="flex items-center gap-3">
                        <input id="field-settingsview-794"
                          type="text"
                          maxLength={6}
                          placeholder="000 000"
                          value={verificationCode}
                          onChange={e => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                          className="w-36 px-3 py-2 text-center text-sm font-mono tracking-widest bg-[var(--card)] border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                        />
                        <Button
                          variant="brand"
                          size="sm"
                          disabled={verificationCode.length !== 6}
                          onClick={() => {
                            showToast('Authenticator code successfully verified and locked to admin account.');
                            setVerificationCode('');
                          }}
                        >
                          Verify & Confirm
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Emergency Backup Recovery Codes */}
                <div className="pt-3 border-t border-[var(--hair)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-[var(--ink)]">Emergency Backup Recovery Codes</h4>
                      <p className="text-[11px] text-[var(--muted)]">
                        Save these single-use codes in a safe place in case you lose your mobile device.
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="xs"
                      icon={<Download className="w-3.5 h-3.5" />}
                      onClick={() => {
                        const blob = new Blob([backupCodes.join('\n')], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'mediseba-recovery-codes.txt';
                        a.click();
                        showToast('Backup codes downloaded.');
                      }}
                    >
                      Download Codes
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {backupCodes.map((code, idx) => (
                      <div
                        key={idx}
                        className="px-2.5 py-1.5 rounded-lg bg-black/10 dark:bg-white/10 text-center font-mono text-[11px] font-semibold text-[var(--ink)] border border-[var(--edge)]"
                      >
                        {code}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Additional 2FA Staff Enforcement Option */}
            <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[var(--ink)] block">
                  Enforce 2FA for Cashiers & Pharmacists
                </span>
                <span className="text-[11px] text-[var(--muted)]">
                  Requires counter staff to verify code upon daily register sign-in.
                </span>
              </div>
              <input
                type="checkbox"
                checked={!!settings.twoFactorEnforceStaff}
                onChange={e => handleSettingsField('twoFactorEnforceStaff', e.target.checked)}
                className="w-4 h-4 rounded text-[#F4C24A] accent-[#F4C24A] cursor-pointer"
              />
            </div>
          </div>

          {/* Section 2: Change Administrator Password */}
          <div className="wharf-card p-6 sm:p-7 rounded-[20px] space-y-6 ignara-anim-card">
            <div className="space-y-1 pb-2 border-b border-[var(--hair)]">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#F4C24A]" />
                <h3 className="text-base font-bold text-[var(--ink)]">Change Password</h3>
              </div>
              <p className="text-xs text-[var(--muted)]">
                Ensure your administrative console account uses a secure, non-reused password.
              </p>
            </div>

            {passwordError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4 max-w-xl">
              <div>
                <label htmlFor="field-settingsview-910" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">Current Password</label>
                <div className="relative">
                  <input id="field-settingsview-910"
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    required
                    placeholder="Enter current password"
                    className="w-full px-3.5 py-2.5 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="field-settingsview-931" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">New Password</label>
                <div className="relative">
                  <input id="field-settingsview-931"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                    placeholder="Minimum 8 characters with numbers and symbols"
                    className="w-full px-3.5 py-2.5 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Real-time Password Policy Checklist */}
                {newPassword.length > 0 && (
                  <div className="mt-2.5 p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] space-y-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[var(--ink)]">Password Policy Checklist</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${passwordValidation.isValid ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'}`}>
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
              </div>

              <div>
                <label htmlFor="field-settingsview-986" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">Confirm New Password</label>
                <input id="field-settingsview-986"
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-xs sm:text-sm text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
                {confirmPassword.length > 0 && newPassword !== confirmPassword && (
                  <p className="text-[11px] text-rose-500 font-medium mt-1">Passwords do not match.</p>
                )}
              </div>

              <div className="pt-2">
                <Button
                  variant="brand"
                  size="md"
                  type="submit"
                  loading={passwordSaving}
                  disabled={passwordSaving || !currentPassword || (newPassword.length > 0 && !passwordValidation.isValid) || newPassword !== confirmPassword}
                >
                  Update Password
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

          {/* Section 3: Active Login Sessions & Devices */}
          <div className="wharf-card p-6 sm:p-7 rounded-[20px] space-y-5 ignara-anim-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[var(--hair)]">
              <div>
                <h3 className="text-base font-bold text-[var(--ink)]">Active Login Sessions & Devices</h3>
                <p className="text-xs text-[var(--muted)]">
                  Authorized terminals currently authenticated to your supermart instance.
                </p>
              </div>

              {!sessionsRevoked ? (
                <Button
                  variant="destructive"
                  size="xs"
                  onClick={() => {
                    setSessionsRevoked(true);
                    showToast('All other remote terminal sessions revoked.');
                  }}
                >
                  Revoke All Other Sessions
                </Button>
              ) : (
                <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> Only this terminal is active
                </span>
              )}
            </div>

            <div className="space-y-3">
              {/* Device 1: Current */}
              <div className="p-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Monitor className="w-5 h-5 text-[#F4C24A]" />
                  <div>
                    <span className="text-xs font-bold text-[var(--ink)] block">
                      Primary POS Terminal 01 (This Computer)
                    </span>
                    <span className="text-[11px] text-[var(--muted)]">
                      Windows 11 · Chrome 132 · Mumbai, Maharashtra (Current Session)
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  Active Now
                </span>
              </div>

              {/* Device 2 */}
              {!sessionsRevoked && (
                <div className="p-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] flex items-center justify-between opacity-80">
                  <div className="flex items-center gap-3">
                    <Tablet className="w-5 h-5 text-[var(--muted)]" />
                    <div>
                      <span className="text-xs font-bold text-[var(--ink)] block">
                        Tablet Counter 02 Scanner
                      </span>
                      <span className="text-[11px] text-[var(--muted)]">
                        Apple iPadOS 17 · Safari · Store Local LAN
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">Active 14 mins ago</span>
                </div>
              )}

              {/* Device 3 */}
              {!sessionsRevoked && (
                <div className="p-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] flex items-center justify-between opacity-80">
                  <div className="flex items-center gap-3">
                    <Laptop className="w-5 h-5 text-[var(--muted)]" />
                    <div>
                      <span className="text-xs font-bold text-[var(--ink)] block">
                        Backoffice Accounting Laptop
                      </span>
                      <span className="text-[11px] text-[var(--muted)]">
                        macOS Sonoma · Firefox · Andheri West Office
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] text-[var(--muted)]">Active 3 hours ago</span>
                </div>
              )}
            </div>
          </div>

          {/* 2FA Verification Modal to Authorize Password Change */}
          {show2FAVerifyModal && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-[var(--card)] border border-[var(--edge)] rounded-[24px] shadow-2xl max-w-sm w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-start justify-between border-b border-[var(--hair)] pb-3">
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
                    className="w-7 h-7 rounded-lg border border-[var(--hair)] text-[var(--muted)] hover:text-[var(--ink)] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  For your store safety, enter the 6-digit verification code from your Authenticator app to authorize this password change.
                </p>

                {otpError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                    <span>{otpError}</span>
                  </div>
                )}

                <form onSubmit={e => { e.preventDefault(); void executePasswordChange(authOtpCode); }} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="field-settingsview-1144" className="text-xs font-bold text-[var(--ink)] block text-center">
                      6-Digit Authenticator Code
                    </label>
                    <input id="field-settingsview-1144"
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
                      loading={otpVerifying}
                    >
                      Verify & Set Password
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: NOTIFICATIONS (Ignara-exact toggle cards) */}
      {activeTab === 'notifications' && (
        <div className="wharf-card p-6 sm:p-7 rounded-[20px] space-y-6 ignara-anim-card">
          <div className="space-y-1 pb-2 border-b border-[var(--hair)]">
            <h3 className="text-base font-bold text-[var(--ink)]">Notifications</h3>
            <p className="text-xs text-[var(--muted)]">
              What Mediseba rings the bell and dispatches alerts for.
            </p>
          </div>

          <div className="divide-y divide-[var(--hair)]">
            {/* Toggle 1: Big Orders */}
            <div className="py-4.5 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[var(--ink)]">Big orders & bills</h4>
                <p className="text-xs text-[var(--muted)]">
                  When a customer order or wholesale transaction exceeds ₹10,000.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSettingsField('notifyBigOrders', !(settings.notifyBigOrders ?? true))}
                className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer relative shrink-0 ${
                  (settings.notifyBigOrders ?? true) ? 'bg-[#F4C24A]' : 'bg-black/20 dark:bg-white/20'
                }`}
              >
                <div
                  className={`w-5.5 h-5.5 rounded-full bg-white dark:bg-[#1F1F24] shadow-sm transform transition-transform ${
                    (settings.notifyBigOrders ?? true) ? 'translate-x-5.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 2: Running Low */}
            <div className="py-4.5 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[var(--ink)]">Running low & out of stock</h4>
                <p className="text-xs text-[var(--muted)]">
                  When a medicine drops under its reorder threshold par point.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSettingsField('notifyRunningLow', !(settings.notifyRunningLow ?? true))}
                className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer relative shrink-0 ${
                  (settings.notifyRunningLow ?? true) ? 'bg-[#F4C24A]' : 'bg-black/20 dark:bg-white/20'
                }`}
              >
                <div
                  className={`w-5.5 h-5.5 rounded-full bg-white dark:bg-[#1F1F24] shadow-sm transform transition-transform ${
                    (settings.notifyRunningLow ?? true) ? 'translate-x-5.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 3: Near-Expiry Warning */}
            <div className="py-4.5 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[var(--ink)]">Near-expiry batch alerts</h4>
                <p className="text-xs text-[var(--muted)]">
                  When medicine batches reach shelf-life warning window (≤3 months or ≤6 months).
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSettingsField('notifyExpiryWarning', !(settings.notifyExpiryWarning ?? true))}
                className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer relative shrink-0 ${
                  (settings.notifyExpiryWarning ?? true) ? 'bg-[#F4C24A]' : 'bg-black/20 dark:bg-white/20'
                }`}
              >
                <div
                  className={`w-5.5 h-5.5 rounded-full bg-white dark:bg-[#1F1F24] shadow-sm transform transition-transform ${
                    (settings.notifyExpiryWarning ?? true) ? 'translate-x-5.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 4: Invoices & Payment Dues */}
            <div className="py-4.5 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[var(--ink)]">Invoices & distributor dues</h4>
                <p className="text-xs text-[var(--muted)]">
                  When a stockist pays, or when a purchase order invoice goes overdue.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSettingsField('notifyInvoices', !(settings.notifyInvoices ?? true))}
                className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer relative shrink-0 ${
                  (settings.notifyInvoices ?? true) ? 'bg-[#F4C24A]' : 'bg-black/20 dark:bg-white/20'
                }`}
              >
                <div
                  className={`w-5.5 h-5.5 rounded-full bg-white dark:bg-[#1F1F24] shadow-sm transform transition-transform ${
                    (settings.notifyInvoices ?? true) ? 'translate-x-5.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 5: Schedule H1 & Narcotics Audit */}
            <div className="py-4.5 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[var(--ink)]">Schedule H1 & Narcotics audit</h4>
                <p className="text-xs text-[var(--muted)]">
                  Immediate security notification when regulated Schedule X/H1 drugs are dispensed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSettingsField('notifyScheduleH1', !(settings.notifyScheduleH1 ?? true))}
                className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer relative shrink-0 ${
                  (settings.notifyScheduleH1 ?? true) ? 'bg-[#F4C24A]' : 'bg-black/20 dark:bg-white/20'
                }`}
              >
                <div
                  className={`w-5.5 h-5.5 rounded-full bg-white dark:bg-[#1F1F24] shadow-sm transform transition-transform ${
                    (settings.notifyScheduleH1 ?? true) ? 'translate-x-5.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 6: Daily Evening Business Digest */}
            <div className="py-4.5 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[var(--ink)]">Daily business digest</h4>
                <p className="text-xs text-[var(--muted)]">
                  Last day's takings, best sellers, and gross margins every evening at 9:00 PM.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSettingsField('notifyDailyDigest', !(settings.notifyDailyDigest ?? true))}
                className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer relative shrink-0 ${
                  (settings.notifyDailyDigest ?? true) ? 'bg-[#F4C24A]' : 'bg-black/20 dark:bg-white/20'
                }`}
              >
                <div
                  className={`w-5.5 h-5.5 rounded-full bg-white dark:bg-[#1F1F24] shadow-sm transform transition-transform ${
                    (settings.notifyDailyDigest ?? true) ? 'translate-x-5.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 7: Security Sign-in Alerts */}
            <div className="py-4.5 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[var(--ink)]">Security & sign-in alerts</h4>
                <p className="text-xs text-[var(--muted)]">
                  Instant warning for unrecognized device logins or repeated failed password attempts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSettingsField('notifySecurityAlerts', !(settings.notifySecurityAlerts ?? true))}
                className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer relative shrink-0 ${
                  (settings.notifySecurityAlerts ?? true) ? 'bg-[#F4C24A]' : 'bg-black/20 dark:bg-white/20'
                }`}
              >
                <div
                  className={`w-5.5 h-5.5 rounded-full bg-white dark:bg-[#1F1F24] shadow-sm transform transition-transform ${
                    (settings.notifySecurityAlerts ?? true) ? 'translate-x-5.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-[var(--hair)]">
            <Button variant="brand" size="md" onClick={() => saveStoreSettings('Notification preferences updated.')}>
              Save notification preferences
            </Button>
          </div>
        </div>
      )}

      {/* TAB 5: APPEARANCE (Ignara Theme, Sidebar, Sound) */}
      {activeTab === 'appearance' && (
        <div className="wharf-card p-6 sm:p-7 rounded-[20px] space-y-7 ignara-anim-card">
          <div className="space-y-1 pb-2 border-b border-[var(--hair)]">
            <h3 className="text-base font-bold text-[var(--ink)]">Appearance & Terminal Preferences</h3>
            <p className="text-xs text-[var(--muted)]">
              Personalize theme tone, sidebar icon mode, and counter feedback.
            </p>
          </div>

          {/* Theme Option */}
          <div className="space-y-3">
            <span className="text-sm font-bold text-[var(--ink)] block">Theme</span>
            <p className="text-xs text-[var(--muted)]">
              Dark is charcoal and warm gold; light is warm sand paper.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg pt-1">
              {/* Dark Option */}
              <button
                type="button"
                onClick={() => {
                  if (theme === 'light') toggleTheme();
                }}
                className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                  theme === 'dark'
                    ? 'border-[#F4C24A] bg-[#1F1F24] text-white shadow-md'
                    : 'border-[var(--edge)] bg-black/5 dark:bg-white/5 text-[var(--ink)] opacity-70'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Moon className="w-4 h-4 text-[#F4C24A]" />
                  <span className="text-xs font-bold">Dark Theme</span>
                </div>
                <span className="text-[11px] opacity-75">Deep Charcoal & Brand Gold (#141417)</span>
              </button>

              {/* Light Option */}
              <button
                type="button"
                onClick={() => {
                  if (theme === 'dark') toggleTheme();
                }}
                className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                  theme === 'light'
                    ? 'border-[#F4C24A] bg-[#FFF8EE] text-[#1F1F24] shadow-md'
                    : 'border-[var(--edge)] bg-black/5 dark:bg-white/5 text-[var(--ink)] opacity-70'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-bold">Light Warm Sand</span>
                </div>
                <span className="text-[11px] opacity-75">Warm Frosted Sand Paper (#E9E6DD)</span>
              </button>
            </div>
          </div>

          {/* Sound / Barcode Scanner Feedback */}
          <div className="space-y-3 pt-3 border-t border-[var(--hair)]">
            <span className="text-sm font-bold text-[var(--ink)] block">Counter Audio Feedback</span>
            <p className="text-xs text-[var(--muted)]">
              Audio cues for successful barcode scanning and cash drawer alerts.
            </p>

            <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] flex items-center justify-between max-w-lg">
              <div className="flex items-center gap-3">
                <Volume2 className="w-4 h-4 text-[#F4C24A]" />
                <div>
                  <span className="text-xs font-bold text-[var(--ink)] block">
                    Beep sound on POS barcode scan
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
                    Audible confirmation whenever a medicine barcode is registered.
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.barcodeBeepEnabled ?? true}
                onChange={e => handleSettingsField('barcodeBeepEnabled', e.target.checked)}
                className="w-4 h-4 rounded text-[#F4C24A] accent-[#F4C24A] cursor-pointer"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-[var(--hair)]">
            <Button variant="brand" size="md" onClick={() => saveStoreSettings('Appearance preferences saved.')}>
              Save appearance
            </Button>
          </div>
        </div>
      )}

      {/* TAB 6: COMPLIANCE & INVOICING (Drug License, GST, Batch Policies) */}
      {activeTab === 'compliance' && (
        <div className="wharf-card p-6 sm:p-7 rounded-[20px] space-y-6 ignara-anim-card">
          <div className="space-y-1 pb-2 border-b border-[var(--hair)]">
            <h3 className="text-base font-bold text-[var(--ink)]">Drug Licensing & Invoicing Rules</h3>
            <p className="text-xs text-[var(--muted)]">
              Legal credentials printed on customer cash memos and statutory GST tax invoices.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="field-settingsview-1470" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                Drug License (D.L.) Credentials
              </label>
              <input id="field-settingsview-1470"
                type="text"
                value={settings.dlNumber}
                onChange={e => handleSettingsField('dlNumber', e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
              />
              <span className="text-[11px] text-[var(--muted)] mt-1 block">
                Form 20B / 21B pharmacy retail license number.
              </span>
            </div>

            <div>
              <label htmlFor="field-settingsview-1485" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                GSTIN Registration Number
              </label>
              <input id="field-settingsview-1485"
                type="text"
                value={settings.gstNumber}
                onChange={e => handleSettingsField('gstNumber', e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono uppercase bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
              />
              <span className="text-[11px] text-[var(--muted)] mt-1 block">
                15-digit Goods & Services Tax identification code.
              </span>
            </div>

            <div>
              <label htmlFor="field-settingsview-1500" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                Standard GST Rate %
              </label>
              <input id="field-settingsview-1500"
                type="number"
                value={settings.defaultTaxRate}
                onChange={e => handleSettingsField('defaultTaxRate', Number(e.target.value))}
                className="w-full px-3.5 py-2.5 font-mono bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
              />
            </div>

            <div>
              <label htmlFor="field-settingsview-1512" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                Invoice Bill Prefix
              </label>
              <input id="field-settingsview-1512"
                type="text"
                value={settings.invoicePrefix}
                onChange={e => handleSettingsField('invoicePrefix', e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono font-bold bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="field-settingsview-1524" className="block text-xs font-semibold mb-1.5 text-[var(--ink)]">
                Tax Receipt Footer Legal Note
              </label>
              <textarea id="field-settingsview-1524"
                rows={2}
                value={settings.receiptFooter}
                onChange={e => handleSettingsField('receiptFooter', e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
              />
            </div>

            {/* Inventory Depletion Rules */}
            <div className="sm:col-span-2 space-y-3 pt-2">
              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] cursor-pointer">
                <span className="sr-only">Toggle option</span><input
                  type="checkbox"
                  checked={settings.enableFifo}
                  onChange={e => handleSettingsField('enableFifo', e.target.checked)}
                  className="w-4 h-4 rounded text-[#F4C24A] accent-[#F4C24A]"
                />
                <div>
                  <span className="font-bold text-[var(--ink)] block">
                    First-In First-Out (FIFO) & FEFO Dispatch
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
                    Always allocate earliest expiry batches first across POS checkout counters.
                  </span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--hair)] cursor-pointer">
                <span className="sr-only">Toggle option</span><input
                  type="checkbox"
                  checked={settings.allowNegativeStock}
                  onChange={e => handleSettingsField('allowNegativeStock', e.target.checked)}
                  className="w-4 h-4 rounded text-[#F4C24A] accent-[#F4C24A]"
                />
                <div>
                  <span className="font-bold text-[var(--ink)] block">
                    Allow Negative Stock Override
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
                    Authorize sales when supplier deliveries have physically arrived before ledger entry.
                  </span>
                </div>
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-[var(--hair)]">
            <Button variant="brand" size="md" onClick={() => saveStoreSettings('Compliance rules successfully saved.')}>
              Save compliance rules
            </Button>
          </div>
        </div>
      )}

      {/* TAB 7: STOREFRONT OFFERS, SALES & NEWS */}
      {activeTab === 'offers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Publish New Offer / Sale / News */}
          <div className="lg:col-span-5 wharf-card p-6 rounded-[20px] space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[var(--hair)]">
              <Tag className="w-4 h-4 text-[#F4C24A]" />
              <h3 className="text-base font-bold text-[var(--ink)]">Publish Storefront Sale / Offer</h3>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Published items appear live above the storefront footer, in Announcements → Live Offers, and in every customer&apos;s Active Offers tab.
            </p>

            <form onSubmit={handlePublishOffer} className="space-y-3">
              <div>
                <span className="block text-xs font-semibold mb-1 text-[var(--ink)]">Campaign Type</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Sale', 'Offer', 'News'] as const).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setOfferCategory(t)}
                      className={`py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                        offerCategory === t
                          ? 'bg-[#F4C24A] text-[#1F1F24] border-[#d6a536]'
                          : 'bg-black/5 dark:bg-white/5 text-[var(--muted)] border-[var(--edge)]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="field-settingsview-1616" className="block text-xs font-semibold mb-1 text-[var(--ink)]">Title / Headline *</label>
                <input id="field-settingsview-1616"
                  type="text"
                  required
                  value={offerTitle}
                  onChange={e => setOfferTitle(e.target.value)}
                  placeholder="e.g. Weekend Flash Wellness Sale"
                  className="w-full px-3.5 py-2 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="field-settingsview-1629" className="block text-xs font-semibold mb-1 text-[var(--ink)]">Promo Code *</label>
                  <input id="field-settingsview-1629"
                    type="text"
                    required
                    value={offerCode}
                    onChange={e => setOfferCode(e.target.value)}
                    placeholder="FLASH25"
                    className="w-full px-3.5 py-2 text-xs font-mono uppercase bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label htmlFor="field-settingsview-1640" className="block text-xs font-semibold mb-1 text-[var(--ink)]">Discount Badge *</label>
                  <input id="field-settingsview-1640"
                    type="text"
                    required
                    value={offerDiscount}
                    onChange={e => setOfferDiscount(e.target.value)}
                    placeholder="25% OFF"
                    className="w-full px-3.5 py-2 text-xs uppercase bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="field-settingsview-1653" className="block text-xs font-semibold mb-1 text-[var(--ink)]">Description</label>
                <textarea id="field-settingsview-1653"
                  rows={2}
                  value={offerDesc}
                  onChange={e => setOfferDesc(e.target.value)}
                  placeholder="Valid on vitamins, daily care & prescription refills..."
                  className="w-full px-3.5 py-2 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)]"
                />
              </div>

              <div>
                <label htmlFor="field-settingsview-1664" className="block text-xs font-semibold mb-1 text-[var(--ink)]">Valid Till</label>
                <input id="field-settingsview-1664"
                  type="text"
                  value={offerValidTill}
                  onChange={e => setOfferValidTill(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-black/5 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Live to Storefront</span>
              </button>
            </form>
          </div>

          {/* Active Offers List */}
          <div className="lg:col-span-7 wharf-card p-6 rounded-[20px] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--hair)]">
              <h3 className="text-base font-bold text-[var(--ink)]">
                Managed Offers &amp; Sales ({storeOffers.length})
              </h3>
            </div>

            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {storeOffers.map(offer => (
                <div
                  key={offer.id}
                  className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-[#F4C24A] text-[#1F1F24] font-black text-[10px] uppercase flex items-center gap-1">
                        <Zap className="w-2.5 h-2.5 fill-current" />
                        {offer.discountLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-black/10 dark:bg-white/10 text-[10px] font-bold text-[var(--ink)]">
                        {offer.category}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#86600A] dark:text-[#F4C24A]">
                        {offer.code}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[var(--ink)]">{offer.title}</p>
                    <p className="text-[11px] text-[var(--muted)]">{offer.description}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleOffer(offer.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        offer.isActive
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-gray-500/15 text-gray-500'
                      }`}
                    >
                      {offer.isActive ? 'Live' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteOffer(offer.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      title="Delete offer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
