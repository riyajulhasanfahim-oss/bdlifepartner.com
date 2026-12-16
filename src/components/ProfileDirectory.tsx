import { memo } from 'react';
import { Bookmark, Briefcase, Crown, Lock, MapPin, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useMatrimony } from '../context/MatrimonyContext';
import { BANGLADESH_DISTRICT_BN, toBanglaDigits } from '../data/bilingual';
import type { Language, PublicProfile, SearchFilters } from '../types/matrimony';
import { ProfileAvatar } from './ProfileAvatar';

interface ProfileDirectoryProps {
  profiles: PublicProfile[];
  filters: SearchFilters;
  onChangeFilters: (next: SearchFilters) => void;
  onSelectProfile: (profile: PublicProfile) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

function formatProfileHeading(profileCode: string, lang: Language): string {
  const numericMatch = profileCode.match(/\d+/);
  const num = numericMatch ? numericMatch[0] : profileCode;
  return lang === 'bn' ? `প্রোফাইল ${num}` : `Profile ${num}`;
}

const LOCATION_BN_MAP: Record<string, string> = {
  ...BANGLADESH_DISTRICT_BN,
  Bangladesh: 'বাংলাদেশ',
  Dhanmondi: 'ধানমন্ডি',
  Uttara: 'উত্তরা',
  Gulshan: 'গুলশান',
  Banani: 'বনানী',
  Mirpur: 'মিরপুর',
  Mohammadpur: 'মোহাম্মদপুর',
  Bashundhara: 'বসুন্ধরা',
  Canada: 'কানাডা',
  Toronto: 'টরন্টো',
  USA: 'যুক্তরাষ্ট্র',
  'New York': 'নিউ ইয়র্ক',
  Texas: 'টেক্সাস',
  UK: 'যুক্তরাজ্য',
  London: 'লন্ডন',
  Australia: 'অস্ট্রেলিয়া',
  Sydney: 'সিডনি',
  Melbourne: 'মেলবোর্ন',
  UAE: 'সংযুক্ত আরব আমিরাত',
  Dubai: 'দুবাই',
};

function translateLocationToken(text: string): string {
  let out = text;
  for (const [en, bn] of Object.entries(LOCATION_BN_MAP)) {
    const escaped = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    out = out.replace(regex, bn);
  }
  return out;
}

function formatCardLocation(city: string, country: string, lang: Language): string {
  const combined = `${city}, ${country}`;
  if (lang === 'en') return combined;
  return translateLocationToken(combined);
}

export const ProfileDirectory = memo(function ProfileDirectory({
  profiles,
  filters,
  onChangeFilters,
  onSelectProfile,
  onResetFilters,
  hasActiveFilters,
}: ProfileDirectoryProps) {
  const { lang, user, account, shortlists, contactUnlocks, toggleShortlist } = useMatrimony();
  const isBn = lang === 'bn';
  const isPaidMember = Boolean(account && account.membershipPlan !== 'free');

  return (
    <section
      id="directory-section"
      className="cv-auto max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12"
    >
      {/* Clean Header + Instant Mobile-Friendly Filter Tabs */}
      <div className="pb-4 sm:pb-5 border-b border-[#DCE4F0]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] sm:text-xs font-bold tracking-wide text-[#1D4ED8] mb-0.5">
              {isBn ? 'bdlifepartner · যাচাইকৃত পাত্র-পাত্রী' : 'bdlifepartner · Verified Directory'}
            </p>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#0B1D42] tracking-tight">
              {isBn ? 'পাত্র-পাত্রী খুঁজুন' : 'Browse Brides & Grooms'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-semibold text-[#475569] bg-white border border-[#DCE4F0] px-2.5 py-1 rounded-full">
              {isBn
                ? `${toBanglaDigits(profiles.length)}টি প্রোফাইল`
                : `${profiles.length} Profiles`}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="px-3 py-1 text-xs font-bold text-[#0B1D42] bg-[#FACC15] hover:bg-[#FDE047] rounded-full transition-colors whitespace-nowrap cursor-pointer"
              >
                {isBn ? 'ফিল্টার মুছুন' : 'Reset'}
              </button>
            )}
          </div>
        </div>

        {/* One-Tap Quick Filter Strip right above the 2-column portrait grid */}
        <div className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] shrink-0 mr-0.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#1D4ED8]" />
          </span>

          {(
            [
              {
                key: 'all',
                labelBn: 'সবাই',
                labelEn: 'All',
                active: filters.gender === 'all' && !filters.verifiedOnly,
                onClick: () =>
                  onChangeFilters({ ...filters, gender: 'all', verifiedOnly: false }),
              },
              {
                key: 'bride',
                labelBn: 'পাত্রী (নারী)',
                labelEn: 'Brides',
                active: filters.gender === 'bride',
                onClick: () => onChangeFilters({ ...filters, gender: 'bride' }),
              },
              {
                key: 'groom',
                labelBn: 'পাত্র (পুরুষ)',
                labelEn: 'Grooms',
                active: filters.gender === 'groom',
                onClick: () => onChangeFilters({ ...filters, gender: 'groom' }),
              },
              {
                key: 'verified',
                labelBn: 'যাচাইকৃত',
                labelEn: 'Verified',
                active: filters.verifiedOnly,
                onClick: () =>
                  onChangeFilters({ ...filters, verifiedOnly: !filters.verifiedOnly }),
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={tab.onClick}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                tab.active
                  ? 'bg-[#1D4ED8] text-white shadow-sm'
                  : 'bg-white text-[#1E293B] border border-[#CBD5E1] hover:border-[#60A5FA] hover:text-[#1D4ED8]'
              }`}
            >
              {isBn ? tab.labelBn : tab.labelEn}
            </button>
          ))}
        </div>
      </div>

      {profiles.length === 0 ? (
        <div className="mt-8 bg-white border border-[#DCE4F0] rounded-2xl p-10 text-center shadow-sm">
          <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
            {isBn
              ? 'আপনার শর্ত অনুযায়ী কোনো প্রোফাইল পাওয়া যায়নি'
              : 'No profiles match your current filters'}
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-[#475569] max-w-md mx-auto">
            {isBn
              ? 'বয়সের সীমা, জেলা বা পেশার ফিল্টার কিছুটা প্রসারিত করে আবার চেষ্টা করুন।'
              : 'Try widening the age range, district, or profession filter to discover more compatible families.'}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 px-5 py-2.5 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-full transition-colors cursor-pointer"
          >
            {isBn ? 'সকল প্রোফাইল দেখুন' : 'Show All Profiles'}
          </button>
        </div>
      ) : (
        <div className="mt-5 sm:mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
          {profiles.map((profile) => {
            const isShortlisted = shortlists.some((s) => s.profileId === profile.id);
            const isOwner = Boolean(user && profile.ownerId === user.uid);
            const isUnlocked =
              isOwner || contactUnlocks.some((u) => u.profileId === profile.id);
            const isHiddenPhoto = profile.photoPrivacy === 'protected';
            const canShowPhoto =
              Boolean(profile.photoUrl) &&
              (!isHiddenPhoto || isOwner || isPaidMember || isUnlocked);

            const genderLabel =
              profile.gender === 'bride'
                ? isBn
                  ? 'নারী'
                  : 'Female'
                : isBn
                  ? 'পুরুষ'
                  : 'Male';
            const ageLabel = isBn
              ? `${toBanglaDigits(profile.age)} বছর`
              : `${profile.age} yrs`;

            return (
              <article
                key={profile.id}
                onClick={() => onSelectProfile(profile)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProfile(profile);
                  }
                }}
                role="button"
                tabIndex={0}
                className="group bg-white rounded-[18px] border border-[#DCE4F0] shadow-[0_6px_18px_-8px_rgba(11,29,66,0.16)] hover:border-[#60A5FA] hover:shadow-[0_12px_26px_-10px_rgba(29,78,216,0.22)] transition-all overflow-hidden flex flex-col cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                {/* Borbodhu-Style Portrait Header: Shows Photo, Blurred Paid-Only Lock if Hidden, or Circular Profile Icon */}
                <div className="relative aspect-[3/4] bg-gradient-to-b from-[#EFF6FF] via-[#F5F8FF] to-[#E8F0FE] overflow-hidden border-b border-[#E8EEF7]">
                  {profile.photoUrl ? (
                    canShowPhoto ? (
                      <>
                        <img
                          src={profile.photoUrl}
                          alt={`${profile.profileCode} portrait`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        {isHiddenPhoto && (
                          <span className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#081A4B]/80 text-[#FDE047] text-[10px] font-bold">
                            <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                            <span>{isBn ? 'হাইড ছবি' : 'Private Photo'}</span>
                          </span>
                        )}
                      </>
                    ) : (
                      <div className="relative w-full h-full">
                        <img
                          src={profile.photoUrl}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top blur-lg scale-110 opacity-65"
                        />
                        <div className="absolute inset-0 bg-[#081A4B]/55 flex flex-col items-center justify-center px-3 text-center">
                          <div className="w-11 h-11 rounded-full bg-white/15 border border-[#FACC15]/70 flex items-center justify-center mb-2 text-[#FACC15]">
                            <Lock className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                            {isBn ? 'ছবি হাইড করা' : 'Photo Hidden'}
                          </p>
                          <p className="mt-1 text-[10px] sm:text-[11px] text-blue-100 leading-tight">
                            {isBn ? 'শুধু পেইড সদস্যদের জন্য' : 'Paid members only'}
                          </p>
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center px-3 text-center">
                      <ProfileAvatar
                        gender={profile.gender}
                        size="lg"
                        className="group-hover:scale-105 transition-transform duration-300"
                      />
                      <p className="mt-2.5 text-[11px] font-semibold text-[#475569]">
                        {isBn ? 'বায়োডাটা দেখুন' : 'View Biodata'}
                      </p>
                    </div>
                  )}

                  {/* Top-Left Stacked Badges: যাচাইকৃত (Green) + প্রিমিয়াম (Gold) */}
                  {(profile.isVerified || profile.isFeatured) && (
                    <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex flex-col items-start gap-1.5 z-10 pointer-events-none">
                      {profile.isVerified && (
                        <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-[3px] rounded-full bg-[#15803D] text-white text-[10px] sm:text-[11px] font-bold leading-none shadow-sm">
                          <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{isBn ? 'যাচাইকৃত' : 'Verified'}</span>
                        </span>
                      )}
                      {profile.isFeatured && (
                        <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-[3px] rounded-full bg-[#FACC15] text-[#0B1D42] text-[10px] sm:text-[11px] font-bold leading-none shadow-sm">
                          <Crown className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{isBn ? 'প্রিমিয়াম' : 'Premium'}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Compact Top-Right Shortlist Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void toggleShortlist(profile);
                    }}
                    aria-label={isShortlisted ? 'Remove from shortlist' : 'Shortlist profile'}
                    className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                      isShortlisted
                        ? 'bg-[#FACC15] text-[#0B1D42]'
                        : 'bg-white/90 text-[#163B9E] hover:bg-white'
                    }`}
                  >
                    <Bookmark
                      className="w-3.5 h-3.5"
                      fill={isShortlisted ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                {/* Clean 4-Line Scannable Card Body */}
                <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col">
                  {/* Line 1: Bold Profile ID Heading */}
                  <h3 className="text-[15px] sm:text-[17px] font-extrabold text-[#163B9E] group-hover:text-[#1D4ED8] leading-tight tracking-tight truncate">
                    {formatProfileHeading(profile.profileCode, lang)}
                  </h3>

                  {/* Line 2: Gender · Age */}
                  <p className="mt-1 sm:mt-1.5 text-[12.5px] sm:text-[13.5px] font-semibold text-[#1E293B] leading-snug">
                    {genderLabel} · {ageLabel}
                  </p>

                  {/* Line 3: Briefcase Icon + Profession · Education */}
                  <div className="mt-1.5 flex items-start gap-1.5 text-[11.5px] sm:text-[12.5px] text-[#475569] leading-[1.38]">
                    <Briefcase
                      className="w-3.5 h-3.5 shrink-0 text-[#64748B] mt-[2px]"
                      aria-hidden="true"
                    />
                    <span className="line-clamp-2">
                      {profile.profession} · {profile.education}
                    </span>
                  </div>

                  {/* Line 4: Location Pin + City, Country */}
                  <div className="mt-auto pt-1.5 flex items-start gap-1.5 text-[11.5px] sm:text-[12.5px] text-[#475569] leading-snug">
                    <MapPin
                      className="w-3.5 h-3.5 shrink-0 text-[#64748B] mt-[1.5px]"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {formatCardLocation(profile.currentCity, profile.currentCountry, lang)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
});
