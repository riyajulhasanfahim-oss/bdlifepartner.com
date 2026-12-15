import { useEffect, useMemo, useState } from 'react';
import { Crown, FileText, Handshake, Home, UserCircle, X } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { AssistedSection } from './components/AssistedSection';
import { BiodataMaker } from './components/BiodataMaker';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header, type AppView } from './components/Header';
import { HeroSearch } from './components/HeroSearch';
import { MemberDashboard } from './components/MemberDashboard';
import { MembershipPlans } from './components/MembershipPlans';
import { ProfileDetailModal } from './components/ProfileDetailModal';
import { ProfileDirectory } from './components/ProfileDirectory';
import { TrustAndHelp } from './components/TrustAndHelp';
import { MatrimonyProvider, useMatrimony } from './context/MatrimonyContext';
import type { PublicProfile, SearchFilters } from './types/matrimony';
import { parseNaturalLanguageQuery } from './utils/naturalSearch';

const DEFAULT_FILTERS: SearchFilters = {
  naturalQuery: '',
  gender: 'all',
  religion: 'all',
  minAge: 18,
  maxAge: 50,
  location: 'all',
  professionCategory: 'all',
  maritalStatus: 'all',
  verifiedOnly: false,
};

function BorbodhuAppShell() {
  const { lang, user, profiles, toast, clearToast, signIn } = useMatrimony();
  const [activeView, setActiveView] = useState<AppView>(() =>
    window.location.hash === '#admin' ? 'admin' : 'home',
  );
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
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

  const navigateTo = (view: AppView) => {
    setActiveView(view);
    if (view === 'admin') {
      if (window.location.hash !== '#admin') {
        window.history.replaceState(null, '', '#admin');
      }
    } else if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredProfiles = useMemo(() => {
    const parsedNatural = parseNaturalLanguageQuery(filters.naturalQuery);
    const effectiveGender =
      filters.gender !== 'all' ? filters.gender : parsedNatural.gender || 'all';
    const effectiveReligion =
      filters.religion !== 'all' ? filters.religion : parsedNatural.religion || 'all';
    const effectiveProfession =
      filters.professionCategory !== 'all'
        ? filters.professionCategory
        : parsedNatural.professionCategory || 'all';
    const effectiveMarital =
      filters.maritalStatus !== 'all'
        ? filters.maritalStatus
        : parsedNatural.maritalStatus || 'all';
    const effectiveLocation =
      filters.location !== 'all' ? filters.location : parsedNatural.location || 'all';
    const minAge = parsedNatural.minAge ?? filters.minAge;
    const maxAge = parsedNatural.maxAge ?? filters.maxAge;
    const rawQuery = filters.naturalQuery.trim().toLowerCase();

    return profiles.filter((p) => {
      if (effectiveGender !== 'all' && p.gender !== effectiveGender) return false;
      if (effectiveReligion !== 'all' && p.religion !== effectiveReligion) return false;
      if (p.age < minAge || p.age > maxAge) return false;
      if (effectiveProfession !== 'all' && p.professionCategory !== effectiveProfession) {
        return false;
      }
      if (effectiveMarital !== 'all' && p.maritalStatus !== effectiveMarital) return false;
      if (filters.verifiedOnly && !p.isVerified) return false;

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
  }, [profiles, filters]);

  const hasActiveFilters =
    filters.naturalQuery.trim() !== '' ||
    filters.gender !== 'all' ||
    filters.religion !== 'all' ||
    filters.minAge !== 18 ||
    filters.maxAge !== 50 ||
    filters.location !== 'all' ||
    filters.professionCategory !== 'all' ||
    filters.maritalStatus !== 'all' ||
    filters.verifiedOnly;

  const scrollToDirectory = () => {
    const el = document.getElementById('directory-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFooterQuickFilter = (
    type: 'bride' | 'groom' | 'muslim' | 'hindu' | 'nrb' | 'second',
  ) => {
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
  };

  if (activeView === 'admin') {
    return (
      <>
        <AdminPanel
          onExitAdmin={() => navigateTo('home')}
          onGoToMemberDashboard={() => navigateTo('dashboard')}
        />
        {toast && (
          <div
            role="status"
            className="fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-50 max-w-md bg-[#0B1D42] text-white px-4 py-3 rounded-lg shadow-xl border border-[#FACC15]/45 flex items-center justify-between gap-4 text-sm"
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={clearToast}
              aria-label="Dismiss notification"
              className="text-[#FACC15] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FC] text-[#0F172A]">
      <Header activeView={activeView} onNavigate={navigateTo} />

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            <HeroSearch
              filters={filters}
              onChangeFilters={setFilters}
              onScrollToResults={scrollToDirectory}
              onOpenBiodataMaker={() => navigateTo('biodata-maker')}
              onOpenAssisted={() => navigateTo('assisted')}
              onOpenDashboard={() => navigateTo('dashboard')}
              totalMatches={filteredProfiles.length}
            />
            <ProfileDirectory
              profiles={filteredProfiles}
              onSelectProfile={setSelectedProfile}
              onResetFilters={() => setFilters(DEFAULT_FILTERS)}
              hasActiveFilters={hasActiveFilters}
            />
            <AssistedSection
              showForm={false}
              onGoToAssisted={() => navigateTo('assisted')}
            />
            <MembershipPlans compact />
            <TrustAndHelp
              mode="trust-summary"
              onOpenBiodataMaker={() => navigateTo('biodata-maker')}
            />
          </>
        )}

        {activeView === 'biodata-maker' && <BiodataMaker />}

        {activeView === 'membership' && <MembershipPlans />}

        {activeView === 'assisted' && <AssistedSection showForm />}

        {activeView === 'help' && <TrustAndHelp mode="full-help" />}

        {activeView === 'dashboard' && (
          <MemberDashboard
            onSelectProfile={setSelectedProfile}
            onGoToMembership={() => navigateTo('membership')}
            onOpenAdmin={() => navigateTo('admin')}
          />
        )}
      </main>

      <div className="pb-16 md:pb-0">
        <Footer onNavigate={navigateTo} onQuickFilter={handleFooterQuickFilter} />
      </div>

      {/* Mobile-Friendly App-Style Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0B1D42]/95 backdrop-blur-md border-t border-[#1E3A8A] grid grid-cols-5 h-16"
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
                active ? 'text-[#FACC15] font-bold' : 'text-blue-200 font-medium'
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
            if (user) {
              navigateTo('dashboard');
            } else {
              void signIn();
            }
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] transition-colors cursor-pointer ${
            activeView === 'dashboard' ? 'text-[#FACC15] font-bold' : 'text-blue-200 font-medium'
          }`}
        >
          <UserCircle className="w-5 h-5" />
          <span>
            {user
              ? lang === 'bn'
                ? 'ড্যাশবোর্ড'
                : 'Account'
              : lang === 'bn'
                ? 'লগইন'
                : 'Login'}
          </span>
        </button>
      </nav>

      <ProfileDetailModal
        profile={selectedProfile}
        onClose={() => setSelectedProfile(null)}
        onGoToMembership={() => navigateTo('membership')}
      />

      {/* Clean Non-Intrusive Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-5 right-4 md:right-5 z-50 max-w-md bg-[#0B1D42] text-white px-4 py-3 rounded-lg shadow-xl border border-[#FACC15]/45 flex items-center justify-between gap-4 text-sm"
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Dismiss notification"
            className="text-[#FACC15] hover:text-white cursor-pointer"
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
