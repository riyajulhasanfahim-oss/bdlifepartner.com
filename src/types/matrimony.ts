export type Language = 'bn' | 'en';

export type Gender = 'bride' | 'groom';
export type ManagedBy = 'self' | 'father' | 'mother' | 'brother' | 'sister' | 'guardian';
export type Religion = 'Muslim' | 'Hindu' | 'Christian' | 'Buddhist';
export type MaritalStatus = 'Never Married' | 'Divorced' | 'Widowed' | 'Awaiting Divorce';
export type ProfessionCategory =
  | 'Doctor'
  | 'Engineer'
  | 'Banker'
  | 'BCS/Govt'
  | 'Business'
  | 'IT/Software'
  | 'Academic'
  | 'Architect'
  | 'Other';
export type PhotoPrivacy = 'public' | 'members' | 'protected';
export type MembershipPlanId =
  | 'free'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'assisted_silver'
  | 'assisted_gold'
  | 'assisted_platinum';

export type PaymentMethod = string;

export interface PaymentMethodOption {
  id: string;
  name: string;
  labelBn: string;
  accountNumber: string;
  accountType: string;
  instructionsBn?: string;
  instructionsEn?: string;
  isActive: boolean;
}

export interface PublicProfile {
  id: string;
  ownerId: string;
  profileCode: string;
  gender: Gender;
  managedBy: ManagedBy;
  age: number;
  height: string;
  religion: Religion;
  sectOrCaste?: string;
  maritalStatus: MaritalStatus;
  education: string;
  institution?: string;
  profession: string;
  professionCategory: ProfessionCategory;
  homeDistrict: string;
  division: string;
  currentCity: string;
  currentCountry: string;
  familyType?: string;
  fatherOccupation?: string;
  motherOccupation?: string;
  siblingsSummary?: string;
  aboutSummary: string;
  partnerExpectation?: string;
  photoPrivacy: PhotoPrivacy;
  photoUrl?: string;
  isVerified: boolean;
  isFeatured: boolean;
  status: 'active' | 'paused';
  isCatalog?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PrivateContact {
  ownerId: string;
  fullName: string;
  guardianName: string;
  guardianRelation: string;
  phone: string;
  email: string;
  permanentAddress?: string;
  updatedAt?: unknown;
}

export interface UserAccount {
  uid: string;
  displayName: string;
  email: string;
  membershipPlan: MembershipPlanId;
  contactCredits: number;
  myProfileId?: string;
  preferredLang: Language;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InterestRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromProfileCode: string;
  toProfileId: string;
  toProfileCode: string;
  note?: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ShortlistItem {
  id: string;
  userId: string;
  profileId: string;
  profileCode: string;
  summary?: string;
  createdAt?: unknown;
}

export interface ContactUnlock {
  id: string;
  userId: string;
  profileId: string;
  profileCode: string;
  unlockedAt?: unknown;
}

export interface MemberMessage {
  id: string;
  senderId: string;
  receiverId: string;
  targetProfileCode: string;
  body: string;
  createdAt?: unknown;
}

export interface MembershipOrder {
  id: string;
  userId: string;
  planId: Exclude<MembershipPlanId, 'free'>;
  planName: string;
  amountBdt: number;
  amountUsd: number;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  payerPhone: string;
  status: 'active' | 'pending_verification' | 'cancelled';
  createdAt?: unknown;
}

export interface AssistedRequest {
  id: string;
  userId: string;
  contactName: string;
  phone: string;
  forWhom: 'self' | 'son' | 'daughter' | 'brother' | 'sister' | 'relative';
  preferredPlan: 'assisted_silver' | 'assisted_gold' | 'assisted_platinum';
  requirements: string;
  status: 'submitted' | 'assigned' | 'completed';
  createdAt?: unknown;
}

export interface ProfileReport {
  id: string;
  reporterId: string;
  targetProfileId: string;
  targetProfileCode: string;
  reason: string;
  details?: string;
  status: 'open' | 'reviewed';
  createdAt?: unknown;
}

export interface AdminEntry {
  uid: string;
  email: string;
  displayName: string;
  addedBy: string;
  createdAt?: unknown;
}

export interface SearchFilters {
  naturalQuery: string;
  gender: Gender | 'all';
  religion: Religion | 'all';
  minAge: number;
  maxAge: number;
  location: string;
  professionCategory: ProfessionCategory | 'all';
  maritalStatus: MaritalStatus | 'all';
  verifiedOnly: boolean;
}

export const FIELD_LIMITS = {
  profileCodePattern: /^BB-[0-9]{4,8}$/,
  idPattern: /^[a-zA-Z0-9_-]{1,128}$/,
  educationMax: 120,
  institutionMax: 140,
  professionMax: 120,
  aboutSummaryMin: 10,
  aboutSummaryMax: 800,
  partnerExpectationMax: 600,
  noteMax: 300,
  messageMax: 1000,
  fullNameMax: 100,
  phoneMax: 30,
  addressMax: 240,
} as const;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}
