import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  Eye,
  Flag,
  Handshake,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  PauseCircle,
  Pencil,
  Phone,
  PlayCircle,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Trash2,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { isDesignatedAdminEmail, useMatrimony } from '../context/MatrimonyContext';
import { useAdminData } from '../hooks/useAdminData';
import { MEMBERSHIP_PLANS, translateGender, translateReligion } from '../data/bilingual';
import type {
  AssistedRequest,
  MembershipOrder,
  MembershipPlanId,
  PaymentMethodOption,
  PrivateContact,
  PublicProfile,
  UserAccount,
} from '../types/matrimony';

type AdminTab = 'overview' | 'profiles' | 'users' | 'orders' | 'assisted' | 'reports' | 'team';

interface AdminPanelProps {
  onExitAdmin: () => void;
  onGoToMemberDashboard: () => void;
}

const PLAN_OPTIONS: Array<{ id: MembershipPlanId; label: string; defaultCredits: number }> = [
  { id: 'free', label: 'Free (৳0)', defaultCredits: 0 },
  { id: 'bronze', label: 'Bronze — ৳500 (50 Credits)', defaultCredits: 50 },
  { id: 'silver', label: 'Silver — ৳1,000 (100 Credits)', defaultCredits: 100 },
  { id: 'gold', label: 'Gold — ৳2,000 (200 Credits)', defaultCredits: 200 },
  { id: 'platinum', label: 'Platinum — ৳3,000 (300 Credits)', defaultCredits: 300 },
  { id: 'assisted_silver', label: 'Assisted Silver (30 Credits)', defaultCredits: 30 },
  { id: 'assisted_gold', label: 'Assisted Gold (50 Credits)', defaultCredits: 50 },
  { id: 'assisted_platinum', label: 'Assisted Platinum (90 Credits)', defaultCredits: 90 },
];

