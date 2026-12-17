import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { isDesignatedAdminEmail, useMatrimony } from '../context/MatrimonyContext';

export type AppView =
  | 'home'
  | 'biodata-maker'
  | 'membership'
  | 'assisted'
  | 'help'
  | 'dashboard'
  | 'auth'
  | 'admin';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

export function Header({ activeView, onNavigate }: HeaderProps) {
  const { lang, user, isAdmin, signIn } = useMatrimony();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: AppView; labelBn: string; labelEn: string }> = [
    { id: 'home', labelBn: 'পাত্র-পাত্রী', labelEn: 'Find Partner' },
    { id: 'biodata-maker', labelBn: 'বায়োডাটা মেকার', labelEn: 'Biodata Maker' },
    { id: 'membership', labelBn: 'সদস্যপদ', labelEn: 'Membership' },
    { id: 'assisted', labelBn: 'ঘটক সেবা', labelEn: 'Assisted' },
    { id: 'help', labelBn: 'সহায়তা', labelEn: 'Help & FAQ' },
  ];

  const hasMemberAccount = Boolean(user && !isDesignatedAdminEmail(user.email));

  const handlePrimaryAction = () => {
    setMobileOpen(false);
    if (isAdmin) {
      onNavigate('admin');
    } else if (hasMemberAccount) {
      onNavigate('dashboard');
    } else {
      void signIn('login');
    }
  };

  const handleNav = (id: AppView) => {
    setMobileOpen(false);
    onNavigate(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-[#081A4B] via-[#0F2D7A] to-[#163B9E] border-b border-[#3B82F6]/35 shadow-md shadow-[#081A4B]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-2xl font-bold tracking-tight bg-gradient-to-r from-[#FEF08A] via-[#FACC15] to-[#F59E0B] bg-clip-text text-transparent whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded"
        >
          bdlifepartner
        </button>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-blue-100">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-[#FDE047] border-[#FACC15] font-semibold'
                    : 'border-transparent hover:text-white hover:border-[#FACC15]/60'
                }`}
              >
                {lang === 'bn' ? item.labelBn : item.labelEn}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu trigger on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="px-4 py-2 text-sm font-bold text-[#081A4B] bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#FBBF24] rounded-lg shadow-sm shadow-[#F59E0B]/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F2D7A] focus-visible:ring-[#FACC15]"
          >
            {isAdmin
              ? lang === 'bn'
                ? 'এডমিন প্যানেল'
                : 'Admin Panel'
              : hasMemberAccount
                ? lang === 'bn'
                  ? 'আমার ড্যাশবোর্ড'
                  : 'My Dashboard'
                : lang === 'bn'
                  ? 'সাইন ইন'
                  : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2 text-white hover:bg-white/15 rounded-lg transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0A1E5E] border-b border-[#2563EB]/40 px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                activeView === item.id
                  ? 'bg-[#1D4ED8] text-[#FDE047] font-semibold'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              {lang === 'bn' ? item.labelBn : item.labelEn}
            </button>
          ))}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold bg-gradient-to-r from-[#FDE047] to-[#F59E0B] text-[#081A4B]"
            >
              {lang === 'bn' ? 'এডমিন প্যানেল' : 'Admin Panel'}
            </button>
          )}
        </div>
      )}
    </header>
  );
}
