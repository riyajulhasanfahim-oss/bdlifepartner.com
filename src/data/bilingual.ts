import type { Language, MembershipPlanId } from '../types/matrimony';

export interface PlanDefinition {
  id: Exclude<MembershipPlanId, 'free'>;
  tier: 'standard' | 'assisted';
  nameBn: string;
  nameEn: string;
  durationDays: number;
  priceBdt: number;
  priceUsd: number;
  credits: number;
  popular?: boolean;
  featuresBn: string[];
  featuresEn: string[];
}

export const MEMBERSHIP_PLANS: PlanDefinition[] = [
  {
    id: 'bronze',
    tier: 'standard',
    nameBn: 'Bronze',
    nameEn: 'Bronze',
    durationDays: 30,
    priceBdt: 500,
    priceUsd: 5,
    credits: 50,
    featuresBn: [
      '৫০টি প্রোফাইলের আসল নাম ও অভিভাবকের যোগাযোগ আনলক',
      'পছন্দের প্রোফাইলে সরাসরি বার্তা ও আগ্রহ পাঠানো',
      'সদস্য-নির্ধারিত ছবি দেখার অনুমতি',
      '৩০ দিনের পূর্ণাঙ্গ অনলাইন অ্যাক্সেস',
    ],
    featuresEn: [
      'Unlock 50 profiles with real names & guardian contacts',
      'Direct family messaging and expressions of interest',
      'Access member-visible profile photographs',
      '30 days full self-service access',
    ],
  },
  {
    id: 'silver',
    tier: 'standard',
    nameBn: 'Silver',
    nameEn: 'Silver',
    durationDays: 90,
    priceBdt: 1000,
    priceUsd: 10,
    credits: 100,
    popular: true,
    featuresBn: [
      '১০০টি প্রোফাইলের আসল নাম ও অভিভাবকের যোগাযোগ আনলক',
      'অগ্রাধিকার ভিত্তিতে আগ্রহ প্রকাশ ও বার্তা বিনিময়',
      'সকল ডায়াস্পোরা ও বাংলাদেশের জেলায় ফিল্টার অ্যাক্সেস',
      '৯০ দিনের মেয়াদ ও প্রোফাইল হাইলাইট সহায়তা',
    ],
    featuresEn: [
      'Unlock 100 profiles with real names & guardian contacts',
      'Priority interest requests & direct messaging',
      'Full access across Bangladesh & global diaspora',
      '90 days validity with profile visibility boost',
    ],
  },
  {
    id: 'gold',
    tier: 'standard',
    nameBn: 'Gold',
    nameEn: 'Gold',
    durationDays: 180,
    priceBdt: 2000,
    priceUsd: 20,
    credits: 200,
    featuresBn: [
      '২০০টি প্রোফাইলের আসল নাম ও অভিভাবকের যোগাযোগ আনলক',
      'আনলিমিটেড শর্টলিস্ট ও সরাসরি পরিবার-ভিত্তিক মেসেজিং',
      'প্রাইভেট ফটো অ্যাক্সেস অনুরোধে অগ্রাধিকার',
      '১৮০ দিনের দীর্ঘমেয়াদি সদস্যপদ',
    ],
    featuresEn: [
      'Unlock 200 profiles with real names & guardian contacts',
      'Unlimited shortlisting & family-to-family messaging',
      'Priority private photo access requests',
      '180 days extended membership validity',
    ],
  },
  {
    id: 'platinum',
    tier: 'standard',
    nameBn: 'Platinum',
    nameEn: 'Platinum',
    durationDays: 365,
    priceBdt: 3000,
    priceUsd: 30,
    credits: 300,
    featuresBn: [
      '৩০০টি প্রোফাইলের আসল নাম ও অভিভাবকের যোগাযোগ আনলক',
      'সারা বছর (৩৬৫ দিন) নিরবচ্ছিন্ন প্রিমিয়াম সুবিধা',
      'যাচাইকৃত প্রোফাইল অগ্রাধিকার ও ডেডিকেটেড সাপোর্ট ডেস্ক',
      'দেশ-বিদেশের সকল প্রিমিয়াম বায়োডাটায় সরাসরি যোগাযোগ',
    ],
    featuresEn: [
      'Unlock 300 profiles with real names & guardian contacts',
      'Full 365-day uninterrupted premium access',
      'Verified profile priority & dedicated support desk',
      'Direct reach to domestic & NRB diaspora profiles',
    ],
  },
  {
    id: 'assisted_silver',
    tier: 'assisted',
    nameBn: 'অ্যাসিস্টেড সিলভার',
    nameEn: 'Assisted Silver',
    durationDays: 90,
    priceBdt: 6000,
    priceUsd: 90,
    credits: 30,
    featuresBn: [
      'ঢাকা অফিস থেকে নিবেদিত রিলেশনশিপ ম্যানেজার (ঘটক)',
      'আপনার পছন্দ অনুযায়ী সাপ্তাহিক বাছাইকৃত প্রোফাইল প্রস্তাব',
      'প্রাথমিক পারিবারিক যোগাযোগ ও সম্মতি যাচাই',
      '৯০ দিনের পূর্ণ অ্যাসিস্টেড + অনলাইন অ্যাক্সেস (৩০ কন্টাক্ট)',
    ],
    featuresEn: [
      'Dedicated relationship manager from our Dhaka office',
      'Weekly hand-picked compatible profile shortlists',
      'Initial family outreach & mutual consent coordination',
      '90 days assisted service + 30 direct contact unlocks',
    ],
  },
  {
    id: 'assisted_gold',
    tier: 'assisted',
    nameBn: 'অ্যাসিস্টেড গোল্ড',
    nameEn: 'Assisted Gold',
    durationDays: 180,
    priceBdt: 7500,
    priceUsd: 110,
    credits: 50,
    popular: true,
    featuresBn: [
      'সিনিয়র ম্যাচমেকার দ্বারা নিয়মিত পাত্র-পাত্রী অনুসন্ধান',
      'উভয় পরিবারের মধ্যে ফোনালাপ ও সাক্ষাতের সমন্বয়',
      'প্রবাসী (USA, UK, Canada, Australia) পরিবারদের জন্য বিশেষ সহায়তা',
      '১৮০ দিনের মেয়াদ + ৫০টি অনলাইন যোগাযোগ আনলক',
    ],
    featuresEn: [
      'Senior matchmaker curating matches every week',
      'Phone introductions & family meeting coordination',
      'Dedicated support for NRB families (USA, UK, Canada, AU)',
      '180 days validity + 50 online contact unlocks',
    ],
  },
  {
    id: 'assisted_platinum',
    tier: 'assisted',
    nameBn: 'অ্যাসিস্টেড প্ল্যাটিনাম',
    nameEn: 'Assisted Platinum',
    durationDays: 365,
    priceBdt: 9000,
    priceUsd: 135,
    credits: 90,
    featuresBn: [
      'সর্বোচ্চ গোপনীয়তায় ব্যক্তিগত সিনিয়র ঘটক সেবা (১ বছর)',
      'পেশাগত ও পারিবারিক পটভূমি যাচাইসহ বাছাইকৃত প্রস্তাব',
      'সরাসরি রামপুরা ঢাকা অফিসে পারিবারিক পরামর্শ সুবিধা',
      '৩৬৫ দিনের মেয়াদ + ৯০টি অনলাইন যোগাযোগ আনলক',
    ],
    featuresEn: [
      'Confidential 1-year personal senior matchmaker service',
      'Vetted proposals aligned with family & career expectations',
      'In-person family consultations at East Rampura, Dhaka office',
      '365 days validity + 90 online contact unlocks',
    ],
  },
];

