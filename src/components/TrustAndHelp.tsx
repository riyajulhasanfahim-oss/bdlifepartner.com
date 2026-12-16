import { memo, useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import { useMatrimony } from '../context/MatrimonyContext';
import { FAQ_ITEMS } from '../data/bilingual';

interface TrustAndHelpProps {
  mode: 'trust-summary' | 'full-help';
  onOpenBiodataMaker?: () => void;
}

export const TrustAndHelp = memo(function TrustAndHelp({ mode, onOpenBiodataMaker }: TrustAndHelpProps) {
  const { lang } = useMatrimony();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const pillars = [
    {
      num: '01.',
      titleBn: 'কঠোর গোপনীয়তা ও সুরক্ষিত পরিচয়',
      titleEn: 'Privacy-First Identity Protection',
      descBn:
        'আসল নাম, মোবাইল নম্বর, ব্যক্তিগত ইমেইল ও সঠিক জন্মতারিখ কখনোই সবার সামনে প্রদর্শিত হয় না। নারী সদস্যরা নিজেরাই ঠিক করেন কে তাদের ছবি দেখতে পারবেন।',
      descEn:
        'Real names, mobile numbers, emails, and exact birth dates are never exposed publicly. Female members retain full control over photo visibility.',
    },
    {
      num: '02.',
      titleBn: 'স্বয়ংক্রিয় ও ম্যানুয়াল প্রোফাইল যাচাইকরণ',
      titleEn: 'Automated & Manual Dhaka Team Screening',
      descBn:
        'প্রতিটি বায়োডাটা প্রকাশের আগে আমাদের ঢাকার টিম দ্বারা যাচাই করা হয়। মোবাইল ও পরিচয়পত্র যাচাইকৃত সদস্যরা আলাদা ভেরিফিকেশন স্বীকৃতি পান।',
      descEn:
        'Every profile undergoes screening supplemented by manual review from our Dhaka support team, with mobile and ID verification checks.',
    },
    {
      num: '03.',
      titleBn: 'অভিভাবক-বান্ধব পারিবারিক ব্যবস্থাপনা',
      titleEn: 'Parent & Guardian-Managed Profiles',
      descBn:
        'বাংলাদেশের সামাজিক সংস্কৃতি অনুসারে বাবা, মা, বড় ভাই বা বোন সহজেই পরিবারের সদস্যের পক্ষ থেকে প্রোফাইল তৈরি ও পরিচালনা করতে পারেন।',
      descEn:
        'Designed for Bangladeshi families so parents, elder siblings, and guardians can comfortably register, search, and coordinate introductions.',
    },
    {
      num: '04.',
      titleBn: 'দেশ ও বিশ্বব্যাপী প্রবাসী বাংলাদেশি নেটওয়ার্ক',
      titleEn: 'Bangladesh & Global NRB Reach (Est. 2027)',
      descBn:
        'ঢাকা, চট্টগ্রাম, সিলেটসহ ৬৪ জেলা এবং যুক্তরাষ্ট্র, যুক্তরাজ্য, কানাডা, অস্ট্রেলিয়া ও মধ্যপ্রাচ্যের প্রতিষ্ঠিত বাংলাদেশি পরিবারগুলো এক প্ল্যাটফর্মে যুক্ত।',
      descEn:
        'Connecting families across all 64 districts of Bangladesh and established diaspora communities in the USA, UK, Canada, Australia, and the Middle East.',
    },
  ];

  return (
    <section className="cv-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Why Families Choose Borbodhu — Clean 2x2 Editorial Grid */}
      <div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCE4F0]">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#1D4ED8] mb-1">
              {lang === 'bn' ? '২০২৭ সাল থেকে শুরু · পারিবারিক আস্থা' : 'Starting from 2027 · Serving Bangladeshi Families'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              {lang === 'bn' ? 'কেন পরিবারগুলো bdlifepartner বেছে নেয়' : 'Why Families Trust bdlifepartner'}
            </h2>
          </div>

          {mode === 'trust-summary' && onOpenBiodataMaker && (
            <button
              type="button"
              onClick={onOpenBiodataMaker}
              className="self-start md:self-auto px-4 py-2 text-xs font-bold text-[#0B1D42] bg-[#FEF08A] hover:bg-[#FACC15] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {lang === 'bn' ? 'ফ্রি বায়োডাটা তৈরি করুন' : 'Open Free Biodata Maker'}
            </button>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          {pillars.map((item) => (
            <div key={item.num} className="pb-6 border-b border-[#E8EEF7]">
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                <span className="font-mono-tabular text-[#1D4ED8] mr-2">{item.num}</span>
                {lang === 'bn' ? item.titleBn : item.titleEn}
              </h3>
              <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                {lang === 'bn' ? item.descBn : item.descEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ & Dhaka Office Support */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className={mode === 'full-help' ? 'lg:col-span-7' : 'lg:col-span-8'}>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-5">
            {lang === 'bn' ? 'সচরাচর জিজ্ঞাসিত প্রশ্নোত্তর (FAQ)' : 'Frequently Asked Questions'}
          </h2>
          <div className="bg-white border border-[#DCE4F0] rounded-xl divide-y divide-[#E8EEF7]">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.qEn} className="p-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#0F172A]">
                      {lang === 'bn' ? faq.qBn : faq.qEn}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#1D4ED8] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm text-[#475569] leading-relaxed">
                      {lang === 'bn' ? faq.aBn : faq.aEn}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Dhaka Office & Direct Family Support */}
        <div className={mode === 'full-help' ? 'lg:col-span-5' : 'lg:col-span-4'}>
          <div className="bg-white border-t-4 border-t-[#FACC15] border-x border-b border-[#DCE4F0] rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#1D4ED8]">
                {lang === 'bn' ? 'ঢাকা প্রধান কার্যালয় ও সহায়তা' : 'Dhaka Office & Support Desk'}
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#0F172A]">
                {lang === 'bn' ? 'সরাসরি যোগাযোগ করুন' : 'Reach Our Dhaka Team'}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#475569]">
                {lang === 'bn'
                  ? 'প্রোফাইল যাচাইকরণ, পেমেন্ট সহায়তা বা অ্যাসিস্টেড ম্যাচমেকিং পরামর্শের জন্য আমাদের সাথে যোগাযোগ করুন।'
                  : 'Contact us for profile verification, payment assistance, safety reports, or in-person family matchmaking consultations.'}
              </p>
            </div>

            <dl className="space-y-3.5 text-sm border-t border-[#E8EEF7] pt-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#1D4ED8] mt-1 shrink-0" />
                <div>
                  <dt className="text-xs text-[#64748B]">
                    {lang === 'bn' ? 'অফিসের ঠিকানা' : 'Dhaka Office Address'}
                  </dt>
                  <dd className="text-[#0F172A] font-medium">
                    {lang === 'bn'
                      ? 'বসুন্ধরা আবাসিক এলাকা, বগাবাড়ী, বাইপাল, আশুলিয়া, ঢাকা'
                      : 'Bashundhara Residential Area, Bogabari, Baipail, Ashulia, Dhaka'}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#1D4ED8] mt-1 shrink-0" />
                <div>
                  <dt className="text-xs text-[#64748B]">
                    {lang === 'bn' ? 'হেল্প লাইন' : 'Helpline'}
                  </dt>
                  <dd className="font-mono-tabular text-[#0F172A] font-semibold">
                    <a href="tel:+8801819466864" className="hover:text-[#1D4ED8] transition-colors">
                      {lang === 'bn' ? '০১৮১৯৪৬৬৮৬৪' : '01819466864'}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#1D4ED8] mt-1 shrink-0" />
                <div>
                  <dt className="text-xs text-[#64748B]">{lang === 'bn' ? 'ইমেইল সাপোর্ট' : 'Support Email'}</dt>
                  <dd className="text-[#0F172A] font-medium">support@bdlifepartner.com</dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
});
