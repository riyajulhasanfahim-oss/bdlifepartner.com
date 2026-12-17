import { lazy, Suspense, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Crown, FileText, Handshake, Home, UserCircle, X } from 'lucide-react';
import { AssistedSection } from './components/AssistedSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header, type AppView } from './components/Header';
import { HeroSearch } from './components/HeroSearch';
import { MembershipPlans } from './components/MembershipPlans';
import { OfflineIndicator, PWAInstallBar } from './components/PWAInstallBar';
import { ProfileDirectory } from './components/ProfileDirectory';
import { TrustAndHelp } from './components/TrustAndHelp';
import {
  isDesignatedAdminEmail,
  MatrimonyProvider,
  useMatrimony,
} from './context/MatrimonyContext';
import type { PublicProfile, SearchFilters } from './types/matrimony';
import { parseNaturalLanguageQuery } from './utils/naturalSearch';

// Lazy-load secondary heavy views to keep initial page load fast and responsive
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel })),
);
const AuthPage = lazy(() =>
  import('./components/AuthPage').then((m) => ({ default: m.AuthPage })),
);
const BiodataMaker = lazy(() =>
  import('./components/BiodataMaker').then((m) => ({ default: m.BiodataMaker })),
);
const MemberDashboard = lazy(() =>
  import('./components/MemberDashboard').then((m) => ({ default: m.MemberDashboard })),
);
const ProfileDetailModal = lazy(() =>
  import('./components/ProfileDetailModal').then((m) => ({ default: m.ProfileDetailModal })),
);

const DEFAULT_FILTERS: SearchFilters = {
  naturalQuery: '',
  gender: 'all',
  religion: 'all',
  minAge: 18,
  maxAge: 60,
  location: 'all',
  professionCategory: 'all',
  maritalStatus: 'all',
  verifiedOnly: false,
};

function ViewFallback({ isBn }: { isBn: boolean }) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm font-medium text-[#475569]">
      {isBn ? 'লোড হচ্ছে...' : 'Loading...'}
    </div>
  );
}