export const LOCATIONS = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh',
  'Cumilla',
  'Gazipur',
  'Narayanganj',
  'USA',
  'UK',
  'Canada',
  'Australia',
  'Middle East',
];

export const BANGLADESH_DISTRICTS_DIVISIONS: Record<string, string> = {
  Dhaka: 'Dhaka',
  Gazipur: 'Dhaka',
  Narayanganj: 'Dhaka',
  Tangail: 'Dhaka',
  Faridpur: 'Dhaka',
  Chattogram: 'Chattogram',
  Cumilla: 'Chattogram',
  Noakhali: 'Chattogram',
  'Cox’s Bazar': 'Chattogram',
  Sylhet: 'Sylhet',
  Moulvibazar: 'Sylhet',
  Habiganj: 'Sylhet',
  Rajshahi: 'Rajshahi',
  Bogura: 'Rajshahi',
  Pabna: 'Rajshahi',
  Khulna: 'Khulna',
  Jashore: 'Khulna',
  Kushtia: 'Khulna',
  Barishal: 'Barishal',
  Rangpur: 'Rangpur',
  Dinajpur: 'Rangpur',
  Mymensingh: 'Mymensingh',
};

export interface FaqItem {
  qBn: string;
  aBn: string;
  qEn: string;
  aEn: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    qBn: 'bdlifepartner-এ কি আসল নাম, ফোন নম্বর এবং ইমেইল সবার কাছে দৃশ্যমান থাকে?',
    aBn: 'না। আমাদের গোপনীয়তা নীতি অনুযায়ী কোনো প্রোফাইলের আসল নাম, মোবাইল নম্বর, ইমেইল বা সঠিক জন্মতারিখ সাধারণ দর্শনার্থী বা ফ্রি ব্যবহারকারীদের কাছে কখনোই প্রকাশ করা হয় না। সবাই কেবল প্রোফাইল নম্বর (যেমন BB-48219) ও মৌলিক তথ্য দেখতে পান। শুধুমাত্র পেইড সদস্যরা কন্টাক্ট আনলক করলে অভিভাবকের যোগাযোগ দেখতে পারবেন।',
    qEn: 'Are real names, phone numbers, and emails visible to everyone on bdlifepartner?',
    aEn: 'No. By design, real names, phone numbers, email addresses, and exact birth dates are never publicly displayed. Visitors only see anonymous Profile IDs (such as BB-48219) and core biodata summaries. Guardian contact details unlock only for verified paid members.',
  },
  {
    qBn: 'বাবা-মা বা ভাই-বোন কি পরিবারের সদস্যের পক্ষ থেকে প্রোফাইল খুলতে পারবেন?',
    aBn: 'হ্যাঁ, অবশ্যই। বাংলাদেশের পারিবারিক ঐতিহ্য অনুযায়ী অধিকাংশ প্রোফাইল বাবা, মা, ভাই, বোন বা অভিভাবকেরা পরিচালনা করেন। প্রোফাইল তৈরির সময় "প্রোফাইল পরিচালনাকারী" অপশনে অভিভাবকের সম্পর্ক উল্লেখ করা যায়।',
    qEn: 'Can parents or siblings create and manage a profile on behalf of a family member?',
    aEn: 'Yes. In keeping with Bangladeshi family traditions, most profiles are managed by parents, elder siblings, or guardians. You can specify the profile manager relationship during biodata creation.',
  },
  {
    qBn: 'নারী সদস্যদের ছবির গোপনীয়তা কীভাবে রক্ষা করা হয়?',
    aBn: 'প্রতিটি সদস্য তাদের ছবির জন্য তিনটি প্রাইভেসি লেভেল বেছে নিতে পারেন: সবার জন্য উন্মুক্ত, শুধুমাত্র নিবন্ধিত সদস্যদের জন্য, অথবা সম্পূর্ণ সুরক্ষিত (সুরক্ষিত ছবি কেবল অনুমোদিত বা আনলক করা সদস্যরাই দেখতে পাবেন)।',
    qEn: 'How is photo privacy protected for female members?',
    aEn: 'Every member can choose from three photo privacy levels: Public, Registered Members Only, or Protected. Protected photos remain veiled until approved or unlocked by verified families.',
  },
  {
    qBn: 'অ্যাসিস্টেড ম্যাচমেকিং (ঘটক সেবা) কীভাবে কাজ করে?',
    aBn: 'ব্যস্ত পেশাজীবী বা যেসব পরিবার সরাসরি অভিজ্ঞ ঘটকের সহায়তা চান, তাদের জন্য ঢাকা অফিস থেকে একজন ডেডিকেটেড রিলেশনশিপ ম্যানেজার নিয়োগ দেওয়া হয়। তিনি আপনার শর্ত অনুযায়ী উপযুক্ত প্রোফাইল বাছাই করেন, প্রাথমিক কথা বলেন এবং দুই পরিবারের মধ্যে আলোচনার ব্যবস্থা করেন।',
    qEn: 'How does the Assisted Matchmaking (Ghotok) service work?',
    aEn: 'For busy professionals or families preferring traditional matchmaking, a dedicated relationship manager from our Dhaka office shortlists compatible matches, conducts initial outreach, and coordinates family introductions.',
  },
  {
    qBn: 'বিকাশ, নগদ বা রকেটে পেমেন্ট করার পর প্যাকেজ কীভাবে চালু হয়?',
    aBn: 'প্যাকেজ নির্বাচন করে বিকাশ (bKash), নগদ (Nagad) অথবা রকেট (Rocket)-এর মাধ্যমে টাকা পাঠিয়ে ট্রানজেকশন আইডি (TrxID) ও আপনার নম্বর সাবমিট করুন। আপনার অনুরোধটি সরাসরি আমাদের এডমিন প্যানেলে যাবে এবং এডমিন পেমেন্ট যাচাই করে অনুমোদন (Approve) করার সাথে সাথেই আপনার প্যাকেজ ও কন্টাক্ট ক্রেডিট চালু হয়ে যাবে।',
    qEn: 'How does my package activate after paying via bKash, Nagad, or Rocket?',
    aEn: 'Select your preferred package, pay via bKash, Nagad, or Rocket, and submit your Transaction ID (TrxID) and sender phone number. Your request goes directly to our Admin Panel, and as soon as an admin verifies and approves it, your package and contact credits activate immediately.',
  },
  {
    qBn: 'ফ্রি বায়োডাটা মেকার ব্যবহার করতে কি অ্যাকাউন্ট খুলতে হবে?',
    aBn: 'না। আমাদের ফ্রি বিবাহ বায়োডাটা মেকার কোনো লগইন ছাড়াই বাংলা বা ইংরেজিতে ব্যবহার করা যায় এবং সাথে সাথেই পরিচ্ছন্ন এক-পৃষ্ঠার PDF প্রিন্ট বা Word (.doc) ফাইল হিসেবে ডাউনলোড করা যায়।',
    qEn: 'Do I need an account to use the Free Marriage Biodata Maker?',
    aEn: 'No. Our Free Marriage Biodata Maker works without registration in both Bangla and English, letting you preview and download a clean one-page PDF or Word (.doc) file immediately.',
  },
];

