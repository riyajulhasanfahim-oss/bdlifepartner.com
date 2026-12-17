import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  normalizeAuthIdentifier,
  OperationType,
  registerWithEmailPassword,
  resolveGoogleRedirectResult,
  sendFirebasePasswordReset,
  signInWithEmailPassword,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import { SAMPLE_PRIVATE_CONTACTS, SAMPLE_PROFILES } from '../data/sampleProfiles';
import { BANGLADESH_DISTRICTS_DIVISIONS, MEMBERSHIP_PLANS } from '../data/bilingual';
import {
  FIELD_LIMITS,
  sanitizeText,
  type AssistedRequest,
  type ContactUnlock,
  type InterestRequest,
  type Language,
  type MemberMessage,
  type MembershipOrder,
  type MembershipPlanId,
  type PaymentMethod,
  type PaymentMethodOption,
  type PhotoPrivacy,
  type PrivateContact,
  type PublicProfile,
  type ShortlistItem,
  type UserAccount,
} from '../types/matrimony';
import { isSafePhotoUrl } from '../utils/imageUpload';
import {
  createStaticChallengeToken,
  createStaticSessionToken,
  isStaticChallengeToken,
  isStaticSessionToken,
  verifyStaticAdminPassword,
  verifyStaticAdminSecurityCode,
  verifyStaticChallengeToken,
  verifyStaticSessionToken,
} from '../utils/adminAuthFallback';

export interface ProfileFormPayload {
  gender: PublicProfile['gender'];
  managedBy: PublicProfile['managedBy'];
  age: number;
  height: string;
  religion: PublicProfile['religion'];
  sectOrCaste: string;
  maritalStatus: PublicProfile['maritalStatus'];
  education: string;
  institution: string;
  profession: string;
  professionCategory: PublicProfile['professionCategory'];
  homeDistrict: string;
  division: string;
  currentCity: string;
  currentCountry: string;
  familyType: string;
  fatherOccupation: string;
  motherOccupation: string;
  siblingsSummary: string;
  aboutSummary: string;
  partnerExpectation: string;
  photoPrivacy: PublicProfile['photoPrivacy'];
  photoUrl?: string;
  status: 'active' | 'paused';
  // Isolated PII fields
  fullName: string;
  guardianName: string;
  guardianRelation: string;
  phone: string;
  email: string;
  permanentAddress: string;
}

export interface RegisterAccountPayload {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  managedBy: PublicProfile['managedBy'];
  gender: PublicProfile['gender'];
  age: number;
  religion: PublicProfile['religion'];
  homeDistrict: string;
  currentCity: string;
  education: string;
  profession: string;
  professionCategory: PublicProfile['professionCategory'];
  guardianName: string;
  guardianRelation: string;
}

export interface AdminStep1Result {
  ok: boolean;
  isAdminCandidate: boolean;
  needsSetup?: boolean;
  requiresSecurityCode?: boolean;
  challengeToken?: string;
  error?: string;
}

