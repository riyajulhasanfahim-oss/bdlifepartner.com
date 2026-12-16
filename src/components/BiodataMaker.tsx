import { useState } from 'react';
import { Download, Printer, RotateCcw } from 'lucide-react';
import { useMatrimony } from '../context/MatrimonyContext';
import { BANGLADESH_DISTRICTS, translateDistrict } from '../data/bilingual';

interface BiodataDraft {
  language: 'bn' | 'en';
  title: string;
  fullName: string;
  birthYear: string;
  height: string;
  complexion: string;
  bloodGroup: string;
  religion: string;
  maritalStatus: string;
  education: string;
  institution: string;
  profession: string;
  workplace: string;
  fatherName: string;
  fatherOccupation: string;
  motherName: string;
  motherOccupation: string;
  siblings: string;
  homeDistrict: string;
  presentAddress: string;
  aboutMe: string;
  expectations: string;
  guardianContact: string;
}

const DEFAULT_BN_DRAFT: BiodataDraft = {
  language: 'bn',
  title: 'বিবাহের বায়োডাটা',
  fullName: 'তাসনিম রহমান চৌধুরী',
  birthYear: '১৯৯৯',
  height: '৫ ফুট ৪ ইঞ্চি',
  complexion: 'উজ্জ্বল শ্যামলা',
  bloodGroup: 'B+',
  religion: 'ইসলাম (সুন্নি)',
  maritalStatus: 'অবিবাহিত',
  education: 'বি.আর্ক (আর্কিটেকচার)',
  institution: 'বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয় (বুয়েট)',
  profession: 'জুনিয়র আর্কিটেক্ট',
  workplace: 'স্বনামধন্য ডিজাইন ফার্ম, ঢাকা',
  fatherName: 'ইঞ্জি. মাহবুবুর রহমান চৌধুরী',
  fatherOccupation: 'অবসরপ্রাপ্ত প্রধান প্রকৌশলী',
  motherName: 'রওশন আরা চৌধুরী',
  motherOccupation: 'গৃহিণী (এম.এ, ঢাকা বিশ্ববিদ্যালয়)',
  siblings: '১ বড় ভাই (কানাডা প্রবাসী, বিবাহিত)',
  homeDistrict: 'ঢাকা',
  presentAddress: 'ধানমন্ডি, ঢাকা-১২০৯',
  aboutMe: 'শান্ত স্বভাবের, পারিবারিক মূল্যবোধসম্পন্ন ও শিক্ষানুরাগী। পরিবার ও কর্মজীবনের ভারসাম্যে বিশ্বাসী।',
  expectations: 'শিক্ষিত, ভদ্র, সৎ ও প্রতিষ্ঠিত বাংলাদেশি পাত্র (২৭-৩২ বছর), সুশিক্ষিত ও সম্ভ্রান্ত পরিবার।',
  guardianContact: 'পিতা: +৮৮০ ১৭১১-XXXXXX',
};

const DEFAULT_EN_DRAFT: BiodataDraft = {
  language: 'en',
  title: 'Marriage Biodata',
  fullName: 'Tasnim Rahman Chowdhury',
  birthYear: '1999',
  height: `5'4"`,
  complexion: 'Fair',
  bloodGroup: 'B+',
  religion: 'Muslim (Sunni)',
  maritalStatus: 'Never Married',
  education: 'B.Arch (Architecture)',
  institution: 'BUET, Dhaka',
  profession: 'Junior Architect',
  workplace: 'Leading Architecture Studio, Dhaka',
  fatherName: 'Engr. Mahbubur Rahman Chowdhury',
  fatherOccupation: 'Retired Chief Engineer (PWD)',
  motherName: 'Rowshan Ara Chowdhury',
  motherOccupation: 'Homemaker (M.A., Dhaka University)',
  siblings: '1 elder brother (settled in Toronto, Canada)',
  homeDistrict: 'Dhaka',
  presentAddress: 'Dhanmondi, Dhaka 1209',
  aboutMe: 'Calm, respectful, and family-oriented BUET graduate who values cultural warmth and mutual understanding.',
  expectations: 'Well-educated, kind-hearted Bangladeshi groom (27–32) from a cultured family.',
  guardianContact: 'Father: +880 1711-XXXXXX',
};

