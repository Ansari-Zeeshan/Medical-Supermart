import React, { useState } from "react";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Building2,
  KeyRound,
  CheckCircle2,
  Sun,
  Moon,
  AlertCircle,
  Smartphone,
  Info,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Copy,
  Check,
  X,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.js";
import { useTheme } from "../../context/ThemeContext.js";
import { Button } from "../common/Button.js";
import { api } from "../../services/api.js";
import { validatePasswordStrength } from "../../utils/passwordPolicy.js";

interface LoginViewProps {
  onLoginSuccess?: () => void;
  onBackToPublic?: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLoginSuccess,
  onBackToPublic,
}) => {
  const { login, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Login form state
  const [email, setEmail] = useState<string>("owner@mediseba.com");
  const [password, setPassword] = useState<string>("Owner@Med2026");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 2FA Challenge state
  const [is2FAStep, setIs2FAStep] = useState(false);
  const [otpCode, setOtpCode] = useState("");

  // Password reset modal state
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryOtp, setRecoveryOtp] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);

  const resetPasswordValidation = validatePasswordStrength(resetNewPassword);

  // Credential Reference Helper dropdown state
  const [showCredentialsHelper, setShowCredentialsHelper] = useState(false);
  const [copiedRole, setCopiedRole] = useState<string | null>(null);

  const defaultRolesList = [
    {
      role: "Store Owner",
      email: "owner@mediseba.com",
      pass: "Owner@Med2026",
      scope: "Full Admin & Financial Control",
    },
    {
      role: "Cashier",
      email: "cashier@mediseba.com",
      pass: "Cashier@Med2026",
      scope: "POS Counter & Customer Billing",
    },
    {
      role: "Inventory Manager",
      email: "inventory@mediseba.com",
      pass: "Inventory@Med2026",
      scope: "Stock, POs & Supplier Receipts",
    },
    {
      role: "Viewer",
      email: "viewer@mediseba.com",
      pass: "Viewer@Med2026",
      scope: "Read-Only Audit & Reports",
    },
    {
      role: "Pharmacist",
      email: "pharmacist@mediseba.com",
      pass: "Pharma@Med2026",
      scope: "Prescription & Clinical Verifications",
    },
  ];

  const handleApplyCredential = (item: (typeof defaultRolesList)[0]) => {
    setEmail(item.email);
    setPassword(item.pass);
    setError(null);
    setCopiedRole(item.role);
    setTimeout(() => setCopiedRole(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError("Please enter your work email address.");
      return;
    }
    if (!password) {
      setError("Please enter your security password.");
      return;
    }

    try {
      const res = await login({
        email,
        password,
        otp: is2FAStep ? otpCode : undefined,
      });

      // If backend responded with 2FA requirement
      if (res && res.requires2FA) {
        setIs2FAStep(true);
        setError(null);
        return;
      }

      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err: any) {
      setError(
        err?.message ||
          "Authentication failed. Please verify your credentials.",
      );
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!otpCode || otpCode.length < 6) {
      setError("Please enter the 6-digit authentication code.");
      return;
    }

    try {
      await login({
        email,
        password,
        otp: otpCode.trim(),
      });

      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err: any) {
      setError(
        err?.message ||
          "Invalid 2FA code. Please check your authenticator app.",
      );
    }
  };

  const handleProceedToOtpStep = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    if (!recoveryEmail || !recoveryEmail.includes("@")) {
      setResetError("Please enter a valid registered terminal email.");
      return;
    }
    setForgotStep(2);
  };

  const handleResetPasswordWithOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    if (!recoveryOtp || recoveryOtp.trim().length !== 6) {
      setResetError(
        "Please enter the 6-digit Authenticator verification code.",
      );
      return;
    }

    if (!resetPasswordValidation.isValid) {
      setResetError(
        resetPasswordValidation.message ||
          "Password does not meet required policy criteria.",
      );
      return;
    }

    if (resetNewPassword !== resetConfirmPassword) {
      setResetError("New passwords do not match.");
      return;
    }

    setResetLoading(true);
    try {
      const res = await api.resetPassword({
        email: recoveryEmail.trim(),
        otp: recoveryOtp.trim(),
        newPassword: resetNewPassword,
      });

      setForgotSuccess(
        res.message ||
          "Password successfully reset and hashed. You may now sign in.",
      );
      setEmail(recoveryEmail.trim());
      setPassword(resetNewPassword);

      setTimeout(() => {
        setIsForgotModalOpen(false);
        setForgotSuccess(null);
        setForgotStep(1);
        setRecoveryEmail("");
        setRecoveryOtp("");
        setResetNewPassword("");
        setResetConfirmPassword("");
      }, 2500);
    } catch (err: any) {
      setResetError(
        err.message ||
          "Failed to reset password. Please check your Authenticator OTP code.",
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 relative overflow-hidden bg-[var(--backdrop)] text-[var(--ink)] transition-colors">
      {/* Ambient decorative glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-[#F4C24A]/10 dark:bg-[#F4C24A]/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Top Bar with Return to Public Storefront & Theme Toggle */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
        {onBackToPublic ? (
          <button
            onClick={onBackToPublic}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold text-[var(--ink)] bg-[var(--card)] border border-[var(--edge)] shadow-xs hover:border-[#F4C24A] transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#F4C24A]" />
            <span>Return to Public Storefront</span>
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-2xl text-[var(--muted)] hover:text-[var(--ink)] bg-[var(--card)] border border-[var(--edge)] shadow-xs transition-colors cursor-pointer"
            title={`Switch to ${theme === "light" ? "Dark" : "Light"} Mode`}
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4 text-[#F4C24A]" />
            )}
          </button>
        </div>
      </div>

      {/* Brand Header */}
      <div className="mb-6 text-center space-y-2">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#F4C24A] text-[#1F1F24] shadow-md shadow-[#F4C24A]/20 mb-1">
          <Building2 className="w-7 h-7 stroke-[2.2]" />
        </div>
        <div className="flex items-center justify-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
            Staff & Management Terminal
          </h1>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
            Internal Staff Only
          </span>
        </div>
        <p className="text-xs text-[var(--muted)] font-medium max-w-sm mx-auto">
          Restricted management console for Store Owner, Pharmacist, Cashier &
          Inventory Auditor.
        </p>
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-[420px] rounded-[28px] border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-xl p-6 sm:p-8 space-y-5">
        {!is2FAStep ? (
          <>
            <div>
              <h2 className="text-lg font-bold text-[var(--ink)]">
                Sign in to your terminal
              </h2>
              <p className="text-xs text-[var(--muted)] mt-1">
                Enter your staff credentials to access role operations.
              </p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Standard Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="staff-email"
                  className="text-xs font-semibold text-[var(--ink)] block"
                >
                  Work Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="staff-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                    }}
                    placeholder="name@mediseba.com"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)] focus:outline-hidden focus:border-[#F4C24A] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="staff-password"
                    className="text-xs font-semibold text-[var(--ink)] block"
                  >
                    Security Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryEmail(email);
                      setIsForgotModalOpen(true);
                    }}
                    className="text-[11px] text-[#F4C24A] hover:underline font-semibold cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="staff-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter hashed password"
                    required
                    className="w-full pl-10 pr-10 py-2.5 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] placeholder-[var(--muted)] focus:outline-hidden focus:border-[#F4C24A] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[var(--muted)] select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-[var(--edge)] accent-[#F4C24A] cursor-pointer"
                  />
                  <span>Remember this terminal session</span>
                </label>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="brand"
                size="lg"
                disabled={loading}
                icon={<ArrowRight className="w-4 h-4 stroke-[2.5]" />}
                className="w-full justify-center font-bold text-xs py-3 mt-2 shadow-sm shadow-[#F4C24A]/25"
              >
                {loading ? "Authenticating Terminal..." : "Sign In to Terminal"}
              </Button>
            </form>
          </>
        ) : (
          /* 2FA OTP Challenge Step */
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIs2FAStep(false);
                  setError(null);
                }}
                className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                title="Back to password login"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h2 className="text-base font-bold text-[var(--ink)]">
                  Two-Factor Authentication
                </h2>
                <p className="text-[11px] text-[var(--muted)]">
                  Security verification required for {email}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-400 flex items-start gap-2.5">
              <Smartphone className="w-5 h-5 shrink-0 mt-0.5 text-[#F4C24A]" />
              <p className="text-[11px] leading-relaxed">
                Open <strong>Google Authenticator</strong>,{" "}
                <strong>1Password</strong>, or your TOTP mobile app and enter
                the 6-digit code for Mediseba ERP.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleVerify2FA} className="space-y-4">
              <div className="space-y-1.5 text-center">
                <label
                  htmlFor="two-factor-otp"
                  className="text-xs font-semibold text-[var(--ink)] block"
                >
                  6-Digit OTP Security Code
                </label>
                <input
                  id="two-factor-otp"
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(e.target.value.replace(/\D/g, ""));
                    setError(null);
                  }}
                  placeholder="000000"
                  className="w-48 mx-auto text-center font-mono text-xl tracking-[0.35em] py-2.5 bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                />
              </div>

              <Button
                type="submit"
                variant="brand"
                size="lg"
                disabled={loading || otpCode.length < 6}
                icon={<ArrowRight className="w-4 h-4 stroke-[2.5]" />}
                className="w-full justify-center font-bold text-xs py-3 shadow-sm shadow-[#F4C24A]/25"
              >
                {loading ? "Verifying OTP Code..." : "Verify & Enter Terminal"}
              </Button>
            </form>
          </div>
        )}

        {/* Dynamic RBAC Credentials Reference Drawer */}
        <div className="pt-2 border-t border-[var(--edge)] space-y-2">
          <button
            type="button"
            onClick={() => setShowCredentialsHelper(!showCredentialsHelper)}
            className="w-full flex items-center justify-between text-[11px] text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer py-1"
          >
            <span className="flex items-center gap-1.5 font-semibold">
              <Info className="w-3.5 h-3.5 text-[#F4C24A]" />
              Staff Login Credentials Reference
            </span>
            {showCredentialsHelper ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showCredentialsHelper && (
            <div className="space-y-1.5 p-2.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[11px]">
              <p className="text-[10px] text-[var(--muted)] mb-1">
                Click any role to populate its bcrypt-hashed account into the
                form:
              </p>
              {defaultRolesList.map((item) => (
                <button
                  type="button"
                  key={item.role}
                  onClick={() => handleApplyCredential(item)}
                  className="p-2 rounded-xl border border-[var(--edge)] bg-white/40 dark:bg-white/5 hover:border-[#F4C24A] transition-all cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="truncate text-left">
                    <p className="font-bold text-[var(--ink)] flex items-center gap-1.5">
                      {item.role}
                      <span className="text-[9px] px-1 py-0.2 rounded bg-[#F4C24A]/20 text-[#86600A] dark:text-[#FBE4A6]">
                        {item.pass}
                      </span>
                    </p>
                    <p className="text-[10px] text-[var(--muted)] truncate">
                      {item.email}
                    </p>
                  </div>
                  <div className="shrink-0 text-[10px] font-semibold text-[#F4C24A]">
                    {copiedRole === item.role ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3 h-3 text-[var(--muted)]" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Security badges */}
        <div className="pt-1 flex flex-col sm:flex-row items-center justify-between text-[10px] text-[var(--muted)] gap-1">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            httpOnly Cookie Secured • Helmet & MongoDB
          </span>
          <span>Bcrypt Salt (10 rounds) & 8+ Char Policy Active</span>
        </div>
      </div>

      {/* Forgot Password Modal with 2FA Authenticator Verification */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[24px] border border-[var(--edge)] bg-[var(--card)] shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-[var(--edge)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F4C24A]/15 text-[#1F1F24] dark:text-[#F4C24A] flex items-center justify-center">
                  <KeyRound className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">
                    Reset Terminal Access
                  </h3>
                  <p className="text-[11px] text-[var(--muted)]">
                    2FA Authenticator Verification
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsForgotModalOpen(false);
                  setForgotStep(1);
                  setResetError(null);
                  setForgotSuccess(null);
                }}
                className="w-7 h-7 rounded-lg border border-[var(--edge)] text-[var(--muted)] hover:text-[var(--ink)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Security Advisory Notice */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900/90 dark:text-amber-200/90 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                <strong>Notice:</strong> To reset your password, you must verify
                your identity using a 6-digit code from your Authenticator app
                (Google Authenticator, Microsoft Authenticator, Authy, or
                1Password).
              </p>
            </div>

            {resetError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{resetError}</span>
              </div>
            )}

            {forgotSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span className="font-semibold leading-relaxed">
                  {forgotSuccess}
                </span>
              </div>
            ) : forgotStep === 1 ? (
              <form onSubmit={handleProceedToOtpStep} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="recovery-email"
                    className="text-xs font-semibold text-[var(--ink)] block"
                  >
                    Registered Terminal Email
                  </label>
                  <input
                    id="recovery-email"
                    type="email"
                    value={recoveryEmail}
                    onChange={(e) => {
                      setRecoveryEmail(e.target.value);
                      setResetError(null);
                    }}
                    placeholder="e.g. owner@mediseba.com"
                    required
                    className="w-full px-3.5 py-2.5 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                  />
                  <p className="text-[11px] text-[var(--muted)]">
                    Enter the staff account email associated with your
                    Authenticator setup.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--edge)]">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsForgotModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="brand"
                    size="sm"
                    disabled={!recoveryEmail || !recoveryEmail.includes("@")}
                  >
                    Next: Verify Authenticator Code
                  </Button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={handleResetPasswordWithOtp}
                className="space-y-3.5"
              >
                <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center justify-between text-xs">
                  <div className="truncate">
                    <span className="text-[10px] text-[var(--muted)] block">
                      Resetting access for:
                    </span>
                    <span className="font-bold text-[var(--ink)] truncate block">
                      {recoveryEmail}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="text-[11px] font-semibold text-[#F4C24A] hover:underline cursor-pointer"
                  >
                    Change Email
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="recovery-otp"
                    className="text-xs font-semibold text-[var(--ink)] block"
                  >
                    6-Digit Authenticator Code
                  </label>
                  <input
                    id="recovery-otp"
                    type="text"
                    maxLength={6}
                    value={recoveryOtp}
                    onChange={(e) => {
                      setRecoveryOtp(e.target.value.replace(/\D/g, ""));
                      setResetError(null);
                    }}
                    placeholder="000 000"
                    required
                    className="w-full text-center tracking-[0.35em] font-mono text-lg font-bold py-2 px-3 bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                  />
                  <p className="text-[10px] text-[var(--muted)] text-center">
                    Check Google Authenticator, Microsoft Authenticator, Authy,
                    or 1Password
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-new-password"
                    className="text-xs font-semibold text-[var(--ink)] block"
                  >
                    New Terminal Password
                  </label>
                  <input
                    id="reset-new-password"
                    type="password"
                    value={resetNewPassword}
                    onChange={(e) => {
                      setResetNewPassword(e.target.value);
                      setResetError(null);
                    }}
                    placeholder="e.g. Pharma@Secure2026"
                    required
                    className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                  />
                </div>

                {/* Real-time Password Strength Criteria Checklist */}
                {resetNewPassword.length > 0 && (
                  <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] space-y-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[var(--ink)]">
                        Password Policy Checklist
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${resetPasswordValidation.isValid ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/10 text-amber-600 dark:text-amber-400"}`}
                      >
                        {resetPasswordValidation.isValid
                          ? "All Criteria Met"
                          : "Incomplete"}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <span
                        className={`flex items-center gap-1.5 ${resetPasswordValidation.checks.hasMinLength ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-[var(--muted)]"}`}
                      >
                        <Check
                          className={`w-3.5 h-3.5 ${resetPasswordValidation.checks.hasMinLength ? "opacity-100" : "opacity-25"}`}
                        />
                        At least 8 characters
                      </span>
                      <span
                        className={`flex items-center gap-1.5 ${resetPasswordValidation.checks.hasUpperCase ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-[var(--muted)]"}`}
                      >
                        <Check
                          className={`w-3.5 h-3.5 ${resetPasswordValidation.checks.hasUpperCase ? "opacity-100" : "opacity-25"}`}
                        />
                        1 Uppercase letter (A-Z)
                      </span>
                      <span
                        className={`flex items-center gap-1.5 ${resetPasswordValidation.checks.hasLowerCase ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-[var(--muted)]"}`}
                      >
                        <Check
                          className={`w-3.5 h-3.5 ${resetPasswordValidation.checks.hasLowerCase ? "opacity-100" : "opacity-25"}`}
                        />
                        1 Lowercase letter (a-z)
                      </span>
                      <span
                        className={`flex items-center gap-1.5 ${resetPasswordValidation.checks.hasNumber ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-[var(--muted)]"}`}
                      >
                        <Check
                          className={`w-3.5 h-3.5 ${resetPasswordValidation.checks.hasNumber ? "opacity-100" : "opacity-25"}`}
                        />
                        1 Number (0-9)
                      </span>
                      <span
                        className={`flex items-center gap-1.5 sm:col-span-2 ${resetPasswordValidation.checks.hasSpecialChar ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-[var(--muted)]"}`}
                      >
                        <Check
                          className={`w-3.5 h-3.5 ${resetPasswordValidation.checks.hasSpecialChar ? "opacity-100" : "opacity-25"}`}
                        />
                        1 Special symbol (!@#$%^&*()_+-=[]&#123;&#125;)
                      </span>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-confirm-password"
                    className="text-xs font-semibold text-[var(--ink)] block"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="reset-confirm-password"
                    type="password"
                    value={resetConfirmPassword}
                    onChange={(e) => {
                      setResetConfirmPassword(e.target.value);
                      setResetError(null);
                    }}
                    placeholder="Re-type new password"
                    required
                    className="w-full px-3.5 py-2 text-xs bg-white/60 dark:bg-white/5 border border-[var(--edge)] rounded-xl text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
                  />
                  {resetConfirmPassword.length > 0 &&
                    resetNewPassword !== resetConfirmPassword && (
                      <p className="text-[11px] text-rose-500 font-medium">
                        Passwords do not match.
                      </p>
                    )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--edge)]">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setForgotStep(1)}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    variant="brand"
                    size="sm"
                    disabled={
                      resetLoading ||
                      recoveryOtp.trim().length !== 6 ||
                      !resetPasswordValidation.isValid ||
                      resetNewPassword !== resetConfirmPassword
                    }
                    icon={
                      resetLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                      )
                    }
                  >
                    {resetLoading
                      ? "Resetting Password..."
                      : "Reset & Save Password"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