interface MatrimonyContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminEmail: string | null;
  account: UserAccount | null;
  profiles: PublicProfile[];
  myProfile: PublicProfile | null;
  myPrivateContact: PrivateContact | null;
  shortlists: ShortlistItem[];
  sentInterests: InterestRequest[];
  receivedInterests: InterestRequest[];
  contactUnlocks: ContactUnlock[];
  messages: MemberMessage[];
  orders: MembershipOrder[];
  assistedRequests: AssistedRequest[];
  loadingProfiles: boolean;
  toast: { type: 'success' | 'error' | 'info'; text: string } | null;
  showToast: (type: 'success' | 'error' | 'info', text: string) => void;
  clearToast: () => void;
  /** Navigates to the dedicated Login / Registration page (never directly triggers Google popup) */
  signIn: (mode?: 'login' | 'register') => Promise<void>;
  registerAuthNavigator: (fn: (mode: 'login' | 'register') => void) => void;
  /** Triggered ONLY from the explicit Google button inside AuthPage */
  signInWithGoogleAccount: () => Promise<{ ok: boolean; error?: string }>;
  signInWithCredentials: (
    identifier: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  submitAdminLoginStep1: (email: string, password: string) => Promise<AdminStep1Result>;
  verifyAdminSecurityCode: (
    challengeToken: string,
    securityCode: string,
    passwordForFirebaseSync?: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  claimAdminCredentials: (
    email: string,
    password: string,
    securityCode: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  registerWithCredentials: (
    payload: RegisterAccountPayload,
  ) => Promise<{ ok: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  saveMyProfile: (payload: ProfileFormPayload) => Promise<void>;
  updateMyPhotoSettings: (photoUrl: string, photoPrivacy: PhotoPrivacy) => Promise<boolean>;
  paymentMethods: PaymentMethodOption[];
  savePaymentMethods: (
    methods: PaymentMethodOption[],
  ) => Promise<{ ok: boolean; error?: string }>;
  toggleShortlist: (profile: PublicProfile) => Promise<void>;
  sendInterest: (profile: PublicProfile, note: string) => Promise<void>;
  respondInterest: (interestId: string, status: 'accepted' | 'declined') => Promise<void>;
  unlockProfileContact: (profile: PublicProfile) => Promise<PrivateContact | null>;
  fetchUnlockedContact: (profile: PublicProfile) => Promise<PrivateContact | null>;
  sendMessage: (profile: PublicProfile, body: string) => Promise<void>;
  submitMembershipUpgrade: (params: {
    planId: Exclude<MembershipPlanId, 'free'>;
    paymentMethod: PaymentMethod;
    transactionRef: string;
    payerPhone: string;
  }) => Promise<void>;
  submitAssistedRequest: (params: {
    contactName: string;
    phone: string;
    forWhom: AssistedRequest['forWhom'];
    preferredPlan: AssistedRequest['preferredPlan'];
    requirements: string;
  }) => Promise<void>;
  submitProfileReport: (profile: PublicProfile, reason: string, details: string) => Promise<void>;
  refreshDirectory: () => Promise<void>;
}

const MatrimonyContext = createContext<MatrimonyContextValue | null>(null);

function makeRandomId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

function formatFirebaseAuthError(error: unknown, lang: Language): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error);
  const combined = `${code} ${msg}`.toLowerCase();
  const isBn = lang === 'bn';

  if (combined.includes('unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    return isBn
      ? `এই ডোমেইনটি (${host}) Firebase-এর Authorized domains-এ যুক্ত নেই। Firebase Console → Authentication → Settings → Authorized domains-এ "${host}" যোগ করুন।`
      : `This domain (${host}) is not authorized in Firebase. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (combined.includes('configuration-not-found')) {
    return isBn
      ? 'নতুন Firebase প্রজেক্টে এখনো Authentication চালু করা হয়নি। Firebase Console → Authentication → Get Started এ গিয়ে Google এবং Email/Password চালু করুন।'
      : 'Firebase Authentication is not enabled yet for this project. Open Firebase Console → Authentication → Get Started and enable Google & Email/Password.';
  }
  if (combined.includes('email-already-in-use')) {
    return isBn
      ? 'এই ইমেইল দিয়ে ইতিমধ্যেই অ্যাকাউন্ট তৈরি করা আছে। অনুগ্রহ করে সাইন ইন করুন।'
      : 'An account already exists with this email address. Please sign in instead.';
  }
  if (
    combined.includes('invalid-credential') ||
    combined.includes('wrong-password') ||
    combined.includes('user-not-found')
  ) {
    return isBn
      ? 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।'
      : 'Invalid email or password. Please check and try again.';
  }
  if (combined.includes('weak-password')) {
    return isBn
      ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
      : 'Password must be at least 6 characters long.';
  }
  if (combined.includes('operation-not-allowed')) {
    return isBn
      ? 'Firebase Console → Authentication → Sign-in method থেকে Google এবং Email/Password লগইন এখনো Enable করা হয়নি।'
      : 'Sign-in provider is disabled. Enable Google and Email/Password in Firebase Console → Authentication → Sign-in method.';
  }
  if (combined.includes('popup-blocked')) {
    return isBn
      ? 'ব্রাউজার লগইন পপআপ ব্লক করেছে। পপআপ অনুমতি দিন অথবা মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে লগইন করুন।'
      : 'Browser blocked the sign-in popup. Allow popups or sign in with mobile/email & password.';
  }
  if (combined.includes('network-request-failed')) {
    return isBn
      ? 'ইন্টারনেট সংযোগে সমস্যা হয়েছে। সংযোগ যাচাই করে আবার চেষ্টা করুন।'
      : 'Network connection error. Please check your internet and try again.';
  }
  if (combined.includes('too-many-requests')) {
    return isBn
      ? 'অনেকবার ভুল চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।'
      : 'Too many failed attempts. Please wait a moment and try again.';
  }
  if (combined.includes('account-exists-with-different-credential')) {
    return isBn
      ? 'এই ইমেইল দিয়ে ইতিমধ্যেই অন্য মাধ্যমে অ্যাকাউন্ট খোলা আছে। পাসওয়ার্ড বা Google দিয়ে সাইন ইন করুন।'
      : 'An account already exists with this email using another sign-in method.';
  }
  if (combined.includes('permission-denied') || combined.includes('missing or insufficient permissions')) {
    return isBn
      ? 'Firebase Firestore-এর Security Rules এখনো অনুমোদিত নয় (permission-denied)। Firestore Database → Rules ট্যাবে আপনার প্রজেক্টের রুলস Publish করুন।'
      : 'Firestore security rules blocked this write (permission-denied). Please publish your Firestore rules in Firebase Console.';
  }
  if (combined.includes('not-found') && combined.includes('database')) {
    return isBn
      ? 'নতুন bdlifepartner প্রজেক্টে এখনো Firestore Database তৈরি করা হয়নি। Firebase Console → Firestore Database → Create database চালু করুন।'
      : 'Firestore Database has not been created in the bdlifepartner project yet.';
  }
  return isBn
    ? `লগইন সম্পন্ন করা যায়নি${code ? ` (${code})` : ''}। অনুগ্রহ করে আবার চেষ্টা করুন।`
    : msg || 'Authentication failed. Please try again.';
}

export const DESIGNATED_ADMIN_EMAIL = 'ceodnsenterprise@gmail.com';
const ADMIN_TOKEN_STORAGE_KEY = 'bdlp_admin_token';
const PAYMENT_METHODS_STORAGE_KEY = 'bdlp_payment_methods';

export function isDesignatedAdminEmail(email?: string | null): boolean {
  return (email || '').trim().toLowerCase() === DESIGNATED_ADMIN_EMAIL;
}

export function MatrimonyProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('bn');
  const langRef = useRef<Language>('bn');
  langRef.current = lang;
  const authNavigatorRef = useRef<((mode: 'login' | 'register') => void) | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState(false);
  const [adminCheckDone, setAdminCheckDone] = useState(false);
  const authReady = firebaseAuthReady && adminCheckDone;
  // Verified two-step Admin session (token verified via /api/admin/session)
  const [adminSession, setAdminSession] = useState<{ token: string; email: string } | null>(null);
  const adminSessionRef = useRef<{ token: string; email: string } | null>(null);
  const isAdmin = Boolean(adminSession);
  const adminEmail = adminSession?.email ?? null;
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [firestoreProfiles, setFirestoreProfiles] = useState<PublicProfile[]>([]);
  const [myProfile, setMyProfile] = useState<PublicProfile | null>(null);
  const [myPrivateContact, setMyPrivateContact] = useState<PrivateContact | null>(null);
  const [shortlists, setShortlists] = useState<ShortlistItem[]>([]);
  const [sentInterests, setSentInterests] = useState<InterestRequest[]>([]);
  const [receivedInterests, setReceivedInterests] = useState<InterestRequest[]>([]);
  const [contactUnlocks, setContactUnlocks] = useState<ContactUnlock[]>([]);
  const [messages, setMessages] = useState<MemberMessage[]>([]);
  const [orders, setOrders] = useState<MembershipOrder[]>([]);
  const [assistedRequests, setAssistedRequests] = useState<AssistedRequest[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodOption[]>([
    {
      id: 'bkash',
      name: 'bKash',
      labelBn: 'বিকাশ',
      accountNumber: '01700-000000',
      accountType: 'Personal (Send Money)',
      instructionsBn: 'উপরের বিকাশ নম্বরে Send Money করে নিচে TrxID ও আপনার নম্বর দিন।',
      instructionsEn: 'Send Money to the bKash number above and enter your TrxID below.',
      isActive: true,
    },
    {
      id: 'nagad',
      name: 'Nagad',
      labelBn: 'নগদ',
      accountNumber: '01800-000000',
      accountType: 'Personal (Send Money)',
      instructionsBn: 'উপরের নগদ নম্বরে Send Money করে নিচে TrxID ও আপনার নম্বর দিন।',
      instructionsEn: 'Send Money to the Nagad number above and enter your TrxID below.',
      isActive: true,
    },
    {
      id: 'rocket',
      name: 'Rocket',
      labelBn: 'রকেট',
      accountNumber: '01900-000000',
      accountType: 'Personal (Send Money)',
      instructionsBn: 'উপরের রকেট নম্বরে Send Money করে নিচে TrxID ও আপনার নম্বর দিন।',
      instructionsEn: 'Send Money to the Rocket number above and enter your TrxID below.',
      isActive: true,
    },
  ]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  useEffect(() => {
    void fetch('/api/payment-methods', {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
      .then(async (r) => {
        const ct = r.headers.get('content-type') || '';
        if (!r.ok || !ct.includes('application/json')) throw new Error('no-api');
        return r.json() as Promise<{ ok?: boolean; methods?: PaymentMethodOption[] }>;
      })
      .then((data) => {
        if (data?.ok && Array.isArray(data.methods) && data.methods.length > 0) {
          setPaymentMethods(data.methods);
        }
      })
      .catch(() => {
        // Static custom-domain / offline fallback from localStorage
        try {
          const saved = localStorage.getItem(PAYMENT_METHODS_STORAGE_KEY);
          if (saved) {
            const parsed = JSON.parse(saved) as PaymentMethodOption[];
            if (Array.isArray(parsed) && parsed.length > 0) {
              setPaymentMethods(parsed);
            }
          }
        } catch {
          // Keep defaults
        }
      });
  }, []);

  const showToast = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    setToast({ type, text });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const extractProfileSortTime = (p: PublicProfile): number => {
    const raw = (p.updatedAt ?? p.createdAt) as
      | { toMillis?: () => number; seconds?: number }
      | number
      | undefined;
    if (!raw) return 0;
    if (typeof raw === 'number') return raw;
    if (typeof raw.toMillis === 'function') return raw.toMillis();
    if (typeof raw.seconds === 'number') return raw.seconds * 1000;
    return 0;
  };

  const sortProfilesNewestFirst = (items: PublicProfile[]): PublicProfile[] =>
    [...items].sort((a, b) => extractProfileSortTime(b) - extractProfileSortTime(a));

  const loadDirectoryProfiles = useCallback(async () => {
    setLoadingProfiles(true);
    try {
      const q = query(
        collection(db, 'profiles'),
        where('status', '==', 'active'),
        limit(200),
      );
      const snap = await getDocs(q);
      const items: PublicProfile[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<PublicProfile, 'id'>),
        id: d.id,
        isCatalog: false,
      }));
      setFirestoreProfiles(sortProfilesNewestFirst(items));
    } catch (error) {
      // Directory browse remains functional with curated profiles if offline/unconfigured
      console.error('Failed to load Firestore profiles:', error);
    } finally {
      setLoadingProfiles(false);
    }
  }, []);

  useEffect(() => {
    setLoadingProfiles(true);
    const q = query(
      collection(db, 'profiles'),
      where('status', '==', 'active'),
      limit(200),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: PublicProfile[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<PublicProfile, 'id'>),
          id: d.id,
          isCatalog: false,
        }));
        setFirestoreProfiles(sortProfilesNewestFirst(items));
        setLoadingProfiles(false);
      },
      (error) => {
        console.error('Realtime profiles listener fallback:', error);
        void loadDirectoryProfiles();
      },
    );
    return () => unsub();
  }, [loadDirectoryProfiles]);

  const loadUserWorkspace = useCallback(
    async (firebaseUser: User) => {
      // Never auto-provision a free member workspace for the designated admin email
      if (isDesignatedAdminEmail(firebaseUser.email)) {
        return;
      }
      const uid = firebaseUser.uid;
      try {
        // 1. Ensure private user account document exists
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        let acct: UserAccount;
        if (!userSnap.exists()) {
          const initialPayload = {
            uid,
            displayName: sanitizeText(firebaseUser.displayName || 'Member', 100),
            email: sanitizeText(firebaseUser.email || 'member@bdlifepartner.com', 120),
            membershipPlan: 'free' as MembershipPlanId,
            contactCredits: 0,
            preferredLang: langRef.current,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, initialPayload);
          acct = {
            uid,
            displayName: initialPayload.displayName,
            email: initialPayload.email,
            membershipPlan: 'free',
            contactCredits: 0,
            preferredLang: langRef.current,
          };
        } else {
          acct = userSnap.data() as UserAccount;
          if (acct.preferredLang === 'bn' || acct.preferredLang === 'en') {
            setLangState(acct.preferredLang);
          }
        }
        setAccount(acct);

        // 2. Load own profile & isolated private contact if present
        if (acct.myProfileId) {
          const profSnap = await getDoc(doc(db, 'profiles', acct.myProfileId));
          if (profSnap.exists()) {
            setMyProfile({ ...(profSnap.data() as Omit<PublicProfile, 'id'>), id: profSnap.id });
            const privSnap = await getDoc(doc(db, 'profiles', acct.myProfileId, 'private', 'contact'));
            if (privSnap.exists()) {
              setMyPrivateContact(privSnap.data() as PrivateContact);
            }
          }
        } else {
          const ownQ = query(collection(db, 'profiles'), where('ownerId', '==', uid), limit(1));
          const ownSnap = await getDocs(ownQ);
          if (!ownSnap.empty) {
            const first = ownSnap.docs[0];
            setMyProfile({ ...(first.data() as Omit<PublicProfile, 'id'>), id: first.id });
            const privSnap = await getDoc(doc(db, 'profiles', first.id, 'private', 'contact'));
            if (privSnap.exists()) {
              setMyPrivateContact(privSnap.data() as PrivateContact);
            }
          } else {
            setMyProfile(null);
            setMyPrivateContact(null);
          }
        }

        // 3. Load user-scoped collections in parallel (strictly bounded)
        const [
          shortlistSnap,
          sentIntSnap,
          recvIntSnap,
          unlockSnap,
          sentMsgSnap,
          recvMsgSnap,
          orderSnap,
          assistedSnap,
        ] = await Promise.all([
          getDocs(query(collection(db, 'shortlists'), where('userId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'interests'), where('fromUserId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'interests'), where('toUserId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'contactUnlocks'), where('userId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'messages'), where('senderId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'messages'), where('receiverId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'membershipOrders'), where('userId', '==', uid), limit(25))),
          getDocs(query(collection(db, 'assistedRequests'), where('userId', '==', uid), limit(25))),
        ]);

        setShortlists(
          shortlistSnap.docs.map((d) => ({ ...(d.data() as Omit<ShortlistItem, 'id'>), id: d.id })),
        );
        setSentInterests(
          sentIntSnap.docs.map((d) => ({ ...(d.data() as Omit<InterestRequest, 'id'>), id: d.id })),
        );
        setReceivedInterests(
          recvIntSnap.docs.map((d) => ({ ...(d.data() as Omit<InterestRequest, 'id'>), id: d.id })),
        );
        setContactUnlocks(
          unlockSnap.docs.map((d) => ({ ...(d.data() as Omit<ContactUnlock, 'id'>), id: d.id })),
        );
        const combinedMsgs: MemberMessage[] = [
          ...sentMsgSnap.docs.map((d) => ({ ...(d.data() as Omit<MemberMessage, 'id'>), id: d.id })),
          ...recvMsgSnap.docs.map((d) => ({ ...(d.data() as Omit<MemberMessage, 'id'>), id: d.id })),
        ];
        const uniqueMsgs = Array.from(new Map(combinedMsgs.map((m) => [m.id, m])).values());
        setMessages(uniqueMsgs);
        setOrders(
          orderSnap.docs.map((d) => ({ ...(d.data() as Omit<MembershipOrder, 'id'>), id: d.id })),
        );
        setAssistedRequests(
          assistedSnap.docs.map((d) => ({
            ...(d.data() as Omit<AssistedRequest, 'id'>),
            id: d.id,
          })),
        );
      } catch (error) {
        console.error('loadUserWorkspace Firestore warning:', error);
        // Keep the signed-in Firebase Auth user active even if Firestore rules/DB are still being configured
        const fallbackAcct: UserAccount = {
          uid,
          displayName: sanitizeText(firebaseUser.displayName || 'Member', 100),
          email: sanitizeText(firebaseUser.email || 'member@bdlifepartner.com', 120),
          membershipPlan: 'free',
          contactCredits: 0,
          preferredLang: langRef.current,
        };
        setAccount((prev) => prev ?? fallbackAcct);
      }
    },
    [],
  );

  // Restore & verify existing admin session token in the current tab
  useEffect(() => {
    let active = true;
    const savedToken = (() => {
      try {
        return sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) || '';
      } catch {
        return '';
      }
    })();

    if (!savedToken) {
      setAdminCheckDone(true);
      return;
    }

    if (isStaticSessionToken(savedToken)) {
      if (verifyStaticSessionToken(savedToken)) {
        const verified = { token: savedToken, email: DESIGNATED_ADMIN_EMAIL };
        adminSessionRef.current = verified;
        setAdminSession(verified);
      } else {
        try {
          sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
      }
      setAdminCheckDone(true);
      return;
    }

    void fetch('/api/admin/session', {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${savedToken}`,
      },
    })
      .then(async (res) => {
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) throw new Error('non-json');
        if (!res.ok) throw new Error('invalid');
        return res.json() as Promise<{ ok?: boolean; email?: string }>;
      })
      .then((data) => {
        if (!active) return;
        if (data?.ok && data.email) {
          const verified = { token: savedToken, email: data.email };
          adminSessionRef.current = verified;
          setAdminSession(verified);
        } else {
          try {
            sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch(() => {
        if (!active) return;
        try {
          sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
      })
      .finally(() => {
        if (active) setAdminCheckDone(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void resolveGoogleRedirectResult()
      .then(async (res) => {
        if (res?.user) {
          if (isDesignatedAdminEmail(res.user.email)) {
            await signOutUser().catch(() => {});
            showToast(
              'error',
              langRef.current === 'bn'
                ? 'এডমিন প্যানেলে প্রবেশ করতে ইমেইল, পাসওয়ার্ড ও সিকিউরিটি কোড ব্যবহার করুন।'
                : 'Please sign in using Email, Password, and Admin Security Code.',
            );
            return;
          }
          showToast(
            'success',
            langRef.current === 'bn'
              ? 'সফলভাবে Google সাইন ইন সম্পন্ন হয়েছে।'
              : 'Signed in with Google successfully.',
          );
        }
      })
      .catch((error) => {
        showToast('error', formatFirebaseAuthError(error, langRef.current));
      });
  }, [showToast]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (
        firebaseUser &&
        isDesignatedAdminEmail(firebaseUser.email) &&
        adminCheckDone &&
        !adminSessionRef.current
      ) {
        // Never allow the designated admin email to sit in a plain User Panel Firebase session
        void signOutUser().catch(() => {});
        setUser(null);
        setAccount(null);
        setMyProfile(null);
        setMyPrivateContact(null);
        setFirebaseAuthReady(true);
        return;
      }

      setUser(firebaseUser);
      setFirebaseAuthReady(true);
      if (firebaseUser) {
        void loadUserWorkspace(firebaseUser);
      } else {
        setAccount(null);
        setMyProfile(null);
        setMyPrivateContact(null);
        setShortlists([]);
        setSentInterests([]);
        setReceivedInterests([]);
        setContactUnlocks([]);
        setMessages([]);
        setOrders([]);
        setAssistedRequests([]);
      }
    });
    return unsub;
  }, [loadUserWorkspace, adminCheckDone]);

  const setLang = useCallback(
    (nextLang: Language) => {
      setLangState(nextLang);
      if (user && account) {
        void updateDoc(doc(db, 'users', user.uid), {
          preferredLang: nextLang,
          updatedAt: serverTimestamp(),
        }).catch(() => {
          // Non-critical preference sync
        });
      }
    },
    [user, account],
  );

  const registerAuthNavigator = useCallback((fn: (mode: 'login' | 'register') => void) => {
    authNavigatorRef.current = fn;
  }, []);

  // Any generic login trigger across the site routes to the dedicated AuthPage
  const signIn = useCallback(async (mode: 'login' | 'register' = 'login') => {
    if (authNavigatorRef.current) {
      authNavigatorRef.current(mode);
    }
  }, []);

  const clearAdminSession = useCallback(async () => {
    try {
      sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    const prevToken = adminSessionRef.current?.token;
    adminSessionRef.current = null;
    setAdminSession(null);
    if (prevToken) {
      void fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${prevToken}` },
      }).catch(() => {});
    }
  }, []);

  // Invoked ONLY by the explicit "Continue with Google" button inside AuthPage
  const signInWithGoogleAccount = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const cred = await signInWithGoogle();
      if (!cred) {
        // Redirect flow initiated on mobile standalone browser
        return { ok: false };
      }
      if (isDesignatedAdminEmail(cred.user.email)) {
        await signOutUser().catch(() => {});
        await clearAdminSession();
        return {
          ok: false,
          error:
            lang === 'bn'
              ? 'এডমিন ইমেইল দিয়ে সরাসরি ইউজার প্যানেলে Google লগইন করা যাবে না। এডমিন প্যানেলের জন্য ইমেইল, পাসওয়ার্ড ও সিকিউরিটি কোড দিয়ে সাইন ইন করুন।'
              : 'Admin account cannot sign in directly to User Panel via Google. Please use Email, Password & Security Code.',
        };
      }
      await clearAdminSession();
      showToast(
        'success',
        lang === 'bn' ? 'সফলভাবে Google সাইন ইন সম্পন্ন হয়েছে।' : 'Signed in with Google successfully.',
      );
      return { ok: true };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled';
      if (msg.includes('popup-closed-by-user')) {
        return { ok: false };
      }
      const friendly = formatFirebaseAuthError(error, lang);
      showToast('error', friendly);
      return { ok: false, error: friendly };
    }
  }, [lang, showToast, clearAdminSession]);

  const signInWithCredentials = useCallback(
    async (identifier: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const authEmail = normalizeAuthIdentifier(identifier);
      if (!authEmail) {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা লিখুন (যেমন name@gmail.com)।'
              : 'Please enter a valid email address (e.g., name@gmail.com).',
        };
      }
      // Strictly prevent the designated admin email from ever signing into the regular User Panel
      if (isDesignatedAdminEmail(authEmail)) {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? 'এডমিন অ্যাকাউন্ট দিয়ে সাধারণ ইউজার প্যানেলে লগইন অনুমোদিত নয়। অনুগ্রহ করে সঠিক এডমিন পাসওয়ার্ড ও সিকিউরিটি কোড ব্যবহার করুন।'
              : 'Admin account cannot log into the Member Panel. Please verify with your Admin Password and Security Code.',
        };
      }
      try {
        await signInWithEmailPassword(authEmail, password);
        await clearAdminSession();
        showToast(
          'success',
          lang === 'bn' ? 'সফলভাবে সাইন ইন সম্পন্ন হয়েছে।' : 'Signed in successfully.',
        );
        return { ok: true };
      } catch (error) {
        return { ok: false, error: formatFirebaseAuthError(error, lang) };
      }
    },
    [lang, showToast, clearAdminSession],
  );

  const submitAdminLoginStep1 = useCallback(
    async (email: string, password: string): Promise<AdminStep1Result> => {
      const normalized = email.trim().toLowerCase();
      const reservedAdmin = isDesignatedAdminEmail(normalized);

      const runStaticFallback = (): AdminStep1Result => {
        if (!reservedAdmin) {
          return { ok: false, isAdminCandidate: false };
        }
        if (verifyStaticAdminPassword(password)) {
          return {
            ok: true,
            isAdminCandidate: true,
            requiresSecurityCode: true,
            challengeToken: createStaticChallengeToken(),
          };
        }
        return {
          ok: false,
          isAdminCandidate: true,
          error:
            lang === 'bn'
              ? 'এডমিন পাসওয়ার্ড সঠিক নয়। সঠিক পাসওয়ার্ড দিয়ে আবার চেষ্টা করুন।'
              : 'Invalid admin password. Please try again.',
        };
      };

      try {
        const res = await fetch('/api/admin/login-step1', {
          method: 'POST',
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ email: normalized, password }),
        });
        const contentType = res.headers.get('content-type') || '';

        // Static / custom-domain SPA deployment without Express backend (/api returns HTML or 404/405)
        if (
          !contentType.includes('application/json') ||
          res.status === 404 ||
          res.status === 405 ||
          res.status === 501
        ) {
          return runStaticFallback();
        }

        const data = (await res.json().catch(() => null)) as Partial<AdminStep1Result> | null;
        if (!data) {
          return runStaticFallback();
        }
        if (!data.isAdminCandidate && !reservedAdmin) {
          return { ok: false, isAdminCandidate: false };
        }
        if (res.status === 429) {
          return {
            ok: false,
            isAdminCandidate: true,
            error:
              lang === 'bn'
                ? 'অনেকবার ভুল চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।'
                : 'Too many authentication attempts. Please try again shortly.',
          };
        }
        if (data.needsSetup) {
          return { ok: true, isAdminCandidate: true, needsSetup: true };
        }
        if (res.ok && data.ok && data.requiresSecurityCode && data.challengeToken) {
          return {
            ok: true,
            isAdminCandidate: true,
            requiresSecurityCode: true,
            challengeToken: data.challengeToken,
          };
        }
        return {
          ok: false,
          isAdminCandidate: true,
          error:
            lang === 'bn'
              ? 'এডমিন পাসওয়ার্ড সঠিক নয়। সঠিক পাসওয়ার্ড দিয়ে আবার চেষ্টা করুন।'
              : 'Invalid admin password. Please try again.',
        };
      } catch {
        return runStaticFallback();
      }
    },
    [lang],
  );

  const verifyAdminSecurityCode = useCallback(
    async (
      challengeToken: string,
      securityCode: string,
      passwordForFirebaseSync?: string,
    ): Promise<{ ok: boolean; error?: string }> => {
      const completeAdminLogin = (token: string, email: string) => {
        const verified = { token, email };
        adminSessionRef.current = verified;
        try {
          sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
        } catch {
          // Ignore storage errors
        }
        setAdminSession(verified);

        if (passwordForFirebaseSync) {
          void signInWithEmailPassword(email, passwordForFirebaseSync).catch(() => {
            // Non-fatal: Admin Panel still opens via verified session
          });
        }

        showToast(
          'success',
          lang === 'bn'
            ? 'সিকিউরিটি কোড যাচাই সফল! এডমিন প্যানেলে স্বাগতম।'
            : 'Security code verified! Welcome to the Admin Panel.',
        );
      };

      // Static custom-domain two-step challenge verification
      if (isStaticChallengeToken(challengeToken)) {
        if (!verifyStaticChallengeToken(challengeToken)) {
          return {
            ok: false,
            error:
              lang === 'bn'
                ? 'ভেরিফিকেশন সময় শেষ হয়েছে। অনুগ্রহ করে আবার ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।'
                : 'Verification session expired. Please sign in again.',
          };
        }
        if (!verifyStaticAdminSecurityCode(securityCode)) {
          return {
            ok: false,
            error:
              lang === 'bn'
                ? 'সিকিউরিটি কোড সঠিক নয়। অনুগ্রহ করে সঠিক কোড বসিয়ে আবার চেষ্টা করুন।'
                : 'Invalid security code. Please check and try again.',
          };
        }
        completeAdminLogin(createStaticSessionToken(), DESIGNATED_ADMIN_EMAIL);
        return { ok: true };
      }

      try {
        const res = await fetch('/api/admin/verify-code', {
          method: 'POST',
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ challengeToken, securityCode: securityCode.trim() }),
        });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json') || res.status === 404 || res.status === 405) {
          if (verifyStaticAdminSecurityCode(securityCode)) {
            completeAdminLogin(createStaticSessionToken(), DESIGNATED_ADMIN_EMAIL);
            return { ok: true };
          }
          return {
            ok: false,
            error:
              lang === 'bn'
                ? 'সিকিউরিটি কোড সঠিক নয়। অনুগ্রহ করে সঠিক কোড বসিয়ে আবার চেষ্টা করুন।'
                : 'Invalid security code. Please check and try again.',
          };
        }

        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          adminToken?: string;
          email?: string;
          error?: string;
        };
        if (res.status === 429) {
          return {
            ok: false,
            error:
              lang === 'bn'
                ? 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।'
                : 'Too many attempts. Please wait a moment and try again.',
          };
        }
        if (!res.ok || !data.ok || !data.adminToken || !data.email) {
          const expired = (data.error || '').toLowerCase().includes('expired');
          return {
            ok: false,
            error: expired
              ? lang === 'bn'
                ? 'ভেরিফিকেশন সময় শেষ হয়েছে। অনুগ্রহ করে আবার ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।'
                : 'Verification session expired. Please sign in again.'
              : lang === 'bn'
                ? 'সিকিউরিটি কোড সঠিক নয়। অনুগ্রহ করে সঠিক কোড বসিয়ে আবার চেষ্টা করুন।'
                : 'Invalid security code. Please check and try again.',
          };
        }

        completeAdminLogin(data.adminToken, data.email);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? 'সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। আবার চেষ্টা করুন।'
              : 'Could not reach verification server. Please try again.',
        };
      }
    },
    [lang, showToast],
  );

  const claimAdminCredentials = useCallback(
    async (
      email: string,
      password: string,
      securityCode: string,
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/admin/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
            securityCode: securityCode.trim(),
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          adminToken?: string;
          email?: string;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.adminToken || !data.email) {
          return {
            ok: false,
            error:
              lang === 'bn'
                ? 'সিকিউরিটি কোড সেটআপ সম্পন্ন করা যায়নি। কমপক্ষে ৬ অক্ষরের কোড ও ৮ অক্ষরের পাসওয়ার্ড দিন।'
                : data.error || 'Could not complete admin security setup.',
          };
        }

        const verified = { token: data.adminToken, email: data.email };
        adminSessionRef.current = verified;
        try {
          sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, data.adminToken);
        } catch {
          // Ignore storage errors
        }
        setAdminSession(verified);

        void signInWithEmailPassword(data.email, password).catch(() => {
          // Non-fatal
        });

        showToast(
          'success',
          lang === 'bn'
            ? 'এডমিন সিকিউরিটি সক্রিয় হয়েছে! এডমিন প্যানেলে স্বাগতম।'
            : 'Admin security activated! Welcome to the Admin Panel.',
        );
        return { ok: true };
      } catch {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? 'সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। আবার চেষ্টা করুন।'
              : 'Could not reach server. Please try again.',
        };
      }
    },
    [lang, showToast],
  );

  const registerWithCredentials = useCallback(
    async (payload: RegisterAccountPayload): Promise<{ ok: boolean; error?: string }> => {
      const authEmail = normalizeAuthIdentifier(payload.email);
      if (!authEmail) {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা দিন (যেমন name@gmail.com)। পাসওয়ার্ড ভুলে গেলে এই ইমেইলেই ফ্রি রিসেট লিংক যাবে।'
              : 'Please enter a valid email address (e.g., name@gmail.com). Password reset links are sent to this email.',
        };
      }

      if (authEmail === 'ceodnsenterprise@gmail.com') {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? 'এই ইমেইলটি সংরক্ষিত। সাধারণ সদস্য অ্যাকাউন্টের জন্য অন্য ইমেইল ব্যবহার করুন।'
              : 'This email is reserved. Please use a different email for a member account.',
        };
      }

      try {
        const cred = await registerWithEmailPassword(authEmail, payload.password, payload.fullName);
        await clearAdminSession();
        const uid = cred.user.uid;
        const profileId = `prof_${uid.slice(0, 14)}`;
        const profileCode = `BB-${Math.floor(50000 + Math.random() * 49000)}`;
        const division = BANGLADESH_DISTRICTS_DIVISIONS[payload.homeDistrict] || 'Dhaka';
        const displayName = sanitizeText(payload.fullName, 100);
        const contactEmail = sanitizeText(authEmail, 120);

        const userAccountPayload = {
          uid,
          displayName,
          email: contactEmail,
          membershipPlan: 'free' as MembershipPlanId,
          contactCredits: 0,
          myProfileId: profileId,
          preferredLang: langRef.current,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        const publicProfilePayload = {
          ownerId: uid,
          profileCode,
          gender: payload.gender,
          managedBy: payload.managedBy,
          age: Math.min(60, Math.max(18, Number(payload.age) || 18)),
          height: `5'5"`,
          religion: payload.religion,
          sectOrCaste: '',
          maritalStatus: 'Never Married' as const,
          education: sanitizeText(payload.education || 'Graduate', FIELD_LIMITS.educationMax),
          institution: '',
          profession: sanitizeText(payload.profession || 'Professional', FIELD_LIMITS.professionMax),
          professionCategory: payload.professionCategory || 'Other',
          homeDistrict: sanitizeText(payload.homeDistrict || 'Dhaka', 60),
          division: sanitizeText(division, 60),
          currentCity: sanitizeText(payload.currentCity || payload.homeDistrict || 'Dhaka', 80),
          currentCountry: 'Bangladesh',
          familyType: '',
          fatherOccupation: '',
          motherOccupation: '',
          siblingsSummary: '',
          aboutSummary: sanitizeText(
            `${payload.profession || 'Educated'} ${payload.gender === 'bride' ? 'bride' : 'groom'} from ${payload.homeDistrict}, seeking a respectful and compatible life partner.`,
            FIELD_LIMITS.aboutSummaryMax,
          ),
          partnerExpectation: '',
          photoPrivacy: 'public' as const,
          photoUrl: '',
          isVerified: false,
          isFeatured: false,
          status: 'active' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        const privateContactPayload = {
          ownerId: uid,
          fullName: displayName,
          guardianName: sanitizeText(payload.guardianName || displayName, FIELD_LIMITS.fullNameMax),
          guardianRelation: sanitizeText(payload.guardianRelation || 'Guardian', 50),
          phone: sanitizeText(payload.phone, FIELD_LIMITS.phoneMax),
          email: contactEmail,
          permanentAddress: sanitizeText(`${payload.currentCity}, ${payload.homeDistrict}`, FIELD_LIMITS.addressMax),
          updatedAt: serverTimestamp(),
        };

        const localCreatedProfile: PublicProfile = {
          id: profileId,
          ownerId: uid,
          profileCode,
          gender: payload.gender,
          managedBy: payload.managedBy,
          age: Math.min(60, Math.max(18, Number(payload.age) || 18)),
          height: `5'5"`,
          religion: payload.religion,
          sectOrCaste: '',
          maritalStatus: 'Never Married',
          education: publicProfilePayload.education,
          institution: '',
          profession: publicProfilePayload.profession,
          professionCategory: publicProfilePayload.professionCategory,
          homeDistrict: publicProfilePayload.homeDistrict,
          division: publicProfilePayload.division,
          currentCity: publicProfilePayload.currentCity,
          currentCountry: 'Bangladesh',
          familyType: '',
          fatherOccupation: '',
          motherOccupation: '',
          siblingsSummary: '',
          aboutSummary: publicProfilePayload.aboutSummary,
          partnerExpectation: '',
          photoPrivacy: 'public',
          photoUrl: '',
          isVerified: false,
          isFeatured: false,
          status: 'active',
          isCatalog: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        try {
          const batch = writeBatch(db);
          batch.set(doc(db, 'users', uid), userAccountPayload);
          batch.set(doc(db, 'profiles', profileId), publicProfilePayload);
          batch.set(doc(db, 'profiles', profileId, 'private', 'contact'), privateContactPayload);
          await batch.commit();
          setFirestoreProfiles((prev) => [
            localCreatedProfile,
            ...prev.filter((p) => p.id !== profileId),
          ]);
          await Promise.all([loadDirectoryProfiles(), loadUserWorkspace(cred.user)]);
          showToast(
            'success',
            lang === 'bn'
              ? `স্বাগতম ${displayName}! আপনার অ্যাকাউন্ট ও বায়োডাটা (${profileCode}) তৈরি হয়েছে এবং হোমপেজে প্রকাশিত হয়েছে।`
              : `Welcome ${displayName}! Your account and biodata (${profileCode}) are now live on the homepage.`,
          );
          return { ok: true };
        } catch (dbError) {
          console.error('Firestore profile save after auth signup failed:', dbError);
          setAccount({
            uid,
            displayName,
            email: contactEmail,
            membershipPlan: 'free',
            contactCredits: 0,
            myProfileId: profileId,
            preferredLang: langRef.current,
          });
          setMyProfile(localCreatedProfile);
          setFirestoreProfiles((prev) => [
            localCreatedProfile,
            ...prev.filter((p) => p.id !== profileId),
          ]);
          showToast('info', formatFirebaseAuthError(dbError, lang));
          return { ok: true };
        }
      } catch (error) {
        return { ok: false, error: formatFirebaseAuthError(error, lang) };
      }
    },
    [lang, showToast, loadDirectoryProfiles, loadUserWorkspace, clearAdminSession],
  );

  const requestPasswordReset = useCallback(
    async (email: string): Promise<{ ok: boolean; error?: string }> => {
      const clean = email.trim().toLowerCase();
      if (!clean.includes('@')) {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? 'পাসওয়ার্ড রিসেট লিংক পেতে বৈধ ইমেইল ঠিকানা লিখুন।'
              : 'Please enter a valid email address to receive a password reset link.',
        };
      }
      try {
        await sendFirebasePasswordReset(clean);
        return { ok: true };
      } catch (error) {
        return { ok: false, error: formatFirebaseAuthError(error, lang) };
      }
    },
    [lang],
  );

  const signOut = useCallback(async () => {
    await clearAdminSession();
    await signOutUser().catch(() => {});
    showToast(
      'info',
      lang === 'bn' ? 'আপনি সফলভাবে সাইন আউট করেছেন।' : 'Signed out successfully.',
    );
  }, [lang, showToast, clearAdminSession]);

  const saveMyProfile = useCallback(
    async (payload: ProfileFormPayload) => {
      if (!user) {
        showToast('error', lang === 'bn' ? 'আগে সাইন ইন করুন।' : 'Please sign in first.');
        return;
      }

      const isEdit = Boolean(myProfile);
      const profileId = myProfile?.id || `prof_${user.uid.slice(0, 14)}`;
      const profileCode =
        myProfile?.profileCode || `BB-${Math.floor(50000 + Math.random() * 49000)}`;

      const publicData = {
        ownerId: user.uid,
        profileCode,
        gender: payload.gender,
        managedBy: payload.managedBy,
        age: Math.min(60, Math.max(18, Number(payload.age) || 18)),
        height: sanitizeText(payload.height || `5'5"`, 24),
        religion: payload.religion,
        sectOrCaste: sanitizeText(payload.sectOrCaste || '', 80),
        maritalStatus: payload.maritalStatus,
        education: sanitizeText(payload.education, FIELD_LIMITS.educationMax),
        institution: sanitizeText(payload.institution || '', FIELD_LIMITS.institutionMax),
        profession: sanitizeText(payload.profession, FIELD_LIMITS.professionMax),
        professionCategory: payload.professionCategory,
        homeDistrict: sanitizeText(payload.homeDistrict, 60),
        division: sanitizeText(payload.division, 60),
        currentCity: sanitizeText(payload.currentCity, 80),
        currentCountry: sanitizeText(payload.currentCountry, 60),
        familyType: sanitizeText(payload.familyType || '', 80),
        fatherOccupation: sanitizeText(payload.fatherOccupation || '', 120),
        motherOccupation: sanitizeText(payload.motherOccupation || '', 120),
        siblingsSummary: sanitizeText(payload.siblingsSummary || '', 160),
        aboutSummary: sanitizeText(payload.aboutSummary, FIELD_LIMITS.aboutSummaryMax),
        partnerExpectation: sanitizeText(
          payload.partnerExpectation || '',
          FIELD_LIMITS.partnerExpectationMax,
        ),
        photoPrivacy: payload.photoPrivacy,
        ...(isSafePhotoUrl(payload.photoUrl) ? { photoUrl: payload.photoUrl || '' } : {}),
        isVerified: myProfile?.isVerified ?? false,
        isFeatured: myProfile?.isFeatured ?? false,
        status: payload.status,
        updatedAt: serverTimestamp(),
      };

      const privateData = {
        ownerId: user.uid,
        fullName: sanitizeText(payload.fullName, FIELD_LIMITS.fullNameMax),
        guardianName: sanitizeText(payload.guardianName, FIELD_LIMITS.fullNameMax),
        guardianRelation: sanitizeText(payload.guardianRelation, 50),
        phone: sanitizeText(payload.phone, FIELD_LIMITS.phoneMax),
        email: sanitizeText(payload.email, 120),
        permanentAddress: sanitizeText(payload.permanentAddress || '', FIELD_LIMITS.addressMax),
        updatedAt: serverTimestamp(),
      };

      try {
        const batch = writeBatch(db);
        const profRef = doc(db, 'profiles', profileId);
        const privRef = doc(db, 'profiles', profileId, 'private', 'contact');
        const userRef = doc(db, 'users', user.uid);

        if (isEdit) {
          const {
            ownerId: _o,
            profileCode: _c,
            gender: _g,
            isVerified: _v,
            isFeatured: _f,
            ...editableFields
          } = publicData;
          batch.update(profRef, editableFields);
          const { ownerId: _po, ...editablePrivate } = privateData;
          if (myPrivateContact) {
            batch.update(privRef, editablePrivate);
          } else {
            batch.set(privRef, privateData);
          }
        } else {
          batch.set(profRef, { ...publicData, createdAt: serverTimestamp() });
          batch.set(privRef, privateData);
          batch.update(userRef, { myProfileId: profileId, updatedAt: serverTimestamp() });
        }

        await batch.commit();
        const optimisticProfile: PublicProfile = {
          id: profileId,
          ownerId: user.uid,
          profileCode,
          gender: publicData.gender,
          managedBy: publicData.managedBy,
          age: publicData.age,
          height: publicData.height,
          religion: publicData.religion,
          sectOrCaste: publicData.sectOrCaste,
          maritalStatus: publicData.maritalStatus,
          education: publicData.education,
          institution: publicData.institution,
          profession: publicData.profession,
          professionCategory: publicData.professionCategory,
          homeDistrict: publicData.homeDistrict,
          division: publicData.division,
          currentCity: publicData.currentCity,
          currentCountry: publicData.currentCountry,
          familyType: publicData.familyType,
          fatherOccupation: publicData.fatherOccupation,
          motherOccupation: publicData.motherOccupation,
          siblingsSummary: publicData.siblingsSummary,
          aboutSummary: publicData.aboutSummary,
          partnerExpectation: publicData.partnerExpectation,
          photoPrivacy: publicData.photoPrivacy,
          photoUrl: isSafePhotoUrl(payload.photoUrl) ? payload.photoUrl || '' : myProfile?.photoUrl || '',
          isVerified: publicData.isVerified,
          isFeatured: publicData.isFeatured,
          status: publicData.status,
          isCatalog: false,
          updatedAt: Date.now(),
        };
        if (optimisticProfile.status === 'active') {
          setFirestoreProfiles((prev) => [
            optimisticProfile,
            ...prev.filter((p) => p.id !== profileId),
          ]);
        } else {
          setFirestoreProfiles((prev) => prev.filter((p) => p.id !== profileId));
        }
        await Promise.all([loadDirectoryProfiles(), loadUserWorkspace(user)]);
        showToast(
          'success',
          lang === 'bn'
            ? `আপনার বায়োডাটা (${profileCode}) নিরাপদে সংরক্ষিত হয়েছে ও হোমপেজে যুক্ত হয়েছে।`
            : `Your biodata (${profileCode}) has been saved and published to the homepage.`,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `profiles/${profileId}`);
      }
    },
    [user, myProfile, myPrivateContact, lang, showToast, loadDirectoryProfiles, loadUserWorkspace],
  );

  const updateMyPhotoSettings = useCallback(
    async (photoUrl: string, photoPrivacy: PhotoPrivacy): Promise<boolean> => {
      if (!user || !myProfile) return false;
      if (!isSafePhotoUrl(photoUrl)) {
        showToast(
          'error',
          lang === 'bn' ? 'সঠিক ফরম্যাটের ছবি নির্বাচন করুন।' : 'Please choose a valid photo format.',
        );
        return false;
      }
      try {
        await updateDoc(doc(db, 'profiles', myProfile.id), {
          photoUrl,
          photoPrivacy,
          updatedAt: serverTimestamp(),
        });
        setMyProfile((prev) => (prev ? { ...prev, photoUrl, photoPrivacy } : prev));
        setFirestoreProfiles((prev) =>
          prev.map((p) => (p.id === myProfile.id ? { ...p, photoUrl, photoPrivacy } : p)),
        );
        showToast(
          'success',
          photoPrivacy === 'protected'
            ? lang === 'bn'
              ? 'আপনার প্রোফাইল ছবি হাইড (গোপন) করা হয়েছে।'
              : 'Your profile photo is now hidden.'
            : lang === 'bn'
              ? 'আপনার প্রোফাইল ছবি আনহাইড (দৃশ্যমান) করা হয়েছে।'
              : 'Your profile photo is now visible.',
        );
        return true;
      } catch (error) {
        console.warn('Photo settings update warning:', error);
        // Update local preview state even if Firestore rules need refresh
        setMyProfile((prev) => (prev ? { ...prev, photoUrl, photoPrivacy } : prev));
        showToast(
          'error',
          lang === 'bn'
            ? 'ছবি সেভ করতে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।'
            : 'Could not save photo settings. Please try again.',
        );
        return false;
      }
    },
    [user, myProfile, lang, showToast],
  );

  const savePaymentMethods = useCallback(
    async (methods: PaymentMethodOption[]): Promise<{ ok: boolean; error?: string }> => {
      if (!adminSession?.token) {
        return {
          ok: false,
          error:
            lang === 'bn'
              ? 'এডমিন সেশন যাচাই করা নেই। আবার এডমিন লগইন করুন।'
              : 'Admin session required. Please sign in as admin again.',
        };
      }

      const persistLocally = () => {
        try {
          localStorage.setItem(PAYMENT_METHODS_STORAGE_KEY, JSON.stringify(methods));
        } catch {
          // Ignore storage errors
        }
        setPaymentMethods(methods);
        showToast(
          'success',
          lang === 'bn'
            ? 'পেমেন্ট নাম্বার ও অপশন সফলভাবে সংরক্ষিত হয়েছে!'
            : 'Payment numbers & options saved successfully!',
        );
      };

      if (isStaticSessionToken(adminSession.token)) {
        persistLocally();
        return { ok: true };
      }

      try {
        const res = await fetch('/api/admin/payment-methods', {
          method: 'PUT',
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${adminSession.token}`,
          },
          body: JSON.stringify({ methods }),
        });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json') || res.status === 404 || res.status === 405) {
          persistLocally();
          return { ok: true };
        }
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          methods?: PaymentMethodOption[];
          error?: string;
        };
        if (!res.ok || !data.ok || !Array.isArray(data.methods)) {
          return {
            ok: false,
            error:
              data.error ||
              (lang === 'bn'
                ? 'পেমেন্ট সেটিংস সংরক্ষণ করা যায়নি।'
                : 'Failed to save payment settings.'),
          };
        }
        try {
          localStorage.setItem(PAYMENT_METHODS_STORAGE_KEY, JSON.stringify(data.methods));
        } catch {
          // Ignore
        }
        setPaymentMethods(data.methods);
        showToast(
          'success',
          lang === 'bn'
            ? 'পেমেন্ট নাম্বার ও অপশন সফলভাবে সংরক্ষিত হয়েছে!'
            : 'Payment numbers & options saved successfully!',
        );
        return { ok: true };
      } catch {
        persistLocally();
        return { ok: true };
      }
    },
    [adminSession, lang, showToast],
  );

  const toggleShortlist = useCallback(
    async (profile: PublicProfile) => {
      if (!user) {
        showToast(
          'info',
          lang === 'bn'
            ? 'শর্টলিস্ট করতে অনুগ্রহ করে সাইন ইন করুন।'
            : 'Please sign in to shortlist profiles.',
        );
        return;
      }

      const existing = shortlists.find((s) => s.profileId === profile.id);
      if (existing) {
        try {
          await deleteDoc(doc(db, 'shortlists', existing.id));
          setShortlists((prev) => prev.filter((item) => item.id !== existing.id));
          showToast(
            'info',
            lang === 'bn'
              ? `${profile.profileCode} শর্টলিস্ট থেকে সরানো হয়েছে।`
              : `${profile.profileCode} removed from shortlist.`,
          );
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `shortlists/${existing.id}`);
        }
        return;
      }

      const shortlistId = `${user.uid.slice(0, 20)}_${profile.id}`;
      try {
        const newDoc = {
          userId: user.uid,
          profileId: profile.id,
          profileCode: profile.profileCode,
          summary: sanitizeText(
            `${profile.age}y · ${profile.profession} · ${profile.homeDistrict}`,
            200,
          ),
          createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'shortlists', shortlistId), newDoc);
        setShortlists((prev) => [
          {
            id: shortlistId,
            userId: user.uid,
            profileId: profile.id,
            profileCode: profile.profileCode,
            summary: newDoc.summary,
          },
          ...prev,
        ]);
        showToast(
          'success',
          lang === 'bn'
            ? `${profile.profileCode} শর্টলিস্টে সংরক্ষিত হয়েছে।`
            : `${profile.profileCode} added to your shortlist.`,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `shortlists/${shortlistId}`);
      }
    },
    [user, shortlists, lang, showToast],
  );

  const sendInterest = useCallback(
    async (profile: PublicProfile, note: string) => {
      if (!user) {
        showToast(
          'info',
          lang === 'bn'
            ? 'আগ্রহ প্রকাশ করতে আগে সাইন ইন করুন।'
            : 'Please sign in to send an expression of interest.',
        );
        return;
      }
      if (profile.ownerId === user.uid) {
        showToast(
          'info',
          lang === 'bn'
            ? 'নিজের প্রোফাইলে আগ্রহ পাঠানো যায় না।'
            : 'You cannot send interest to your own profile.',
        );
        return;
      }
      const alreadySent = sentInterests.some((item) => item.toProfileId === profile.id);
      if (alreadySent) {
        showToast(
          'info',
          lang === 'bn'
            ? 'এই প্রোফাইলে ইতিমধ্যে আগ্রহ পাঠানো হয়েছে।'
            : 'You have already expressed interest in this profile.',
        );
        return;
      }

      const interestId = makeRandomId('int');
      try {
        const payload = {
          fromUserId: user.uid,
          toUserId: profile.ownerId,
          fromProfileCode: myProfile?.profileCode || 'BB-MEMBER',
          toProfileId: profile.id,
          toProfileCode: profile.profileCode,
          note: sanitizeText(note, FIELD_LIMITS.noteMax),
          status: 'pending' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'interests', interestId), payload);
        setSentInterests((prev) => [
          {
            id: interestId,
            fromUserId: user.uid,
            toUserId: profile.ownerId,
            fromProfileCode: payload.fromProfileCode,
            toProfileId: profile.id,
            toProfileCode: profile.profileCode,
            note: payload.note,
            status: 'pending',
          },
          ...prev,
        ]);
        showToast(
          'success',
          lang === 'bn'
            ? `${profile.profileCode} প্রোফাইলে আপনার আগ্রহ পাঠানো হয়েছে।`
            : `Expression of interest sent to ${profile.profileCode}.`,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `interests/${interestId}`);
      }
    },
    [user, myProfile, sentInterests, lang, showToast],
  );

  const respondInterest = useCallback(
    async (interestId: string, status: 'accepted' | 'declined') => {
      if (!user) return;
      try {
        await updateDoc(doc(db, 'interests', interestId), {
          status,
          updatedAt: serverTimestamp(),
        });
        setReceivedInterests((prev) =>
          prev.map((item) => (item.id === interestId ? { ...item, status } : item)),
        );
        showToast(
          'success',
          lang === 'bn'
            ? status === 'accepted'
              ? 'আগ্রহ গ্রহণ করা হয়েছে।'
              : 'আগ্রহ প্রত্যাখ্যান করা হয়েছে।'
            : `Interest marked as ${status}.`,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `interests/${interestId}`);
      }
    },
    [user, lang, showToast],
  );

  const fetchUnlockedContact = useCallback(
    async (profile: PublicProfile): Promise<PrivateContact | null> => {
      if (!user) return null;
      const isUnlocked =
        profile.ownerId === user.uid ||
        contactUnlocks.some((u) => u.profileId === profile.id);
      if (!isUnlocked) return null;

      if (profile.isCatalog) {
        return SAMPLE_PRIVATE_CONTACTS[profile.id] || null;
      }

      try {
        const snap = await getDoc(doc(db, 'profiles', profile.id, 'private', 'contact'));
        if (snap.exists()) {
          return snap.data() as PrivateContact;
        }
        return null;
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.GET,
          `profiles/${profile.id}/private/contact`,
        );
      }
    },
    [user, contactUnlocks],
  );

  const unlockProfileContact = useCallback(
    async (profile: PublicProfile): Promise<PrivateContact | null> => {
      if (!user || !account) {
        showToast(
          'info',
          lang === 'bn'
            ? 'যোগাযোগ আনলক করতে আগে সাইন ইন করুন।'
            : 'Please sign in to unlock guardian contact details.',
        );
        return null;
      }

      if (
        profile.ownerId === user.uid ||
        contactUnlocks.some((u) => u.profileId === profile.id)
      ) {
        return fetchUnlockedContact(profile);
      }

      if (account.membershipPlan === 'free' || account.contactCredits <= 0) {
        showToast(
          'info',
          lang === 'bn'
            ? 'আসল নাম ও অভিভাবকের নম্বর দেখতে একটি মেম্বারশিপ প্ল্যান চালু করুন।'
            : 'Upgrade to a membership plan to unlock real names and guardian contacts.',
        );
        return null;
      }

      const unlockId = `${user.uid}_${profile.id}`;
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'contactUnlocks', unlockId), {
          userId: user.uid,
          profileId: profile.id,
          profileCode: profile.profileCode,
          unlockedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'users', user.uid), {
          contactCredits: account.contactCredits - 1,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();

        setContactUnlocks((prev) => [
          {
            id: unlockId,
            userId: user.uid,
            profileId: profile.id,
            profileCode: profile.profileCode,
          },
          ...prev,
        ]);
        setAccount((prev) =>
          prev ? { ...prev, contactCredits: Math.max(0, prev.contactCredits - 1) } : prev,
        );

        showToast(
          'success',
          lang === 'bn'
            ? `${profile.profileCode}-এর আসল নাম ও অভিভাবকের যোগাযোগ আনলক হয়েছে।`
            : `Unlocked real name & guardian contact for ${profile.profileCode}.`,
        );

        if (profile.isCatalog) {
          return SAMPLE_PRIVATE_CONTACTS[profile.id] || null;
        }
        const privSnap = await getDoc(doc(db, 'profiles', profile.id, 'private', 'contact'));
        return privSnap.exists() ? (privSnap.data() as PrivateContact) : null;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `contactUnlocks/${unlockId}`);
      }
    },
    [user, account, contactUnlocks, fetchUnlockedContact, lang, showToast],
  );

  const sendMessage = useCallback(
    async (profile: PublicProfile, body: string) => {
      if (!user || !account) {
        showToast('info', lang === 'bn' ? 'বার্তা পাঠাতে সাইন ইন করুন।' : 'Sign in to send a message.');
        return;
      }
      if (account.membershipPlan === 'free') {
        showToast(
          'info',
          lang === 'bn'
            ? 'সরাসরি বার্তা পাঠাতে পেইড মেম্বারশিপ প্রয়োজন।'
            : 'Direct messaging requires an active paid membership plan.',
        );
        return;
      }
      const cleanBody = sanitizeText(body, FIELD_LIMITS.messageMax);
      if (!cleanBody) return;

      const msgId = makeRandomId('msg');
      try {
        await setDoc(doc(db, 'messages', msgId), {
          senderId: user.uid,
          receiverId: profile.ownerId,
          targetProfileCode: profile.profileCode,
          body: cleanBody,
          createdAt: serverTimestamp(),
        });
        setMessages((prev) => [
          {
            id: msgId,
            senderId: user.uid,
            receiverId: profile.ownerId,
            targetProfileCode: profile.profileCode,
            body: cleanBody,
          },
          ...prev,
        ]);
        showToast(
          'success',
          lang === 'bn'
            ? `${profile.profileCode}-এ আপনার বার্তা পাঠানো হয়েছে।`
            : `Message sent to ${profile.profileCode}.`,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `messages/${msgId}`);
      }
    },
    [user, account, lang, showToast],
  );

  const submitMembershipUpgrade = useCallback(
    async (params: {
      planId: Exclude<MembershipPlanId, 'free'>;
      paymentMethod: PaymentMethod;
      transactionRef: string;
      payerPhone: string;
    }) => {
      if (!user || !account) {
        showToast('info', lang === 'bn' ? 'আগে সাইন ইন করুন।' : 'Please sign in first.');
        return;
      }
      const plan = MEMBERSHIP_PLANS.find((p) => p.id === params.planId);
      if (!plan) return;

      const orderId = makeRandomId('ord');
      const cleanRef = sanitizeText(params.transactionRef, 80);
      const cleanPhone = sanitizeText(params.payerPhone, 30);
      try {
        await setDoc(doc(db, 'membershipOrders', orderId), {
          userId: user.uid,
          planId: plan.id,
          planName: plan.nameEn,
          amountBdt: plan.priceBdt,
          amountUsd: plan.priceUsd,
          paymentMethod: params.paymentMethod,
          transactionRef: cleanRef,
          payerPhone: cleanPhone,
          status: 'pending_verification',
          createdAt: serverTimestamp(),
        });

        setOrders((prev) => [
          {
            id: orderId,
            userId: user.uid,
            planId: plan.id,
            planName: plan.nameEn,
            amountBdt: plan.priceBdt,
            amountUsd: plan.priceUsd,
            paymentMethod: params.paymentMethod,
            transactionRef: cleanRef,
            payerPhone: cleanPhone,
            status: 'pending_verification',
          },
          ...prev,
        ]);
        showToast(
          'success',
          lang === 'bn'
            ? `${plan.nameBn} প্যাকেজের পেমেন্ট অনুরোধ এডমিন প্যানেলে পাঠানো হয়েছে। এডমিন যাচাই করে অনুমোদন করলেই আপনার প্যাকেজ ও ${plan.credits}টি যোগাযোগ চালু হয়ে যাবে।`
            : `Payment request for ${plan.nameEn} sent to Admin Panel. Your package and ${plan.credits} contact unlocks will activate once approved by an admin.`,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `membershipOrders/${orderId}`);
      }
    },
    [user, account, lang, showToast],
  );

  const submitAssistedRequest = useCallback(
    async (params: {
      contactName: string;
      phone: string;
      forWhom: AssistedRequest['forWhom'];
      preferredPlan: AssistedRequest['preferredPlan'];
      requirements: string;
    }) => {
      if (!user) {
        showToast(
          'info',
          lang === 'bn'
            ? 'ঘটক সেবার অনুরোধ পাঠাতে আগে সাইন ইন করুন।'
            : 'Please sign in to book an assisted matchmaking consultation.',
        );
        return;
      }

      const reqId = makeRandomId('asst');
      try {
        const payload = {
          userId: user.uid,
          contactName: sanitizeText(params.contactName, 100),
          phone: sanitizeText(params.phone, 30),
          forWhom: params.forWhom,
          preferredPlan: params.preferredPlan,
          requirements: sanitizeText(params.requirements, 800),
          status: 'submitted' as const,
          createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'assistedRequests', reqId), payload);
        setAssistedRequests((prev) => [
          {
            id: reqId,
            userId: user.uid,
            contactName: payload.contactName,
            phone: payload.phone,
            forWhom: payload.forWhom,
            preferredPlan: payload.preferredPlan,
            requirements: payload.requirements,
            status: 'submitted',
          },
          ...prev,
        ]);
        showToast(
          'success',
          lang === 'bn'
            ? 'আপনার অ্যাসিস্টেড ম্যাচমেকিং অনুরোধ গৃহীত হয়েছে। ঢাকা অফিস থেকে একজন রিলেশনশিপ ম্যানেজার যোগাযোগ করবেন।'
            : 'Assisted matchmaking request submitted. A Dhaka relationship manager will contact your family.',
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `assistedRequests/${reqId}`);
      }
    },
    [user, lang, showToast],
  );

  const submitProfileReport = useCallback(
    async (profile: PublicProfile, reason: string, details: string) => {
      if (!user) {
        showToast('info', lang === 'bn' ? 'রিপোর্ট করতে সাইন ইন করুন।' : 'Please sign in to report.');
        return;
      }
      const repId = makeRandomId('rep');
      try {
        await setDoc(doc(db, 'reports', repId), {
          reporterId: user.uid,
          targetProfileId: profile.id,
          targetProfileCode: profile.profileCode,
          reason: sanitizeText(reason, 100),
          details: sanitizeText(details, 500),
          status: 'open',
          createdAt: serverTimestamp(),
        });
        showToast(
          'success',
          lang === 'bn'
            ? `${profile.profileCode}-এর বিরুদ্ধে আপনার নিরাপত্তা রিপোর্ট জমা হয়েছে।`
            : `Safety report submitted for ${profile.profileCode}.`,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `reports/${repId}`);
      }
    },
    [user, lang, showToast],
  );

  const profiles = useMemo(() => {
    const map = new Map<string, PublicProfile>();
    for (const p of firestoreProfiles) {
      map.set(p.id, p);
    }
    for (const p of SAMPLE_PROFILES) {
      if (!map.has(p.id)) {
        map.set(p.id, p);
      }
    }
    return Array.from(map.values());
  }, [firestoreProfiles]);

  const value = useMemo<MatrimonyContextValue>(
    () => ({
      lang,
      setLang,
      user,
      authReady,
      isAdmin,
      adminEmail,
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
      loadingProfiles,
      toast,
      showToast,
      clearToast,
      signIn,
      registerAuthNavigator,
      signInWithGoogleAccount,
      signInWithCredentials,
      submitAdminLoginStep1,
      verifyAdminSecurityCode,
      claimAdminCredentials,
      registerWithCredentials,
      requestPasswordReset,
      signOut,
      saveMyProfile,
      updateMyPhotoSettings,
      paymentMethods,
      savePaymentMethods,
      toggleShortlist,
      sendInterest,
      respondInterest,
      unlockProfileContact,
      fetchUnlockedContact,
      sendMessage,
      submitMembershipUpgrade,
      submitAssistedRequest,
      submitProfileReport,
      refreshDirectory: loadDirectoryProfiles,
    }),
    [
      lang,
      setLang,
      user,
      authReady,
      isAdmin,
      adminEmail,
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
      loadingProfiles,
      toast,
      showToast,
      clearToast,
      signIn,
      registerAuthNavigator,
      signInWithGoogleAccount,
      signInWithCredentials,
      submitAdminLoginStep1,
      verifyAdminSecurityCode,
      claimAdminCredentials,
      registerWithCredentials,
      requestPasswordReset,
      signOut,
      saveMyProfile,
      updateMyPhotoSettings,
      paymentMethods,
      savePaymentMethods,
      toggleShortlist,
      sendInterest,
      respondInterest,
      unlockProfileContact,
      fetchUnlockedContact,
      sendMessage,
      submitMembershipUpgrade,
      submitAssistedRequest,
      submitProfileReport,
      loadDirectoryProfiles,
    ],
  );

  return <MatrimonyContext.Provider value={value}>{children}</MatrimonyContext.Provider>;
}

export function useMatrimony() {
  const ctx = useContext(MatrimonyContext);
  if (!ctx) throw new Error('useMatrimony must be used within MatrimonyProvider');
  return ctx;
}