export function BiodataMaker() {
  const { lang } = useMatrimony();
  const [draft, setDraft] = useState<BiodataDraft>(
    lang === 'bn' ? DEFAULT_BN_DRAFT : DEFAULT_EN_DRAFT,
  );

  const updateField = (key: keyof BiodataDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const switchTemplateLang = (target: 'bn' | 'en') => {
    setDraft(target === 'bn' ? DEFAULT_BN_DRAFT : DEFAULT_EN_DRAFT);
  };

  const handleDownloadWord = () => {
    const isBn = draft.language === 'bn';
    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>${draft.title}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; padding: 24px; line-height: 1.5; }
          h1 { color: #1e3a8a; text-align: center; border-bottom: 3px solid #facc15; padding-bottom: 8px; }
          h2 { color: #1e3a8a; font-size: 14pt; margin-top: 18px; border-bottom: 1px solid #dce4f0; padding-bottom: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          td { padding: 5px 8px; vertical-align: top; font-size: 10.5pt; }
          td.label { width: 34%; font-weight: bold; color: #475569; }
        </style>
      </head>
      <body>
        <h1>${draft.title}</h1>
        <h2>${isBn ? 'ব্যক্তিগত তথ্য' : 'Personal Information'}</h2>
        <table>
          <tr><td class="label">${isBn ? 'নাম' : 'Full Name'}</td><td>${draft.fullName}</td></tr>
          <tr><td class="label">${isBn ? 'জন্মসাল' : 'Birth Year'}</td><td>${draft.birthYear}</td></tr>
          <tr><td class="label">${isBn ? 'উচ্চতা' : 'Height'}</td><td>${draft.height}</td></tr>
          <tr><td class="label">${isBn ? 'গাত্রবর্ণ' : 'Complexion'}</td><td>${draft.complexion}</td></tr>
          <tr><td class="label">${isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}</td><td>${draft.bloodGroup}</td></tr>
          <tr><td class="label">${isBn ? 'ধর্ম' : 'Religion'}</td><td>${draft.religion}</td></tr>
          <tr><td class="label">${isBn ? 'বৈবাহিক অবস্থা' : 'Marital Status'}</td><td>${draft.maritalStatus}</td></tr>
        </table>
        <h2>${isBn ? 'শিক্ষা ও পেশা' : 'Education & Career'}</h2>
        <table>
          <tr><td class="label">${isBn ? 'সর্বোচ্চ শিক্ষা' : 'Education'}</td><td>${draft.education}</td></tr>
          <tr><td class="label">${isBn ? 'শিক্ষা প্রতিষ্ঠান' : 'Institution'}</td><td>${draft.institution}</td></tr>
          <tr><td class="label">${isBn ? 'পেশা' : 'Profession'}</td><td>${draft.profession}</td></tr>
          <tr><td class="label">${isBn ? 'কর্মস্থল' : 'Workplace'}</td><td>${draft.workplace}</td></tr>
        </table>
        <h2>${isBn ? 'পারিবারিক তথ্য' : 'Family Background'}</h2>
        <table>
          <tr><td class="label">${isBn ? 'পিতার নাম ও পেশা' : 'Father'}</td><td>${draft.fatherName} — ${draft.fatherOccupation}</td></tr>
          <tr><td class="label">${isBn ? 'মাতার নাম ও পেশা' : 'Mother'}</td><td>${draft.motherName} — ${draft.motherOccupation}</td></tr>
          <tr><td class="label">${isBn ? 'ভাই-বোন' : 'Siblings'}</td><td>${draft.siblings}</td></tr>
          <tr><td class="label">${isBn ? 'নিজ জেলা' : 'Home District'}</td><td>${draft.homeDistrict}</td></tr>
          <tr><td class="label">${isBn ? 'বর্তমান ঠিকানা' : 'Present Address'}</td><td>${draft.presentAddress}</td></tr>
        </table>
        <h2>${isBn ? 'নিজের সম্পর্কে ও প্রত্যাশা' : 'About & Expectations'}</h2>
        <p><strong>${isBn ? 'নিজের সম্পর্কে:' : 'About:'}</strong> ${draft.aboutMe}</p>
        <p><strong>${isBn ? 'জীবনসঙ্গী প্রত্যাশা:' : 'Expectations:'}</strong> ${draft.expectations}</p>
        <p><strong>${isBn ? 'অভিভাবকের যোগাযোগ:' : 'Guardian Contact:'}</strong> ${draft.guardianContact}</p>
      </body>
      </html>
    `;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bdlifepartner_Biodata_${draft.language}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const isBn = draft.language === 'bn';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCE4F0]">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#1D4ED8] mb-1">
            {lang === 'bn'
              ? 'অ্যাকাউন্ট ছাড়াই সম্পূর্ণ ফ্রি টুল'
              : 'Free Online Tool — No Account Required'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {lang === 'bn'
              ? 'ফ্রি বিবাহ বায়োডাটা মেকার (বাংলা ও ইংরেজি)'
              : 'Free Marriage Biodata Maker (Bangla & English)'}
          </h1>
          <p className="mt-1.5 text-sm text-[#475569] max-w-2xl">
            {lang === 'bn'
              ? 'কোনো নিবন্ধন বা তথ্য সংরক্ষণ ছাড়াই এক-পৃষ্ঠার সুন্দর বিবাহের বায়োডাটা তৈরি করুন এবং তাৎক্ষণিক PDF প্রিন্ট অথবা Word (.doc) ফাইল হিসেবে ডাউনলোড করুন।'
              : 'Answer the fields below to preview a clean, traditional one-page marriage biodata and instantly save as PDF or download as a Word (.doc) file without storing personal data.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#E8EEF7] rounded-lg">
            <button
              type="button"
              onClick={() => switchTemplateLang('bn')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                isBn ? 'bg-[#1D4ED8] text-white shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              বাংলা টেমপ্লেট
            </button>
            <button
              type="button"
              onClick={() => switchTemplateLang('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                !isBn ? 'bg-[#1D4ED8] text-white shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              English Template
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Editor (5 columns) */}
        <div className="lg:col-span-5 bg-white border border-[#DCE4F0] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A]">
              {isBn ? 'তথ্য পূরণ করুন' : 'Fill Biodata Details'}
            </h2>
            <button
              type="button"
              onClick={() => setDraft(isBn ? DEFAULT_BN_DRAFT : DEFAULT_EN_DRAFT)}
              className="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#1D4ED8] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isBn ? 'নমুনা রিসেট' : 'Reset Sample'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'পূর্ণ নাম' : 'Full Name'}
              </label>
              <input
                type="text"
                value={draft.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'জন্মসাল' : 'Birth Year'}
              </label>
              <input
                type="text"
                value={draft.birthYear}
                onChange={(e) => updateField('birthYear', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'উচ্চতা' : 'Height'}
              </label>
              <input
                type="text"
                value={draft.height}
                onChange={(e) => updateField('height', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'ধর্ম' : 'Religion'}
              </label>
              <input
                type="text"
                value={draft.religion}
                onChange={(e) => updateField('religion', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'বৈবাহিক অবস্থা' : 'Marital Status'}
              </label>
              <input
                type="text"
                value={draft.maritalStatus}
                onChange={(e) => updateField('maritalStatus', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'গাত্রবর্ণ' : 'Complexion'}
              </label>
              <input
                type="text"
                value={draft.complexion}
                onChange={(e) => updateField('complexion', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}
              </label>
              <input
                type="text"
                value={draft.bloodGroup}
                onChange={(e) => updateField('bloodGroup', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="sm:col-span-2 pt-2 border-t border-[#E8EEF7]">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'সর্বোচ্চ শিক্ষাগত যোগ্যতা' : 'Highest Education'}
              </label>
              <input
                type="text"
                value={draft.education}
                onChange={(e) => updateField('education', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'শিক্ষা প্রতিষ্ঠান' : 'Institution'}
              </label>
              <input
                type="text"
                value={draft.institution}
                onChange={(e) => updateField('institution', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'পেশা' : 'Profession'}
              </label>
              <input
                type="text"
                value={draft.profession}
                onChange={(e) => updateField('profession', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'কর্মস্থল' : 'Workplace'}
              </label>
              <input
                type="text"
                value={draft.workplace}
                onChange={(e) => updateField('workplace', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="sm:col-span-2 pt-2 border-t border-[#E8EEF7]">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'পিতার নাম' : "Father's Name"}
              </label>
              <input
                type="text"
                value={draft.fatherName}
                onChange={(e) => updateField('fatherName', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'পিতার পেশা' : "Father's Occupation"}
              </label>
              <input
                type="text"
                value={draft.fatherOccupation}
                onChange={(e) => updateField('fatherOccupation', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'মাতার নাম' : "Mother's Name"}
              </label>
              <input
                type="text"
                value={draft.motherName}
                onChange={(e) => updateField('motherName', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'মাতার পেশা' : "Mother's Occupation"}
              </label>
              <input
                type="text"
                value={draft.motherOccupation}
                onChange={(e) => updateField('motherOccupation', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'ভাই-বোনের বিবরণ' : 'Siblings'}
              </label>
              <input
                type="text"
                value={draft.siblings}
                onChange={(e) => updateField('siblings', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'নিজ জেলা (৬৪ জেলা)' : 'Home District (64 Districts)'}
              </label>
              <select
                value={draft.homeDistrict}
                onChange={(e) => updateField('homeDistrict', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              >
                {BANGLADESH_DISTRICTS.map((dist) => {
                  const label = translateDistrict(dist, draft.language);
                  return (
                    <option key={dist} value={label}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'বর্তমান ঠিকানা' : 'Present Address'}
              </label>
              <input
                type="text"
                value={draft.presentAddress}
                onChange={(e) => updateField('presentAddress', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'নিজের সম্পর্কে' : 'About'}
              </label>
              <textarea
                rows={2}
                value={draft.aboutMe}
                onChange={(e) => updateField('aboutMe', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'জীবনসঙ্গী প্রত্যাশা' : 'Partner Expectations'}
              </label>
              <textarea
                rows={2}
                value={draft.expectations}
                onChange={(e) => updateField('expectations', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#475569] mb-1">
                {isBn ? 'অভিভাবকের যোগাযোগ' : 'Guardian Contact'}
              </label>
              <input
                type="text"
                value={draft.guardianContact}
                onChange={(e) => updateField('guardianContact', e.target.value)}
                className="w-full px-3 py-2 border border-[#C7D3E6] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>
        </div>

        {/* Live One-Page Printable Biodata Preview (7 columns) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[#475569]">
              {isBn ? 'এক-পৃষ্ঠার লাইভ প্রিভিউ' : 'Live One-Page Preview'}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadWord}
                className="px-4 py-2 text-xs font-semibold text-[#0B1D42] bg-[#FACC15] hover:bg-[#FDE047] rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                {isBn ? 'Word (.doc) ডাউনলোড' : 'Download Word (.doc)'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                {isBn ? 'PDF প্রিন্ট / সেভ' : 'Print / Save PDF'}
              </button>
            </div>
          </div>

          <div
            id="biodata-print-sheet"
            className="bg-white border-2 border-[#1E3A8A]/25 border-t-4 border-t-[#FACC15] rounded-xl p-8 sm:p-10 shadow-sm"
          >
            <div className="text-center pb-5 border-b-2 border-[#1E3A8A]/20">
              <p className="text-xs tracking-widest text-[#A16207] font-semibold">
                {isBn ? 'bdlifepartner ফ্রি বায়োডাটা' : 'BDLIFEPARTNER MARRIAGE BIODATA'}
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#1E3A8A]">{draft.title}</h2>
              <p className="mt-1.5 text-lg font-semibold text-[#0F172A]">{draft.fullName}</p>
            </div>

            <div className="mt-6 space-y-6 text-sm">
              <div>
                <h3 className="text-xs font-bold tracking-wide text-[#1E3A8A] pb-1.5 border-b border-[#E8EEF7] mb-3">
                  {isBn ? 'ব্যক্তিগত বিবরণ' : 'Personal Details'}
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">{isBn ? 'জন্মসাল:' : 'Birth Year:'}</dt>
                    <dd className="font-medium text-[#0F172A]">{draft.birthYear}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">{isBn ? 'উচ্চতা:' : 'Height:'}</dt>
                    <dd className="font-medium text-[#0F172A]">{draft.height}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">{isBn ? 'গাত্রবর্ণ:' : 'Complexion:'}</dt>
                    <dd className="font-medium text-[#0F172A]">{draft.complexion}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">{isBn ? 'রক্তের গ্রুপ:' : 'Blood Group:'}</dt>
                    <dd className="font-medium text-[#0F172A]">{draft.bloodGroup}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">{isBn ? 'ধর্ম:' : 'Religion:'}</dt>
                    <dd className="font-medium text-[#0F172A]">{draft.religion}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#64748B]">{isBn ? 'বৈবাহিক অবস্থা:' : 'Marital Status:'}</dt>
                    <dd className="font-medium text-[#0F172A]">{draft.maritalStatus}</dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="text-xs font-bold tracking-wide text-[#1E3A8A] pb-1.5 border-b border-[#E8EEF7] mb-3">
                  {isBn ? 'শিক্ষা ও কর্মজীবন' : 'Education & Profession'}
                </h3>
                <dl className="space-y-2 text-xs sm:text-sm">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="text-[#64748B]">{isBn ? 'শিক্ষাগত যোগ্যতা:' : 'Education:'}</dt>
                    <dd className="font-medium text-[#0F172A] sm:text-right">
                      {draft.education} ({draft.institution})
                    </dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="text-[#64748B]">{isBn ? 'পেশা ও কর্মস্থল:' : 'Profession:'}</dt>
                    <dd className="font-medium text-[#0F172A] sm:text-right">
                      {draft.profession} — {draft.workplace}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="text-xs font-bold tracking-wide text-[#1E3A8A] pb-1.5 border-b border-[#E8EEF7] mb-3">
                  {isBn ? 'পারিবারিক পরিচিতি' : 'Family Background'}
                </h3>
                <dl className="space-y-2 text-xs sm:text-sm">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="text-[#64748B]">{isBn ? 'পিতা:' : 'Father:'}</dt>
                    <dd className="font-medium text-[#0F172A] sm:text-right">
                      {draft.fatherName} ({draft.fatherOccupation})
                    </dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="text-[#64748B]">{isBn ? 'মাতা:' : 'Mother:'}</dt>
                    <dd className="font-medium text-[#0F172A] sm:text-right">
                      {draft.motherName} ({draft.motherOccupation})
                    </dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="text-[#64748B]">{isBn ? 'ভাই-বোন:' : 'Siblings:'}</dt>
                    <dd className="font-medium text-[#0F172A] sm:text-right">{draft.siblings}</dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="text-[#64748B]">{isBn ? 'ঠিকানা:' : 'Address:'}</dt>
                    <dd className="font-medium text-[#0F172A] sm:text-right">
                      {draft.presentAddress} ({isBn ? 'নিজ জেলা:' : 'Home:'} {draft.homeDistrict})
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="pt-3 border-t border-[#E8EEF7] space-y-2.5 text-xs sm:text-sm">
                <p className="text-[#334155]">
                  <strong className="text-[#0F172A]">
                    {isBn ? 'নিজের সম্পর্কে: ' : 'About: '}
                  </strong>
                  {draft.aboutMe}
                </p>
                <p className="text-[#334155]">
                  <strong className="text-[#0F172A]">
                    {isBn ? 'প্রত্যাশা: ' : 'Expectations: '}
                  </strong>
                  {draft.expectations}
                </p>
                <div className="mt-4 pt-3 border-t border-[#DCE4F0] flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#1E3A8A]">
                  <span>
                    {isBn ? 'অভিভাবকের যোগাযোগ:' : 'Guardian Contact:'} {draft.guardianContact}
                  </span>
                  <span className="text-[#64748B] font-normal">bdlifepartner.com</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
