import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  User,
  ArrowRight,
  Phone,
  Mail,
  Lock
} from 'lucide-react';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult
} from 'firebase/auth';
import { auth, googleProvider, facebookProvider } from '../../config/firebase.js';
import { Modal } from '../common/Modal.js';
import { CustomerProfile, NEW_USER_WELCOME_POINTS } from './types.js';
import { DEMO_SAVED_ADDRESSES } from './publicData.js';

interface PublicAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (customer: CustomerProfile) => void;
  notice?: string | null;
}

const mapFirebaseError = (err: any): string => {
  const code = err?.code || '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing authentication.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/operation-not-allowed':
      return 'This sign-in provider is not enabled yet in your Firebase Console.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials or create an account.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-phone-number':
      return 'Please enter a valid phone number with country code (e.g. +91 98200 44556).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/billing-not-enabled':
      return 'Firebase Phone SMS requires billing or test phone numbers configured in Firebase Console. Try Email/Password or Google Sign-In.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
};

export const PublicAuthModal: React.FC<PublicAuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  notice
}) => {
  const [authMethod, setAuthMethod] = useState<'email' | 'otp'>('email');
  const [emailMode, setEmailMode] = useState<'signin' | 'signup'>('signin');

  // Email / Password fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Phone OTP fields
  const [userName, setUserName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('+91 ');
  const [otpStep, setOtpStep] = useState<1 | 2>(1);
  const [otpCode, setOtpCode] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    let interval: any;
    if (otpStep === 2 && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpStep, resendTimer]);

  // Reset state on modal open
  useEffect(() => {
    if (isOpen) {
      setOtpStep(1);
      setOtpCode('');
      setError(null);
      setConfirmationResult(null);
    }
  }, [isOpen]);

  const buildCustomerProfile = (
    uid: string,
    displayName: string,
    userEmail: string,
    phoneNum: string,
    avatarUrl?: string | null
  ): CustomerProfile => ({
    id: uid,
    name: displayName || 'Mediseba User',
    email: userEmail || 'user@mediseba.com',
    phone: phoneNum || '+91 98200 44556',
    avatar: avatarUrl || undefined,
    loyaltyPoints: NEW_USER_WELCOME_POINTS,
    savedAddresses: DEMO_SAVED_ADDRESSES
  });

  // 1. Firebase Google Sign-In
  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      onLoginSuccess(
        buildCustomerProfile(
          user.uid,
          user.displayName || 'Google User',
          user.email || '',
          user.phoneNumber || '+91 98200 44556',
          user.photoURL
        )
      );
      onClose();
    } catch (err: any) {
      setError(mapFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  // 2. Firebase Facebook Sign-In
  const handleFacebookSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, facebookProvider);
      const user = result.user;
      onLoginSuccess(
        buildCustomerProfile(
          user.uid,
          user.displayName || 'Facebook User',
          user.email || '',
          user.phoneNumber || '+91 98200 44556',
          user.photoURL
        )
      );
      onClose();
    } catch (err: any) {
      setError(mapFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  // 3. Firebase Email & Password Sign-In / Sign-Up
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (emailMode === 'signup' && fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (emailMode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim() });
        }
        onLoginSuccess(
          buildCustomerProfile(
            cred.user.uid,
            fullName.trim(),
            cred.user.email || email.trim(),
            cred.user.phoneNumber || '+91 98200 44556'
          )
        );
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        onLoginSuccess(
          buildCustomerProfile(
            cred.user.uid,
            cred.user.displayName || email.split('@')[0],
            cred.user.email || email.trim(),
            cred.user.phoneNumber || '+91 98200 44556'
          )
        );
      }
      onClose();
    } catch (err: any) {
      setError(mapFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  // 4. Firebase Phone OTP Sign-In
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!userName.trim() || userName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const digits = mobileNumber.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const formattedE164 = mobileNumber.trim().startsWith('+')
      ? `+${digits}`
      : `+91${digits.slice(-10)}`;

    setLoading(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, 'firebase-recaptcha-container', {
          size: 'invisible'
        });
      }
      const confirmation = await signInWithPhoneNumber(auth, formattedE164, recaptchaRef.current);
      setConfirmationResult(confirmation);
      setOtpStep(2);
      setResendTimer(30);
    } catch (err: any) {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // Ignore cleanup error
        }
        recaptchaRef.current = null;
      }
      setError(mapFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!confirmationResult) {
      setError('OTP session expired. Please request a new OTP.');
      return;
    }
    if (otpCode.length !== 6) {
      setError('Please enter the 6-digit OTP code.');
      return;
    }

    setLoading(true);
    try {
      const cred = await confirmationResult.confirm(otpCode);
      if (userName.trim()) {
        await updateProfile(cred.user, { displayName: userName.trim() });
      }
      onLoginSuccess(
        buildCustomerProfile(
          cred.user.uid,
          userName.trim(),
          cred.user.email || `${userName.toLowerCase().replace(/\s+/g, '.')}@mediseba.in`,
          cred.user.phoneNumber || mobileNumber.trim()
        )
      );
      onClose();
    } catch (err: any) {
      setError(mapFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={emailMode === 'signup' ? 'Create Mediseba Account' : 'Sign In to Mediseba'}
      subtitle="Secured by Firebase Authentication • Social, Email or Mobile OTP"
      icon={<ShieldCheck className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
      maxWidth="md"
    >
      <div className="space-y-4 text-[var(--ink)]">
        {/* Invisible reCAPTCHA container for Firebase Phone Auth */}
        <div id="firebase-recaptcha-container" />

        {notice && (
          <div className="p-3 rounded-xl bg-[#F4C24A]/15 border border-[#F4C24A]/45 text-[#86600A] dark:text-[#F4C24A] text-xs font-bold flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Top-Level Sign In / Sign Up Mode Switcher */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-extrabold">
          <button
            type="button"
            onClick={() => {
              setEmailMode('signin');
              setError(null);
            }}
            className={`py-2 rounded-xl transition-all cursor-pointer ${
              emailMode === 'signin'
                ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setEmailMode('signup');
              setError(null);
            }}
            className={`py-2 rounded-xl transition-all cursor-pointer ${
              emailMode === 'signup'
                ? 'bg-[#F4C24A] text-[#1F1F24] shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Welcome Reward Callout */}
        <div className="p-3 rounded-2xl bg-[#F4C24A]/10 border border-[#F4C24A]/25 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#F4C24A] text-[#1F1F24] flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
            🎁
          </div>
          <div>
            <p className="text-xs font-bold text-[var(--ink)]">
              Instant 50 Welcome Points
            </p>
            <p className="text-[10px] text-[var(--muted)]">
              New user welcome bonus automatically credited (5 points = ₹1 off).
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* 1-Click Firebase Social Sign-In: Google & Facebook */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="py-2.5 px-3 rounded-2xl border border-[var(--edge)] bg-[var(--card)] hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold text-[var(--ink)] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-98 disabled:opacity-50"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Google</span>
          </button>

          <button
            type="button"
            onClick={handleFacebookSignIn}
            disabled={loading}
            className="py-2.5 px-3 rounded-2xl border border-[var(--edge)] bg-[var(--card)] hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold text-[var(--ink)] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-98 disabled:opacity-50"
          >
            <svg className="w-4 h-4 shrink-0" fill="#1877F2" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            <span>Facebook</span>
          </button>
        </div>

        {/* Auth Method Switcher: Email/Password vs Mobile OTP */}
        <div className="flex p-1 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setAuthMethod('email');
              setError(null);
            }}
            className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
              authMethod === 'email'
                ? 'bg-[#F4C24A] text-[#1F1F24] shadow-2xs'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Email &amp; Password
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMethod('otp');
              setError(null);
            }}
            className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
              authMethod === 'otp'
                ? 'bg-[#F4C24A] text-[#1F1F24] shadow-2xs'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Mobile OTP
          </button>
        </div>

        {/* Method A: Firebase Email & Password */}
        {authMethod === 'email' && (
          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-[var(--muted)] uppercase tracking-wider">
                {emailMode === 'signin' ? 'Sign In with Email' : 'Create New Account'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEmailMode(m => (m === 'signin' ? 'signup' : 'signin'));
                  setError(null);
                }}
                className="font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline cursor-pointer"
              >
                {emailMode === 'signin' ? 'New user? Register' : 'Have account? Sign In'}
              </button>
            </div>

            {emailMode === 'signup' && (
              <div className="relative">
                <User className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Full Name (e.g. Aarav Mehta)"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] focus:border-[#F4C24A] text-xs text-[var(--ink)] placeholder-[var(--muted)] outline-hidden transition-all"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] focus:border-[#F4C24A] text-xs text-[var(--ink)] placeholder-[var(--muted)] outline-hidden transition-all"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password (min. 6 characters)"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] focus:border-[#F4C24A] text-xs text-[var(--ink)] placeholder-[var(--muted)] outline-hidden transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>{emailMode === 'signin' ? 'Sign In with Email' : 'Create Firebase Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Method B: Firebase Mobile OTP */}
        {authMethod === 'otp' && (
          otpStep === 1 ? (
            <form onSubmit={handleSendOtp} className="space-y-3">
              <div>
                <label htmlFor="field-publicauthmodal-534" className="text-[11px] font-bold text-[var(--muted)] block mb-1">
                  Your Full Name <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3 pointer-events-none" />
                  <input id="field-publicauthmodal-534"
                    type="text"
                    required
                    value={userName}
                    onChange={e => setUserName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] focus:border-[#F4C24A] text-xs text-[var(--ink)] placeholder-[var(--muted)] outline-hidden transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="field-publicauthmodal-551" className="text-[11px] font-bold text-[var(--muted)] block mb-1">
                  Mobile Number <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3 pointer-events-none" />
                  <input id="field-publicauthmodal-551"
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={e => setMobileNumber(e.target.value)}
                    placeholder="+91 98200 44556"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] focus:border-[#F4C24A] text-xs font-mono text-[var(--ink)] placeholder-[var(--muted)] outline-hidden transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending Firebase OTP...</span>
                  </>
                ) : (
                  <>
                    <span>Send 6-Digit OTP</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-[var(--ink)] block">{userName}</span>
                  <span className="text-[11px] text-[var(--muted)] font-mono">{mobileNumber}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setOtpStep(1)}
                  className="text-[11px] font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline cursor-pointer"
                >
                  Change
                </button>
              </div>

              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={e => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full py-2.5 text-center text-lg font-mono font-extrabold tracking-widest rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] focus:border-[#F4C24A] text-[var(--ink)] outline-hidden transition-all"
              />

              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="w-full py-3 px-4 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Code...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify &amp; Sign In</span>
                  </>
                )}
              </button>
            </form>
          )
        )}

        {/* DPDP Act 2023 Statutory Notice */}
        <p className="text-[10px] text-center text-[var(--muted)] leading-relaxed">
          By continuing, you agree to Mediseba&apos;s Terms of Service and statutory data protection under DPDP Act 2023.
        </p>
      </div>
    </Modal>
  );
};
