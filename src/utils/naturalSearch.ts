import type {
  Gender,
  MaritalStatus,
  ProfessionCategory,
  Religion,
  SearchFilters,
} from '../types/matrimony';

/**
 * Parses conversational Bengali or English partner search queries (like Borbodhu.com's
 * "বলুন কাকে খুঁজছেন বাংলা বা ইংরেজিতে...") into structured filter attributes.
 */
export function parseNaturalLanguageQuery(query: string): Partial<SearchFilters> {
  const q = query.trim().toLowerCase();
  if (!q) return {};

  const parsed: Partial<SearchFilters> = {};

  // Gender detection (Bangla & English)
  if (/পাত্রী|বধূ|মেয়ে|মেয়ে|bride|female|girl|woman/.test(q)) {
    parsed.gender = 'bride' as Gender;
  } else if (/পাত্র|বর|ছেলে|groom|male|boy|man/.test(q)) {
    parsed.gender = 'groom' as Gender;
  }

  // Religion detection
  if (/মুসলিম|ইসলাম|muslim|sunni|islam/.test(q)) {
    parsed.religion = 'Muslim' as Religion;
  } else if (/হিন্দু|সনাতন|ব্রাহ্মণ|কায়স্থ|hindu|brahmin|kayastha/.test(q)) {
    parsed.religion = 'Hindu' as Religion;
  } else if (/খ্রিস্টান|খ্রিষ্টান|christian|catholic/.test(q)) {
    parsed.religion = 'Christian' as Religion;
  } else if (/বৌদ্ধ|buddhist/.test(q)) {
    parsed.religion = 'Buddhist' as Religion;
  }

  // Marital Status detection
  if (/দ্বিতীয়|দ্বিতীয়|তালাক|ডিভোর্স|second marriage|divorced/.test(q)) {
    parsed.maritalStatus = 'Divorced' as MaritalStatus;
  } else if (/বিধবা|বিপত্নীক|widowed/.test(q)) {
    parsed.maritalStatus = 'Widowed' as MaritalStatus;
  } else if (/অবিবাহিত|never married|unmarried/.test(q)) {
    parsed.maritalStatus = 'Never Married' as MaritalStatus;
  }

  // Profession Category detection
  if (/ডাক্তার|চিকিৎসক|doctor|mbbs|fcps|physician|medical/.test(q)) {
    parsed.professionCategory = 'Doctor' as ProfessionCategory;
  } else if (/ইঞ্জিনিয়ার|ইঞ্জিনিয়ার|প্রকৌশলী|engineer|buet/.test(q)) {
    parsed.professionCategory = 'Engineer' as ProfessionCategory;
  } else if (/সফটওয়্যার|সফটওয়্যার|আইটি|software|developer|data scientist|\bit\b/.test(q)) {
    parsed.professionCategory = 'IT/Software' as ProfessionCategory;
  } else if (/ব্যাংকার|ব্যাংক|bank|banker|finance|iba/.test(q)) {
    parsed.professionCategory = 'Banker' as ProfessionCategory;
  } else if (/বিসিএস|সরকারি|bcs|govt|government|cadre/.test(q)) {
    parsed.professionCategory = 'BCS/Govt' as ProfessionCategory;
  } else if (/স্থপতি|আর্কিটেক্ট|architect/.test(q)) {
    parsed.professionCategory = 'Architect' as ProfessionCategory;
  } else if (/শিক্ষক|অধ্যাপক|lecturer|teacher|professor|academic/.test(q)) {
    parsed.professionCategory = 'Academic' as ProfessionCategory;
  } else if (/ব্যবসায়ী|ব্যবসায়ী|ব্যবসা|business|entrepreneur/.test(q)) {
    parsed.professionCategory = 'Business' as ProfessionCategory;
  }

  // Location / District / Diaspora detection
  const locationMap: Array<[RegExp, string]> = [
    [/ঢাকা|dhaka|dhanmondi|gulshan|uttara|banani|mirpur/, 'Dhaka'],
    [/চট্টগ্রাম|চট্রগ্রাম|chattogram|chittagong/, 'Chattogram'],
    [/সিলেট|sylhet/, 'Sylhet'],
    [/রাজশাহী|rajshahi/, 'Rajshahi'],
    [/খুলনা|khulna/, 'Khulna'],
    [/বরিশাল|barishal|barisal/, 'Barishal'],
    [/রংপুর|rangpur/, 'Rangpur'],
    [/ময়মনসিংহ|ময়মনসিংহ|mymensingh/, 'Mymensingh'],
    [/কুমিল্লা|cumilla|comilla/, 'Cumilla'],
    [/আমেরিকা|যুক্তরাষ্ট্র|usa|america|texas|new york/, 'USA'],
    [/লন্ডন|যুক্তরাজ্য|ব্রিটেন|\buk\b|london|england/, 'UK'],
    [/কানাডা|টরন্টো|canada|toronto/, 'Canada'],
    [/অস্ট্রেলিয়া|অস্ট্রেলিয়া|মেলবোর্ন|সিডনি|australia|melbourne|sydney/, 'Australia'],
    [/মধ্যপ্রাচ্য|দুবাই|সৌদি|middle east|dubai|uae/, 'Middle East'],
  ];

  for (const [regex, loc] of locationMap) {
    if (regex.test(q)) {
      parsed.location = loc;
      break;
    }
  }

  // Convert Bengali digits to ASCII digits for age parsing
  const asciiDigits = q.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  const rangeMatch = asciiDigits.match(/(\d{2})\s*(?:-|–|to|থেকে)\s*(\d{2})/);
  if (rangeMatch) {
    const a = Number(rangeMatch[1]);
    const b = Number(rangeMatch[2]);
    if (a >= 18 && b <= 70 && a <= b) {
      parsed.minAge = a;
      parsed.maxAge = b;
    }
  }

  return parsed;
}
