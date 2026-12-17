import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Camera,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Shield,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  isDesignatedAdminEmail,
  useMatrimony,
  type ProfileFormPayload,
} from '../context/MatrimonyContext';
import {
  AGE_MAX,
  AGE_MIN,
  AGE_OPTIONS,
  BANGLADESH_DISTRICTS,
  BANGLADESH_DISTRICTS_DIVISIONS,
  toBanglaDigits,
  translateDistrict,
} from '../data/bilingual';
import type { PublicProfile } from '../types/matrimony';
import { compressProfilePhoto } from '../utils/imageUpload';
import { ProfileAvatar } from './ProfileAvatar';

interface MemberDashboardProps {
  onSelectProfile: (profile: PublicProfile) => void;
  onGoToMembership: () => void;
  onOpenAdmin?: () => void;
}

type DashTab = 'biodata' | 'interests' | 'shortlist' | 'messages' | 'membership';

export function MemberDashboard({
  onSelectProfile,
  onGoToMembership,
  onOpenAdmin,
}: MemberDashboardProps) {
  const {
    lang,
    user,
    isAdmin,
    account,
    profiles,
    myProfile,
    myPrivateContact,
    shortlists,
    sentInterests,
    receivedInterests,
    contactUnlocks,
    messages,
    orders,
    assistedRequests,
    signIn,
    signOut,
    saveMyProfile,
    updateMyPhotoSettings,
    respondInterest,
    toggleShortlist,
    showToast,
  } = useMatrimony();

  const [tab, setTab] = useState<DashTab>('biodata');
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  const [form, setForm] = useState<ProfileFormPayload>({
    gender: 'bride',
    managedBy: 'father',
    age: 18,
    height: `5'4"`,
    religion: 'Muslim',
    sectOrCaste: 'Sunni',
    maritalStatus: 'Never Married',
    education: '',
    institution: '',
    profession: '',
    professionCategory: 'Engineer',
    homeDistrict: 'Dhaka',
    division: 'Dhaka',
    currentCity: 'Dhaka',
    currentCountry: 'Bangladesh',
    familyType: 'Educated Nuclear Family',
    fatherOccupation: '',
    motherOccupation: '',
    siblingsSummary: '',
    aboutSummary: '',
    partnerExpectation: '',
    photoPrivacy: 'public',
    photoUrl: '',
    status: 'active',
    fullName: '',
    guardianName: '',
    guardianRelation: 'Father',
    phone: '',
    email: user?.email || '',
    permanentAddress: '',
  });

  useEffect(() => {
    if (myProfile) {
      setForm({
        gender: myProfile.gender,
        managedBy: myProfile.managedBy,
        age: Math.min(AGE_MAX, Math.max(AGE_MIN, myProfile.age)),
        height: myProfile.height,
        religion: myProfile.religion,
        sectOrCaste: myProfile.sectOrCaste || '',
        maritalStatus: myProfile.maritalStatus,
        education: myProfile.education,
        institution: myProfile.institution || '',
        profession: myProfile.profession,
        professionCategory: myProfile.professionCategory,
        homeDistrict: myProfile.homeDistrict,
        division: myProfile.division,
        currentCity: myProfile.currentCity,
        currentCountry: myProfile.currentCountry,
        familyType: myProfile.familyType || '',
        fatherOccupation: myProfile.fatherOccupation || '',
        motherOccupation: myProfile.motherOccupation || '',
        siblingsSummary: myProfile.siblingsSummary || '',
        aboutSummary: myProfile.aboutSummary,
        partnerExpectation: myProfile.partnerExpectation || '',
        photoPrivacy: myProfile.photoPrivacy,
        photoUrl: myProfile.photoUrl || '',
        status: myProfile.status,
        fullName: myPrivateContact?.fullName || user?.displayName || '',
        guardianName: myPrivateContact?.guardianName || '',
        guardianRelation: myPrivateContact?.guardianRelation || 'Father',
        phone: myPrivateContact?.phone || '',
        email: myPrivateContact?.email || user?.email || '',
        permanentAddress: myPrivateContact?.permanentAddress || '',
      });
    } else if (user) {
      let quickDraft: {
        managedBy?: ProfileFormPayload['managedBy'];
        gender?: ProfileFormPayload['gender'];
        religion?: ProfileFormPayload['religion'];
        homeDistrict?: string;
        phone?: string;
      } | null = null;
      try {
        const raw = sessionStorage.getItem('bdlp_quick_reg');
        if (raw) {
          quickDraft = JSON.parse(raw);
          sessionStorage.removeItem('bdlp_quick_reg');
        }
      } catch {
        quickDraft = null;
      }

      setForm((prev) => {
        const nextDistrict = quickDraft?.homeDistrict || prev.homeDistrict;
        return {
          ...prev,
          managedBy: quickDraft?.managedBy || prev.managedBy,
          gender: quickDraft?.gender || prev.gender,
          religion: quickDraft?.religion || prev.religion,
          homeDistrict: nextDistrict,
          division: BANGLADESH_DISTRICTS_DIVISIONS[nextDistrict] || prev.division,
          phone: quickDraft?.phone || prev.phone,
          fullName: prev.fullName || user.displayName || '',
          email: prev.email || user.email || '',
        };
      });
    }
  }, [myProfile, myPrivateContact, user]);

  if (isAdmin) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="bg-white border border-[#DCE4F0] border-t-4 border-t-[#FACC15] rounded-xl p-10">
          <div className="w-12 h-12 rounded-full bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center mx-auto mb-4">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            {lang === 'bn' ? 'এডমিন সেশন সক্রিয় আছে' : 'Admin Session Active'}
          </h1>
          <p className="mt-2 text-sm text-[#475569] max-w-md mx-auto">
            {lang === 'bn'
              ? 'আপনি এডমিন অ্যাকাউন্টে লগইন আছেন। এডমিন প্যানেলে যেতে নিচের বাটনে ক্লিক করুন।'
              : 'You are signed in as Admin. Click below to open the Admin Panel.'}
          </p>
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="mt-6 px-6 py-3 text-sm font-bold text-[#081A4B] bg-gradient-to-r from-[#FDE047] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#FBBF24] rounded-full transition-colors cursor-pointer"
            >
              {lang === 'bn' ? 'এডমিন প্যানেলে যান' : 'Open Admin Panel'}
            </button>
          )}
        </div>
      </section>
    );
  }

  if (!user || isDesignatedAdminEmail(user.email)) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="bg-white border border-[#DCE4F0] border-t-4 border-t-[#FACC15] rounded-xl p-10">
          <div className="w-12 h-12 rounded-full bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            {lang === 'bn'
              ? 'ফ্রি রেজিস্ট্রেশন ও সদস্য ড্যাশবোর্ড'
              : 'Free Registration & Member Dashboard'}
          </h1>
          <p className="mt-2 text-sm text-[#475569] max-w-md mx-auto">
            {lang === 'bn'
              ? 'আপনার অথবা পরিবারের সদস্যের বায়োডাটা প্রকাশ করতে, প্রোফাইল শর্টলিস্ট করতে এবং আগ্রহ বিনিময় করতে সাইন ইন অথবা ফ্রি রেজিস্ট্রেশন করুন।'
              : 'Sign in or register for free to publish a privacy-protected family biodata, shortlist profiles, send interests, and manage unlocked contacts.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void signIn('login')}
              className="px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-[#163B9E] to-[#2563EB] hover:from-[#0F2D7A] hover:to-[#1D4ED8] rounded-full transition-colors cursor-pointer"
            >
              {lang === 'bn' ? 'সাইন ইন করুন' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => void signIn('register')}
              className="px-6 py-3 text-sm font-bold text-[#081A4B] bg-gradient-to-r from-[#FDE047] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#FBBF24] rounded-full transition-colors cursor-pointer"
            >
              {lang === 'bn' ? 'ফ্রি রেজিস্ট্রেশন' : 'Free Registration'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveMyProfile(form);
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoBusy(true);
    try {
      const compressed = await compressProfilePhoto(file);
      setForm((prev) => ({ ...prev, photoUrl: compressed }));
      if (myProfile) {
        await updateMyPhotoSettings(compressed, form.photoPrivacy);
      } else {
        showToast(
          'success',
          lang === 'bn'
            ? 'ছবি যুক্ত হয়েছে। নিচের "বায়োডাটা প্রকাশ করুন" বাটনে চাপ দিলে সেভ হয়ে যাবে।'
            : 'Photo attached. Click Publish Biodata below to save your profile.',
        );
      }
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      showToast(
        'error',
        code === 'INVALID_TYPE'
          ? lang === 'bn'
            ? 'শুধুমাত্র JPG, PNG অথবা WebP ছবি আপলোড করা যাবে।'
            : 'Only JPG, PNG, or WebP images are supported.'
          : code === 'FILE_TOO_LARGE'
            ? lang === 'bn'
              ? 'ছবির সাইজ ৬ এমবি-এর কম হতে হবে।'
              : 'Image file must be under 6 MB.'
            : lang === 'bn'
              ? 'ছবি প্রসেস করা যায়নি। অন্য ছবি দিয়ে চেষ্টা করুন।'
              : 'Could not process image. Please try another photo.',
      );
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleTogglePhotoHide = async () => {
    const nextPrivacy = form.photoPrivacy === 'protected' ? 'public' : 'protected';
    setForm((prev) => ({ ...prev, photoPrivacy: nextPrivacy }));
    if (myProfile) {
      setPhotoBusy(true);
      try {
        await updateMyPhotoSettings(form.photoUrl || '', nextPrivacy);
      } finally {
        setPhotoBusy(false);
      }
    }
  };

  const handleRemovePhoto = async () => {
    setForm((prev) => ({ ...prev, photoUrl: '' }));
    if (myProfile) {
      setPhotoBusy(true);
      try {
        await updateMyPhotoSettings('', form.photoPrivacy);
      } finally {
        setPhotoBusy(false);
      }
    }
  };

  const tabs: Array<{ id: DashTab; labelBn: string; labelEn: string }> = [
    { id: 'biodata', labelBn: 'আমার বায়োডাটা', labelEn: 'My Biodata' },
    {
      id: 'interests',
      labelBn: `আগ্রহ (${receivedInterests.length + sentInterests.length})`,
      labelEn: `Interests (${receivedInterests.length + sentInterests.length})`,
    },
    {
      id: 'shortlist',
      labelBn: `শর্টলিস্ট ও আনলক (${shortlists.length + contactUnlocks.length})`,
      labelEn: `Shortlist & Unlocks (${shortlists.length + contactUnlocks.length})`,
    },
    {
      id: 'messages',
      labelBn: `বার্তা (${messages.length})`,
      labelEn: `Messages (${messages.length})`,
    },
    { id: 'membership', labelBn: 'সদস্যপদ ও অর্ডার', labelEn: 'Membership & Orders' },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Account Strip with Compact Circular Photo Upload + Hide Toggle */}
      <div className="bg-white border border-[#DCE4F0] border-t-4 border-t-[#FACC15] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-4">
          {/* Compact Circular Profile Avatar + Corner Upload Trigger */}
          <div className="relative shrink-0">
            {form.photoUrl ? (
              <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-[#2563EB]/50 ring-4 ring-[#DBEAFE] bg-[#E8EFFB] shadow-sm">
                <img
                  src={form.photoUrl}
                  alt={lang === 'bn' ? 'প্রোফাইল ছবি' : 'Profile photo'}
                  className={`w-full h-full object-cover object-top transition-all ${
                    form.photoPrivacy === 'protected' ? 'blur-[3px] opacity-75' : ''
                  }`}
                />
                {form.photoPrivacy === 'protected' && (
                  <span
                    title={lang === 'bn' ? 'ছবি হাইড করা আছে' : 'Photo hidden'}
                    className="absolute inset-0 bg-[#081A4B]/35 flex items-center justify-center"
                  >
                    <Lock className="w-4 h-4 text-[#FACC15]" />
                  </span>
                )}
              </div>
            ) : (
              <ProfileAvatar gender={form.gender} size="md" />
            )}

            <label
              title={lang === 'bn' ? 'ছবি আপলোড করুন' : 'Upload photo'}
              className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white border-2 border-white shadow flex items-center justify-center cursor-pointer transition-colors ${
                photoBusy ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <Camera className="w-3 h-3" />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={photoBusy}
                onChange={(e) => void handlePhotoFileChange(e)}
                className="sr-only"
              />
            </label>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-medium text-[#64748B]">
              {lang === 'bn' ? 'সদস্য অ্যাকাউন্ট' : 'Member Account'}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] truncate">
              {user.displayName || user.email}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#475569]">
              <span className="truncate max-w-[200px] sm:max-w-none">{user.email}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular font-semibold text-[#1E3A8A]">
                {myProfile ? myProfile.profileCode : lang === 'bn' ? 'বায়োডাটা অপ্রকাশিত' : 'No Biodata Yet'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {lang === 'bn' ? 'প্ল্যান:' : 'Plan:'}{' '}
                <strong className="text-[#0F172A] uppercase">
                  {(account?.membershipPlan || 'free').replace('_', ' ')}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {lang === 'bn' ? 'ক্রেডিট:' : 'Credits:'}{' '}
                <strong className="text-[#0F172A]">{account?.contactCredits ?? 0}</strong>
              </span>
            </div>

            {/* Ultra-Compact Photo Upload + Hide/Unhide Mini Controls */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <label
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  photoBusy ? 'opacity-60 pointer-events-none' : ''
                }`}
              >
                <Camera className="w-3 h-3" />
                <span>
                  {photoBusy
                    ? lang === 'bn'
                      ? 'অপেক্ষা...'
                      : 'Saving...'
                    : form.photoUrl
                      ? lang === 'bn'
                        ? 'ছবি বদলান'
                        : 'Change Photo'
                      : lang === 'bn'
                        ? 'ছবি দিন'
                        : 'Add Photo'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={photoBusy}
                  onChange={(e) => void handlePhotoFileChange(e)}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                disabled={photoBusy}
                onClick={() => void handleTogglePhotoHide()}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 border transition-colors cursor-pointer disabled:opacity-60 ${
                  form.photoPrivacy === 'protected'
                    ? 'bg-[#FEF9C3] hover:bg-[#FEF08A] text-[#854D0E] border-[#FACC15]'
                    : 'bg-[#F8FAFC] hover:bg-[#EEF2F6] text-[#334155] border-[#CBD5E1]'
                }`}
              >
                {form.photoPrivacy === 'protected' ? (
                  <>
                    <Eye className="w-3 h-3" />
                    <span>{lang === 'bn' ? 'আনহাইড করুন' : 'Unhide'}</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3 h-3" />
                    <span>{lang === 'bn' ? 'ছবি হাইড' : 'Hide Photo'}</span>
                  </>
                )}
              </button>

              {form.photoUrl && (
                <button
                  type="button"
                  disabled={photoBusy}
                  onClick={() => void handleRemovePhoto()}
                  title={lang === 'bn' ? 'ছবি মুছুন' : 'Remove photo'}
                  className="px-2 py-1 rounded-lg text-[11px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{lang === 'bn' ? 'মুছুন' : 'Remove'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-[#FACC15]" />
              {lang === 'bn' ? 'এডমিন প্যানেল' : 'Admin Panel'}
            </button>
          )}
          <button
            type="button"
            onClick={onGoToMembership}
            className="px-4 py-2 text-xs font-semibold text-[#0B1D42] bg-[#FACC15] hover:bg-[#FDE047] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {lang === 'bn' ? 'মেম্বারশিপ আপগ্রেড' : 'Upgrade Plan'}
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="px-4 py-2 text-xs font-medium text-[#475569] bg-[#F6F8FC] hover:bg-[#E8EEF7] border border-[#DCE4F0] rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {lang === 'bn' ? 'সাইন আউট' : 'Sign Out'}
          </button>
        </div>
      </div>

      {/* Segmented Dashboard Tabs */}
      <div className="mt-6 flex items-center gap-1 p-1 bg-[#E8EEF7] rounded-lg overflow-x-auto">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'bg-[#1D4ED8] text-white font-semibold shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {lang === 'bn' ? item.labelBn : item.labelEn}
          </button>
        ))}
      </div>

      {/* TAB 1: My Biodata Form */}
      {tab === 'biodata' && (
        <form
          onSubmit={handleSaveProfile}
          className="mt-6 bg-white border border-[#DCE4F0] rounded-xl p-6 sm:p-8 space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E8EEF7]">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                {myProfile
                  ? lang === 'bn'
                    ? `আপনার বায়োডাটা সম্পাদনা (${myProfile.profileCode})`
                    : `Edit Your Biodata (${myProfile.profileCode})`
                  : lang === 'bn'
                    ? 'নতুন বিবাহের বায়োডাটা প্রকাশ করুন'
                    : 'Publish Your Marriage Biodata'}
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {lang === 'bn'
                  ? 'সাধারণ তথ্য ডিরেক্টরিতে প্রদর্শিত হবে। আপনার নাম, ফোন ও ইমেইল সম্পূর্ণ আলাদা গোপনীয় স্তরে সংরক্ষিত থাকবে।'
                  : 'Summary fields appear anonymously in the directory. Real name, guardian phone, and email are stored in an isolated private record.'}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#A16207]">
              <Shield className="w-4 h-4" />
              <span>{lang === 'bn' ? 'দ্বি-স্তরীয় গোপনীয়তা সক্রিয়' : 'Split-Collection Privacy Active'}</span>
            </div>
          </div>

          {/* Section A: Public Summary Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'ধরন (পাত্রী / পাত্র)' : 'Profile Type'}
              </label>
              <select
                disabled={Boolean(myProfile)}
                value={form.gender}
                onChange={(e) =>
                  setForm({ ...form, gender: e.target.value as ProfileFormPayload['gender'] })
                }
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg disabled:bg-[#EEF3FA]"
              >
                <option value="bride">{lang === 'bn' ? 'পাত্রী (Bride)' : 'Bride'}</option>
                <option value="groom">{lang === 'bn' ? 'পাত্র (Groom)' : 'Groom'}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'প্রোফাইল পরিচালনাকারী' : 'Profile Managed By'}
              </label>
              <select
                value={form.managedBy}
                onChange={(e) =>
                  setForm({ ...form, managedBy: e.target.value as ProfileFormPayload['managedBy'] })
                }
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              >
                <option value="self">{lang === 'bn' ? 'নিজে' : 'Self'}</option>
                <option value="father">{lang === 'bn' ? 'পিতা' : 'Father'}</option>
                <option value="mother">{lang === 'bn' ? 'মাতা' : 'Mother'}</option>
                <option value="brother">{lang === 'bn' ? 'ভাই' : 'Brother'}</option>
                <option value="sister">{lang === 'bn' ? 'বোন' : 'Sister'}</option>
                <option value="guardian">{lang === 'bn' ? 'অভিভাবক' : 'Guardian'}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'বয়স (১৮–৬০ বছর)' : 'Age (18–60)'}
              </label>
              <select
                value={form.age}
                onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg font-mono-tabular"
              >
                {AGE_OPTIONS.map((ageVal) => (
                  <option key={ageVal} value={ageVal}>
                    {lang === 'bn' ? `${toBanglaDigits(ageVal)} বছর` : `${ageVal} years`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'উচ্চতা' : 'Height'}
              </label>
              <input
                type="text"
                required
                maxLength={24}
                value={form.height}
                onChange={(e) => setForm({ ...form, height: e.target.value })}
                placeholder={`5'6"`}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'ধর্ম' : 'Religion'}
              </label>
              <select
                value={form.religion}
                onChange={(e) =>
                  setForm({ ...form, religion: e.target.value as ProfileFormPayload['religion'] })
                }
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              >
                <option value="Muslim">Muslim</option>
                <option value="Hindu">Hindu</option>
                <option value="Christian">Christian</option>
                <option value="Buddhist">Buddhist</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'সম্প্রদায় / বর্ণ (ঐচ্ছিক)' : 'Sect / Caste (Optional)'}
              </label>
              <input
                type="text"
                maxLength={80}
                value={form.sectOrCaste}
                onChange={(e) => setForm({ ...form, sectOrCaste: e.target.value })}
                placeholder="Sunni / Kayastha / Brahmin"
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'বৈবাহিক অবস্থা' : 'Marital Status'}
              </label>
              <select
                value={form.maritalStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    maritalStatus: e.target.value as ProfileFormPayload['maritalStatus'],
                  })
                }
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              >
                <option value="Never Married">Never Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
                <option value="Awaiting Divorce">Awaiting Divorce</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'সর্বোচ্চ শিক্ষা' : 'Education'}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
                placeholder="B.Sc. in CSE / MBBS / MBA"
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'শিক্ষা প্রতিষ্ঠান' : 'University / Institution'}
              </label>
              <input
                type="text"
                maxLength={140}
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                placeholder="University of Dhaka / BUET"
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'পেশার বিভাগ' : 'Profession Category'}
              </label>
              <select
                value={form.professionCategory}
                onChange={(e) =>
                  setForm({
                    ...form,
                    professionCategory: e.target.value as ProfileFormPayload['professionCategory'],
                  })
                }
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              >
                <option value="Doctor">Doctor</option>
                <option value="Engineer">Engineer</option>
                <option value="IT/Software">IT/Software</option>
                <option value="Banker">Banker</option>
                <option value="BCS/Govt">BCS/Govt</option>
                <option value="Architect">Architect</option>
                <option value="Academic">Academic</option>
                <option value="Business">Business</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'পেশার বিবরণ' : 'Profession Title'}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={form.profession}
                onChange={(e) => setForm({ ...form, profession: e.target.value })}
                placeholder="Software Engineer / Medical Officer"
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'নিজ জেলা (৬৪ জেলা)' : 'Home District (64 Districts)'}
              </label>
              <select
                value={form.homeDistrict}
                onChange={(e) => {
                  const dist = e.target.value;
                  setForm({
                    ...form,
                    homeDistrict: dist,
                    division: BANGLADESH_DISTRICTS_DIVISIONS[dist] || 'Dhaka',
                  });
                }}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              >
                {BANGLADESH_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {translateDistrict(dist, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'বর্তমান শহর' : 'Current City'}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={form.currentCity}
                onChange={(e) => setForm({ ...form, currentCity: e.target.value })}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'বর্তমান দেশ' : 'Current Country'}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={60}
                value={form.currentCountry}
                onChange={(e) => setForm({ ...form, currentCountry: e.target.value })}
                placeholder="Bangladesh / USA / UK / Canada"
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'পিতার পেশা' : "Father's Occupation"}
              </label>
              <input
                type="text"
                maxLength={120}
                value={form.fatherOccupation}
                onChange={(e) => setForm({ ...form, fatherOccupation: e.target.value })}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'মাতার পেশা' : "Mother's Occupation"}
              </label>
              <input
                type="text"
                maxLength={120}
                value={form.motherOccupation}
                onChange={(e) => setForm({ ...form, motherOccupation: e.target.value })}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'ভাই-বোনের বিবরণ' : 'Siblings Summary'}
              </label>
              <input
                type="text"
                maxLength={160}
                value={form.siblingsSummary}
                onChange={(e) => setForm({ ...form, siblingsSummary: e.target.value })}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'নিজের সম্পর্কে (ন্যূনতম ১০ অক্ষর)' : 'About Summary (min 10 chars)'}
              </label>
              <textarea
                rows={3}
                required
                minLength={10}
                maxLength={800}
                value={form.aboutSummary}
                onChange={(e) => setForm({ ...form, aboutSummary: e.target.value })}
                placeholder={
                  lang === 'bn'
                    ? 'ব্যক্তিত্ব, পড়াশোনা, পারিবারিক পরিবেশ ও মূল্যবোধ সম্পর্কে সংক্ষেপে লিখুন (নাম বা ফোন নম্বর এখানে লিখবেন না)...'
                    : 'Share personality, education, and family values (do not put phone number or real name here)...'
                }
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {lang === 'bn' ? 'জীবনসঙ্গী প্রত্যাশা' : 'Partner Expectations'}
              </label>
              <textarea
                rows={2}
                maxLength={600}
                value={form.partnerExpectation}
                onChange={(e) => setForm({ ...form, partnerExpectation: e.target.value })}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg"
              />
            </div>
          </div>

          {/* Section B: Strictly Isolated Private Guardian Contact */}
          <div className="p-5 bg-[#F6F8FC] border border-[#DCE4F0] rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-[#1E3A8A]">
              {lang === 'bn'
                ? 'সুরক্ষিত ব্যক্তিগত ও অভিভাবকের যোগাযোগ (কখনোই পাবলিকে দেখানো হবে না)'
                : 'Isolated Private Guardian Contact (Never Shown Publicly)'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'bn' ? 'পাত্র/পাত্রীর পূর্ণ নাম' : 'Candidate Full Name'}
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#C7D3E6] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'bn' ? 'অভিভাবকের নাম' : 'Guardian Name'}
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.guardianName}
                  onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#C7D3E6] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'bn' ? 'অভিভাবকের সম্পর্ক' : 'Guardian Relation'}
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={50}
                  value={form.guardianRelation}
                  onChange={(e) => setForm({ ...form, guardianRelation: e.target.value })}
                  placeholder="Father / Mother / Elder Brother"
                  className="w-full px-3 py-2 bg-white border border-[#C7D3E6] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'bn' ? 'মোবাইল / হোয়াটসঅ্যাপ নম্বর' : 'Guardian Phone / WhatsApp'}
                </label>
                <input
                  type="tel"
                  required
                  minLength={6}
                  maxLength={30}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+880 17XX-XXXXXX"
                  className="w-full px-3 py-2 bg-white border border-[#C7D3E6] rounded-lg font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'bn' ? 'যোগাযোগের ইমেইল' : 'Contact Email'}
                </label>
                <input
                  type="email"
                  required
                  maxLength={120}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#C7D3E6] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'bn' ? 'প্রোফাইল অবস্থা' : 'Visibility Status'}
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as 'active' | 'paused' })
                  }
                  className="w-full px-3 py-2 bg-white border border-[#C7D3E6] rounded-lg"
                >
                  <option value="active">{lang === 'bn' ? 'সক্রিয় (ডিরেক্টরিতে দৃশ্যমান)' : 'Active (Visible in Directory)'}</option>
                  <option value="paused">{lang === 'bn' ? 'সাময়িক বিরতি (লুকানো)' : 'Paused (Hidden)'}</option>
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'bn' ? 'বিস্তারিত ঠিকানা (ঐচ্ছিক)' : 'Full Address (Optional)'}
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={form.permanentAddress}
                  onChange={(e) => setForm({ ...form, permanentAddress: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#C7D3E6] rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              {saving
                ? lang === 'bn'
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'Saving...'
                : myProfile
                  ? lang === 'bn'
                    ? 'পরিবর্তন সংরক্ষণ করুন'
                    : 'Save Biodata Changes'
                  : lang === 'bn'
                    ? 'বায়োডাটা প্রকাশ করুন'
                    : 'Publish Biodata'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Interests */}
      {tab === 'interests' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#DCE4F0] rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0F172A] mb-4">
              {lang === 'bn' ? 'প্রাপ্ত আগ্রহ সমূহ' : 'Received Expressions of Interest'}
            </h2>
            {receivedInterests.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {lang === 'bn'
                  ? 'এখনো কোনো আগ্রহ পাওয়া যায়নি।'
                  : 'No received expressions of interest yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[#E8EEF7]">
                {receivedInterests.map((item) => (
                  <div key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono-tabular text-sm font-semibold text-[#1E3A8A]">
                        {item.fromProfileCode}
                      </p>
                      {item.note && <p className="text-xs text-[#475569] mt-1">{item.note}</p>}
                      <p className="text-xs text-[#64748B] mt-1">
                        {lang === 'bn' ? 'অবস্থা:' : 'Status:'} {item.status}
                      </p>
                    </div>
                    {item.status === 'pending' && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void respondInterest(item.id, 'accepted')}
                          className="p-2 text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                          aria-label="Accept interest"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void respondInterest(item.id, 'declined')}
                          className="p-2 text-[#1E3A8A] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg cursor-pointer"
                          aria-label="Decline interest"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#DCE4F0] rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0F172A] mb-4">
              {lang === 'bn' ? 'প্রেরিত আগ্রহ সমূহ' : 'Sent Expressions of Interest'}
            </h2>
            {sentInterests.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {lang === 'bn'
                  ? 'আপনি এখনো কোনো প্রোফাইলে আগ্রহ পাঠাননি।'
                  : 'You have not sent any expressions of interest yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[#E8EEF7]">
                {sentInterests.map((item) => {
                  const target = profiles.find((p) => p.id === item.toProfileId);
                  return (
                    <div key={item.id} className="py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <button
                          type="button"
                          onClick={() => target && onSelectProfile(target)}
                          className="font-mono-tabular text-sm font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                        >
                          {item.toProfileCode}
                        </button>
                        {item.note && <p className="text-xs text-[#475569] mt-0.5">{item.note}</p>}
                      </div>
                      <span className="text-xs font-medium text-[#475569] capitalize">
                        {item.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Shortlist & Unlocked Contacts */}
      {tab === 'shortlist' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#DCE4F0] rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0F172A] mb-4 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#CA8A04]" />
              {lang === 'bn' ? 'শর্টলিস্ট করা প্রোফাইল' : 'Shortlisted Profiles'}
            </h2>
            {shortlists.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {lang === 'bn' ? 'কোনো প্রোফাইল শর্টলিস্ট করা হয়নি।' : 'No shortlisted profiles yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[#E8EEF7]">
                {shortlists.map((item) => {
                  const target = profiles.find((p) => p.id === item.profileId);
                  return (
                    <div key={item.id} className="py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <button
                          type="button"
                          onClick={() => target && onSelectProfile(target)}
                          className="font-mono-tabular text-sm font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                        >
                          {item.profileCode}
                        </button>
                        <p className="text-xs text-[#475569] mt-0.5">{item.summary}</p>
                      </div>
                      {target && (
                        <button
                          type="button"
                          onClick={() => void toggleShortlist(target)}
                          className="text-xs text-[#64748B] hover:text-[#1D4ED8] cursor-pointer"
                        >
                          {lang === 'bn' ? 'সরান' : 'Remove'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#DCE4F0] rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0F172A] mb-4 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#1D4ED8]" />
              {lang === 'bn' ? 'আনলক করা অভিভাবক যোগাযোগ' : 'Unlocked Guardian Contacts'}
            </h2>
            {contactUnlocks.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {lang === 'bn'
                  ? 'এখনো কোনো প্রোফাইলের যোগাযোগ আনলক করা হয়নি।'
                  : 'No profile contacts unlocked yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[#E8EEF7]">
                {contactUnlocks.map((item) => {
                  const target = profiles.find((p) => p.id === item.profileId);
                  return (
                    <div key={item.id} className="py-3.5 flex items-center justify-between gap-3">
                      <span className="font-mono-tabular text-sm font-semibold text-[#0F172A]">
                        {item.profileCode}
                      </span>
                      {target && (
                        <button
                          type="button"
                          onClick={() => onSelectProfile(target)}
                          className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          {lang === 'bn' ? 'যোগাযোগ দেখুন' : 'View Contact'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Messages */}
      {tab === 'messages' && (
        <div className="mt-6 bg-white border border-[#DCE4F0] rounded-xl p-6">
          <h2 className="text-base font-bold text-[#0F172A] mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#1D4ED8]" />
            {lang === 'bn' ? 'পারিবারিক বার্তালাপ' : 'Family Messages'}
          </h2>
          {messages.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              {lang === 'bn'
                ? 'কোনো বার্তা নেই। পছন্দের প্রোফাইল ওপেন করে সরাসরি বার্তা পাঠান।'
                : 'No messages yet. Open a compatible profile to start a conversation.'}
            </p>
          ) : (
            <div className="divide-y divide-[#E8EEF7]">
              {messages.map((msg) => (
                <div key={msg.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span className="font-mono-tabular font-semibold text-[#1E3A8A]">
                      {msg.targetProfileCode}
                    </span>
                    <span>
                      {msg.senderId === user.uid
                        ? lang === 'bn'
                          ? 'আপনি পাঠিয়েছেন'
                          : 'Sent by you'
                        : lang === 'bn'
                          ? 'প্রাপ্ত বার্তা'
                          : 'Received'}
                    </span>
                  </div>
                  <p className="text-sm text-[#0F172A]">{msg.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Membership Orders & Assisted Requests */}
      {tab === 'membership' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#DCE4F0] rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0F172A] mb-4">
              {lang === 'bn' ? 'সদস্যপদ পেমেন্ট ইতিহাস' : 'Membership Payment History'}
            </h2>
            {orders.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {lang === 'bn' ? 'কোনো পেমেন্ট অর্ডার নেই।' : 'No membership orders yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[#E8EEF7]">
                {orders.map((ord) => (
                  <div key={ord.id} className="py-3.5 flex items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-semibold text-[#0F172A]">{ord.planName}</p>
                      <p className="text-xs text-[#64748B]">
                        {ord.paymentMethod} · Ref: {ord.transactionRef}
                      </p>
                    </div>
                    <div className="text-right font-mono-tabular text-xs">
                      <p className="font-semibold text-[#1E3A8A]">৳{ord.amountBdt.toLocaleString('en-US')}</p>
                      <p
                        className={`font-sans font-semibold mt-0.5 ${
                          ord.status === 'active'
                            ? 'text-emerald-700'
                            : ord.status === 'pending_verification'
                              ? 'text-amber-700'
                              : 'text-rose-600'
                        }`}
                      >
                        {ord.status === 'active'
                          ? lang === 'bn'
                            ? 'অনুমোদিত (সক্রিয়)'
                            : 'Approved (Active)'
                          : ord.status === 'pending_verification'
                            ? lang === 'bn'
                              ? 'এডমিন অনুমোদনের অপেক্ষায়'
                              : 'Pending Admin Approval'
                            : lang === 'bn'
                              ? 'বাতিল'
                              : 'Cancelled'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#DCE4F0] rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0F172A] mb-4">
              {lang === 'bn' ? 'অ্যাসিস্টেড ম্যাচমেকিং অনুরোধ' : 'Assisted Matchmaking Requests'}
            </h2>
            {assistedRequests.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {lang === 'bn'
                  ? 'কোনো ঘটক সেবার অনুরোধ জমা দেওয়া হয়নি।'
                  : 'No assisted matchmaking requests submitted yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[#E8EEF7]">
                {assistedRequests.map((req) => (
                  <div key={req.id} className="py-3.5 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="font-semibold text-[#0F172A]">{req.contactName}</span>
                      <span className="text-xs text-[#A16207] capitalize">{req.status}</span>
                    </div>
                    <p className="text-xs text-[#475569]">
                      {req.preferredPlan.replace('_', ' ')} · {req.phone}
                    </p>
                    <p className="text-xs text-[#64748B]">{req.requirements}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
