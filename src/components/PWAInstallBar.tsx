import { useState } from 'react';
import {
  Download,
  ExternalLink,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useMatrimony } from '../context/MatrimonyContext';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallBar() {
  const { lang, showToast } = useMatrimony();
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('bdlp_install_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [showGuideModal, setShowGuideModal] = useState(false);

  const isBn = lang === 'bn';

  if (isInstalled || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('bdlp_install_dismissed', '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') {
        showToast(
          'success',
          isBn
            ? 'bdlifepartner অ্যাপটি আপনার মোবাইলে ইনস্টল হচ্ছে!'
            : 'bdlifepartner app is being installed on your device!',
        );
      }
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {/* Compact Floating Bottom App Install Bar */}
      <div
        role="region"
        aria-label={isBn ? 'অ্যাপ ইনস্টল বার' : 'Install mobile app bar'}
        className="fixed bottom-[68px] md:bottom-5 left-3 right-3 md:left-auto md:right-5 md:w-[360px] z-40"
      >
        <div className="bg-gradient-to-r from-[#0A1E5E] via-[#163B9E] to-[#1D4ED8] text-white rounded-2xl px-3 py-2.5 shadow-xl shadow-[#0A1E5E]/30 border border-[#FACC15]/50 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/icon.svg"
              alt="bdlifepartner"
              className="w-9 h-9 rounded-xl shrink-0 border border-[#FACC15]/60 shadow-sm"
            />
            <div className="min-w-0 leading-tight">
              <p className="text-xs sm:text-sm font-bold text-white truncate">
                {isBn ? 'bdlifepartner মোবাইল অ্যাপ' : 'bdlifepartner Mobile App'}
              </p>
              <p className="text-[11px] text-[#FEF08A] truncate">
                {isBn ? 'এক ক্লিকে ফোনে ডাউনলোড করুন' : 'Install on your phone in 1 tap'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#FBBF24] text-[#081A4B] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isBn ? 'ইনস্টল' : 'Install'}</span>
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label={isBn ? 'বন্ধ করুন' : 'Dismiss install prompt'}
              className="w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Guided Mobile Install Bottom-Sheet for iOS / Non-Prompt Browsers */}
      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#081A4B]/70 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border-t-4 border-t-[#FACC15] overflow-hidden">
            {/* Drag Handle on Mobile */}
            <div className="sm:hidden flex justify-center pt-2.5">
              <span className="w-10 h-1 rounded-full bg-[#CBD5E1]" />
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/icon.svg"
                    alt="bdlifepartner"
                    className="w-12 h-12 rounded-2xl border border-[#FACC15] shadow-sm shrink-0"
                  />
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-[#081A4B]">
                      {isBn ? 'মোবাইলে অ্যাপ ইনস্টল করুন' : 'Install bdlifepartner App'}
                    </h3>
                    <p className="text-xs text-[#475569]">
                      {isBn
                        ? 'প্লে-স্টোর ছাড়াই সরাসরি হোম স্ক্রিনে যুক্ত করুন'
                        : 'Add directly to your home screen for instant access'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  aria-label="Close"
                  className="p-2 text-[#64748B] hover:text-[#081A4B] rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {isIOS ? (
                <ol className="space-y-3 text-sm text-[#1E293B] bg-[#F3F6FF] p-4 rounded-xl border border-[#D6E2FF]">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      {isBn ? (
                        <>
                          Safari ব্রাউজারের নিচে{' '}
                          <strong className="inline-flex items-center gap-1 text-[#1D4ED8]">
                            <Share className="w-3.5 h-3.5" /> Share
                          </strong>{' '}
                          আইকনে চাপুন।
                        </>
                      ) : (
                        <>
                          Tap the{' '}
                          <strong className="inline-flex items-center gap-1 text-[#1D4ED8]">
                            <Share className="w-3.5 h-3.5" /> Share
                          </strong>{' '}
                          button at the bottom of Safari.
                        </>
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      {isBn ? (
                        <>
                          নিচে স্ক্রল করে{' '}
                          <strong className="inline-flex items-center gap-1 text-[#081A4B]">
                            <PlusSquare className="w-3.5 h-3.5 text-[#1D4ED8]" /> Add to Home Screen
                          </strong>{' '}
                          সিলেক্ট করে <strong>Add</strong> চাপুন।
                        </>
                      ) : (
                        <>
                          Scroll down, tap{' '}
                          <strong className="inline-flex items-center gap-1 text-[#081A4B]">
                            <PlusSquare className="w-3.5 h-3.5 text-[#1D4ED8]" /> Add to Home Screen
                          </strong>
                          , then tap <strong>Add</strong>.
                        </>
                      )}
                    </span>
                  </li>
                </ol>
              ) : (
                <ol className="space-y-3 text-sm text-[#1E293B] bg-[#F3F6FF] p-4 rounded-xl border border-[#D6E2FF]">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      {isBn ? (
                        <>
                          আপনার মোবাইলের <strong>Chrome</strong> ব্রাউজারের উপরে ডানদিকে{' '}
                          <strong className="inline-flex items-center gap-0.5 text-[#1D4ED8]">
                            <MoreVertical className="w-3.5 h-3.5" /> মেনু
                          </strong>{' '}
                          আইকনে চাপুন।
                        </>
                      ) : (
                        <>
                          Open the browser menu{' '}
                          <strong className="inline-flex items-center gap-0.5 text-[#1D4ED8]">
                            <MoreVertical className="w-3.5 h-3.5" /> (3 dots)
                          </strong>{' '}
                          in Chrome or Edge.
                        </>
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      {isBn ? (
                        <>
                          <strong className="inline-flex items-center gap-1 text-[#081A4B]">
                            <Smartphone className="w-3.5 h-3.5 text-[#1D4ED8]" /> Install app
                          </strong>{' '}
                          অথবা <strong>Add to Home screen</strong> এ ট্যাপ করলেই অ্যাপটি মোবাইলে ডাউনলোড হয়ে যাবে।
                        </>
                      ) : (
                        <>
                          Tap{' '}
                          <strong className="inline-flex items-center gap-1 text-[#081A4B]">
                            <Smartphone className="w-3.5 h-3.5 text-[#1D4ED8]" /> Install app
                          </strong>{' '}
                          or <strong>Add to Home screen</strong> to download the app onto your phone.
                        </>
                      )}
                    </span>
                  </li>
                </ol>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                {isInIframe && (
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] text-[#081A4B] text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{isBn ? 'ব্রাউজারে খুলে ইনস্টল করুন' : 'Open in Browser to Install'}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  className={`${
                    isInIframe ? 'sm:w-auto' : 'w-full'
                  } min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0C2461] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer`}
                >
                  {isBn ? 'বুঝেছি' : 'Got It'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const { lang } = useMatrimony();
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-[68px] left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-xl bg-[#B45309] px-3.5 py-2 text-xs font-semibold text-white shadow-lg border border-[#FDE047]/50 whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#FEF08A]" aria-hidden="true" />
      <span>
        {lang === 'bn'
          ? 'অফলাইন মোড — সংরক্ষিত তথ্য দেখানো হচ্ছে'
          : 'Offline Mode — Showing cached data'}
      </span>
    </div>
  );
}