export function AdminPanel({ onExitAdmin, onGoToMemberDashboard }: AdminPanelProps) {
  const {
    lang,
    setLang,
    user,
    authReady,
    isAdmin,
    adminEmail,
    paymentMethods,
    savePaymentMethods,
    signIn,
    signOut,
  } = useMatrimony();
  const {
    loading,
    busyId,
    adminProfiles,
    users,
    orders,
    assistedRequests,
    reports,
    admins,
    loadAll,
    initializeProjectCollections,
    toggleProfileField,
    deleteProfileRecord,
    fetchPrivateContact,
    updateUserMembership,
    updateOrderStatus,
    updateAssistedStatus,
    updateReportStatus,
    deleteReport,
    grantAdminRole,
    revokeAdminRole,
  } = useAdminData();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Filters
  const [profileQuery, setProfileQuery] = useState('');
  const [profileFilter, setProfileFilter] = useState<'all' | 'pending' | 'verified' | 'paused'>('all');
  const [userQuery, setUserQuery] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'paid' | 'free'>('all');
  const [orderQuery, setOrderQuery] = useState('');
  const [orderFilter, setOrderFilter] = useState<'all' | MembershipOrder['status']>('all');
  const [assistedFilter, setAssistedFilter] = useState<'all' | AssistedRequest['status']>('all');

  // Modals / Bottom Sheets
  const [inspectProfile, setInspectProfile] = useState<PublicProfile | null>(null);
  const [inspectContact, setInspectContact] = useState<PrivateContact | null>(null);
  const [loadingInspect, setLoadingInspect] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [editPlan, setEditPlan] = useState<MembershipPlanId>('free');
  const [editCredits, setEditCredits] = useState<number>(0);

  // Payment Numbers & Options Manager state
  const [ordersSubTab, setOrdersSubTab] = useState<'requests' | 'methods'>('requests');
  const [editingMethodId, setEditingMethodId] = useState<string | null>(null);
  const [pmName, setPmName] = useState('');
  const [pmLabelBn, setPmLabelBn] = useState('');
  const [pmAccountNumber, setPmAccountNumber] = useState('');
  const [pmAccountType, setPmAccountType] = useState('Personal (Send Money)');
  const [pmInstructionsBn, setPmInstructionsBn] = useState('');
  const [pmActive, setPmActive] = useState(true);
  const [savingPaymentMethods, setSavingPaymentMethods] = useState(false);
  const [pmError, setPmError] = useState<string | null>(null);

  const isBn = lang === 'bn';

  // Derived real metrics (zero hallucinated stats)
  const metrics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenueBdt = activeOrders.reduce((sum, o) => sum + (Number(o.amountBdt) || 0), 0);
    const verifiedProfiles = adminProfiles.filter((p) => p.isVerified).length;
    const unverifiedProfiles = adminProfiles.filter((p) => !p.isVerified).length;
    const paidUsers = users.filter((u) => u.membershipPlan !== 'free').length;
    const openReports = reports.filter((r) => r.status === 'open').length;
    const newAssisted = assistedRequests.filter((r) => r.status === 'submitted').length;

    const planCounts = MEMBERSHIP_PLANS.map((plan) => {
      const matched = activeOrders.filter((o) => o.planId === plan.id);
      return {
        id: plan.id,
        name: isBn ? plan.nameBn : plan.nameEn,
        count: matched.length,
        revenue: matched.reduce((s, o) => s + (Number(o.amountBdt) || 0), 0),
      };
    });

    return {
      totalRevenueBdt,
      verifiedProfiles,
      unverifiedProfiles,
      paidUsers,
      openReports,
      newAssisted,
      pendingAttention: openReports + newAssisted + unverifiedProfiles,
      planCounts,
    };
  }, [orders, adminProfiles, users, reports, assistedRequests, isBn]);

  const filteredProfiles = useMemo(() => {
    const q = profileQuery.trim().toLowerCase();
    return adminProfiles.filter((p) => {
      if (profileFilter === 'verified' && !p.isVerified) return false;
      if (profileFilter === 'pending' && p.isVerified) return false;
      if (profileFilter === 'paused' && p.status !== 'paused') return false;
      if (!q) return true;
      return (
        p.profileCode.toLowerCase().includes(q) ||
        p.homeDistrict.toLowerCase().includes(q) ||
        p.profession.toLowerCase().includes(q) ||
        p.education.toLowerCase().includes(q)
      );
    });
  }, [adminProfiles, profileQuery, profileFilter]);

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (userFilter === 'paid' && u.membershipPlan === 'free') return false;
      if (userFilter === 'free' && u.membershipPlan !== 'free') return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.membershipPlan.toLowerCase().includes(q)
      );
    });
  }, [users, userQuery, userFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter !== 'all' && o.status !== orderFilter) return false;
      if (!q) return true;
      return (
        o.transactionRef.toLowerCase().includes(q) ||
        o.payerPhone.toLowerCase().includes(q) ||
        o.planName.toLowerCase().includes(q) ||
        o.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [orders, orderQuery, orderFilter]);

  const filteredAssisted = useMemo(() => {
    return assistedRequests.filter((r) =>
      assistedFilter === 'all' ? true : r.status === assistedFilter,
    );
  }, [assistedRequests, assistedFilter]);

  const adminUidSet = useMemo(() => new Set(admins.map((a) => a.uid)), [admins]);

  const handleOpenInspect = async (profile: PublicProfile) => {
    setInspectProfile(profile);
    setInspectContact(null);
    setLoadingInspect(true);
    const data = await fetchPrivateContact(profile.id);
    setInspectContact(data);
    setLoadingInspect(false);
  };

  const handleOpenEditUser = (target: UserAccount) => {
    setEditingUser(target);
    setEditPlan(target.membershipPlan);
    setEditCredits(target.contactCredits);
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    await updateUserMembership(editingUser.uid, editPlan, editCredits);
    setEditingUser(null);
  };

  const resetPaymentMethodForm = () => {
    setEditingMethodId(null);
    setPmName('');
    setPmLabelBn('');
    setPmAccountNumber('');
    setPmAccountType('Personal (Send Money)');
    setPmInstructionsBn('');
    setPmActive(true);
    setPmError(null);
  };

  const handleEditPaymentMethod = (method: PaymentMethodOption) => {
    setEditingMethodId(method.id);
    setPmName(method.name);
    setPmLabelBn(method.labelBn);
    setPmAccountNumber(method.accountNumber);
    setPmAccountType(method.accountType);
    setPmInstructionsBn(method.instructionsBn || '');
    setPmActive(method.isActive);
    setPmError(null);
  };

  const handleSavePaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    setPmError(null);
    const cleanName = pmName.trim();
    const cleanNumber = pmAccountNumber.trim();
    if (cleanName.length < 2 || cleanNumber.length < 4) {
      setPmError(
        isBn
          ? 'পেমেন্ট মাধ্যমের নাম এবং সঠিক পেমেন্ট নাম্বার লিখুন।'
          : 'Please enter a valid payment method name and account number.',
      );
      return;
    }

    const cleanLabelBn = pmLabelBn.trim() || cleanName;
    const cleanType = pmAccountType.trim() || 'Personal (Send Money)';
    const cleanInstrBn =
      pmInstructionsBn.trim() ||
      `উপরের ${cleanLabelBn} নম্বরে টাকা পাঠিয়ে নিচে TrxID ও আপনার নম্বর দিন।`;
    const cleanInstrEn = `Send payment to the ${cleanName} number above and submit your TrxID below.`;

    let nextList: PaymentMethodOption[];
    if (editingMethodId) {
      nextList = paymentMethods.map((m) =>
        m.id === editingMethodId
          ? {
              ...m,
              name: cleanName,
              labelBn: cleanLabelBn,
              accountNumber: cleanNumber,
              accountType: cleanType,
              instructionsBn: cleanInstrBn,
              instructionsEn: cleanInstrEn,
              isActive: pmActive,
            }
          : m,
      );
    } else {
      const slug =
        cleanName
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '')
          .slice(0, 20) || 'method';
      const newId = `${slug}_${Date.now().toString(36).slice(-4)}`;
      nextList = [
        ...paymentMethods,
        {
          id: newId,
          name: cleanName,
          labelBn: cleanLabelBn,
          accountNumber: cleanNumber,
          accountType: cleanType,
          instructionsBn: cleanInstrBn,
          instructionsEn: cleanInstrEn,
          isActive: pmActive,
        },
      ];
    }

    setSavingPaymentMethods(true);
    try {
      const res = await savePaymentMethods(nextList);
      if (res.ok) {
        resetPaymentMethodForm();
      } else if (res.error) {
        setPmError(res.error);
      }
    } finally {
      setSavingPaymentMethods(false);
    }
  };

  const handleTogglePaymentMethodActive = async (target: PaymentMethodOption) => {
    setSavingPaymentMethods(true);
    setPmError(null);
    try {
      const nextList = paymentMethods.map((m) =>
        m.id === target.id ? { ...m, isActive: !m.isActive } : m,
      );
      const res = await savePaymentMethods(nextList);
      if (!res.ok && res.error) setPmError(res.error);
    } finally {
      setSavingPaymentMethods(false);
    }
  };

  const handleDeletePaymentMethod = async (targetId: string) => {
    setSavingPaymentMethods(true);
    setPmError(null);
    try {
      const nextList = paymentMethods.filter((m) => m.id !== targetId);
      const res = await savePaymentMethods(nextList);
      if (res.ok) {
        if (editingMethodId === targetId) resetPaymentMethodForm();
      } else if (res.error) {
        setPmError(res.error);
      }
    } finally {
      setSavingPaymentMethods(false);
    }
  };

  // --- Access Control Gate 1: Auth Loading ---
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-6">
        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-8 text-center max-w-sm w-full">
          <RefreshCw className="w-7 h-7 text-[#1D4ED8] animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-[#475569]">
            {isBn ? 'এডমিন সেশন যাচাই হচ্ছে...' : 'Verifying admin session...'}
          </p>
        </div>
      </div>
    );
  }

  // --- Access Control Gate 2: Strictly Requires Verified Two-Step Admin Session ---
  if (!isAdmin) {
    if (!user || isDesignatedAdminEmail(user.email)) {
      return (
        <div className="min-h-screen bg-[#0B1D42] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCE4F0] border-t-4 border-t-[#FACC15] rounded-2xl p-8 sm:p-10 max-w-md w-full text-center shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center mx-auto mb-5">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <p className="text-xs font-semibold tracking-wider uppercase text-[#A16207]">
              {isBn ? 'bdlifepartner এডমিন কনসোল' : 'bdlifepartner Admin Console'}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold text-[#0F172A]">
              {isBn ? 'এডমিন সাইন ইন' : 'Admin Sign In'}
            </h1>
            <p className="mt-2 text-sm text-[#475569] leading-relaxed">
              {isBn
                ? 'এডমিন প্যানেলে প্রবেশ করতে নির্ধারিত এডমিন ইমেইল, পাসওয়ার্ড এবং সিকিউরিটি কোড দিয়ে লগইন করুন।'
                : 'Sign in with your authorized admin email, password, and security verification code.'}
            </p>
            <button
              type="button"
              onClick={() => void signIn('login')}
              className="mt-6 w-full min-h-[48px] px-5 py-3 text-sm font-bold text-[#0B1D42] bg-[#FACC15] hover:bg-[#FDE047] rounded-xl transition-colors cursor-pointer"
            >
              {isBn ? 'এডমিন সাইন ইন পেজে যান' : 'Go to Admin Sign In'}
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="mt-3 w-full min-h-[44px] px-4 py-2.5 text-xs font-semibold text-[#475569] hover:text-[#1D4ED8] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {isBn ? 'মূল ওয়েবসাইটে ফিরে যান' : 'Back to Main Website'}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-4">
        <div className="bg-white border border-[#DCE4F0] border-t-4 border-t-[#1D4ED8] rounded-2xl p-8 sm:p-10 max-w-md w-full text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-[#0F172A]">
            {isBn ? 'শুধুমাত্র অনুমোদিত এডমিনদের জন্য' : 'Restricted to Authorized Admins'}
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            {isBn
              ? `আপনি বর্তমানে ${user.email} দিয়ে সাধারণ ইউজার প্যানেলে সাইন ইন আছেন। এই অ্যাকাউন্টে এডমিন অনুমতি নেই।`
              : `You are signed in as ${user.email}, which only has Member Panel access.`}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onGoToMemberDashboard}
              className="flex-1 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer"
            >
              {isBn ? 'সদস্য ড্যাশবোর্ড' : 'Member Dashboard'}
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="flex-1 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-[#0F172A] bg-[#E8EEF7] hover:bg-[#DCE4F0] rounded-xl cursor-pointer"
            >
              {isBn ? 'মূল ওয়েবসাইট' : 'Main Website'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const sidebarItems: Array<{
    id: AdminTab;
    labelBn: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: 'overview', labelBn: 'ওভারভিউ', labelEn: 'Overview', icon: LayoutDashboard },
    {
      id: 'profiles',
      labelBn: 'বায়োডাটা ও যাচাই',
      labelEn: 'Profiles & Verify',
      icon: BadgeCheck,
      count: adminProfiles.length,
    },
    {
      id: 'users',
      labelBn: 'সদস্য ও ক্রেডিট',
      labelEn: 'Members & Credits',
      icon: Users,
      count: users.length,
    },
    {
      id: 'orders',
      labelBn: 'পেমেন্ট ও অর্ডার',
      labelEn: 'Payments & Orders',
      icon: CreditCard,
      count: orders.length,
    },
    {
      id: 'assisted',
      labelBn: 'ঘটক সেবা অনুরোধ',
      labelEn: 'Assisted Leads',
      icon: Handshake,
      count: metrics.newAssisted || assistedRequests.length,
    },
    {
      id: 'reports',
      labelBn: 'নিরাপত্তা রিপোর্ট',
      labelEn: 'Safety Reports',
      icon: Flag,
      count: metrics.openReports,
    },
    {
      id: 'team',
      labelBn: 'এডমিন টিম',
      labelEn: 'Admin Team',
      icon: UserCog,
      count: admins.length + 1,
    },
  ];

  const activeTitle =
    sidebarItems.find((i) => i.id === activeTab)?.[isBn ? 'labelBn' : 'labelEn'] || '';

  const selectTab = (next: AdminTab) => {
    setActiveTab(next);
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#0F172A] flex">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#0B1D42] text-white border-r border-[#1E3A8A] sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center justify-between border-b border-[#1E3A8A]">
          <div>
            <span className="font-display text-xl font-bold text-[#FACC15]">
              bdlifepartner
            </span>
            <p className="text-[11px] text-blue-200 tracking-wide">
              {isBn ? 'এডমিন কন্ট্রোল প্যানেল' : 'Admin Control Panel'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLang(isBn ? 'en' : 'bn')}
            className="px-2.5 py-1 text-xs font-bold bg-[#1E3A8A] hover:bg-[#1D4ED8] text-[#FACC15] rounded-lg cursor-pointer"
          >
            {isBn ? 'EN' : 'বাংলা'}
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1E3A8A] text-[#FACC15] font-semibold'
                    : 'text-blue-100 hover:bg-[#142E6E] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{isBn ? item.labelBn : item.labelEn}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`font-mono-tabular text-xs ${
                      active ? 'text-[#FACC15]' : 'text-blue-300'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#1E3A8A] space-y-2.5">
          <div className="px-2">
            <p className="text-xs font-semibold text-white truncate">
              {user?.displayName || 'Super Admin'}
            </p>
            <p className="text-[11px] text-blue-200 truncate">
              {adminEmail || user?.email || 'ceodnsenterprise@gmail.com'}
            </p>
          </div>
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-bold text-[#0B1D42] bg-[#FACC15] hover:bg-[#FDE047] rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isBn ? 'মূল ওয়েবসাইটে ফিরুন' : 'Back to Website'}
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-medium text-blue-200 hover:text-white hover:bg-[#142E6E] rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {isBn ? 'সাইন আউট' : 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Main Responsive Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Desktop Breadcrumb + Mobile Compact App Bar) */}
        <header className="sticky top-0 z-30 h-14 lg:h-16 bg-[#0F265C] lg:bg-white border-b border-[#1E3A8A] lg:border-[#DCE4F0] px-4 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center text-white hover:bg-[#1E3A8A] rounded-xl cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="hidden lg:block text-xs text-[#64748B]">
                {isBn ? 'bdlifepartner এডমিন' : 'bdlifepartner Admin'} /{' '}
                <span className="text-[#1D4ED8] font-medium">{activeTitle}</span>
              </p>
              <h1 className="text-base lg:text-lg font-bold text-white lg:text-[#0F172A] truncate">
                {activeTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loading}
              aria-label="Refresh admin data"
              className="min-h-[44px] lg:min-h-[40px] px-3 lg:px-3.5 rounded-xl bg-[#1E3A8A] lg:bg-[#EFF6FF] hover:bg-[#1D4ED8] lg:hover:bg-[#DBEAFE] text-white lg:text-[#1E3A8A] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isBn ? 'রিফ্রেশ' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="hidden sm:inline-flex lg:hidden min-h-[44px] px-3.5 rounded-xl bg-[#FACC15] text-[#0B1D42] text-xs font-bold items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {isBn ? 'মূল সাইট' : 'Main Site'}
            </button>
          </div>
        </header>

        {/* Scrollable Content Viewport (padded at bottom for mobile tab bar) */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 lg:py-7 pb-24 lg:pb-10 max-w-7xl w-full mx-auto space-y-6">
          {/* ===================== TAB 1: OVERVIEW ===================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* KPI Grid (2 cols on mobile, 4 cols on xl) */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-5">
                <div className="bg-white border border-[#DCE4F0] border-t-4 border-t-[#FACC15] rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>{isBn ? 'মোট আয়' : 'Total Revenue'}</span>
                    <CreditCard className="w-4 h-4 text-[#CA8A04]" />
                  </div>
                  <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-bold text-[#0F172A]">
                    ৳{metrics.totalRevenueBdt.toLocaleString('en-US')}
                  </p>
                  <p className="mt-1 text-xs text-[#475569] font-mono-tabular">
                    {orders.length} {isBn ? 'টি অর্ডার' : 'orders recorded'}
                  </p>
                </div>

                <div className="bg-white border border-[#DCE4F0] border-t-4 border-t-[#1D4ED8] rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>{isBn ? 'বায়োডাটা' : 'Biodata Profiles'}</span>
                    <BadgeCheck className="w-4 h-4 text-[#1D4ED8]" />
                  </div>
                  <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-bold text-[#0F172A]">
                    {adminProfiles.length}
                  </p>
                  <p className="mt-1 text-xs text-emerald-700 font-medium font-mono-tabular">
                    {metrics.verifiedProfiles} {isBn ? 'ভেরিফাইড' : 'verified'} ·{' '}
                    {metrics.unverifiedProfiles} {isBn ? 'অপেক্ষমাণ' : 'pending'}
                  </p>
                </div>

                <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>{isBn ? 'নিবন্ধিত সদস্য' : 'Members'}</span>
                    <Users className="w-4 h-4 text-[#1E3A8A]" />
                  </div>
                  <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-bold text-[#0F172A]">
                    {users.length}
                  </p>
                  <p className="mt-1 text-xs text-[#475569] font-mono-tabular">
                    {metrics.paidUsers} {isBn ? 'পেইড সদস্য' : 'paid members'}
                  </p>
                </div>

                <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>{isBn ? 'জরুরি করণীয়' : 'Needs Review'}</span>
                    <Flag className="w-4 h-4 text-amber-600" />
                  </div>
                  <p className="mt-2 font-mono-tabular text-xl sm:text-2xl font-bold text-[#0F172A]">
                    {metrics.pendingAttention}
                  </p>
                  <p className="mt-1 text-xs text-amber-700 font-mono-tabular">
                    {metrics.openReports} {isBn ? 'রিপোর্ট' : 'reports'} · {metrics.newAssisted}{' '}
                    {isBn ? 'ঘটক লিড' : 'leads'}
                  </p>
                </div>
              </div>

              {/* Actionable Quick Queue + Package Revenue Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Priority Queue */}
                <div className="lg:col-span-7 bg-white border border-[#DCE4F0] rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8EEF7]">
                    <h2 className="text-base font-bold text-[#0F172A]">
                      {isBn ? 'অগ্রাধিকারমূলক করণীয়' : 'Priority Moderation Queue'}
                    </h2>
                    <span className="text-xs font-mono-tabular text-[#64748B]">
                      {metrics.pendingAttention} {isBn ? 'আইটেম' : 'items'}
                    </span>
                  </div>

                  {adminProfiles.length === 0 && (
                    <div className="mb-4 p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#0B1D42]">
                          {isBn
                            ? 'নতুন bdlifepartner ডেটাবেস কালেকশন সেটআপ'
                            : 'Initialize bdlifepartner Firestore Collections'}
                        </p>
                        <p className="text-xs text-[#475569] mt-0.5">
                          {isBn
                            ? 'এক ক্লিকে profiles, private contacts এবং admins কালেকশন তৈরি করুন।'
                            : 'Create starter profiles, private contacts, and admins collections in one click.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === 'init_db'}
                        onClick={() => void initializeProjectCollections()}
                        className="min-h-[42px] px-4 py-2 text-xs font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl whitespace-nowrap cursor-pointer disabled:opacity-60"
                      >
                        {busyId === 'init_db'
                          ? isBn
                            ? 'সেটআপ হচ্ছে...'
                            : 'Initializing...'
                          : isBn
                            ? 'কালেকশন সেটআপ করুন'
                            : 'Setup Collections'}
                      </button>
                    </div>
                  )}

                  <div className="divide-y divide-[#E8EEF7]">
                    <button
                      type="button"
                      onClick={() => {
                        setOrdersSubTab('requests');
                        setOrderFilter('pending_verification');
                        selectTab('orders');
                      }}
                      className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F6F8FC] px-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {isBn ? 'অপেক্ষমাণ পেমেন্ট অনুমোদন (বিকাশ/নগদ/রকেট)' : 'Pending Payment Approvals'}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {isBn
                              ? 'TrxID যাচাই করে প্যাকেজ ও কন্টাক্ট ক্রেডিট অ্যাক্টিভ করুন'
                              : 'Verify TrxID and approve packages'}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tabular text-base font-bold text-amber-700">
                        {orders.filter((o) => o.status === 'pending_verification').length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setOrdersSubTab('methods');
                        selectTab('orders');
                      }}
                      className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F6F8FC] px-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                          <Phone className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {isBn ? 'পেমেন্ট নাম্বার ও মাধ্যম সেটআপ' : 'Configure Payment Numbers & Options'}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {isBn
                              ? 'বিকাশ, নগদ, রকেট বা নতুন পেমেন্ট নাম্বার যোগ ও পরিবর্তন করুন'
                              : 'Add or update receiving numbers shown on customer checkout'}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tabular text-base font-bold text-emerald-700">
                        {paymentMethods.filter((m) => m.isActive).length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileFilter('pending');
                        selectTab('profiles');
                      }}
                      className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F6F8FC] px-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                          <BadgeCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {isBn ? 'অপেক্ষমাণ বায়োডাটা ভেরিফিকেশন' : 'Profiles Awaiting Verification'}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {isBn
                              ? 'অভিভাবকের তথ্য দেখে ভেরিফাইড ব্যাজ যুক্ত করুন'
                              : 'Inspect guardian contact and approve verified status'}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tabular text-base font-bold text-[#1D4ED8]">
                        {metrics.unverifiedProfiles}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAssistedFilter('submitted');
                        selectTab('assisted');
                      }}
                      className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F6F8FC] px-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#FEF9C3] text-[#A16207] flex items-center justify-center shrink-0">
                          <Handshake className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {isBn ? 'নতুন ঘটক সেবা অনুরোধ' : 'New Assisted Matchmaking Requests'}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {isBn
                              ? 'পরিবারের সাথে ফোনে কথা বলে ঘটক নির্ধারণ করুন'
                              : 'Call family contact and assign a Dhaka matchmaker'}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tabular text-base font-bold text-[#A16207]">
                        {metrics.newAssisted}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => selectTab('reports')}
                      className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F6F8FC] px-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center shrink-0">
                          <Flag className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {isBn ? 'অমীমাংসিত নিরাপত্তা রিপোর্ট' : 'Open Safety Reports'}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {isBn
                              ? 'সন্দেহজনক প্রোফাইল যাচাই ও ব্যবস্থা গ্রহণ'
                              : 'Review reported biodatas and resolve flags'}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tabular text-base font-bold text-red-700">
                        {metrics.openReports}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Package Revenue Breakdown */}
                <div className="lg:col-span-5 bg-white border border-[#DCE4F0] rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8EEF7]">
                    <h2 className="text-base font-bold text-[#0F172A]">
                      {isBn ? 'প্যাকেজ অনুযায়ী আয়' : 'Revenue by Package'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => selectTab('orders')}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      {isBn ? 'সব অর্ডার' : 'All Orders'}
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {metrics.planCounts.slice(0, 5).map((item) => {
                      const pct =
                        metrics.totalRevenueBdt > 0
                          ? Math.round((item.revenue / metrics.totalRevenueBdt) * 100)
                          : 0;
                      return (
                        <div key={item.id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0F172A]">{item.name}</span>
                            <span className="font-mono-tabular text-[#475569]">
                              {item.count} · ৳{item.revenue.toLocaleString('en-US')}
                            </span>
                          </div>
                          <div className="h-2 bg-[#E8EEF7] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#1D4ED8] rounded-full transition-all"
                              style={{ width: `${Math.max(pct, item.count > 0 ? 8 : 0)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== TAB 2: PROFILES ===================== */}
          {activeTab === 'profiles' && (
            <div className="space-y-4">
              {/* Search & Segmented Filter Bar */}
              <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 flex flex-col md:flex-row gap-3 md:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={profileQuery}
                    onChange={(e) => setProfileQuery(e.target.value)}
                    placeholder={
                      isBn
                        ? 'প্রোফাইল আইডি (BB-...), জেলা বা পেশা দিয়ে খুঁজুন...'
                        : 'Search Profile ID, district, profession...'
                    }
                    className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm border border-[#C7D3E6] rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 bg-[#E8EEF7] rounded-xl overflow-x-auto">
                  {(
                    [
                      ['all', isBn ? 'সব' : 'All'],
                      ['pending', isBn ? 'অপেক্ষমাণ' : 'Pending'],
                      ['verified', isBn ? 'ভেরিফাইড' : 'Verified'],
                      ['paused', isBn ? 'বিরতি' : 'Paused'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setProfileFilter(id)}
                      className={`min-h-[38px] px-3.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                        profileFilter === id
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredProfiles.length === 0 ? (
                <div className="bg-white border border-[#DCE4F0] rounded-2xl p-10 text-center">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {isBn ? 'কোনো প্রকাশিত বায়োডাটা পাওয়া যায়নি' : 'No published biodata records found'}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {isBn
                      ? 'নতুন সদস্যরা বায়োডাটা প্রকাশ করলে এখানে তাৎক্ষণিকভাবে দেখা যাবে।'
                      : 'Member-submitted biodatas stored in Firestore will appear here for moderation.'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile Card List (< md) */}
                  <div className="md:hidden space-y-3">
                    {filteredProfiles.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white border border-[#DCE4F0] rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono-tabular text-sm font-bold text-[#1E3A8A]">
                                {p.profileCode}
                              </span>
                              {p.isVerified && (
                                <BadgeCheck className="w-4 h-4 text-emerald-600" aria-label="Verified" />
                              )}
                              {p.isFeatured && (
                                <Star className="w-4 h-4 text-[#CA8A04] fill-[#FACC15]" aria-label="Featured" />
                              )}
                            </div>
                            <p className="text-xs text-[#475569] mt-0.5">
                              {translateGender(p.gender, lang)} · {p.age} ·{' '}
                              {translateReligion(p.religion, lang)} · {p.homeDistrict}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-semibold ${
                              p.status === 'active' ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {p.status === 'active'
                              ? isBn
                                ? 'সক্রিয়'
                                : 'Active'
                              : isBn
                                ? 'বিরতি'
                                : 'Paused'}
                          </span>
                        </div>

                        <p className="text-xs text-[#334155]">
                          <strong>{p.profession}</strong> — {p.education}
                        </p>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E8EEF7]">
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => void toggleProfileField(p, 'isVerified')}
                            className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                              p.isVerified
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-[#1D4ED8] text-white'
                            }`}
                          >
                            <BadgeCheck className="w-4 h-4" />
                            {p.isVerified
                              ? isBn
                                ? 'ভেরিফাইড'
                                : 'Verified'
                              : isBn
                                ? 'ভেরিফাই করুন'
                                : 'Verify'}
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleOpenInspect(p)}
                            className="min-h-[44px] px-3 rounded-xl text-xs font-semibold bg-[#FACC15] text-[#0B1D42] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                            {isBn ? 'অভিভাবক তথ্য' : 'Guardian PII'}
                          </button>

                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => void toggleProfileField(p, 'isFeatured')}
                            className="min-h-[44px] px-3 rounded-xl text-xs font-medium bg-[#F6F8FC] border border-[#DCE4F0] text-[#334155] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Star className={`w-4 h-4 ${p.isFeatured ? 'text-[#CA8A04] fill-[#FACC15]' : ''}`} />
                            {p.isFeatured
                              ? isBn
                                ? 'ফিচারড'
                                : 'Featured'
                              : isBn
                                ? 'ফিচার করুন'
                                : 'Feature'}
                          </button>

                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => void toggleProfileField(p, 'status')}
                            className="min-h-[44px] px-3 rounded-xl text-xs font-medium bg-[#F6F8FC] border border-[#DCE4F0] text-[#334155] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {p.status === 'active' ? (
                              <>
                                <PauseCircle className="w-4 h-4" />
                                {isBn ? 'বিরতি দিন' : 'Pause'}
                              </>
                            ) : (
                              <>
                                <PlayCircle className="w-4 h-4 text-emerald-700" />
                                {isBn ? 'সক্রিয় করুন' : 'Activate'}
                              </>
                            )}
                          </button>
                        </div>

                        {confirmDeleteId === p.id ? (
                          <div className="flex items-center justify-between gap-2 bg-red-50 border border-red-200 rounded-xl p-2.5 text-xs">
                            <span className="text-red-800 font-medium">
                              {isBn ? 'নিশ্চিতভাবে মুছবেন?' : 'Delete permanently?'}
                            </span>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 text-[#475569] font-medium cursor-pointer"
                              >
                                {isBn ? 'না' : 'Cancel'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  void deleteProfileRecord(p);
                                }}
                                className="px-3 py-1.5 bg-red-700 text-white font-semibold rounded-lg cursor-pointer"
                              >
                                {isBn ? 'মুছুন' : 'Delete'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="w-full min-h-[40px] text-xs font-medium text-red-700 hover:bg-red-50 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {isBn ? 'বায়োডাটা মুছুন' : 'Delete Biodata'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table (>= md) */}
                  <div className="hidden md:block bg-white border border-[#DCE4F0] rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-[#F6F8FC] border-b border-[#DCE4F0] text-xs text-[#64748B]">
                            <th className="py-3 px-4 font-semibold">{isBn ? 'কোড ও ধরন' : 'Code & Type'}</th>
                            <th className="py-3 px-4 font-semibold">{isBn ? 'শিক্ষা ও পেশা' : 'Education & Career'}</th>
                            <th className="py-3 px-4 font-semibold">{isBn ? 'জেলা / শহর' : 'Location'}</th>
                            <th className="py-3 px-4 font-semibold">{isBn ? 'অবস্থা' : 'Status'}</th>
                            <th className="py-3 px-4 font-semibold text-right">{isBn ? 'অ্যাকশন' : 'Actions'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8EEF7]">
                          {filteredProfiles.map((p) => (
                            <tr key={p.id} className="hover:bg-[#F6F8FC]/70">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono-tabular font-bold text-[#1E3A8A]">
                                    {p.profileCode}
                                  </span>
                                  {p.isVerified && <BadgeCheck className="w-4 h-4 text-emerald-600" />}
                                  {p.isFeatured && (
                                    <Star className="w-3.5 h-3.5 text-[#CA8A04] fill-[#FACC15]" />
                                  )}
                                </div>
                                <p className="text-xs text-[#64748B]">
                                  {translateGender(p.gender, lang)} · {p.age} ·{' '}
                                  {translateReligion(p.religion, lang)}
                                </p>
                              </td>
                              <td className="py-3 px-4">
                                <p className="font-medium text-[#0F172A]">{p.profession}</p>
                                <p className="text-xs text-[#64748B]">{p.education}</p>
                              </td>
                              <td className="py-3 px-4 text-xs text-[#334155]">
                                <p className="font-medium">{p.homeDistrict}</p>
                                <p className="text-[#64748B]">{p.currentCity}</p>
                              </td>
                              <td className="py-3 px-4 text-xs font-semibold">
                                <span
                                  className={
                                    p.status === 'active' ? 'text-emerald-700' : 'text-amber-700'
                                  }
                                >
                                  {p.status === 'active'
                                    ? isBn
                                      ? 'সক্রিয়'
                                      : 'Active'
                                    : isBn
                                      ? 'বিরতি'
                                      : 'Paused'}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    disabled={busyId === p.id}
                                    onClick={() => void toggleProfileField(p, 'isVerified')}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                      p.isVerified
                                        ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                        : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                                    }`}
                                  >
                                    {p.isVerified
                                      ? isBn
                                        ? 'ভেরিফাইড'
                                        : 'Verified'
                                      : isBn
                                        ? 'ভেরিফাই'
                                        : 'Verify'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busyId === p.id}
                                    onClick={() => void toggleProfileField(p, 'isFeatured')}
                                    title="Toggle Featured"
                                    className="p-2 rounded-lg border border-[#DCE4F0] hover:bg-[#FEF9C3] cursor-pointer"
                                  >
                                    <Star
                                      className={`w-4 h-4 ${
                                        p.isFeatured
                                          ? 'text-[#CA8A04] fill-[#FACC15]'
                                          : 'text-[#64748B]'
                                      }`}
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busyId === p.id}
                                    onClick={() => void toggleProfileField(p, 'status')}
                                    title={p.status === 'active' ? 'Pause' : 'Activate'}
                                    className="p-2 rounded-lg border border-[#DCE4F0] hover:bg-[#EFF6FF] text-[#334155] cursor-pointer"
                                  >
                                    {p.status === 'active' ? (
                                      <PauseCircle className="w-4 h-4" />
                                    ) : (
                                      <PlayCircle className="w-4 h-4 text-emerald-700" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleOpenInspect(p)}
                                    title="Inspect Private Contact"
                                    className="px-2.5 py-1.5 rounded-lg bg-[#FACC15] hover:bg-[#FDE047] text-[#0B1D42] text-xs font-bold cursor-pointer"
                                  >
                                    {isBn ? 'তথ্য' : 'PII'}
                                  </button>
                                  {confirmDeleteId === p.id ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConfirmDeleteId(null);
                                        void deleteProfileRecord(p);
                                      }}
                                      className="px-2.5 py-1.5 rounded-lg bg-red-700 text-white text-xs font-semibold cursor-pointer"
                                    >
                                      {isBn ? 'নিশ্চিত?' : 'Confirm'}
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(p.id)}
                                      title="Delete Profile"
                                      className="p-2 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ===================== TAB 3: MEMBERS & CREDITS ===================== */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 flex flex-col md:flex-row gap-3 md:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder={
                      isBn ? 'সদস্যের নাম, ইমেইল বা প্ল্যান খুঁজুন...' : 'Search member name, email, plan...'
                    }
                    className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm border border-[#C7D3E6] rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 bg-[#E8EEF7] rounded-xl">
                  {(
                    [
                      ['all', isBn ? 'সব' : 'All'],
                      ['paid', isBn ? 'পেইড' : 'Paid'],
                      ['free', isBn ? 'ফ্রি' : 'Free'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setUserFilter(id)}
                      className={`min-h-[38px] px-3.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                        userFilter === id ? 'bg-[#1D4ED8] text-white' : 'text-[#475569]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <div className="bg-white border border-[#DCE4F0] rounded-2xl p-10 text-center text-sm text-[#64748B]">
                  {isBn ? 'কোনো সদস্য পাওয়া যায়নি।' : 'No matching members found.'}
                </div>
              ) : (
                <>
                  {/* Mobile Member Cards */}
                  <div className="md:hidden space-y-3">
                    {filteredUsers.map((u) => (
                      <div
                        key={u.uid}
                        className="bg-white border border-[#DCE4F0] rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#0F172A] truncate">{u.displayName}</p>
                            <p className="text-xs text-[#64748B] truncate">{u.email}</p>
                          </div>
                          <span className="font-mono-tabular text-xs font-bold uppercase text-[#1E3A8A] shrink-0">
                            {u.membershipPlan.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#475569] pt-2 border-t border-[#E8EEF7]">
                          <span className="font-mono-tabular">
                            {isBn ? 'ক্রেডিট:' : 'Credits:'}{' '}
                            <strong className="text-[#0F172A]">{u.contactCredits}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenEditUser(u)}
                            className="min-h-[40px] px-3.5 rounded-xl bg-[#1D4ED8] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            {isBn ? 'প্ল্যান ও ক্রেডিট' : 'Edit Plan'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block bg-white border border-[#DCE4F0] rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-[#F6F8FC] border-b border-[#DCE4F0] text-xs text-[#64748B]">
                            <th className="py-3 px-4 font-semibold">{isBn ? 'সদস্য' : 'Member'}</th>
                            <th className="py-3 px-4 font-semibold">{isBn ? 'বর্তমান প্ল্যান' : 'Plan'}</th>
                            <th className="py-3 px-4 font-semibold text-right">{isBn ? 'ক্রেডিট' : 'Credits'}</th>
                            <th className="py-3 px-4 font-semibold text-right">{isBn ? 'ব্যবস্থাপনা' : 'Manage'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8EEF7]">
                          {filteredUsers.map((u) => {
                            const isSubAdmin =
                              u.email.toLowerCase() === 'ceodnsenterprise@gmail.com' ||
                              adminUidSet.has(u.uid);
                            return (
                              <tr key={u.uid} className="hover:bg-[#F6F8FC]/70">
                                <td className="py-3 px-4">
                                  <p className="font-semibold text-[#0F172A]">{u.displayName}</p>
                                  <p className="text-xs text-[#64748B]">{u.email}</p>
                                </td>
                                <td className="py-3 px-4 text-xs font-bold uppercase text-[#1E3A8A]">
                                  {u.membershipPlan.replace('_', ' ')}
                                </td>
                                <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[#0F172A]">
                                  {u.contactCredits}
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleOpenEditUser(u)}
                                      className="px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer"
                                    >
                                      {isBn ? 'প্ল্যান / ক্রেডিট' : 'Edit Plan'}
                                    </button>
                                    {!isSubAdmin && (
                                      <button
                                        type="button"
                                        disabled={busyId === u.uid}
                                        onClick={() => void grantAdminRole(u)}
                                        className="px-2.5 py-1.5 rounded-lg border border-[#DCE4F0] hover:bg-[#FEF9C3] text-xs font-semibold text-[#0F172A] cursor-pointer"
                                      >
                                        {isBn ? 'এডমিন করুন' : 'Make Admin'}
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ===================== TAB 4: PAYMENTS & ORDERS ===================== */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {/* Sub-tab Switcher: Payment Requests vs Payment Numbers & Options */}
              <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#E8EEF7] rounded-2xl w-fit">
                <button
                  type="button"
                  onClick={() => setOrdersSubTab('requests')}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    ordersSubTab === 'requests'
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'text-[#334155] hover:text-[#0F172A]'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>{isBn ? 'পেমেন্ট রিকোয়েস্ট' : 'Payment Requests'}</span>
                  <span
                    className={`font-mono-tabular text-xs px-2 py-0.5 rounded-full ${
                      ordersSubTab === 'requests'
                        ? 'bg-white/20 text-white'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {orders.filter((o) => o.status === 'pending_verification').length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setOrdersSubTab('methods')}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    ordersSubTab === 'methods'
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'text-[#334155] hover:text-[#0F172A]'
                  }`}
                >
                  <Phone className="w-4 h-4" />
                  <span>{isBn ? 'পেমেন্ট নাম্বার ও অপশন' : 'Payment Numbers & Options'}</span>
                  <span
                    className={`font-mono-tabular text-xs px-2 py-0.5 rounded-full ${
                      ordersSubTab === 'methods'
                        ? 'bg-white/20 text-white'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {paymentMethods.length}
                  </span>
                </button>
              </div>

              {ordersSubTab === 'methods' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Left: Existing Payment Numbers & Options List */}
                  <div className="lg:col-span-7 space-y-3">
                    <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5">
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8EEF7]">
                        <div>
                          <h2 className="text-base font-bold text-[#0F172A]">
                            {isBn ? 'চালু পেমেন্ট নাম্বার ও মাধ্যম' : 'Configured Payment Methods'}
                          </h2>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            {isBn
                              ? 'এখানে যে নাম্বার ও অপশন বসাবেন, কাস্টমার প্যাকেজ কেনার সময় সরাসরি সেই নাম্বারে টাকা পাঠাতে পারবে।'
                              : 'Numbers and options saved here appear live to customers during package checkout.'}
                          </p>
                        </div>
                      </div>

                      {paymentMethods.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#64748B]">
                          {isBn ? 'এখনো কোনো পেমেন্ট নাম্বার যোগ করা হয়নি।' : 'No payment methods configured yet.'}
                        </p>
                      ) : (
                        <div className="mt-4 space-y-3">
                          {paymentMethods.map((method) => (
                            <div
                              key={method.id}
                              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                method.isActive
                                  ? 'bg-[#F8FAFF] border-[#BFDBFE]'
                                  : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-75'
                              }`}
                            >
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-bold text-[#0F172A]">
                                    {method.labelBn} ({method.name})
                                  </span>
                                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-[#DCE4F0] text-[#475569]">
                                    {method.accountType}
                                  </span>
                                  <span
                                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                      method.isActive
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-slate-200 text-slate-600'
                                    }`}
                                  >
                                    {method.isActive
                                      ? isBn
                                        ? 'সক্রিয়'
                                        : 'Active'
                                      : isBn
                                        ? 'বন্ধ'
                                        : 'Inactive'}
                                  </span>
                                </div>
                                <p className="font-mono-tabular text-base font-extrabold text-[#1E3A8A]">
                                  {method.accountNumber}
                                </p>
                                {method.instructionsBn && (
                                  <p className="text-xs text-[#475569]">{method.instructionsBn}</p>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={savingPaymentMethods}
                                  onClick={() => void handleTogglePaymentMethodActive(method)}
                                  className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#C7D3E6] bg-white hover:bg-[#EFF6FF] text-[#1E3A8A] cursor-pointer"
                                >
                                  {method.isActive
                                    ? isBn
                                      ? 'বন্ধ করুন'
                                      : 'Disable'
                                    : isBn
                                      ? 'চালু করুন'
                                      : 'Enable'}
                                </button>
                                <button
                                  type="button"
                                  disabled={savingPaymentMethods}
                                  onClick={() => handleEditPaymentMethod(method)}
                                  aria-label="Edit payment method"
                                  className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  disabled={savingPaymentMethods}
                                  onClick={() => void handleDeletePaymentMethod(method.id)}
                                  aria-label="Delete payment method"
                                  className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Add / Edit Payment Number & Option Form */}
                  <div className="lg:col-span-5">
                    <form
                      onSubmit={handleSavePaymentMethod}
                      className="bg-white border border-[#DCE4F0] border-t-4 border-t-[#FACC15] rounded-2xl p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8EEF7]">
                        <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                          <Plus className="w-4 h-4 text-[#1D4ED8]" />
                          {editingMethodId
                            ? isBn
                              ? 'পেমেন্ট নাম্বার আপডেট করুন'
                              : 'Update Payment Method'
                            : isBn
                              ? 'নতুন পেমেন্ট অপশন যোগ করুন'
                              : 'Add New Payment Option'}
                        </h3>
                        {editingMethodId && (
                          <button
                            type="button"
                            onClick={resetPaymentMethodForm}
                            className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                          >
                            {isBn ? 'বাতিল' : 'Cancel'}
                          </button>
                        )}
                      </div>

                      {pmError && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                          {pmError}
                        </div>
                      )}

                      <div className="space-y-3 text-sm">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-[#334155] mb-1">
                              {isBn ? 'মাধ্যমের নাম (ইংরেজি) *' : 'Method Name *'}
                            </label>
                            <input
                              type="text"
                              required
                              minLength={2}
                              maxLength={40}
                              value={pmName}
                              onChange={(e) => setPmName(e.target.value)}
                              placeholder="bKash / Nagad / Upay"
                              className="w-full min-h-[42px] px-3 py-2 border border-[#C7D3E6] rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#334155] mb-1">
                              {isBn ? 'বাংলা নাম' : 'Bangla Label'}
                            </label>
                            <input
                              type="text"
                              maxLength={40}
                              value={pmLabelBn}
                              onChange={(e) => setPmLabelBn(e.target.value)}
                              placeholder="বিকাশ / নগদ / উপায়"
                              className="w-full min-h-[42px] px-3 py-2 border border-[#C7D3E6] rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#334155] mb-1">
                            {isBn ? 'পেমেন্ট নাম্বার / অ্যাকাউন্ট *' : 'Payment Number / Account *'}
                          </label>
                          <input
                            type="text"
                            required
                            minLength={4}
                            maxLength={40}
                            value={pmAccountNumber}
                            onChange={(e) => setPmAccountNumber(e.target.value)}
                            placeholder="017XXXXXXXX"
                            className="w-full min-h-[44px] px-3 py-2 border border-[#C7D3E6] rounded-xl font-mono-tabular font-bold focus:outline-none focus:border-[#1D4ED8]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#334155] mb-1">
                            {isBn ? 'অ্যাকাউন্টের ধরন' : 'Account Type'}
                          </label>
                          <select
                            value={pmAccountType}
                            onChange={(e) => setPmAccountType(e.target.value)}
                            className="w-full min-h-[42px] px-3 py-2 border border-[#C7D3E6] rounded-xl bg-white focus:outline-none focus:border-[#1D4ED8]"
                          >
                            <option value="Personal (Send Money)">Personal (Send Money)</option>
                            <option value="Merchant (Payment)">Merchant (Payment)</option>
                            <option value="Agent (Cash Out)">Agent (Cash Out)</option>
                            <option value="Bank Account">Bank Account</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#334155] mb-1">
                            {isBn ? 'কাস্টমারের জন্য নির্দেশনা (ঐচ্ছিক)' : 'Customer Instructions (Optional)'}
                          </label>
                          <textarea
                            rows={2}
                            maxLength={200}
                            value={pmInstructionsBn}
                            onChange={(e) => setPmInstructionsBn(e.target.value)}
                            placeholder={
                              isBn
                                ? 'যেমন: এই নম্বরে Send Money করে নিচে TrxID দিন।'
                                : 'e.g., Send Money to this number and submit your TrxID.'
                            }
                            className="w-full px-3 py-2 border border-[#C7D3E6] rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                          />
                        </div>

                        <label className="flex items-center gap-2 text-xs font-semibold text-[#334155] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pmActive}
                            onChange={(e) => setPmActive(e.target.checked)}
                            className="w-4 h-4 accent-[#1D4ED8] rounded"
                          />
                          <span>
                            {isBn
                              ? 'কাস্টমার চেকআউটে এই পেমেন্ট অপশনটি চালু রাখুন'
                              : 'Show this payment option on customer checkout'}
                          </span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={savingPaymentMethods}
                        className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {savingPaymentMethods
                          ? isBn
                            ? 'সংরক্ষণ হচ্ছে...'
                            : 'Saving...'
                          : editingMethodId
                            ? isBn
                              ? 'পরিবর্তন সংরক্ষণ করুন'
                              : 'Save Changes'
                            : isBn
                              ? 'পেমেন্ট অপশন যুক্ত করুন'
                              : 'Add Payment Option'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {ordersSubTab === 'requests' && (
                <>
              <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 flex flex-col md:flex-row gap-3 md:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    placeholder={
                      isBn
                        ? 'TrxID, ফোন নম্বর বা বিকাশ/নগদ/রকেট খুঁজুন...'
                        : 'Search TrxID, phone, bKash/Nagad/Rocket...'
                    }
                    className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm border border-[#C7D3E6] rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 bg-[#E8EEF7] rounded-xl overflow-x-auto">
                  {(
                    [
                      ['all', isBn ? 'সব' : 'All'],
                      ['pending_verification', isBn ? 'যাচাই বাকি' : 'Pending'],
                      ['active', isBn ? 'অনুমোদিত' : 'Approved'],
                      ['cancelled', isBn ? 'বাতিল' : 'Cancelled'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setOrderFilter(id)}
                      className={`min-h-[38px] px-3 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                        orderFilter === id ? 'bg-[#1D4ED8] text-white' : 'text-[#475569]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-white border border-[#DCE4F0] rounded-2xl p-10 text-center text-sm text-[#64748B]">
                  {isBn ? 'কোনো পেমেন্ট অনুরোধ পাওয়া যায়নি।' : 'No payment requests found.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((ord) => {
                    const buyer = users.find((u) => u.uid === ord.userId);
                    const isPending = ord.status === 'pending_verification';
                    const methodStyle =
                      ord.paymentMethod === 'bKash'
                        ? 'bg-[#FDF2F8] text-[#BE185D] border-[#FBCFE8]'
                        : ord.paymentMethod === 'Nagad'
                          ? 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]'
                          : ord.paymentMethod === 'Rocket'
                            ? 'bg-[#FAF5FF] text-[#7E22CE] border-[#E9D5FF]'
                            : 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]';

                    return (
                      <div
                        key={ord.id}
                        className={`bg-white border rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                          isPending
                            ? 'border-amber-300 ring-1 ring-amber-200/80 bg-amber-50/20'
                            : 'border-[#DCE4F0]'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-[#0F172A]">{ord.planName}</span>
                            <span className="font-mono-tabular font-extrabold text-[#1E3A8A]">
                              ৳{ord.amountBdt.toLocaleString('en-US')}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${methodStyle}`}
                            >
                              {ord.paymentMethod}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                ord.status === 'active'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : isPending
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {ord.status === 'active'
                                ? isBn
                                  ? 'অনুমোদিত (সক্রিয়)'
                                  : 'Approved'
                                : isPending
                                  ? isBn
                                    ? 'যাচাই বাকি'
                                    : 'Pending Approval'
                                  : isBn
                                    ? 'বাতিল'
                                    : 'Cancelled'}
                            </span>
                          </div>
                          {buyer && (
                            <p className="text-xs text-[#334155]">
                              {isBn ? 'সদস্য:' : 'Member:'}{' '}
                              <strong className="text-[#0F172A]">{buyer.displayName}</strong>{' '}
                              <span className="text-[#64748B]">({buyer.email})</span>
                            </p>
                          )}
                          <p className="text-xs font-mono-tabular text-[#475569]">
                            TrxID: <strong className="text-[#0F172A]">{ord.transactionRef}</strong> ·{' '}
                            <a href={`tel:${ord.payerPhone}`} className="text-[#1D4ED8] hover:underline font-semibold">
                              {ord.payerPhone}
                            </a>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {isPending ? (
                            <>
                              <button
                                type="button"
                                disabled={busyId === ord.id}
                                onClick={() => void updateOrderStatus(ord.id, 'active')}
                                className="min-h-[44px] px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>
                                  {busyId === ord.id
                                    ? isBn
                                      ? 'চালু হচ্ছে...'
                                      : 'Approving...'
                                    : isBn
                                      ? 'অনুমোদন ও অ্যাক্টিভ করুন'
                                      : 'Approve & Activate'}
                                </span>
                              </button>
                              <button
                                type="button"
                                disabled={busyId === ord.id}
                                onClick={() => void updateOrderStatus(ord.id, 'cancelled')}
                                className="min-h-[44px] px-3.5 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                              >
                                {isBn ? 'বাতিল' : 'Reject'}
                              </button>
                            </>
                          ) : (
                            <select
                              aria-label="Update order status"
                              disabled={busyId === ord.id}
                              value={ord.status}
                              onChange={(e) =>
                                void updateOrderStatus(
                                  ord.id,
                                  e.target.value as MembershipOrder['status'],
                                )
                              }
                              className="min-h-[44px] px-3 py-2 text-xs font-semibold border border-[#C7D3E6] rounded-xl bg-[#F6F8FC] text-[#0F172A]"
                            >
                              <option value="active">{isBn ? 'সক্রিয় (অনুমোদিত)' : 'Active (Approved)'}</option>
                              <option value="pending_verification">
                                {isBn ? 'যাচাই বাকি' : 'Pending Verification'}
                              </option>
                              <option value="cancelled">{isBn ? 'বাতিল' : 'Cancelled'}</option>
                            </select>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
                </>
              )}
            </div>
          )}

          {/* ===================== TAB 5: ASSISTED MATCHMAKING ===================== */}
          {activeTab === 'assisted' && (
            <div className="space-y-4">
              {/* Mobile Quick Switcher to Reports & Admin Team */}
              <div className="flex lg:hidden items-center gap-1 p-1 bg-[#E8EEF7] rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('assisted')}
                  className="flex-1 min-h-[40px] text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white"
                >
                  {isBn ? 'ঘটক সেবা' : 'Assisted'} ({assistedRequests.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reports')}
                  className="flex-1 min-h-[40px] text-xs font-semibold rounded-lg text-[#475569]"
                >
                  {isBn ? 'রিপোর্ট' : 'Reports'} ({metrics.openReports})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('team')}
                  className="flex-1 min-h-[40px] text-xs font-semibold rounded-lg text-[#475569]"
                >
                  {isBn ? 'টিম' : 'Team'}
                </button>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#E8EEF7] rounded-xl w-fit overflow-x-auto max-w-full">
                {(
                  [
                    ['all', isBn ? 'সব অনুরোধ' : 'All'],
                    ['submitted', isBn ? 'নতুন' : 'Submitted'],
                    ['assigned', isBn ? 'দায়িত্বপ্রাপ্ত' : 'Assigned'],
                    ['completed', isBn ? 'সম্পন্ন' : 'Completed'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAssistedFilter(id)}
                    className={`min-h-[38px] px-3.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                      assistedFilter === id ? 'bg-[#1D4ED8] text-white' : 'text-[#475569]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {filteredAssisted.length === 0 ? (
                <div className="bg-white border border-[#DCE4F0] rounded-2xl p-10 text-center text-sm text-[#64748B]">
                  {isBn ? 'কোনো ঘটক সেবার অনুরোধ নেই।' : 'No assisted matchmaking requests yet.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredAssisted.map((req) => (
                    <div
                      key={req.id}
                      className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-[#0F172A]">{req.contactName}</h3>
                          <p className="text-xs text-[#64748B] capitalize">
                            {req.preferredPlan.replace('_', ' ')} · {isBn ? 'যার জন্য:' : 'For:'}{' '}
                            {req.forWhom}
                          </p>
                        </div>
                        <a
                          href={`tel:${req.phone}`}
                          className="min-h-[40px] px-3 rounded-xl bg-[#FEF9C3] text-[#0B1D42] text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {req.phone}
                        </a>
                      </div>

                      <p className="text-sm text-[#334155] leading-relaxed bg-[#F6F8FC] p-3 rounded-xl border border-[#E8EEF7]">
                        {req.requirements}
                      </p>

                      <div className="grid grid-cols-3 gap-2 pt-1">
                        {(['submitted', 'assigned', 'completed'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => void updateAssistedStatus(req.id, st)}
                            className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                              req.status === st
                                ? st === 'completed'
                                  ? 'bg-emerald-700 text-white'
                                  : 'bg-[#1D4ED8] text-white'
                                : 'bg-[#F6F8FC] text-[#475569] border border-[#DCE4F0] hover:bg-[#E8EEF7]'
                            }`}
                          >
                            {st === 'submitted'
                              ? isBn
                                ? 'নতুন'
                                : 'New'
                              : st === 'assigned'
                                ? isBn
                                  ? 'দায়িত্বপ্রাপ্ত'
                                  : 'Assigned'
                                : isBn
                                  ? 'সম্পন্ন'
                                  : 'Done'}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===================== TAB 6: SAFETY REPORTS ===================== */}
          {activeTab === 'reports' && (
            <div className="space-y-4">
              {/* Mobile Quick Switcher */}
              <div className="flex lg:hidden items-center gap-1 p-1 bg-[#E8EEF7] rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('assisted')}
                  className="flex-1 min-h-[40px] text-xs font-semibold rounded-lg text-[#475569]"
                >
                  {isBn ? 'ঘটক সেবা' : 'Assisted'} ({assistedRequests.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reports')}
                  className="flex-1 min-h-[40px] text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white"
                >
                  {isBn ? 'রিপোর্ট' : 'Reports'} ({metrics.openReports})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('team')}
                  className="flex-1 min-h-[40px] text-xs font-semibold rounded-lg text-[#475569]"
                >
                  {isBn ? 'টিম' : 'Team'}
                </button>
              </div>

              {reports.length === 0 ? (
                <div className="bg-white border border-[#DCE4F0] rounded-2xl p-10 text-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {isBn ? 'কোনো নিরাপত্তা রিপোর্ট নেই' : 'No safety reports'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="bg-white border border-[#DCE4F0] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular font-bold text-[#1E3A8A]">
                            {rep.targetProfileCode}
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              rep.status === 'open' ? 'text-red-700' : 'text-emerald-700'
                            }`}
                          >
                            {rep.status === 'open'
                              ? isBn
                                ? 'অমীমাংসিত'
                                : 'Open'
                              : isBn
                                ? 'পর্যালোচিত'
                                : 'Reviewed'}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#0F172A]">{rep.reason}</p>
                        {rep.details && <p className="text-xs text-[#475569]">{rep.details}</p>}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={busyId === rep.id}
                          onClick={() =>
                            void updateReportStatus(
                              rep.id,
                              rep.status === 'open' ? 'reviewed' : 'open',
                            )
                          }
                          className={`min-h-[42px] px-3.5 rounded-xl text-xs font-semibold cursor-pointer ${
                            rep.status === 'open'
                              ? 'bg-[#1D4ED8] text-white'
                              : 'bg-[#E8EEF7] text-[#334155]'
                          }`}
                        >
                          {rep.status === 'open'
                            ? isBn
                              ? 'পর্যালোচিত চিহ্নিত করুন'
                              : 'Mark Reviewed'
                            : isBn
                              ? 'পুনরায় খুলুন'
                              : 'Reopen'}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === rep.id}
                          onClick={() => void deleteReport(rep.id)}
                          aria-label="Delete report"
                          className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===================== TAB 7: ADMIN TEAM ===================== */}
          {activeTab === 'team' && (
            <div className="space-y-4">
              {/* Mobile Quick Switcher */}
              <div className="flex lg:hidden items-center gap-1 p-1 bg-[#E8EEF7] rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('assisted')}
                  className="flex-1 min-h-[40px] text-xs font-semibold rounded-lg text-[#475569]"
                >
                  {isBn ? 'ঘটক সেবা' : 'Assisted'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reports')}
                  className="flex-1 min-h-[40px] text-xs font-semibold rounded-lg text-[#475569]"
                >
                  {isBn ? 'রিপোর্ট' : 'Reports'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('team')}
                  className="flex-1 min-h-[40px] text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white"
                >
                  {isBn ? 'টিম' : 'Team'}
                </button>
              </div>

              <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8EEF7]">
                  <div>
                    <h2 className="text-base font-bold text-[#0F172A]">
                      {isBn ? 'অনুমোদিত এডমিন তালিকা' : 'Authorized Admin Team'}
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {isBn
                        ? 'নতুন এডমিন যোগ করতে "সদস্য ও ক্রেডিট" ট্যাব থেকে যেকোনো নিবন্ধিত সদস্যকে এডমিন করুন।'
                        : 'Promote any registered member from the Members & Credits tab to grant sub-admin access.'}
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-[#E8EEF7]">
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0B1D42] text-[#FACC15] flex items-center justify-center shrink-0">
                        <Shield className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">Primary Owner</p>
                        <p className="text-xs text-[#64748B]">ceodnsenterprise@gmail.com</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#A16207]">
                      {isBn ? 'সুপার এডমিন' : 'Super Admin'}
                    </span>
                  </div>

                  {admins.map((adm) => (
                    <div
                      key={adm.uid}
                      className="py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                          <UserCheck className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0F172A] truncate">{adm.displayName}</p>
                          <p className="text-xs text-[#64748B] truncate">{adm.email}</p>
                        </div>
                      </div>
                      {adm.uid !== user?.uid && (
                        <button
                          type="button"
                          disabled={busyId === adm.uid}
                          onClick={() => void revokeAdminRole(adm.uid)}
                          className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                        >
                          {isBn ? 'অপসারণ' : 'Revoke'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ===================== MOBILE FIXED BOTTOM TAB BAR ===================== */}
      <nav
        aria-label="Admin mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#081A4B] border-t border-[#1E3A8A] grid grid-cols-5 h-16"
      >
        {(
          [
            { id: 'overview', labelBn: 'ওভারভিউ', labelEn: 'Home', icon: LayoutDashboard },
            { id: 'profiles', labelBn: 'প্রোফাইল', labelEn: 'Profiles', icon: BadgeCheck },
            { id: 'users', labelBn: 'সদস্য', labelEn: 'Members', icon: Users },
            { id: 'orders', labelBn: 'পেমেন্ট', labelEn: 'Orders', icon: CreditCard },
            {
              id: 'assisted',
              labelBn: 'ঘটক ও রিপোর্ট',
              labelEn: 'More',
              icon: Handshake,
              badge: metrics.openReports + metrics.newAssisted,
            },
          ] as const
        ).map((tabItem) => {
          const Icon = tabItem.icon;
          const isActive =
            activeTab === tabItem.id ||
            (tabItem.id === 'assisted' && (activeTab === 'reports' || activeTab === 'team'));
          return (
            <button
              key={tabItem.id}
              type="button"
              onClick={() => selectTab(tabItem.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-[#FACC15] font-bold' : 'text-blue-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-full px-1">
                {isBn ? tabItem.labelBn : tabItem.labelEn}
              </span>
              {'badge' in tabItem && tabItem.badge > 0 && (
                <span className="absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-[#FACC15] text-[#0B1D42] text-[10px] font-bold flex items-center justify-center font-mono-tabular">
                  {tabItem.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ===================== MOBILE SLIDE-OVER DRAWER ===================== */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#081A4B]/65"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[#0B1D42] text-white h-full flex flex-col shadow-2xl">
            <div className="px-5 h-16 flex items-center justify-between border-b border-[#1E3A8A]">
              <span className="font-display text-xl font-bold text-[#FACC15]">
                {isBn ? 'bdlifepartner এডমিন' : 'bdlifepartner Admin'}
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close drawer"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-blue-200 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 p-3 space-y-1 overflow-y-auto">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full min-h-[46px] px-3.5 rounded-xl flex items-center justify-between text-sm ${
                      active
                        ? 'bg-[#1E3A8A] text-[#FACC15] font-semibold'
                        : 'text-blue-100 hover:bg-[#142E6E]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      {isBn ? item.labelBn : item.labelEn}
                    </span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span className="font-mono-tabular text-xs">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="p-4 border-t border-[#1E3A8A] space-y-2.5">
              <button
                type="button"
                onClick={() => setLang(isBn ? 'en' : 'bn')}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#1E3A8A] text-[#FACC15] text-xs font-bold"
              >
                {isBn ? 'Switch to English' : 'বাংলায় দেখুন'}
              </button>
              <button
                type="button"
                onClick={onExitAdmin}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#FACC15] text-[#0B1D42] text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                {isBn ? 'মূল ওয়েবসাইটে ফিরুন' : 'Back to Website'}
              </button>
              <button
                type="button"
                onClick={() => void signOut()}
                className="w-full min-h-[44px] px-3 rounded-xl text-blue-200 hover:bg-[#142E6E] text-xs font-medium inline-flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                {isBn ? 'সাইন আউট' : 'Sign Out'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== MODAL / BOTTOM SHEET: INSPECT GUARDIAN PII ===================== */}
      {inspectProfile && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#081A4B]/70 flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-[#DCE4F0] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="sm:hidden w-10 h-1.5 bg-[#C7D3E6] rounded-full mx-auto mt-3" />
            <div className="px-6 py-4 bg-[#0F265C] text-white flex items-center justify-between">
              <div>
                <p className="text-xs font-mono-tabular text-[#FACC15] font-bold">
                  {inspectProfile.profileCode}
                </p>
                <h3 className="text-base font-bold">
                  {isBn ? 'সুরক্ষিত অভিভাবক ও ব্যক্তিগত তথ্য' : 'Isolated Guardian Contact (Admin Only)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectProfile(null)}
                aria-label="Close inspect dialog"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-blue-100 hover:bg-[#1E3A8A] rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm overflow-y-auto">
              {loadingInspect ? (
                <p className="text-[#64748B] text-center py-6">
                  {isBn ? 'তথ্য লোড হচ্ছে...' : 'Loading private contact...'}
                </p>
              ) : inspectContact ? (
                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between gap-3 py-2 border-b border-[#E8EEF7]">
                    <dt className="text-[#64748B]">{isBn ? 'পূর্ণ নাম:' : 'Full Name:'}</dt>
                    <dd className="font-semibold text-[#0F172A] text-right">{inspectContact.fullName}</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2 border-b border-[#E8EEF7]">
                    <dt className="text-[#64748B]">{isBn ? 'অভিভাবক:' : 'Guardian:'}</dt>
                    <dd className="font-semibold text-[#0F172A] text-right">
                      {inspectContact.guardianName} ({inspectContact.guardianRelation})
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2 border-b border-[#E8EEF7]">
                    <dt className="text-[#64748B]">{isBn ? 'ফোন:' : 'Phone:'}</dt>
                    <dd className="font-mono-tabular font-bold text-[#1D4ED8] text-right">
                      <a href={`tel:${inspectContact.phone}`}>{inspectContact.phone}</a>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2 border-b border-[#E8EEF7]">
                    <dt className="text-[#64748B]">{isBn ? 'ইমেইল:' : 'Email:'}</dt>
                    <dd className="text-[#0F172A] text-right break-all">{inspectContact.email}</dd>
                  </div>
                  {inspectContact.permanentAddress && (
                    <div className="flex justify-between gap-3 py-2">
                      <dt className="text-[#64748B]">{isBn ? 'ঠিকানা:' : 'Address:'}</dt>
                      <dd className="text-[#0F172A] text-right">{inspectContact.permanentAddress}</dd>
                    </div>
                  )}
                </dl>
              ) : (
                <p className="text-xs text-[#64748B] text-center py-4">
                  {isBn
                    ? 'এই প্রোফাইলের জন্য আলাদা প্রাইভেট কন্টাক্ট ডকুমেন্ট পাওয়া যায়নি।'
                    : 'No private contact record found for this profile.'}
                </p>
              )}

              <div className="pt-2 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    void toggleProfileField(inspectProfile, 'isVerified');
                    setInspectProfile((prev) =>
                      prev ? { ...prev, isVerified: !prev.isVerified } : null,
                    );
                  }}
                  className="flex-1 min-h-[46px] rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer"
                >
                  {inspectProfile.isVerified
                    ? isBn
                      ? 'ভেরিফিকেশন বাতিল'
                      : 'Remove Verification'
                    : isBn
                      ? 'ভেরিফাইড অনুমোদন করুন'
                      : 'Approve Verified Badge'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== MODAL / BOTTOM SHEET: EDIT USER PLAN & CREDITS ===================== */}
      {editingUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#081A4B]/70 flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-[#DCE4F0] shadow-2xl overflow-hidden">
            <div className="sm:hidden w-10 h-1.5 bg-[#C7D3E6] rounded-full mx-auto mt-3" />
            <div className="px-6 py-4 bg-[#0F265C] text-white flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="text-base font-bold truncate">{editingUser.displayName}</h3>
                <p className="text-xs text-[#FACC15] truncate">{editingUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                aria-label="Close edit dialog"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-blue-100 hover:bg-[#1E3A8A] rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUserEdit} className="p-6 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                  {isBn ? 'মেম্বারশিপ প্যাকেজ' : 'Membership Package'}
                </label>
                <select
                  value={editPlan}
                  onChange={(e) => {
                    const nextPlan = e.target.value as MembershipPlanId;
                    setEditPlan(nextPlan);
                    const preset = PLAN_OPTIONS.find((o) => o.id === nextPlan);
                    if (preset) setEditCredits(preset.defaultCredits);
                  }}
                  className="w-full min-h-[44px] px-3 py-2 border border-[#C7D3E6] rounded-xl bg-white"
                >
                  {PLAN_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                  {isBn ? 'যোগাযোগ আনলক ক্রেডিট (০ - ১০০০)' : 'Contact Unlock Credits (0 - 1000)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  required
                  value={editCredits}
                  onChange={(e) => setEditCredits(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 border border-[#C7D3E6] rounded-xl font-mono-tabular"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="flex-1 min-h-[46px] rounded-xl bg-[#E8EEF7] text-[#334155] font-semibold cursor-pointer"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={busyId === editingUser.uid}
                  className="flex-1 min-h-[46px] rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold cursor-pointer"
                >
                  {isBn ? 'সংরক্ষণ করুন' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