function BorbodhuAppShell() {
  const { lang, user, isAdmin, profiles, toast, clearToast, signIn, registerAuthNavigator } = useMatrimony();
  const [activeView, setActiveView] = useState<AppView>(() =>
    window.location.hash === '#admin' ? 'admin' : 'home',
  );
  const [authPageMode, setAuthPageMode] = useState<'login' | 'register'>('login');
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const deferredFilters = useDeferredValue(filters);
  const [selectedProfile, setSelectedProfile] = useState<PublicProfile | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setActiveView('admin');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((view: AppView) => {
    setActiveView(view);
    if (view === 'admin') {
      if (window.location.hash !== '#admin') {
        window.history.replaceState(null, '', '#admin');
      }
    } else if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    registerAuthNavigator((mode) => {
      setSelectedProfile(null);
      setAuthPageMode(mode);
      navigateTo('auth');
    });
  }, [registerAuthNavigator, navigateTo]);

  useEffect(() => {
    if (activeView !== 'dashboard') return;
    if (isAdmin) {
      navigateTo('admin');
    } else if (user && isDesignatedAdminEmail(user.email)) {
      setAuthPageMode('login');
      navigateTo('auth');
    }
  }, [activeView, isAdmin, user, navigateTo]);

  const filteredProfiles = useMemo(() => {
    const parsedNatural = parseNaturalLanguageQuery(deferredFilters.naturalQuery);
    const effectiveGender =
      deferredFilters.gender !== 'all' ? deferredFilters.gender : parsedNatural.gender || 'all';
    const effectiveReligion =
      deferredFilters.religion !== 'all'
        ? deferredFilters.religion
        : parsedNatural.religion || 'all';
    const effectiveProfession =
      deferredFilters.professionCategory !== 'all'
        ? deferredFilters.professionCategory
        : parsedNatural.professionCategory || 'all';
    const effectiveMarital =
      deferredFilters.maritalStatus !== 'all'
        ? deferredFilters.maritalStatus
        : parsedNatural.maritalStatus || 'all';
    const effectiveLocation =
      deferredFilters.location !== 'all'
        ? deferredFilters.location
        : parsedNatural.location || 'all';
    const minAge = parsedNatural.minAge ?? deferredFilters.minAge;
    const maxAge = parsedNatural.maxAge ?? deferredFilters.maxAge;
    const rawQuery = deferredFilters.naturalQuery.trim().toLowerCase();

    return profiles.filter((p) => {
      if (effectiveGender !== 'all' && p.gender !== effectiveGender) return false;
      if (effectiveReligion !== 'all' && p.religion !== effectiveReligion) return false;
      if (p.age < minAge || p.age > maxAge) return false;
      if (effectiveProfession !== 'all' && p.professionCategory !== effectiveProfession) {
        return false;
      }
      if (effectiveMarital !== 'all' && p.maritalStatus !== effectiveMarital) return false;
      if (deferredFilters.verifiedOnly && !p.isVerified) return false;

      if (effectiveLocation !== 'all') {
        if (effectiveLocation === 'NRB') {
          if (p.currentCountry.toLowerCase() === 'bangladesh') return false;
        } else {
          const loc = effectiveLocation.toLowerCase();
          const matchLoc =
            p.homeDistrict.toLowerCase().includes(loc) ||
            p.division.toLowerCase().includes(loc) ||
            p.currentCity.toLowerCase().includes(loc) ||
            p.currentCountry.toLowerCase().includes(loc);
          if (!matchLoc) return false;
        }
      }

      // If user typed a profile code directly (e.g. BB-48219)
      if (/^bb-\d+/i.test(rawQuery)) {
        return p.profileCode.toLowerCase().includes(rawQuery);
      }

      return true;
    });
  }, [profiles, deferredFilters]);

  const hasActiveFilters =
    filters.naturalQuery.trim() !== '' ||
    filters.gender !== 'all' ||
    filters.religion !== 'all' ||
    filters.minAge !== 18 ||
    filters.maxAge !== 60 ||
    filters.location !== 'all' ||
    filters.professionCategory !== 'all' ||
    filters.maritalStatus !== 'all' ||
    filters.verifiedOnly;

  const scrollToDirectory = useCallback(() => {
    const el = document.getElementById('directory-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const handleOpenBiodataMaker = useCallback(() => navigateTo('biodata-maker'), [navigateTo]);
  const handleOpenAssisted = useCallback(() => navigateTo('assisted'), [navigateTo]);
  const handleOpenDashboard = useCallback(() => navigateTo('dashboard'), [navigateTo]);
  const handleOpenMembership = useCallback(() => navigateTo('membership'), [navigateTo]);
  const handleOpenAdmin = useCallback(() => navigateTo('admin'), [navigateTo]);
  const handleExitAdmin = useCallback(() => navigateTo('home'), [navigateTo]);
  const handleCloseProfile = useCallback(() => setSelectedProfile(null), []);

  const handleFooterQuickFilter = useCallback(
    (type: 'bride' | 'groom' | 'muslim' | 'hindu' | 'nrb' | 'second') => {
      setActiveView('home');
      const next: SearchFilters = { ...DEFAULT_FILTERS };
      if (type === 'bride') next.gender = 'bride';
      if (type === 'groom') next.gender = 'groom';
      if (type === 'muslim') next.religion = 'Muslim';
      if (type === 'hindu') next.religion = 'Hindu';
      if (type === 'nrb') next.location = 'NRB';
      if (type === 'second') next.maritalStatus = 'Divorced';
      setFilters(next);
      setTimeout(scrollToDirectory, 60);
    },
    [scrollToDirectory],
  );

  if (activeView === 'admin') {
    return (
      <>
        <Suspense fallback={<ViewFallback isBn={lang === 'bn'} />}>
          <AdminPanel
            onExitAdmin={handleExitAdmin}
            onGoToMemberDashboard={handleOpenDashboard}
          />
        </Suspense>
        {toast && (
          <div
            role="status"
            className="fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-50 max-w-md bg-[#081A4B] text-white px-4 py-3 rounded-xl shadow-xl border border-[#FACC15]/55 flex items-center justify-between gap-4 text-sm"
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={clearToast}
              aria-label="Dismiss notification"
              className="text-[#FDE047] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F6FF] text-[#0B1736]">
      <Header activeView={activeView} onNavigate={navigateTo} />
      <OfflineIndicator />

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            <HeroSearch
              filters={filters}
              onChangeFilters={setFilters}
              onScrollToResults={scrollToDirectory}
              onOpenBiodataMaker={handleOpenBiodataMaker}
              onOpenAssisted={handleOpenAssisted}
              onOpenDashboard={handleOpenDashboard}
              totalMatches={filteredProfiles.length}
            />
            <ProfileDirectory
              profiles={filteredProfiles}
              filters={filters}
              onChangeFilters={setFilters}
              onSelectProfile={setSelectedProfile}
              onResetFilters={handleResetFilters}
              hasActiveFilters={hasActiveFilters}
            />
            <AssistedSection showForm={false} onGoToAssisted={handleOpenAssisted} />
            <MembershipPlans compact />
            <TrustAndHelp mode="trust-summary" onOpenBiodataMaker={handleOpenBiodataMaker} />
          </>
        )}

        {activeView === 'biodata-maker' && (
          <Suspense fallback={<ViewFallback isBn={lang === 'bn'} />}>
            <BiodataMaker />
          </Suspense>
        )}

        {activeView === 'membership' && <MembershipPlans />}

        {activeView === 'assisted' && <AssistedSection showForm />}

        {activeView === 'help' && <TrustAndHelp mode="full-help" />}

        {activeView === 'dashboard' && (
          <Suspense fallback={<ViewFallback isBn={lang === 'bn'} />}>
            <MemberDashboard
              onSelectProfile={setSelectedProfile}
              onGoToMembership={handleOpenMembership}
              onOpenAdmin={handleOpenAdmin}
            />
          </Suspense>
        )}

        {activeView === 'auth' && (
          <Suspense fallback={<ViewFallback isBn={lang === 'bn'} />}>
            <AuthPage
              initialMode={authPageMode}
              onSuccess={handleOpenDashboard}
              onAdminSuccess={handleOpenAdmin}
              onBackHome={handleExitAdmin}
              onGoToAssisted={handleOpenAssisted}
            />
          </Suspense>
        )}
      </main>

      <Footer onNavigate={navigateTo} onQuickFilter={handleFooterQuickFilter} />

      {/* Compact Floating Bottom App Install Prompt (hidden on Auth view to keep login clean) */}
      {activeView !== 'auth' && <PWAInstallBar />}

      {/* Mobile-Friendly App-Style Bottom Navigation Bar (Opaque for zero GPU blur lag) */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-gradient-to-r from-[#081A4B] via-[#0F2D7A] to-[#081A4B] border-t border-[#3B82F6]/40 grid grid-cols-5 h-16 shadow-lg"
      >
        {(
          [
            { id: 'home', labelBn: 'হোম', labelEn: 'Home', icon: Home },
            { id: 'biodata-maker', labelBn: 'বায়োডাটা', labelEn: 'Biodata', icon: FileText },
            { id: 'membership', labelBn: 'প্যাকেজ', labelEn: 'Plans', icon: Crown },
            { id: 'assisted', labelBn: 'ঘটক', labelEn: 'Assisted', icon: Handshake },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] transition-colors cursor-pointer ${
                active ? 'text-[#FDE047] font-bold' : 'text-blue-200 font-medium'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{lang === 'bn' ? item.labelBn : item.labelEn}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            if (isAdmin) {
              navigateTo('admin');
            } else if (user && !isDesignatedAdminEmail(user.email)) {
              navigateTo('dashboard');
            } else {
              void signIn('login');
            }
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] transition-colors cursor-pointer ${
            activeView === 'dashboard' || activeView === 'auth'
              ? 'text-[#FDE047] font-bold'
              : 'text-blue-200 font-medium'
          }`}
        >
          <UserCircle className="w-5 h-5" />
          <span>
            {isAdmin
              ? lang === 'bn'
                ? 'এডমিন'
                : 'Admin'
              : user && !isDesignatedAdminEmail(user.email)
                ? lang === 'bn'
                  ? 'ড্যাশবোর্ড'
                  : 'Account'
                : lang === 'bn'
                  ? 'লগইন'
                  : 'Login'}
          </span>
        </button>
      </nav>

      {selectedProfile && (
        <Suspense fallback={null}>
          <ProfileDetailModal
            profile={selectedProfile}
            onClose={handleCloseProfile}
            onGoToMembership={handleOpenMembership}
          />
        </Suspense>
      )}

      {/* Clean Non-Intrusive Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-32 md:bottom-20 right-4 md:right-5 z-50 max-w-md bg-[#081A4B] text-white px-4 py-3 rounded-xl shadow-xl border border-[#FACC15]/55 flex items-center justify-between gap-4 text-sm"
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Dismiss notification"
            className="text-[#FDE047] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MatrimonyProvider>
        <BorbodhuAppShell />
      </MatrimonyProvider>
    </ErrorBoundary>
  );
}