export function formatMoney(amountBdt: number, amountUsd: number, lang: Language): string {
  return lang === 'bn'
    ? `৳${amountBdt.toLocaleString('en-US')}`
    : `৳${amountBdt.toLocaleString('en-US')} / US$${amountUsd}`;
}

export function translateReligion(religion: string, lang: Language): string {
  if (lang === 'en') return religion;
  const map: Record<string, string> = {
    Muslim: 'মুসলিম',
    Hindu: 'হিন্দু',
    Christian: 'খ্রিস্টান',
    Buddhist: 'বৌদ্ধ',
  };
  return map[religion] || religion;
}

export function translateGender(gender: string, lang: Language): string {
  if (lang === 'en') return gender === 'bride' ? 'Bride' : 'Groom';
  return gender === 'bride' ? 'পাত্রী' : 'পাত্র';
}

export function translateMaritalStatus(status: string, lang: Language): string {
  if (lang === 'en') return status;
  const map: Record<string, string> = {
    'Never Married': 'অবিবাহিত',
    Divorced: 'তালাকপ্রাপ্ত',
    Widowed: 'বিধবা / বিপত্নীক',
    'Awaiting Divorce': 'বিচ্ছেদ প্রক্রিয়াধীন',
  };
  return map[status] || status;
}

export function translateManagedBy(managedBy: string, lang: Language): string {
  if (lang === 'en') {
    const map: Record<string, string> = {
      self: 'Self',
      father: 'Father',
      mother: 'Mother',
      brother: 'Brother',
      sister: 'Sister',
      guardian: 'Guardian',
    };
    return map[managedBy] || managedBy;
  }
  const map: Record<string, string> = {
    self: 'নিজে',
    father: 'পিতা',
    mother: 'মাতা',
    brother: 'ভাই',
    sister: 'বোন',
    guardian: 'অভিভাবক',
  };
  return map[managedBy] || managedBy;
}
