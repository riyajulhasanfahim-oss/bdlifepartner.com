import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe,
  Handshake,
  LogIn,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
  Users,
} from 'lucide-react';
import { HERO_IMAGE } from '../data/sampleProfiles';
import {
  AGE_OPTIONS,
  BANGLADESH_DISTRICTS,
  LOCATIONS,
  toBanglaDigits,
  translateDistrict,
} from '../data/bilingual';
import { isDesignatedAdminEmail, useMatrimony } from '../context/MatrimonyContext';
import type {
  Gender,
  ManagedBy,
  MaritalStatus,
  ProfessionCategory,
  Religion,
  SearchFilters,
} from '../types/matrimony';
import { parseNaturalLanguageQuery } from '../utils/naturalSearch';

export interface QuickRegistrationDraft {
  managedBy: ManagedBy;
  gender: Gender;
  religion: Religion;
  homeDistrict: string;
  phone: string;
}

interface HeroSearchProps {
  filters: SearchFilters;
  onChangeFilters: (next: SearchFilters) => void;
  onScrollToResults: () => void;
  onOpenBiodataMaker: () => void;
  onOpenAssisted: () => void;
  onOpenDashboard: () => void;
  totalMatches: number;
}

export function HeroSearch({
  filters,
  onChangeFilters,
  onScrollToResults,
  onOpenBiodataMaker,
  onOpenAssisted,
  onOpenDashboard,
  totalMatches,
}: HeroSearchProps) {
  const { lang, setLang, user, signIn, showToast } = useMatrimony();
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const [regDraft, setRegDraft] = useState<QuickRegistrationDraft>({
    managedBy: 'self',
    gender: 'bride',
    religion: 'Muslim',
    homeDistrict: 'Dhaka',
    phone: '',
  });
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const isBn = lang === 'bn';

  const hasMemberAccount = Boolean(user && !isDesignatedAdminEmail(user.email));

  const handleQuickRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingAuth(true);
    try {
      try {
        sessionStorage.setItem('bdlp_quick_reg', JSON.stringify(regDraft));
      } catch {
        // Ignore storage restrictions
      }
      if (!hasMemberAccount) {
        await signIn('register');
      } else {
        showToast(
          'success',
          isBn
            ? 'আপনার তথ্য ড্যাশবোর্ডের বায়োডাটা ফর্মে যুক্ত হয়েছে।'
            : 'Your details are pre-filled in your Biodata Dashboard.',
        );
        onOpenDashboard();
      }
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleQuickLogin = async () => {
    setSubmittingAuth(true);
    try {
      if (!hasMemberAccount) {
        await signIn('login');
      } else {
        onOpenDashboard();
      }
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleNaturalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseNaturalLanguageQuery(filters.naturalQuery);
    onChangeFilters({
      ...filters,
      ...parsed,
    });
    onScrollToResults();
  };

  const applyShortcut = (patch: Partial<SearchFilters>) => {
    onChangeFilters({
      naturalQuery: '',
      gender: 'all',
      religion: 'all',
      minAge: 18,
      maxAge: 60,
      location: 'all',
      professionCategory: 'all',
      maritalStatus: 'all',
      verifiedOnly: false,
      ...patch,
    });
    onScrollToResults();
  };

  const shortcuts: Array<{
    labelBn: string;
    labelEn: string;
    patch: Partial<SearchFilters>;
  }> = [
    { labelBn: 'মুসলিম', labelEn: 'Muslim', patch: { religion: 'Muslim' } },
    { labelBn: 'হিন্দু', labelEn: 'Hindu', patch: { religion: 'Hindu' } },
    { labelBn: 'ডাক্তার', labelEn: 'Doctors', patch: { professionCategory: 'Doctor' } },
    { labelBn: 'ইঞ্জিনিয়ার', labelEn: 'Engineers', patch: { professionCategory: 'Engineer' } },
    { labelBn: 'বিসিএস', labelEn: 'BCS / Govt', patch: { professionCategory: 'BCS/Govt' } },
    { labelBn: 'ব্যাংকার', labelEn: 'Bankers', patch: { professionCategory: 'Banker' } },
    { labelBn: 'প্রবাসী (NRB)', labelEn: 'NRB Diaspora', patch: { location: 'NRB' } },
    { labelBn: 'ঢাকা', labelEn: 'Dhaka', patch: { location: 'Dhaka' } },
    { labelBn: 'দ্বিতীয় বিবাহ', labelEn: 'Second Marriage', patch: { maritalStatus: 'Divorced' } },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-[#081A4B]">
        {/* Editorial Wedding Backdrop with Vibrant Royal Sapphire & Cobalt Scrim */}
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt={
              isBn
                ? 'ঐতিহ্যবাহী বাংলাদেশি বিবাহ অনুষ্ঠান'
                : 'Traditional Bangladeshi wedding courtyard'
            }
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#081A4B]/95 via-[#13368F]/85 to-[#1D4ED8]/80" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_12%,rgba(250,204,21,0.16),transparent_42%),radial-gradient(circle_at_12%_88%,rgba(56,189,248,0.14),transparent_45%)] pointer-events-none" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-9 lg:pt-8 lg:pb-11">
          {/* Compact Top Utility Strip: Brand Trust + Language Switch */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/15 text-xs text-blue-100">
            <span className="text-[#FDE047] font-semibold truncate">
              {isBn
                ? '১০০% ফ্রি রেজিস্ট্রেশন · বিশ্বস্ত বাংলাদেশি বিবাহ মাধ্যম'
                : '100% Free Registration · Trusted Bangladeshi Matrimony'}
            </span>

            <div className="flex items-center gap-1 p-0.5 bg-white/12 rounded-lg shrink-0 border border-white/15">
              <Globe className="w-3.5 h-3.5 text-[#FDE047] ml-1.5 mr-0.5" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  isBn
                    ? 'bg-gradient-to-r from-[#FDE047] to-[#F59E0B] text-[#081A4B]'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  !isBn
                    ? 'bg-gradient-to-r from-[#FDE047] to-[#F59E0B] text-[#081A4B]'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Compact 2-Column Hero: Value + Search (Left) & Free Registration / Login Card (Right) */}
          <div className="pt-6 lg:pt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column: Compact Headline + Trust + Quick Search */}
            <div className="lg:col-span-7 space-y-4">
              <h1 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-white leading-[1.2] tracking-tight">
                {isBn ? (
                  <>
                    <span className="bg-gradient-to-r from-[#FEF08A] via-[#FACC15] to-[#F59E0B] bg-clip-text text-transparent">
                      ফ্রি রেজিস্ট্রেশনে
                    </span>{' '}
                    খুঁজুন আপনার উপযুক্ত জীবনসঙ্গী
                  </>
                ) : (
                  <>
                    Find Your Life Partner with{' '}
                    <span className="bg-gradient-to-r from-[#FEF08A] via-[#FACC15] to-[#F59E0B] bg-clip-text text-transparent">
                      Free Registration
                    </span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed max-w-xl">
                {isBn
                  ? 'আসল নাম, মোবাইল নম্বর ও ছবি সম্পূর্ণ গোপন রেখে দেশ-বিদেশের যাচাইকৃত পাত্র-পাত্রীদের বায়োডাটা দেখুন।'
                  : 'Browse verified Bangladeshi brides & grooms in Bangladesh and abroad with complete family privacy.'}
              </p>

              {/* 3 Compact Trust Highlights */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-blue-100">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" />
                  {isBn ? 'বিনামূল্যে বায়োডাটা প্রকাশ' : 'Free Biodata Listing'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#FACC15] shrink-0" />
                  {isBn ? 'নাম ও নম্বর ১০০% গোপন' : '100% Contact Privacy'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#FACC15] shrink-0" />
                  {isBn ? 'অভিভাবক পরিচালিত প্রোফাইল' : 'Family-Managed Profiles'}
                </span>
              </div>

              {/* Compact Partner Search Box */}
              <form
                onSubmit={handleNaturalSubmit}
                className="bg-[#0B2266]/85 border border-white/20 rounded-2xl p-3 sm:p-3.5 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="natural-partner-search"
                      type="text"
                      value={filters.naturalQuery}
                      onChange={(e) =>
                        onChangeFilters({ ...filters, naturalQuery: e.target.value })
                      }
                      placeholder={
                        isBn
                          ? 'লিখুন কাকে খুঁজছেন (যেমন: ঢাকার ডাক্তার পাত্রী, বয়স ২৪-২৮)...'
                          : 'Search e.g. Dhaka doctor bride age 24-28...'
                      }
                      className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm text-[#0F172A] bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2 text-sm font-bold text-[#081A4B] bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#FBBF24] rounded-xl shadow-md shadow-[#F59E0B]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isBn ? 'সঙ্গী খুঁজুন' : 'Search'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-blue-100">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedFilters((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-[#FACC15] hover:text-white font-semibold py-1 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    {isBn ? 'বিস্তারিত ফিল্টার' : 'Advanced Filters'}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        showAdvancedFilters ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <span className="font-mono-tabular text-blue-100/90">
                    {isBn
                      ? `মোট ${totalMatches}টি প্রোফাইল পাওয়া গেছে`
                      : `${totalMatches} matching profiles`}
                  </span>
                </div>

                {/* Expandable Structured Filters (Keeps Hero Compact on Mobile) */}
                {showAdvancedFilters && (
                  <div className="pt-2.5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    <select
                      aria-label="Gender"
                      value={filters.gender}
                      onChange={(e) =>
                        onChangeFilters({
                          ...filters,
                          gender: e.target.value as SearchFilters['gender'],
                        })
                      }
                      className="min-h-[40px] px-2.5 py-1.5 bg-white text-[#0F172A] rounded-lg"
                    >
                      <option value="all">{isBn ? 'পাত্র ও পাত্রী' : 'All Profiles'}</option>
                      <option value="bride">{isBn ? 'পাত্রী (Bride)' : 'Bride'}</option>
                      <option value="groom">{isBn ? 'পাত্র (Groom)' : 'Groom'}</option>
                    </select>

                    <select
                      aria-label="Religion"
                      value={filters.religion}
                      onChange={(e) =>
                        onChangeFilters({
                          ...filters,
                          religion: e.target.value as Religion | 'all',
                        })
                      }
                      className="min-h-[40px] px-2.5 py-1.5 bg-white text-[#0F172A] rounded-lg"
                    >
                      <option value="all">{isBn ? 'সকল ধর্ম' : 'Any Religion'}</option>
                      <option value="Muslim">{isBn ? 'মুসলিম' : 'Muslim'}</option>
                      <option value="Hindu">{isBn ? 'হিন্দু' : 'Hindu'}</option>
                      <option value="Christian">{isBn ? 'খ্রিস্টান' : 'Christian'}</option>
                      <option value="Buddhist">{isBn ? 'বৌদ্ধ' : 'Buddhist'}</option>
                    </select>

                    <select
                      aria-label="Location"
                      value={filters.location}
                      onChange={(e) =>
                        onChangeFilters({ ...filters, location: e.target.value })
                      }
                      className="min-h-[40px] px-2.5 py-1.5 bg-white text-[#0F172A] rounded-lg"
                    >
                      <option value="all">{isBn ? 'সকল জেলা ও প্রবাস' : 'All 64 Districts & NRB'}</option>
                      <option value="NRB">{isBn ? 'সকল প্রবাসী (NRB)' : 'All NRB'}</option>
                      {LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {translateDistrict(loc, lang)}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Profession"
                      value={filters.professionCategory}
                      onChange={(e) =>
                        onChangeFilters({
                          ...filters,
                          professionCategory: e.target.value as ProfessionCategory | 'all',
                        })
                      }
                      className="min-h-[40px] px-2.5 py-1.5 bg-white text-[#0F172A] rounded-lg"
                    >
                      <option value="all">{isBn ? 'সকল পেশা' : 'Any Profession'}</option>
                      <option value="Doctor">Doctor</option>
                      <option value="Engineer">Engineer</option>
                      <option value="IT/Software">IT / Software</option>
                      <option value="Banker">Banker</option>
                      <option value="BCS/Govt">BCS / Govt</option>
                      <option value="Architect">Architect</option>
                      <option value="Academic">Academic</option>
                      <option value="Business">Business</option>
                    </select>

                    <select
                      aria-label="Marital Status"
                      value={filters.maritalStatus}
                      onChange={(e) =>
                        onChangeFilters({
                          ...filters,
                          maritalStatus: e.target.value as MaritalStatus | 'all',
                        })
                      }
                      className="min-h-[40px] px-2.5 py-1.5 bg-white text-[#0F172A] rounded-lg"
                    >
                      <option value="all">{isBn ? 'বৈবাহিক অবস্থা' : 'Any Status'}</option>
                      <option value="Never Married">{isBn ? 'অবিবাহিত' : 'Never Married'}</option>
                      <option value="Divorced">{isBn ? 'দ্বিতীয় বিবাহ' : 'Divorced'}</option>
                      <option value="Widowed">{isBn ? 'বিধবা / বিপত্নীক' : 'Widowed'}</option>
                    </select>

                    <div className="flex items-center gap-1">
                      <select
                        value={filters.minAge}
                        onChange={(e) => {
                          const nextMin = Number(e.target.value);
                          onChangeFilters({
                            ...filters,
                            minAge: nextMin,
                            maxAge: Math.max(nextMin, filters.maxAge),
                          });
                        }}
                        aria-label="Min Age"
                        className="w-full min-h-[40px] px-1.5 py-1.5 bg-white text-[#0F172A] rounded-lg font-mono-tabular"
                      >
                        {AGE_OPTIONS.map((ageVal) => (
                          <option key={ageVal} value={ageVal}>
                            {isBn ? toBanglaDigits(ageVal) : ageVal}
                          </option>
                        ))}
                      </select>
                      <span className="text-white">-</span>
                      <select
                        value={filters.maxAge}
                        onChange={(e) => {
                          const nextMax = Number(e.target.value);
                          onChangeFilters({
                            ...filters,
                            minAge: Math.min(filters.minAge, nextMax),
                            maxAge: nextMax,
                          });
                        }}
                        aria-label="Max Age"
                        className="w-full min-h-[40px] px-1.5 py-1.5 bg-white text-[#0F172A] rounded-lg font-mono-tabular"
                      >
                        {AGE_OPTIONS.map((ageVal) => (
                          <option key={ageVal} value={ageVal}>
                            {isBn ? toBanglaDigits(ageVal) : ageVal}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </form>
            </div>

            {/* Right Column: Compact Front-and-Center Free Registration / Login Form Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-2xl shadow-[#081A4B]/35 border-t-4 border-t-[#FACC15] ring-1 ring-white/40">
                {/* Segmented Register / Login Tabs */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#E8F0FE] rounded-xl mb-4">
                  <button
                    type="button"
                    onClick={() => setAuthTab('register')}
                    className={`min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      authTab === 'register'
                        ? 'bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] text-white shadow-sm'
                        : 'text-[#334155] hover:text-[#081A4B]'
                    }`}
                  >
                    <UserPlus className="w-4 h-4" />
                    {isBn ? 'ফ্রি রেজিস্ট্রেশন' : 'Free Register'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthTab('login')}
                    className={`min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      authTab === 'login'
                        ? 'bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] text-white shadow-sm'
                        : 'text-[#334155] hover:text-[#081A4B]'
                    }`}
                  >
                    <LogIn className="w-4 h-4" />
                    {isBn ? 'লগইন করুন' : 'Member Login'}
                  </button>
                </div>

                {authTab === 'register' ? (
                  <form onSubmit={handleQuickRegister} className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[#0F172A]">
                        {isBn ? 'মাত্র ১ মিনিটে ফ্রি অ্যাকাউন্ট খুলুন' : 'Create Free Biodata in 1 Min'}
                      </h2>
                      <span className="font-mono-tabular text-xs font-bold text-[#A16207]">
                        {isBn ? 'ফ্রি · ৳০' : 'FREE'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                          {isBn ? 'প্রোফাইল কার জন্য' : 'Profile For'}
                        </label>
                        <select
                          value={regDraft.managedBy}
                          onChange={(e) =>
                            setRegDraft({
                              ...regDraft,
                              managedBy: e.target.value as ManagedBy,
                            })
                          }
                          className="w-full min-h-[42px] px-2.5 py-2 border border-[#C7D3E6] rounded-xl bg-[#F6F8FC] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                        >
                          <option value="self">{isBn ? 'নিজের জন্য' : 'Self'}</option>
                          <option value="father">{isBn ? 'ছেলে/মেয়ে (পিতা)' : 'Son / Daughter (Father)'}</option>
                          <option value="mother">{isBn ? 'ছেলে/মেয়ে (মাতা)' : 'Son / Daughter (Mother)'}</option>
                          <option value="brother">{isBn ? 'ভাই / বোন' : 'Sibling'}</option>
                          <option value="guardian">{isBn ? 'অভিভাবক' : 'Guardian'}</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                          {isBn ? 'পাত্র / পাত্রী' : 'Biodata Type'}
                        </label>
                        <select
                          value={regDraft.gender}
                          onChange={(e) =>
                            setRegDraft({ ...regDraft, gender: e.target.value as Gender })
                          }
                          className="w-full min-h-[42px] px-2.5 py-2 border border-[#C7D3E6] rounded-xl bg-[#F6F8FC] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                        >
                          <option value="bride">{isBn ? 'পাত্রী (Bride)' : 'Bride'}</option>
                          <option value="groom">{isBn ? 'পাত্র (Groom)' : 'Groom'}</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                          {isBn ? 'ধর্ম' : 'Religion'}
                        </label>
                        <select
                          value={regDraft.religion}
                          onChange={(e) =>
                            setRegDraft({ ...regDraft, religion: e.target.value as Religion })
                          }
                          className="w-full min-h-[42px] px-2.5 py-2 border border-[#C7D3E6] rounded-xl bg-[#F6F8FC] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                        >
                          <option value="Muslim">{isBn ? 'মুসলিম' : 'Muslim'}</option>
                          <option value="Hindu">{isBn ? 'হিন্দু' : 'Hindu'}</option>
                          <option value="Christian">{isBn ? 'খ্রিস্টান' : 'Christian'}</option>
                          <option value="Buddhist">{isBn ? 'বৌদ্ধ' : 'Buddhist'}</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                          {isBn ? 'নিজ জেলা (৬৪ জেলা)' : 'Home District'}
                        </label>
                        <select
                          value={regDraft.homeDistrict}
                          onChange={(e) =>
                            setRegDraft({ ...regDraft, homeDistrict: e.target.value })
                          }
                          className="w-full min-h-[42px] px-2.5 py-2 border border-[#C7D3E6] rounded-xl bg-[#F6F8FC] text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                        >
                          {BANGLADESH_DISTRICTS.map((dist) => (
                            <option key={dist} value={dist}>
                              {translateDistrict(dist, lang)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-2">
                        <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                          {isBn ? 'অভিভাবকের মোবাইল নম্বর (গোপন থাকবে)' : 'Guardian Phone (Kept Private)'}
                        </label>
                        <input
                          type="tel"
                          maxLength={30}
                          value={regDraft.phone}
                          onChange={(e) => setRegDraft({ ...regDraft, phone: e.target.value })}
                          placeholder="+880 17XX-XXXXXX"
                          className="w-full min-h-[42px] px-3 py-2 border border-[#C7D3E6] rounded-xl bg-[#F6F8FC] text-[#0F172A] font-mono-tabular focus:outline-none focus:border-[#1D4ED8]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submittingAuth}
                      className="w-full min-h-[48px] px-4 py-3 text-sm font-extrabold text-[#081A4B] bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#FBBF24] rounded-xl inline-flex items-center justify-center gap-2 transition-colors shadow-md shadow-[#F59E0B]/25 cursor-pointer"
                    >
                      <span>
                        {submittingAuth
                          ? isBn
                            ? 'অপেক্ষা করুন...'
                            : 'Please wait...'
                          : isBn
                            ? 'ফ্রি রেজিস্ট্রেশন সম্পন্ন করুন'
                            : 'Complete Free Registration'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <div className="space-y-4 py-2">
                    <div>
                      <h2 className="text-base font-bold text-[#081A4B]">
                        {hasMemberAccount
                          ? isBn
                            ? `স্বাগতম, ${user?.displayName || 'সদস্য'}`
                            : `Welcome back, ${user?.displayName || 'Member'}`
                          : isBn
                            ? 'সদস্য অ্যাকাউন্টে লগইন করুন'
                            : 'Sign In to Your Account'}
                      </h2>
                      <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                        {hasMemberAccount
                          ? isBn
                            ? 'আপনি ইতিমধ্যেই লগইন আছেন। আপনার বায়োডাটা, শর্টলিস্ট, আগ্রহ ও বার্তা দেখতে ড্যাশবোর্ডে যান।'
                            : 'You are signed in. Open your dashboard to manage biodata, shortlist, interests, and messages.'
                          : isBn
                            ? 'আপনার প্রকাশিত বায়োডাটা, শর্টলিস্ট করা প্রোফাইল, আগ্রহ ও আনলক করা যোগাযোগ দেখতে নিরাপদে লগইন করুন।'
                            : 'Securely access your biodata, shortlisted matches, expressions of interest, and unlocked contacts.'}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={submittingAuth}
                      onClick={() => void handleQuickLogin()}
                      className="w-full min-h-[48px] px-4 py-3 text-sm font-bold text-white bg-gradient-to-r from-[#163B9E] to-[#2563EB] hover:from-[#1E40AF] hover:to-[#1D4ED8] rounded-xl inline-flex items-center justify-center gap-2 shadow-md shadow-[#1D4ED8]/25 transition-colors cursor-pointer"
                    >
                      <LogIn className="w-4 h-4 text-[#FDE047]" />
                      {hasMemberAccount
                        ? isBn
                          ? 'আমার ড্যাশবোর্ডে যান'
                          : 'Open My Dashboard'
                        : isBn
                          ? 'সাইন ইন পেজে যান'
                          : 'Go to Sign In Page'}
                    </button>

                    <p className="text-[11px] text-center text-[#64748B]">
                      {isBn ? 'অ্যাকাউন্ট নেই?' : "Don't have an account?"}{' '}
                      <button
                        type="button"
                        onClick={() => setAuthTab('register')}
                        className="font-bold text-[#1D4ED8] hover:underline cursor-pointer"
                      >
                        {isBn ? 'ফ্রি রেজিস্ট্রেশন করুন' : 'Register Free'}
                      </button>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile-Friendly App-Style Quick Action Tiles + Horizontal Swipeable Categories */}
      <section className="bg-white border-b border-[#D6E2FF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
          {/* 4 Tactile Quick-Action Tiles (2x2 on Mobile, 4-col on Desktop) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => applyShortcut({ gender: 'bride' })}
              className="min-h-[68px] p-3.5 rounded-2xl bg-[#F4F8FF] hover:bg-[#EBF3FF] border border-[#D6E2FF] hover:border-[#60A5FA] hover:shadow-md hover:shadow-[#1D4ED8]/10 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1E40AF] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#081A4B] truncate">
                  {isBn ? 'পাত্রী খুঁজুন' : 'Find Brides'}
                </p>
                <p className="text-[11px] text-[#475569] truncate">
                  {isBn ? 'যাচাইকৃত পাত্রীর বায়োডাটা' : 'Verified bride profiles'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => applyShortcut({ gender: 'groom' })}
              className="min-h-[68px] p-3.5 rounded-2xl bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] hover:border-[#F59E0B] hover:shadow-md hover:shadow-[#F59E0B]/15 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FACC15] to-[#D97706] text-[#081A4B] flex items-center justify-center shrink-0 shadow-sm">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#081A4B] truncate">
                  {isBn ? 'পাত্র খুঁজুন' : 'Find Grooms'}
                </p>
                <p className="text-[11px] text-[#475569] truncate">
                  {isBn ? 'প্রতিষ্ঠিত পাত্রের বায়োডাটা' : 'Established groom profiles'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenBiodataMaker}
              className="min-h-[68px] p-3.5 rounded-2xl bg-[#F4F8FF] hover:bg-[#EBF3FF] border border-[#D6E2FF] hover:border-[#60A5FA] hover:shadow-md hover:shadow-[#1D4ED8]/10 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#1D4ED8] text-white flex items-center justify-center shrink-0 shadow-sm">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#081A4B] truncate">
                  {isBn ? 'ফ্রি বায়োডাটা' : 'Biodata Maker'}
                </p>
                <p className="text-[11px] text-[#475569] truncate">
                  {isBn ? 'PDF ও Word ডাউনলোড' : 'Instant PDF & Word'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenAssisted}
              className="min-h-[68px] p-3.5 rounded-2xl bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] hover:border-[#F59E0B] hover:shadow-md hover:shadow-[#F59E0B]/15 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0A1E5E] to-[#1D4ED8] text-[#FDE047] flex items-center justify-center shrink-0 shadow-sm">
                <Handshake className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#081A4B] truncate">
                  {isBn ? 'ঘটক সেবা' : 'Assisted Match'}
                </p>
                <p className="text-[11px] text-[#475569] truncate">
                  {isBn ? 'অভিজ্ঞ ম্যাচমেকার সহায়তা' : 'Dedicated matchmaker'}
                </p>
              </div>
            </button>
          </div>

          {/* Horizontal Swipeable Category Bar (Touch-Optimized for Mobile) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-bold text-[#163B9E] whitespace-nowrap shrink-0">
              {isBn ? 'দ্রুত বাছাই:' : 'Quick:'}
            </span>
            {shortcuts.map((item) => (
              <button
                key={item.labelEn}
                type="button"
                onClick={() => applyShortcut(item.patch)}
                className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-[#163B9E] bg-[#EFF6FF] border border-[#BFDBFE]/80 hover:bg-gradient-to-r hover:from-[#FDE047] hover:to-[#FACC15] hover:border-[#F59E0B] hover:text-[#081A4B] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isBn ? item.labelBn : item.labelEn}
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
