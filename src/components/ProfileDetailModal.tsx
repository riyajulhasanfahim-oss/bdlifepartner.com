import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Flag,
  Heart,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useMatrimony } from '../context/MatrimonyContext';
import {
  translateDistrict,
  translateGender,
  translateManagedBy,
  translateMaritalStatus,
  translateReligion,
} from '../data/bilingual';
import type { PrivateContact, PublicProfile } from '../types/matrimony';
import { ProfileAvatar } from './ProfileAvatar';

interface ProfileDetailModalProps {
  profile: PublicProfile | null;
  onClose: () => void;
  onGoToMembership: () => void;
}

export function ProfileDetailModal({
  profile,
  onClose,
  onGoToMembership,
}: ProfileDetailModalProps) {
  const {
    lang,
    user,
    account,
    shortlists,
    sentInterests,
    contactUnlocks,
    signIn,
    toggleShortlist,
    sendInterest,
    unlockProfileContact,
    fetchUnlockedContact,
    sendMessage,
    submitProfileReport,
  } = useMatrimony();

  const [privateContact, setPrivateContact] = useState<PrivateContact | null>(null);
  const [unlocking, setUnlocking] = useState(false);
  const [interestNote, setInterestNote] = useState('');
  const [showInterestBox, setShowInterestBox] = useState(false);
  const [showMessageBox, setShowMessageBox] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [showReportBox, setShowReportBox] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate Information');
  const [reportDetails, setReportDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isUnlocked = Boolean(
    profile &&
      user &&
      (profile.ownerId === user.uid ||
        contactUnlocks.some((u) => u.profileId === profile.id)),
  );

  useEffect(() => {
    setPrivateContact(null);
    setShowInterestBox(false);
    setShowMessageBox(false);
    setShowReportBox(false);
    setInterestNote('');
    setMessageText('');
    setReportDetails('');

    if (profile && isUnlocked) {
      void fetchUnlockedContact(profile).then((data) => {
        if (data) setPrivateContact(data);
      });
    }
  }, [profile, isUnlocked, fetchUnlockedContact]);

  if (!profile) return null;

  const isShortlisted = shortlists.some((s) => s.profileId === profile.id);
  const interestSent = sentInterests.some((i) => i.toProfileId === profile.id);
  const isOwner = Boolean(user && profile.ownerId === user.uid);
  const isPaidMember = Boolean(account && account.membershipPlan !== 'free');
  const isHiddenPhoto = profile.photoPrivacy === 'protected';
  const canShowPhoto =
    Boolean(profile.photoUrl) &&
    (!isHiddenPhoto || isOwner || isPaidMember || isUnlocked);

  const handleUnlock = async () => {
    if (!user) {
      await signIn();
      return;
    }
    if (!account || account.membershipPlan === 'free' || account.contactCredits <= 0) {
      onClose();
      onGoToMembership();
      return;
    }
    setUnlocking(true);
    try {
      const contact = await unlockProfileContact(profile);
      if (contact) setPrivateContact(contact);
    } finally {
      setUnlocking(false);
    }
  };

  const handleSendInterest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await sendInterest(profile, interestNote);
      setShowInterestBox(false);
      setInterestNote('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    setSubmitting(true);
    try {
      await sendMessage(profile, messageText);
      setShowMessageBox(false);
      setMessageText('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitProfileReport(profile, reportReason, reportDetails);
      setShowReportBox(false);
      setReportDetails('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Biodata ${profile.profileCode}`}
      className="fixed inset-0 z-50 bg-[#081A4B]/70 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white w-full max-w-4xl rounded-xl border border-[#DCE4F0] shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#0F265C] border-b border-[#1E3A8A] flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono-tabular text-lg font-bold text-[#FACC15]">
              {profile.profileCode}
            </span>
            <span aria-hidden="true" className="text-blue-300/60">
              ·
            </span>
            <span className="text-sm text-blue-100">
              {translateGender(profile.gender, lang)}, {profile.age}{' '}
              {lang === 'bn' ? 'বছর' : 'yrs'}, {profile.height}
            </span>
            {profile.isVerified && (
              <>
                <span aria-hidden="true" className="text-blue-300/60">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FACC15]">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  {lang === 'bn' ? 'যাচাইকৃত প্রোফাইল' : 'Verified Profile'}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-blue-100 hover:text-white hover:bg-[#1E3A8A] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left Photo / Circular Avatar Column */}
            <div className="space-y-4">
              {profile.photoUrl ? (
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#EEF3FA] border border-[#DCE4F0]">
                  {canShowPhoto ? (
                    <>
                      <img
                        src={profile.photoUrl}
                        alt={`${profile.profileCode} portrait`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                      {isHiddenPhoto && (
                        <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#081A4B]/85 text-[#FDE047] text-[11px] font-bold">
                          <Lock className="w-3 h-3" aria-hidden="true" />
                          <span>
                            {lang === 'bn' ? 'হাইড ছবি (পেইড অ্যাক্সেস)' : 'Private Photo (Paid Access)'}
                          </span>
                        </span>
                      )}
                    </>
                  ) : (
                    <div className="relative w-full h-full">
                      <img
                        src={profile.photoUrl}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top blur-lg scale-110 opacity-65"
                      />
                      <div className="absolute inset-0 bg-[#081A4B]/60 flex flex-col items-center justify-center p-5 text-center">
                        <div className="w-12 h-12 rounded-full bg-white/15 border border-[#FACC15]/75 flex items-center justify-center mb-3 text-[#FACC15]">
                          <Lock className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <p className="text-sm font-bold text-white">
                          {lang === 'bn' ? 'ছবি হাইড করা আছে' : 'Photo Is Hidden'}
                        </p>
                        <p className="mt-1 text-xs text-blue-100 leading-relaxed">
                          {lang === 'bn'
                            ? 'শুধুমাত্র পেইড সদস্যরা এই ছবি দেখতে পারবেন।'
                            : 'Only paid members can view this hidden photo.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onGoToMembership();
                          }}
                          className="mt-3 px-4 py-1.5 text-xs font-bold text-[#081A4B] bg-[#FACC15] hover:bg-[#FDE047] rounded-full cursor-pointer transition-colors"
                        >
                          {lang === 'bn' ? 'পেইড প্যাকেজ নিন' : 'Get Paid Plan'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFF] to-white border border-[#DCE4F0] py-7 px-5 flex flex-col items-center justify-center text-center">
                  <ProfileAvatar gender={profile.gender} size="xl" />
                  <p className="mt-4 font-mono-tabular text-base font-extrabold text-[#163B9E]">
                    {profile.profileCode}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#475569]">
                    {translateGender(profile.gender, lang)} · {profile.age}{' '}
                    {lang === 'bn' ? 'বছর' : 'yrs'}
                  </p>
                  {profile.isVerified && (
                    <span className="mt-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#15803D] text-white text-[11px] font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      {lang === 'bn' ? 'যাচাইকৃত প্রোফাইল' : 'Verified Profile'}
                    </span>
                  )}
                </div>
              )}

              {/* Action Buttons Stack */}
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={interestSent}
                  onClick={() => {
                    if (!user) {
                      void signIn();
                      return;
                    }
                    setShowInterestBox((v) => !v);
                    setShowMessageBox(false);
                  }}
                  className={`w-full py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                    interestSent
                      ? 'bg-[#EEF3FA] text-[#475569] cursor-default'
                      : 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
                  }`}
                >
                  {interestSent ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      {lang === 'bn' ? 'আগ্রহ পাঠানো হয়েছে' : 'Interest Sent'}
                    </>
                  ) : (
                    <>
                      <Heart className="w-4 h-4" />
                      {lang === 'bn' ? 'আগ্রহ প্রকাশ করুন' : 'Express Interest'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void toggleShortlist(profile)}
                  className="w-full py-2.5 px-4 text-sm font-medium text-[#0F172A] bg-white border border-[#C7D3E6] hover:bg-[#F6F8FC] rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Bookmark className="w-4 h-4 text-[#CA8A04]" fill={isShortlisted ? 'currentColor' : 'none'} />
                  {isShortlisted
                    ? lang === 'bn'
                      ? 'শর্টলিস্টে সংরক্ষিত'
                      : 'Saved in Shortlist'
                    : lang === 'bn'
                      ? 'শর্টলিস্ট করুন'
                      : 'Save to Shortlist'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!user) {
                      void signIn();
                      return;
                    }
                    if (!account || account.membershipPlan === 'free') {
                      onClose();
                      onGoToMembership();
                      return;
                    }
                    setShowMessageBox((v) => !v);
                    setShowInterestBox(false);
                  }}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-[#0B1D42] bg-[#FEF08A] hover:bg-[#FACC15] rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  {lang === 'bn' ? 'সরাসরি বার্তা পাঠান' : 'Send Direct Message'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowReportBox((v) => !v)}
                  className="w-full py-2 px-3 text-xs text-[#64748B] hover:text-[#1D4ED8] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  {lang === 'bn' ? 'প্রোফাইল রিপোর্ট করুন' : 'Report Suspicious Profile'}
                </button>
              </div>
            </div>

            {/* Right Detailed Information Column */}
            <div className="md:col-span-2 space-y-6">
              {/* Inline Interest Form */}
              {showInterestBox && (
                <form
                  onSubmit={handleSendInterest}
                  className="p-4 bg-[#F6F8FC] border border-[#DCE4F0] rounded-xl space-y-3"
                >
                  <label className="block text-sm font-semibold text-[#0F172A]">
                    {lang === 'bn'
                      ? 'পরিবারের পক্ষ থেকে সংক্ষিপ্ত বার্তা (ঐচ্ছিক)'
                      : 'Short Family Note (Optional)'}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={interestNote}
                    onChange={(e) => setInterestNote(e.target.value)}
                    placeholder={
                      lang === 'bn'
                        ? 'যেমন: আসসালামু আলাইকুম, আপনার প্রোফাইলটি আমাদের পরিবারের পছন্দ হয়েছে...'
                        : 'e.g., Greetings, our family found your profile compatible and would like to connect...'
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowInterestBox(false)}
                      className="px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                    >
                      {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                    >
                      {lang === 'bn' ? 'পাঠান' : 'Send Interest'}
                    </button>
                  </div>
                </form>
              )}

              {/* Inline Direct Message Form */}
              {showMessageBox && (
                <form
                  onSubmit={handleSendMessage}
                  className="p-4 bg-[#F6F8FC] border border-[#DCE4F0] rounded-xl space-y-3"
                >
                  <label className="block text-sm font-semibold text-[#0F172A]">
                    {lang === 'bn'
                      ? `${profile.profileCode}-এ সরাসরি বার্তা লিখুন`
                      : `Write Direct Message to ${profile.profileCode}`}
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={1000}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowMessageBox(false)}
                      className="px-3 py-1.5 text-xs font-medium text-[#475569] cursor-pointer"
                    >
                      {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                    >
                      {lang === 'bn' ? 'বার্তা পাঠান' : 'Send Message'}
                    </button>
                  </div>
                </form>
              )}

              {/* Inline Safety Report Form */}
              {showReportBox && (
                <form
                  onSubmit={handleSubmitReport}
                  className="p-4 bg-[#FEF9C3] border border-[#FACC15] rounded-xl space-y-3"
                >
                  <p className="text-sm font-semibold text-[#854D0E]">
                    {lang === 'bn' ? 'নিরাপত্তা রিপোর্ট জমা দিন' : 'Submit Safety Report'}
                  </p>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C7D3E6] rounded-lg"
                  >
                    <option value="Inaccurate Information">Inaccurate / Misleading Information</option>
                    <option value="Suspicious Identity">Suspicious or Fake Profile</option>
                    <option value="Inappropriate Behavior">Inappropriate Conduct</option>
                    <option value="Already Married">Already Married / Inactive</option>
                  </select>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder={
                      lang === 'bn'
                        ? 'বিস্তারিত কারণ লিখুন...'
                        : 'Provide brief details for our Dhaka moderation team...'
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C7D3E6] rounded-lg"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReportBox(false)}
                      className="px-3 py-1.5 text-xs font-medium text-[#475569] cursor-pointer"
                    >
                      {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg cursor-pointer"
                    >
                      {lang === 'bn' ? 'রিপোর্ট পাঠান' : 'Submit Report'}
                    </button>
                  </div>
                </form>
              )}

              {/* Overview Summary */}
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">{profile.profession}</h3>
                <p className="text-sm text-[#475569] mt-0.5">
                  {profile.education}
                  {profile.institution ? ` · ${profile.institution}` : ''}
                </p>
                <p className="mt-3 text-sm text-[#334155] leading-relaxed">{profile.aboutSummary}</p>
              </div>

              {/* Isolated Guardian Contact & Real Name Box (Borbodhu Signature Privacy) */}
              <div className="p-5 bg-[#F6F8FC] border border-[#DCE4F0] rounded-xl">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h4 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#CA8A04]" aria-hidden="true" />
                    {lang === 'bn'
                      ? 'আসল নাম ও অভিভাবকের যোগাযোগ'
                      : 'Real Name & Guardian Contact'}
                  </h4>
                  <span className="text-xs font-medium text-[#1E3A8A]">
                    {isUnlocked
                      ? lang === 'bn'
                        ? 'আনলক করা আছে'
                        : 'Unlocked'
                      : lang === 'bn'
                        ? 'গোপনীয়তায় সুরক্ষিত'
                        : 'Privacy Protected'}
                  </span>
                </div>

                {privateContact ? (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                      <div>
                        <dt className="text-xs text-[#64748B]">
                          {lang === 'bn' ? 'সম্পূর্ণ নাম' : 'Full Name'}
                        </dt>
                        <dd className="font-semibold text-[#0F172A]">{privateContact.fullName}</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                      <div>
                        <dt className="text-xs text-[#64748B]">
                          {lang === 'bn' ? 'অভিভাবক' : 'Guardian'}
                        </dt>
                        <dd className="font-semibold text-[#0F172A]">
                          {privateContact.guardianName} ({privateContact.guardianRelation})
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Phone className="w-4 h-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                      <div>
                        <dt className="text-xs text-[#64748B]">
                          {lang === 'bn' ? 'মোবাইল নম্বর' : 'Phone'}
                        </dt>
                        <dd className="font-mono-tabular font-semibold text-[#0F172A]">
                          {privateContact.phone}
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Mail className="w-4 h-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                      <div>
                        <dt className="text-xs text-[#64748B]">
                          {lang === 'bn' ? 'ইমেইল' : 'Email'}
                        </dt>
                        <dd className="font-medium text-[#0F172A] break-all">
                          {privateContact.email}
                        </dd>
                      </div>
                    </div>
                    {privateContact.permanentAddress && (
                      <div className="sm:col-span-2 flex items-start gap-2 pt-2 border-t border-[#DCE4F0]">
                        <MapPin className="w-4 h-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                        <div>
                          <dt className="text-xs text-[#64748B]">
                            {lang === 'bn' ? 'ঠিকানা' : 'Address'}
                          </dt>
                          <dd className="text-[#0F172A]">{privateContact.permanentAddress}</dd>
                        </div>
                      </div>
                    )}
                  </dl>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs bg-white/80 border border-[#DCE4F0] rounded-lg p-3 text-[#64748B]">
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[#CA8A04] shrink-0" />
                        <span>{lang === 'bn' ? 'নাম: ••••••••' : 'Name: ••••••••'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[#CA8A04] shrink-0" />
                        <span>{lang === 'bn' ? 'ফোন: 01XXX-XXXXXX' : 'Phone: 01XXX-XXXXXX'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[#CA8A04] shrink-0" />
                        <span>{lang === 'bn' ? 'অভিভাবক: ••••••' : 'Guardian: ••••••'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[#CA8A04] shrink-0" />
                        <span>{lang === 'bn' ? 'ইমেইল: ••••@••••' : 'Email: ••••@••••'}</span>
                      </div>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {lang === 'bn'
                        ? 'শুধুমাত্র পেইড সদস্যরা আসল নাম, অভিভাবকের মোবাইল নম্বর, ইমেইল ও পূর্ণ ঠিকানা দেখতে পারবেন।'
                        : 'Only paid members can view real names, guardian phone numbers, emails, and full addresses.'}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-mono-tabular text-[#475569]">
                        {account
                          ? lang === 'bn'
                            ? `আপনার অবশিষ্ট ক্রেডিট: ${account.contactCredits}`
                            : `Available credits: ${account.contactCredits}`
                          : lang === 'bn'
                            ? 'পেইড সদস্যপদ প্রয়োজন'
                            : 'Paid membership required'}
                      </span>
                      <button
                        type="button"
                        disabled={unlocking}
                        onClick={() => void handleUnlock()}
                        className="px-4 py-2 text-xs font-bold text-[#0B1D42] bg-[#FACC15] hover:bg-[#FDE047] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {unlocking
                          ? lang === 'bn'
                            ? 'আনলক হচ্ছে...'
                            : 'Unlocking...'
                          : account && account.membershipPlan !== 'free' && account.contactCredits > 0
                            ? lang === 'bn'
                              ? 'যোগাযোগ আনলক করুন (১ ক্রেডিট)'
                              : 'Unlock Guardian Contact (1 Credit)'
                            : lang === 'bn'
                              ? 'পেইড মেম্বারশিপ নিয়ে দেখুন'
                              : 'Upgrade to Paid Plan to View'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Structured Biodata Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold tracking-wide text-[#1E3A8A] pb-1.5 border-b border-[#E8EEF7]">
                    {lang === 'bn' ? 'ব্যক্তিগত ও অবস্থান তথ্য' : 'Personal & Location'}
                  </h4>
                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'ধর্ম ও সম্প্রদায়' : 'Religion'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {translateReligion(profile.religion, lang)}
                        {profile.sectOrCaste ? ` (${profile.sectOrCaste})` : ''}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'বৈবাহিক অবস্থা' : 'Marital Status'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {translateMaritalStatus(profile.maritalStatus, lang)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'নিজ জেলা / বিভাগ' : 'Home District'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {translateDistrict(profile.homeDistrict, lang)},{' '}
                        {translateDistrict(profile.division, lang)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'বর্তমান ঠিকানা' : 'Current City'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {profile.currentCity}, {profile.currentCountry}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'প্রোফাইল পরিচালনা' : 'Managed By'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {translateManagedBy(profile.managedBy, lang)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold tracking-wide text-[#1E3A8A] pb-1.5 border-b border-[#E8EEF7]">
                    {lang === 'bn' ? 'পারিবারিক পটভূমি' : 'Family Background'}
                  </h4>
                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'পরিবারের ধরন' : 'Family Type'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {profile.familyType || '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'পিতার পেশা' : 'Father'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {profile.fatherOccupation || '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'মাতার পেশা' : 'Mother'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {profile.motherOccupation || '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#64748B]">{lang === 'bn' ? 'ভাই-বোন' : 'Siblings'}</dt>
                      <dd className="font-medium text-[#0F172A] text-right">
                        {profile.siblingsSummary || '—'}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Partner Expectation */}
              {profile.partnerExpectation && (
                <div className="pt-4 border-t border-[#E8EEF7]">
                  <h4 className="text-xs font-bold tracking-wide text-[#1E3A8A] mb-1.5">
                    {lang === 'bn' ? 'জীবনসঙ্গী সম্পর্কে প্রত্যাশা' : 'Partner Expectations'}
                  </h4>
                  <p className="text-sm text-[#334155] leading-relaxed">
                    {profile.partnerExpectation}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
