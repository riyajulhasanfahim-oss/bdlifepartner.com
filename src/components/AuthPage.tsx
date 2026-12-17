import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import {
  isDesignatedAdminEmail,
  useMatrimony,
  type RegisterAccountPayload,
} from '../context/MatrimonyContext';
import {
  AGE_OPTIONS,
  BANGLADESH_DISTRICTS,
  toBanglaDigits,
  translateDistrict,
} from '../data/bilingual';
import type { Gender, ManagedBy, ProfessionCategory, Religion } from '../types/matrimony';
import type { QuickRegistrationDraft } from './HeroSearch';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
  onSuccess: () => void;
  onAdminSuccess: () => void;
  onBackHome: () => void;
  onGoToAssisted: () => void;
}

function GoogleLogoSvg() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function AuthPage({
  initialMode = 'login',
  onSuccess,
  onAdminSuccess,
  onBackHome,
  onGoToAssisted,
}: AuthPageProps) {
  const {
    lang,
    user,
    isAdmin,
    adminEmail,
    signInWithGoogleAccount,
    signInWithCredentials,
    submitAdminLoginStep1,
    verifyAdminSecurityCode,
    claimAdminCredentials,
    registerWithCredentials,
    requestPasswordReset,
  } = useMatrimony();

  const isBn = lang === 'bn';

  const [mode, setMode] = useState<'login' | 'register' | 'reset' | 'admin-code' | 'admin-setup'>(
    initialMode,
  );
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Two-step Admin verification state (held strictly in memory)
  const [adminChallengeToken, setAdminChallengeToken] = useState<string | null>(null);
  const [adminPendingEmail, setAdminPendingEmail] = useState('');
  const [adminPendingPassword, setAdminPendingPassword] = useState('');
  const [securityCode, setSecurityCode] = useState('');
  const [showSecurityCode, setShowSecurityCode] = useState(false);

  const [regForm, setRegForm] = useState<RegisterAccountPayload>({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    managedBy: 'self',
    gender: 'bride',
    age: 18,
    religion: 'Muslim',
    homeDistrict: 'Dhaka',
    currentCity: 'Dhaka',
    education: '',
    profession: '',
    professionCategory: 'Other',
    guardianName: '',
    guardianRelation: 'Father',
  });

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg(null);
  }, [initialMode]);

  // Pre-fill from homepage hero quick-registration card if present
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('bdlp_quick_reg');
      if (!raw) return;
      const draft = JSON.parse(raw) as Partial<QuickRegistrationDraft>;
      setRegForm((prev) => ({
        ...prev,
        managedBy: draft.managedBy || prev.managedBy,
        gender: draft.gender || prev.gender,
        religion: draft.religion || prev.religion,
        homeDistrict: draft.homeDistrict || prev.homeDistrict,
        currentCity: draft.homeDistrict || prev.currentCity,
        phone: draft.phone || prev.phone,
      }));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const hasMemberSession = Boolean(user && !isDesignatedAdminEmail(user.email));

  // If already logged in (and not currently completing 2-step Admin verification), show quick continue card
  if ((isAdmin || hasMemberSession) && mode !== 'admin-code' && mode !== 'admin-setup') {
    return (
      <section className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white rounded-3xl border border-[#D6E2FF] shadow-xl p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#081A4B]">
            {isBn ? 'আপনি লগইন করা আছেন' : 'You Are Signed In'}
          </h1>
          <p className="text-sm text-[#475569]">
            {isAdmin ? adminEmail || user?.email : user?.displayName || user?.email}
          </p>
          <button
            type="button"
            onClick={isAdmin ? onAdminSuccess : onSuccess}
            className="w-full min-h-[48px] px-5 py-3 rounded-full text-sm font-bold text-white bg-gradient-to-r from-[#163B9E] to-[#2563EB] hover:from-[#1E40AF] hover:to-[#1D4ED8] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>
              {isAdmin
                ? isBn
                  ? 'এডমিন প্যানেলে যান'
                  : 'Go to Admin Panel'
                : isBn
                  ? 'আমার ড্যাশবোর্ডে যান'
                  : 'Go to My Dashboard'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    );
  }

  const handleGoogleContinue = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await signInWithGoogleAccount();
      if (res.ok) {
        onSuccess();
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const reservedAdmin = isDesignatedAdminEmail(identifier);

      // Step 1: Check if this is the designated Admin email on the server
      const adminStep1 = await submitAdminLoginStep1(identifier, password);
      if (adminStep1.isAdminCandidate || reservedAdmin) {
        if (adminStep1.needsSetup) {
          setAdminPendingEmail(identifier.trim().toLowerCase());
          setAdminPendingPassword(password);
          setSecurityCode('');
          setMode('admin-setup');
          return;
        }
        if (adminStep1.requiresSecurityCode && adminStep1.challengeToken) {
          setAdminChallengeToken(adminStep1.challengeToken);
          setAdminPendingEmail(identifier.trim().toLowerCase());
          setAdminPendingPassword(password);
          setSecurityCode('');
          setMode('admin-code');
          return;
        }
        // Admin email entered with wrong password or server unreachable — NEVER fall through to User Panel
        setErrorMsg(
          adminStep1.error ||
            (isBn
              ? 'এডমিন পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।'
              : 'Invalid admin password. Please try again.'),
        );
        return;
      }

      // Non-admin email: proceed strictly to normal User Panel sign-in
      const res = await signInWithCredentials(identifier, password);
      if (res.ok) {
        onSuccess();
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAdminCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminChallengeToken) {
      setMode('login');
      return;
    }
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await verifyAdminSecurityCode(
        adminChallengeToken,
        securityCode,
        adminPendingPassword,
      );
      if (res.ok) {
        setAdminChallengeToken(null);
        setAdminPendingPassword('');
        setSecurityCode('');
        onAdminSuccess();
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAdminSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await claimAdminCredentials(
        adminPendingEmail,
        adminPendingPassword,
        securityCode,
      );
      if (res.ok) {
        setAdminPendingPassword('');
        setSecurityCode('');
        onAdminSuccess();
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (regForm.password.length < 6) {
      setErrorMsg(
        isBn
          ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
          : 'Password must be at least 6 characters long.',
      );
      return;
    }
    setBusy(true);
    try {
      const res = await registerWithCredentials(regForm);
      if (res.ok) {
        try {
          sessionStorage.removeItem('bdlp_quick_reg');
        } catch {
          // Ignore storage error
        }
        onSuccess();
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResetSent(false);
    setBusy(true);
    try {
      const res = await requestPasswordReset(resetIdentifier);
      if (res.ok) {
        setResetSent(true);
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="max-w-xl mx-auto px-4 sm:px-6 py-7 sm:py-12">
      <button
        type="button"
        onClick={onBackHome}
        className="mb-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#163B9E] hover:text-[#081A4B] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{isBn ? 'হোমপেজে ফিরে যান' : 'Back to Home'}</span>
      </button>

      {/* Main Clean Centered Card Matching Reference Screenshot Structure */}
      <div className="bg-white rounded-3xl border border-[#D6E2FF] border-t-4 border-t-[#FACC15] shadow-xl shadow-[#081A4B]/10 p-6 sm:p-8">
        {mode === 'login' && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#081A4B]">
                {isBn ? 'আবার স্বাগতম' : 'Welcome Back'}
              </h1>
              <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
                {isBn
                  ? 'সদস্য ও ঘটকের ক্লায়েন্টরা এখানে ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।'
                  : 'Members and assisted matchmaking clients can sign in below using email and password.'}
              </p>
            </div>

            {/* Dedicated Google Button — ONLY place that opens Google login */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogleContinue()}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-white hover:bg-[#F8FAFF] border border-[#CBD5E1] hover:border-[#93C5FD] text-[#0F172A] text-sm font-semibold flex items-center justify-center gap-3 shadow-xs transition-colors cursor-pointer"
              >
                <GoogleLogoSvg />
                <span>{isBn ? 'Google-এর ব্যবহার চালিয়ে যান' : 'Continue with Google'}</span>
              </button>
            </div>

            <div className="relative flex items-center justify-center py-1">
              <div className="border-t border-[#E2E8F0] w-full" />
              <span className="bg-white px-3 text-xs text-[#64748B] whitespace-nowrap">
                {isBn ? 'অথবা ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন' : 'Or sign in with email & password'}
              </span>
              <div className="border-t border-[#E2E8F0] w-full" />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 leading-relaxed"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="auth-identifier"
                  className="block text-sm font-bold text-[#081A4B] mb-1.5"
                >
                  {isBn ? 'ইমেইল ঠিকানা' : 'Email Address'}
                </label>
                <input
                  id="auth-identifier"
                  type="email"
                  required
                  autoComplete="email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
                />
                <p className="mt-1.5 text-xs text-[#64748B]">
                  {isBn
                    ? 'পাসওয়ার্ড ভুলে গেলে এই ইমেইলেই ফ্রি রিসেট লিংক পাঠানো যাবে।'
                    : 'Use your registered email so free password reset links can reach you.'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-bold text-[#081A4B] mb-1.5"
                >
                  {isBn ? 'পাসওয়ার্ড' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[48px] pl-4 pr-11 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#64748B] hover:text-[#081A4B] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setResetSent(false);
                    setResetIdentifier(identifier.includes('@') ? identifier : '');
                    setMode('reset');
                  }}
                  className="mt-2 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  {isBn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot password?'}
                </button>
              </div>

              {/* Bold Pill Primary CTA + Secondary Pill Action (Matching Screenshot Rhythm) */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[48px] px-7 py-2.5 rounded-full bg-gradient-to-r from-[#163B9E] to-[#2563EB] hover:from-[#0F2D7A] hover:to-[#1D4ED8] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md shadow-[#1D4ED8]/25 transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4 text-[#FDE047]" />
                  <span>
                    {busy
                      ? isBn
                        ? 'সাইন ইন হচ্ছে...'
                        : 'Signing in...'
                      : isBn
                        ? 'সাইন ইন'
                        : 'Sign In'}
                  </span>
                </button>

                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setMode('register');
                    }}
                    className="w-full min-h-[46px] px-5 py-2.5 rounded-full border border-[#F59E0B] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#081A4B] text-sm font-bold transition-colors cursor-pointer"
                  >
                    {isBn
                      ? 'নতুন সদস্য? সম্পূর্ণ ফ্রি অ্যাকাউন্ট তৈরি করুন'
                      : 'New Member? Create a Free Account'}
                  </button>
                </div>
              </div>
            </form>

            {/* Bottom Links matching screenshot */}
            <div className="pt-3 border-t border-[#E8F0FE] text-xs sm:text-sm text-[#475569] flex flex-wrap items-center gap-2">
              <span>{isBn ? 'নতুন?' : 'New here?'}</span>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setMode('register');
                }}
                className="font-bold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                {isBn ? 'ফ্রি রেজিস্ট্রেশন' : 'Free Registration'}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onGoToAssisted}
                className="font-semibold text-[#B45309] hover:underline cursor-pointer"
              >
                {isBn ? 'ঘটক সেবা' : 'Assisted Matchmaking'}
              </button>
            </div>
          </div>
        )}

        {mode === 'register' && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#081A4B]">
                {isBn ? 'ফ্রি রেজিস্ট্রেশন' : 'Free Registration'}
              </h1>
              <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
                {isBn
                  ? 'বিনামূল্যে নতুন অ্যাকাউন্ট তৈরি করুন। আপনার নাম, মোবাইল নম্বর ও অভিভাবকের তথ্য সম্পূর্ণ গোপন থাকবে।'
                  : 'Create your free account and biodata in one step. Your real name and phone number remain strictly private.'}
              </p>
            </div>

            {/* Optional Google Sign-Up Button */}
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleGoogleContinue()}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-white hover:bg-[#F8FAFF] border border-[#CBD5E1] hover:border-[#93C5FD] text-[#0F172A] text-sm font-semibold flex items-center justify-center gap-3 shadow-xs transition-colors cursor-pointer"
            >
              <GoogleLogoSvg />
              <span>{isBn ? 'Google-এর ব্যবহার চালিয়ে যান' : 'Continue with Google'}</span>
            </button>

            <div className="relative flex items-center justify-center py-1">
              <div className="border-t border-[#E2E8F0] w-full" />
              <span className="bg-white px-3 text-xs text-[#64748B] whitespace-nowrap">
                {isBn ? 'অথবা তথ্য দিয়ে অ্যাকাউন্ট তৈরি করুন' : 'Or create account with your details'}
              </span>
              <div className="border-t border-[#E2E8F0] w-full" />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 leading-relaxed"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Account Credentials Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'পাত্র বা পাত্রীর পূর্ণ নাম *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={regForm.fullName}
                    onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                    placeholder={isBn ? 'আসল নাম (পাবলিকলি গোপন থাকবে)' : 'Real name (kept private)'}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'ইমেইল ঠিকানা (লগইনের জন্য) *' : 'Email Address (For Login) *'}
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={120}
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    placeholder="name@gmail.com"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'যোগাযোগের মোবাইল নম্বর *' : 'Contact Mobile Number *'}
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={8}
                    maxLength={30}
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    placeholder="017XXXXXXXX"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm font-mono-tabular focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *' : 'Password (min 6 chars) *'}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full min-h-[44px] pl-3.5 pr-11 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#64748B] hover:text-[#081A4B] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Biodata Essentials Section */}
              <div className="pt-3 border-t border-[#E8F0FE] grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'প্রোফাইল কার জন্য' : 'Profile For'}
                  </label>
                  <select
                    value={regForm.managedBy}
                    onChange={(e) =>
                      setRegForm({ ...regForm, managedBy: e.target.value as ManagedBy })
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFF] text-sm focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="self">{isBn ? 'নিজের জন্য' : 'Self'}</option>
                    <option value="father">{isBn ? 'ছেলে/মেয়ে (পিতা)' : 'Son / Daughter (Father)'}</option>
                    <option value="mother">{isBn ? 'ছেলে/মেয়ে (মাতা)' : 'Son / Daughter (Mother)'}</option>
                    <option value="brother">{isBn ? 'ভাই / বোন' : 'Sibling'}</option>
                    <option value="guardian">{isBn ? 'অভিভাবক' : 'Guardian'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'পাত্র / পাত্রী' : 'Biodata Type'}
                  </label>
                  <select
                    value={regForm.gender}
                    onChange={(e) =>
                      setRegForm({ ...regForm, gender: e.target.value as Gender })
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFF] text-sm focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="bride">{isBn ? 'পাত্রী (Bride)' : 'Bride'}</option>
                    <option value="groom">{isBn ? 'পাত্র (Groom)' : 'Groom'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'বয়স (১৮–৬০) *' : 'Age (18–60) *'}
                  </label>
                  <select
                    required
                    value={regForm.age}
                    onChange={(e) =>
                      setRegForm({ ...regForm, age: Number(e.target.value) })
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFF] text-sm font-mono-tabular focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {AGE_OPTIONS.map((ageVal) => (
                      <option key={ageVal} value={ageVal}>
                        {isBn ? `${toBanglaDigits(ageVal)} বছর` : `${ageVal} years`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'ধর্ম' : 'Religion'}
                  </label>
                  <select
                    value={regForm.religion}
                    onChange={(e) =>
                      setRegForm({ ...regForm, religion: e.target.value as Religion })
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFF] text-sm focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="Muslim">{isBn ? 'মুসলিম' : 'Muslim'}</option>
                    <option value="Hindu">{isBn ? 'হিন্দু' : 'Hindu'}</option>
                    <option value="Christian">{isBn ? 'খ্রিস্টান' : 'Christian'}</option>
                    <option value="Buddhist">{isBn ? 'বৌদ্ধ' : 'Buddhist'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'নিজ জেলা (৬৪ জেলা)' : 'Home District (64 Districts)'}
                  </label>
                  <select
                    value={regForm.homeDistrict}
                    onChange={(e) =>
                      setRegForm({
                        ...regForm,
                        homeDistrict: e.target.value,
                        currentCity:
                          regForm.currentCity === regForm.homeDistrict
                            ? e.target.value
                            : regForm.currentCity,
                      })
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFF] text-sm focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {BANGLADESH_DISTRICTS.map((dist) => (
                      <option key={dist} value={dist}>
                        {translateDistrict(dist, lang)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'বর্তমান শহর *' : 'Current City *'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={regForm.currentCity}
                    onChange={(e) => setRegForm({ ...regForm, currentCity: e.target.value })}
                    placeholder={isBn ? 'যেমন: ধানমন্ডি, ঢাকা' : 'e.g. Dhaka'}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'শিক্ষাগত যোগ্যতা *' : 'Education *'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={regForm.education}
                    onChange={(e) => setRegForm({ ...regForm, education: e.target.value })}
                    placeholder={isBn ? 'যেমন: B.Sc / MBA / MBBS' : 'e.g. B.Sc / MBA'}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'পেশার ধরন' : 'Profession Category'}
                  </label>
                  <select
                    value={regForm.professionCategory}
                    onChange={(e) =>
                      setRegForm({
                        ...regForm,
                        professionCategory: e.target.value as ProfessionCategory,
                      })
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFF] text-sm focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="Doctor">Doctor</option>
                    <option value="Engineer">Engineer</option>
                    <option value="IT/Software">IT / Software</option>
                    <option value="Banker">Banker</option>
                    <option value="BCS/Govt">BCS / Govt</option>
                    <option value="Architect">Architect</option>
                    <option value="Academic">Academic</option>
                    <option value="Business">Business</option>
                    <option value="Other">{isBn ? 'অন্যান্য' : 'Other'}</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'বর্তমান পেশা *' : 'Current Profession *'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={regForm.profession}
                    onChange={(e) => setRegForm({ ...regForm, profession: e.target.value })}
                    placeholder={isBn ? 'যেমন: সফটওয়্যার ইঞ্জিনিয়ার / ব্যাংকার / শিক্ষার্থী' : 'e.g. Software Engineer / Doctor'}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'অভিভাবকের নাম *' : 'Guardian Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={regForm.guardianName}
                    onChange={(e) => setRegForm({ ...regForm, guardianName: e.target.value })}
                    placeholder={isBn ? 'পিতা / মাতা / অভিভাবক' : 'Parent / Guardian name'}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081A4B] mb-1">
                    {isBn ? 'সম্পর্ক' : 'Relation'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={50}
                    value={regForm.guardianRelation}
                    onChange={(e) => setRegForm({ ...regForm, guardianRelation: e.target.value })}
                    placeholder={isBn ? 'পিতা / মাতা / বড় ভাই' : 'Father / Mother'}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="flex items-start gap-2 text-xs text-[#475569] bg-[#F3F6FF] p-3 rounded-xl border border-[#D6E2FF]">
                <ShieldCheck className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <span>
                  {isBn
                    ? 'আপনার আসল নাম, মোবাইল নম্বর ও অভিভাবকের তথ্য কখনোই পাবলিক প্রোফাইলে দেখানো হবে না।'
                    : 'Your real name, phone number, and guardian details are strictly isolated and never shown publicly.'}
                </span>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#FBBF24] text-[#081A4B] text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md shadow-[#F59E0B]/25 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>
                  {busy
                    ? isBn
                      ? 'অ্যাকাউন্ট তৈরি হচ্ছে...'
                      : 'Creating Account...'
                    : isBn
                      ? 'ফ্রি অ্যাকাউন্ট তৈরি করুন'
                      : 'Create Free Account'}
                </span>
              </button>
            </form>

            <div className="pt-3 border-t border-[#E8F0FE] text-xs sm:text-sm text-[#475569]">
              {isBn ? 'ইতিমধ্যে অ্যাকাউন্ট আছে?' : 'Already have an account?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setMode('login');
                }}
                className="font-bold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                {isBn ? 'সাইন ইন করুন' : 'Sign In'}
              </button>
            </div>
          </div>
        )}

        {mode === 'reset' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#081A4B]">
                  {isBn ? 'পাসওয়ার্ড পুনরুদ্ধার' : 'Reset Your Password'}
                </h1>
                <p className="text-xs sm:text-sm text-[#475569]">
                  {isBn
                    ? 'আপনার রেজিস্টার্ড ইমেইল লিখুন, পাসওয়ার্ড রিসেট লিংক পাঠানো হবে।'
                    : 'Enter your registered email address to receive a password reset link.'}
                </p>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800"
              >
                {errorMsg}
              </div>
            )}

            {resetSent && (
              <div
                role="status"
                className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800"
              >
                {isBn
                  ? 'আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে। ইনবক্স বা স্প্যাম ফোল্ডার চেক করুন।'
                  : 'Password reset email sent! Check your inbox or spam folder.'}
              </div>
            )}

            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#081A4B] mb-1.5">
                  {isBn ? 'রেজিস্টার্ড ইমেইল' : 'Registered Email'}
                </label>
                <input
                  type="email"
                  required
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  placeholder="name@email.com"
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="min-h-[48px] px-7 py-2.5 rounded-full bg-gradient-to-r from-[#163B9E] to-[#2563EB] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 text-[#FDE047]" />
                <span>
                  {busy
                    ? isBn
                      ? 'পাঠানো হচ্ছে...'
                      : 'Sending...'
                    : isBn
                      ? 'রিসেট লিংক পাঠান'
                      : 'Send Reset Link'}
                </span>
              </button>
            </form>

            <div className="pt-3 border-t border-[#E8F0FE]">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setMode('login');
                }}
                className="text-xs sm:text-sm font-bold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                {isBn ? '← সাইন ইন পেজে ফিরে যান' : '← Back to Sign In'}
              </button>
            </div>
          </div>
        )}

        {mode === 'admin-code' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#081A4B] text-[#FACC15] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#081A4B]">
                  {isBn ? 'সিকিউরিটি ভেরিফিকেশন কোড' : 'Security Verification Code'}
                </h1>
                <p className="text-xs sm:text-sm text-[#475569]">
                  {isBn
                    ? 'এডমিন প্যানেলে প্রবেশ করতে আপনার নির্ধারিত সিকিউরিটি কোডটি নিচের বক্সে লিখুন।'
                    : 'Enter your designated admin security code below to enter the Admin Panel.'}
                </p>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 leading-relaxed"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAdminCodeSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-security-code"
                  className="block text-sm font-bold text-[#081A4B] mb-1.5"
                >
                  {isBn ? 'সিকিউরিটি কোড *' : 'Security Code *'}
                </label>
                <div className="relative">
                  <input
                    id="admin-security-code"
                    type={showSecurityCode ? 'text' : 'password'}
                    required
                    autoFocus
                    autoComplete="one-time-code"
                    value={securityCode}
                    onChange={(e) => setSecurityCode(e.target.value)}
                    placeholder={isBn ? 'সিকিউরিটি কোড লিখুন' : 'Enter security code'}
                    className="w-full min-h-[50px] pl-4 pr-11 py-2.5 rounded-xl border-2 border-[#1D4ED8]/40 bg-[#F8FAFF] text-base font-mono-tabular tracking-widest text-[#081A4B] focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecurityCode((prev) => !prev)}
                    aria-label={showSecurityCode ? 'Hide security code' : 'Show security code'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#64748B] hover:text-[#081A4B] cursor-pointer"
                  >
                    {showSecurityCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-gradient-to-r from-[#081A4B] via-[#163B9E] to-[#2563EB] hover:from-[#0F2D7A] hover:to-[#1D4ED8] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md shadow-[#1D4ED8]/25 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#FDE047]" />
                <span>
                  {busy
                    ? isBn
                      ? 'যাচাই হচ্ছে...'
                      : 'Verifying...'
                    : isBn
                      ? 'ভেরিফাই ও এডমিন প্যানেলে প্রবেশ করুন'
                      : 'Verify & Open Admin Panel'}
                </span>
              </button>
            </form>

            <div className="pt-3 border-t border-[#E8F0FE]">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setAdminChallengeToken(null);
                  setAdminPendingPassword('');
                  setSecurityCode('');
                  setMode('login');
                }}
                className="text-xs sm:text-sm font-bold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                {isBn ? '← সাইন ইন পেজে ফিরে যান' : '← Back to Sign In'}
              </button>
            </div>
          </div>
        )}

        {mode === 'admin-setup' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#081A4B] text-[#FACC15] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#081A4B]">
                  {isBn ? 'সিকিউরিটি ভেরিফিকেশন কোড' : 'Activate Admin Security Code'}
                </h1>
                <p className="text-xs sm:text-sm text-[#475569]">
                  {isBn
                    ? 'প্রথমবার এডমিন অ্যাক্সেস চালু করতে নিচের সিকিউরিটি বক্সে আপনার সিকিউরিটি কোডটি বসিয়ে নিশ্চিত করুন।'
                    : 'Enter your designated security code below to activate two-step admin protection.'}
                </p>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 leading-relaxed"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAdminSetupSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-setup-code"
                  className="block text-sm font-bold text-[#081A4B] mb-1.5"
                >
                  {isBn ? 'সিকিউরিটি কোড *' : 'Security Code *'}
                </label>
                <div className="relative">
                  <input
                    id="admin-setup-code"
                    type={showSecurityCode ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoFocus
                    autoComplete="one-time-code"
                    value={securityCode}
                    onChange={(e) => setSecurityCode(e.target.value)}
                    placeholder={isBn ? 'সিকিউরিটি কোড লিখুন' : 'Enter security code'}
                    className="w-full min-h-[50px] pl-4 pr-11 py-2.5 rounded-xl border-2 border-[#1D4ED8]/40 bg-[#F8FAFF] text-base font-mono-tabular tracking-widest text-[#081A4B] focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecurityCode((prev) => !prev)}
                    aria-label={showSecurityCode ? 'Hide security code' : 'Show security code'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#64748B] hover:text-[#081A4B] cursor-pointer"
                  >
                    {showSecurityCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-gradient-to-r from-[#081A4B] via-[#163B9E] to-[#2563EB] hover:from-[#0F2D7A] hover:to-[#1D4ED8] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md shadow-[#1D4ED8]/25 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#FDE047]" />
                <span>
                  {busy
                    ? isBn
                      ? 'যাচাই হচ্ছে...'
                      : 'Activating...'
                    : isBn
                      ? 'নিশ্চিত ও এডমিন প্যানেলে প্রবেশ করুন'
                      : 'Confirm & Open Admin Panel'}
                </span>
              </button>
            </form>

            <div className="pt-3 border-t border-[#E8F0FE]">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setAdminPendingPassword('');
                  setSecurityCode('');
                  setMode('login');
                }}
                className="text-xs sm:text-sm font-bold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                {isBn ? '← সাইন ইন পেজে ফিরে যান' : '← Back to Sign In'}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
