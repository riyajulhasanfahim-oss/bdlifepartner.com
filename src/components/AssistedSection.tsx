import React, { memo, useState } from 'react';
import { ASSISTED_IMAGE } from '../data/sampleProfiles';
import { useMatrimony } from '../context/MatrimonyContext';
import type { AssistedRequest } from '../types/matrimony';

interface AssistedSectionProps {
  showForm?: boolean;
  onGoToAssisted?: () => void;
}

export const AssistedSection = memo(function AssistedSection({ showForm = false, onGoToAssisted }: AssistedSectionProps) {
  const { lang, user, signIn, submitAssistedRequest } = useMatrimony();
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [forWhom, setForWhom] = useState<AssistedRequest['forWhom']>('daughter');
  const [preferredPlan, setPreferredPlan] =
    useState<AssistedRequest['preferredPlan']>('assisted_gold');
  const [requirements, setRequirements] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signIn();
      return;
    }
    setSubmitting(true);
    try {
      await submitAssistedRequest({
        contactName,
        phone,
        forWhom,
        preferredPlan,
        requirements,
      });
      setContactName('');
      setPhone('');
      setRequirements('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="cv-auto bg-white border-y border-[#DCE4F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Editorial Photo Column */}
          <div className="lg:col-span-5">
            <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-[#DCE4F0] bg-[#EEF3FA]">
              <img
                src={ASSISTED_IMAGE}
                alt={
                  lang === 'bn'
                    ? 'ঢাকায় পারিবারিক ম্যাচমেকিং পরামর্শ'
                    : 'Family consultation with dedicated matchmaker in Dhaka'
                }
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Structured Editorial Content Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wide text-[#1D4ED8] mb-1.5">
              {lang === 'bn'
                ? 'অ্যাসিস্টেড ম্যাচমেকিং (ঐতিহ্যবাহী ঘটক সেবা)'
                : 'Assisted Matchmaking — Dedicated Relationship Manager'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight">
              {lang === 'bn'
                ? 'ব্যস্ত পরিবারগুলোর জন্য অভিজ্ঞ ঘটকের ব্যক্তিগত সহায়তা'
                : 'Personal Matchmaker Support for Busy Bangladeshi Families'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#475569] leading-relaxed">
              {lang === 'bn'
                ? 'নিজে প্রতিদিন প্রোফাইল খোঁজার সময় না থাকলে আমাদের ঢাকা অফিসের নিবেদিত রিলেশনশিপ ম্যানেজার আপনার পরিবারের প্রত্যাশা বুঝে বাছাইকৃত প্রস্তাব পাঠাবেন এবং প্রাথমিক পারিবারিক যোগাযোগ সমন্বয় করবেন।'
                : 'Prefer traditional family-led matchmaking over self-browsing? Our Dhaka-based relationship managers hand-pick vetted biodatas, coordinate initial introductions, and respect complete confidentiality.'}
            </p>

            {/* Human Editorial Numbered Process */}
            <ol className="mt-6 space-y-4 border-t border-[#E8EEF7] pt-6">
              <li>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  {lang === 'bn'
                    ? '০১. পারিবারিক প্রত্যাশা ও শর্ত পর্যালোচনা'
                    : '01. Confidential Family Consultation'}
                </h3>
                <p className="mt-0.5 text-xs sm:text-sm text-[#475569]">
                  {lang === 'bn'
                    ? 'শিক্ষা, পেশা, জেলা, ধর্মীয় মূল্যবোধ ও প্রবাস অবস্থান অনুযায়ী আপনার চাহিদা নথিভুক্ত করা হয়।'
                    : 'We record your exact preferences across education, career, district, family values, and diaspora location.'}
                </p>
              </li>
              <li>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  {lang === 'bn'
                    ? '০২. যাচাইকৃত বাছাইকৃত প্রোফাইল প্রস্তাব'
                    : '02. Curated Weekly Shortlists'}
                </h3>
                <p className="mt-0.5 text-xs sm:text-sm text-[#475569]">
                  {lang === 'bn'
                    ? 'প্রতি সপ্তাহে সামঞ্জস্যপূর্ণ পাত্র বা পাত্রীর যাচাইকৃত বায়োডাটা আপনার অভিভাবকের কাছে পাঠানো হয়।'
                    : 'Receive carefully screened profiles matching your family criteria rather than sifting through hundreds of listings.'}
                </p>
              </li>
              <li>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  {lang === 'bn'
                    ? '০৩. দুই পরিবারের মধ্যে মর্যাদাপূর্ণ যোগাযোগ সমন্বয়'
                    : '03. Respectful Family Introductions'}
                </h3>
                <p className="mt-0.5 text-xs sm:text-sm text-[#475569]">
                  {lang === 'bn'
                    ? 'উভয় পক্ষের আগ্রহ নিশ্চিত হলে অভিভাবকদের ফোনালাপ ও পারিবারিক সাক্ষাতের ব্যবস্থা করা হয়।'
                    : 'Once both families express mutual interest, your matchmaker coordinates phone introductions or Dhaka office meetings.'}
                </p>
              </li>
            </ol>

            {!showForm && onGoToAssisted && (
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onGoToAssisted}
                  className="px-5 py-2.5 text-sm font-bold text-[#081A4B] bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#FBBF24] rounded-xl shadow-md shadow-[#F59E0B]/25 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {lang === 'bn'
                    ? 'ঘটক সেবার জন্য অনুরোধ করুন'
                    : 'Book Assisted Matchmaking'}
                </button>
                <span className="text-xs font-mono-tabular text-[#475569]">
                  {lang === 'bn'
                    ? 'শুরু ৳৬,০০০ / $৯০ (৯০ দিন)'
                    : 'Starts at ৳6,000 / US$90 (90 Days)'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Dedicated Consultation Booking Form */}
        {showForm && (
          <div className="mt-12 pt-10 border-t border-[#DCE4F0]">
            <div className="max-w-3xl mx-auto bg-[#F6F8FC] border border-[#DCE4F0] rounded-xl p-6 sm:p-8">
              <h3 className="text-xl font-bold text-[#0F172A]">
                {lang === 'bn'
                  ? 'অ্যাসিস্টেড ম্যাচমেকিং পরামর্শ বুক করুন'
                  : 'Request a Dedicated Relationship Manager'}
              </h3>
              <p className="mt-1 text-sm text-[#475569]">
                {lang === 'bn'
                  ? 'নিচের ফর্মটি পূরণ করুন। বসুন্ধরা আবাসিক এলাকা, বগাবাড়ী, বাইপাল, আশুলিয়া, ঢাকা অফিস থেকে আমাদের সিনিয়র ম্যাচমেকার আপনার সাথে যোগাযোগ করবেন।'
                  : 'Submit your family preferences below. A senior matchmaker from our Bashundhara Residential Area, Bogabari, Baipail, Ashulia, Dhaka office will get in touch.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    {lang === 'bn' ? 'অভিভাবক বা যোগাযোগকারীর নাম' : 'Contact / Guardian Name'}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-[#C7D3E6] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    {lang === 'bn' ? 'মোবাইল / হোয়াটসঅ্যাপ নম্বর' : 'Phone / WhatsApp Number'}
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={6}
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 17XX-XXXXXX"
                    className="w-full px-3 py-2.5 bg-white border border-[#C7D3E6] rounded-lg font-mono-tabular"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    {lang === 'bn' ? 'কার জন্য পাত্র/পাত্রী খুঁজছেন' : 'Looking For'}
                  </label>
                  <select
                    value={forWhom}
                    onChange={(e) => setForWhom(e.target.value as AssistedRequest['forWhom'])}
                    className="w-full px-3 py-2.5 bg-white border border-[#C7D3E6] rounded-lg"
                  >
                    <option value="daughter">{lang === 'bn' ? 'কন্যার জন্য' : 'My Daughter'}</option>
                    <option value="son">{lang === 'bn' ? 'পুত্রের জন্য' : 'My Son'}</option>
                    <option value="sister">{lang === 'bn' ? 'বোনের জন্য' : 'My Sister'}</option>
                    <option value="brother">{lang === 'bn' ? 'ভাইয়ের জন্য' : 'My Brother'}</option>
                    <option value="self">{lang === 'bn' ? 'নিজের জন্য' : 'Myself'}</option>
                    <option value="relative">{lang === 'bn' ? 'আত্মীয়ের জন্য' : 'A Relative'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    {lang === 'bn' ? 'পছন্দের অ্যাসিস্টেড প্যাকেজ' : 'Preferred Assisted Plan'}
                  </label>
                  <select
                    value={preferredPlan}
                    onChange={(e) =>
                      setPreferredPlan(e.target.value as AssistedRequest['preferredPlan'])
                    }
                    className="w-full px-3 py-2.5 bg-white border border-[#C7D3E6] rounded-lg"
                  >
                    <option value="assisted_silver">Assisted Silver — ৳6,000 / $90 (90 Days)</option>
                    <option value="assisted_gold">Assisted Gold — ৳7,500 / $110 (180 Days)</option>
                    <option value="assisted_platinum">
                      Assisted Platinum — ৳9,000 / $135 (365 Days)
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    {lang === 'bn'
                      ? 'প্রত্যাশিত পাত্র/পাত্রীর বিবরণ (ন্যূনতম ১০ অক্ষর)'
                      : 'Match Preferences & Family Notes (min 10 chars)'}
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    maxLength={800}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder={
                      lang === 'bn'
                        ? 'যেমন: আমাদের মেয়ের জন্য (ডাক্তার, ২৬ বছর) ঢাকা বা কানাডা প্রবাসী সম্ভ্রান্ত পরিবারের পাত্র খুঁজছি...'
                        : 'Share age range, profession, home district or diaspora country preferences...'
                    }
                    className="w-full px-3 py-2.5 bg-white border border-[#C7D3E6] rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                  >
                    {submitting
                      ? lang === 'bn'
                        ? 'জমা হচ্ছে...'
                        : 'Submitting...'
                      : user
                        ? lang === 'bn'
                          ? 'অনুরোধ জমা দিন'
                          : 'Submit Assisted Request'
                        : lang === 'bn'
                          ? 'সাইন ইন করে অনুরোধ পাঠান'
                          : 'Sign In & Submit Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
});
