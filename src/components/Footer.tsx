import { memo } from 'react';
import { useMatrimony } from '../context/MatrimonyContext';
import type { AppView } from './Header';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onQuickFilter: (type: 'bride' | 'groom' | 'muslim' | 'hindu' | 'nrb' | 'second') => void;
}

export const Footer = memo(function Footer({ onNavigate, onQuickFilter }: FooterProps) {
  const { lang, setLang } = useMatrimony();

  return (
    <footer className="bg-gradient-to-b from-[#0A1E5E] to-[#061238] text-blue-100/85 border-t-4 border-t-[#FACC15]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/15">
          <div className="md:col-span-2 space-y-3">
            <p className="font-display text-2xl font-bold bg-gradient-to-r from-[#FEF08A] via-[#FACC15] to-[#F59E0B] bg-clip-text text-transparent inline-block">
              bdlifepartner
            </p>
            <p className="text-sm text-blue-100/75 max-w-md leading-relaxed">
              {lang === 'bn'
                ? '২০২৭ সাল থেকে শুরু — বাংলাদেশ এবং বিশ্বব্যাপী প্রবাসী বাংলাদেশি পরিবারগুলোর জন্য গোপনীয়তা-সুরক্ষিত ও বিশ্বস্ত বিবাহ মাধ্যম।'
                : 'Starting from 2027 — Trusted Bangladeshi matrimony and family matchmaking platform serving Bangladesh and global diaspora families.'}
            </p>
            <p className="text-xs text-blue-200/75 leading-relaxed">
              {lang === 'bn' ? 'হেল্প লাইন:' : 'Helpline:'}{' '}
              <a
                href="tel:+8801819466864"
                className="font-mono-tabular font-semibold text-[#FACC15] hover:underline"
              >
                {lang === 'bn' ? '০১৮১৯৪৬৬৮৬৪' : '01819466864'}
              </a>{' '}
              · support@bdlifepartner.com
              <br />
              <span className="text-blue-200/60">
                {lang === 'bn'
                  ? 'অফিসের ঠিকানা: বসুন্ধরা আবাসিক এলাকা, বগাবাড়ী, বাইপাল, আশুলিয়া, ঢাকা'
                  : 'Office: Bashundhara Residential Area, Bogabari, Baipail, Ashulia, Dhaka'}
              </span>
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider text-[#FACC15] mb-3">
              {lang === 'bn' ? 'দ্রুত অনুসন্ধান' : 'Quick Browse'}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onQuickFilter('bride')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'পাত্রী চাই (Brides)' : 'Bangladeshi Brides'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onQuickFilter('groom')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'পাত্র চাই (Grooms)' : 'Bangladeshi Grooms'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onQuickFilter('muslim')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'মুসলিম পাত্র-পাত্রী' : 'Muslim Matrimony'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onQuickFilter('hindu')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'হিন্দু পাত্র-পাত্রী' : 'Hindu Matrimony'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onQuickFilter('nrb')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'প্রবাসী (USA, UK, Canada, AU)' : 'Diaspora / NRB Matches'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onQuickFilter('second')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'দ্বিতীয় বিবাহ প্রোফাইল' : 'Second Marriage'}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider text-[#FACC15] mb-3">
              {lang === 'bn' ? 'সেবা ও নীতিমালা' : 'Platform & Policies'}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('biodata-maker')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'ফ্রি বায়োডাটা মেকার' : 'Free Biodata Maker'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('membership')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'মেম্বারশিপ প্ল্যান' : 'Membership Plans'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('assisted')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'অ্যাসিস্টেড ম্যাচমেকিং' : 'Assisted Matchmaking'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('help')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'গোপনীয়তা ও সহায়তা' : 'Privacy, Safety & FAQ'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'সদস্য ড্যাশবোর্ড' : 'Member Dashboard'}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-200/65">
          <p>
            © {new Date().getFullYear()} bdlifepartner ·{' '}
            {lang === 'bn'
              ? 'সকল অধিকার সংরক্ষিত। পারিবারিক নিরাপত্তা ও গোপনীয়তা আমাদের অঙ্গীকার।'
              : 'All rights reserved. Privacy-first family matchmaking.'}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`cursor-pointer ${lang === 'bn' ? 'text-[#FACC15] font-semibold' : 'hover:text-white'}`}
            >
              বাংলা
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`cursor-pointer ${lang === 'en' ? 'text-[#FACC15] font-semibold' : 'hover:text-white'}`}
            >
              English
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
});
