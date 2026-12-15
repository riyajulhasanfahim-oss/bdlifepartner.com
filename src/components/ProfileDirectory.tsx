import { memo } from 'react';
import { Bookmark, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useMatrimony } from '../context/MatrimonyContext';
import {
  translateGender,
  translateManagedBy,
  translateMaritalStatus,
  translateReligion,
} from '../data/bilingual';
import type { PublicProfile } from '../types/matrimony';

interface ProfileDirectoryProps {
  profiles: PublicProfile[];
  onSelectProfile: (profile: PublicProfile) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

export const ProfileDirectory = memo(function ProfileDirectory({
  profiles,
  onSelectProfile,
  onResetFilters,
  hasActiveFilters,
}: ProfileDirectoryProps) {
  const { lang, user, shortlists, contactUnlocks, toggleShortlist } = useMatrimony();

  return (
    <section id="directory-section" className="cv-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DCE4F0]">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#1D4ED8] mb-1">
            {lang === 'bn' ? 'যাচাইকৃত পারিবারিক ডিরেক্টরি' : 'Verified Family Directory'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {lang === 'bn' ? 'পাত্র-পাত্রীর বায়োডাটা সমূহ' : 'Featured Brides & Grooms'}
          </h2>
          <p className="mt-1.5 text-sm text-[#475569]">
            {lang === 'bn'
              ? 'গোপনীয়তার স্বার্থে প্রোফাইল কোড দেখানো হচ্ছে। আসল নাম ও অভিভাবকের নম্বর কেবল পেইড সদস্যদের জন্য আনলকযোগ্য।'
              : 'Profiles display anonymous IDs by default. Real names and guardian contacts remain hidden until unlocked.'}
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="self-start sm:self-auto px-4 py-2 text-xs font-semibold text-[#0B1D42] bg-[#FEF08A] hover:bg-[#FACC15] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {lang === 'bn' ? 'সব ফিল্টার মুছুন' : 'Reset All Filters'}
          </button>
        )}
      </div>

      {profiles.length === 0 ? (
        <div className="mt-10 bg-white border border-[#DCE4F0] rounded-xl p-12 text-center">
          <h3 className="text-lg font-semibold text-[#0F172A]">
            {lang === 'bn'
              ? 'আপনার শর্ত অনুযায়ী কোনো প্রোফাইল পাওয়া যায়নি'
              : 'No profiles match your current filters'}
          </h3>
          <p className="mt-2 text-sm text-[#475569] max-w-md mx-auto">
            {lang === 'bn'
              ? 'বয়সের সীমা, জেলা বা পেশার ফিল্টার কিছুটা প্রসারিত করে আবার চেষ্টা করুন।'
              : 'Try widening the age range, district, or profession filter to discover more compatible families.'}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
          >
            {lang === 'bn' ? 'সকল প্রোফাইল দেখুন' : 'Show All Profiles'}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((profile) => {
            const isShortlisted = shortlists.some((s) => s.profileId === profile.id);
            const isUnlocked =
              (user && profile.ownerId === user.uid) ||
              contactUnlocks.some((u) => u.profileId === profile.id);
            const canShowPhoto =
              Boolean(profile.photoUrl) &&
              (profile.photoPrivacy === 'public' ||
                (profile.photoPrivacy === 'members' && Boolean(user)) ||
                isUnlocked);

            return (
              <article
                key={profile.id}
                className="bg-white border border-[#D6E2FF] rounded-2xl overflow-hidden flex flex-col hover:border-[#60A5FA] hover:shadow-md transition-colors"
              >
                {/* Portrait / Privacy Veiled Header */}
                <div className="relative aspect-[4/3] bg-[#EEF3FA] overflow-hidden">
                  {canShowPhoto && profile.photoUrl ? (
                    <img
                      src={profile.photoUrl}
                      alt={`${profile.profileCode} portrait`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center bg-gradient-to-br from-[#EEF3FA] to-[#E2ECFA]">
                      <div className="w-12 h-12 rounded-full bg-white border border-[#C7D3E6] flex items-center justify-center mb-3 text-[#1E3A8A]">
                        <Lock className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {profile.photoPrivacy === 'protected'
                          ? lang === 'bn'
                            ? 'ছবি গোপনীয়তায় সুরক্ষিত'
                            : 'Photo Privacy Protected'
                          : lang === 'bn'
                            ? 'সদস্যদের জন্য দৃশ্যমান'
                            : 'Visible to Registered Members'}
                      </p>
                      <p className="mt-1 text-xs text-[#475569] max-w-[230px]">
                        {lang === 'bn'
                          ? 'পারিবারিক অনুরোধ বা যোগাযোগ আনলকের পর ছবি দেখা যাবে'
                          : 'Available upon family request or contact unlock'}
                      </p>
                    </div>
                  )}

                  {/* Subtle Shortlist Action Button */}
                  <button
                    type="button"
                    onClick={() => void toggleShortlist(profile)}
                    aria-label={isShortlisted ? 'Remove from shortlist' : 'Shortlist profile'}
                    className={`absolute top-3 right-3 p-2 rounded-lg transition-colors cursor-pointer ${
                      isShortlisted
                        ? 'bg-[#FACC15] text-[#0B1D42]'
                        : 'bg-white/90 text-[#1E3A8A] hover:bg-white'
                    }`}
                  >
                    <Bookmark
                      className="w-4 h-4"
                      fill={isShortlisted ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                {/* Clean Unboxed Metadata & Biodata Body */}
                <div className="p-5 flex-1 flex flex-col">
                  {/* Single-line header: Profile ID + Verified text (No Pills!) */}
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectProfile(profile)}
                      className="font-mono-tabular text-base font-bold text-[#163B9E] hover:text-[#2563EB] hover:underline cursor-pointer"
                    >
                      {profile.profileCode}
                    </button>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#B45309]">
                      {profile.isVerified && (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                          <span>{lang === 'bn' ? 'যাচাইকৃত' : 'Verified'}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Quiet unboxed typographic metadata line */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#475569]">
                    <span>{translateGender(profile.gender, lang)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {profile.age} {lang === 'bn' ? 'বছর' : 'yrs'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{profile.height}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {translateReligion(profile.religion, lang)}
                      {profile.sectOrCaste ? ` (${profile.sectOrCaste})` : ''}
                    </span>
                  </div>

                  {/* Primary Career & Education Headline */}
                  <h3 className="mt-3 text-base font-semibold text-[#0F172A] leading-snug">
                    {profile.profession}
                  </h3>
                  <p className="mt-1 text-sm text-[#475569]">
                    {profile.education}
                    {profile.institution ? ` — ${profile.institution}` : ''}
                  </p>

                  {/* Location & Marital Status Details */}
                  <dl className="mt-4 pt-3.5 border-t border-[#E8EEF7] space-y-1.5 text-xs text-[#475569]">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'বর্তমান অবস্থান' : 'Current'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {profile.currentCity}, {profile.currentCountry}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'নিজ জেলা' : 'Home District'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">{profile.homeDistrict}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'বৈবাহিক অবস্থা' : 'Marital Status'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {translateMaritalStatus(profile.maritalStatus, lang)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'পরিচালনা' : 'Managed By'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right inline-flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                        {translateManagedBy(profile.managedBy, lang)}
                      </dd>
                    </div>
                  </dl>

                  {/* Single Primary Card Action */}
                  <div className="mt-5 pt-4 border-t border-[#E8F0FE]">
                    <button
                      type="button"
                      onClick={() => onSelectProfile(profile)}
                      className="w-full py-2.5 px-4 text-sm font-bold text-[#163B9E] bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE] hover:from-[#1D4ED8] hover:to-[#2563EB] hover:text-white border border-[#BFDBFE] hover:border-[#1D4ED8] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {lang === 'bn' ? 'সম্পূর্ণ বায়োডাটা দেখুন' : 'View Full Biodata'}
                    </button>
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
