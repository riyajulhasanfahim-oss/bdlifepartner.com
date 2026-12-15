import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useMatrimony } from '../context/MatrimonyContext';

export type AppView =
  | 'home'
  | 'biodata-maker'
  | 'membership'
  | 'assisted'
  | 'help'
  | 'dashboard'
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

  const handlePrimaryAction = () => {
    setMobileOpen(false);
    if (user) {
      onNavigate('dashboard');
    } else {
      void signIn();
    }
  };

  const handleNav = (id: AppView) => {
    setMobileOpen(false);
    onNavigate(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0F265C]/95 backdrop-blur-sm border-b border-[#1E3A8A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-2xl font-bold tracking-tight text-[#FACC15] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded"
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
                    ? 'text-[#FACC15] border-[#FACC15] font-semibold'
                    : 'border-transparent hover:text-white hover:border-blue-300/60'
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
            className="px-4 py-2 text-sm font-bold text-[#0B1D42] bg-[#FACC15] hover:bg-[#FDE047] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F265C] focus-visible:ring-[#FACC15]"
          >
            {user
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
            className="md:hidden p-2 text-white hover:bg-[#1E3A8A] rounded-lg transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0F265C] border-b border-[#1E3A8A] px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                activeView === item.id
                  ? 'bg-[#1E3A8A] text-[#FACC15] font-semibold'
                  : 'text-blue-100 hover:bg-[#173373]'
              }`}
            >
              {lang === 'bn' ? item.labelBn : item.labelEn}
            </button>
          ))}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold bg-[#FACC15] text-[#0B1D42]"
            >
              {lang === 'bn' ? 'এডমিন প্যানেল' : 'Admin Panel'}
            </button>
          )}
        </div>
      )}
    </header>
  );
}
