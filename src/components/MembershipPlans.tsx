import React, { memo, useMemo, useState } from 'react';
import { Check, Copy, CreditCard, ShieldCheck, X } from 'lucide-react';
import { useMatrimony } from '../context/MatrimonyContext';
import { formatMoney, MEMBERSHIP_PLANS, type PlanDefinition } from '../data/bilingual';

interface MembershipPlansProps {
  compact?: boolean;
}

export const MembershipPlans = memo(function MembershipPlans({ compact = false }: MembershipPlansProps) {
  const { lang, user, account, paymentMethods, signIn, submitMembershipUpgrade } = useMatrimony();
  const [tier, setTier] = useState<'standard' | 'assisted'>('standard');
  const [selectedPlan, setSelectedPlan] = useState<PlanDefinition | null>(null);
  const [selectedMethodId, setSelectedMethodId] = useState<string>('');
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [transactionRef, setTransactionRef] = useState('');
  const [payerPhone, setPayerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const visiblePlans = MEMBERSHIP_PLANS.filter((p) => p.tier === tier);
  const activePaymentMethods = useMemo(
    () => paymentMethods.filter((m) => m.isActive),
    [paymentMethods],
  );
  const selectedMethod =
    activePaymentMethods.find((m) => m.id === selectedMethodId) || activePaymentMethods[0] || null;

  const handleOpenCheckout = (plan: PlanDefinition) => {
    if (!user) {
      void signIn();
      return;
    }
    setSelectedPlan(plan);
    setSelectedMethodId(activePaymentMethods[0]?.id || '');
    setCopiedNumber(false);
    setTransactionRef('');
    setPayerPhone('');
  };

  const handleCopyNumber = (num: string) => {
    if (!num) return;
    void navigator.clipboard?.writeText(num).then(() => {
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 2000);
    });
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan || !selectedMethod) return;
    setSubmitting(true);
    try {
      await submitMembershipUpgrade({
        planId: selectedPlan.id,
        paymentMethod: selectedMethod.name,
        transactionRef,
        payerPhone,
      });
      setSelectedPlan(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={`cv-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${compact ? 'py-14' : 'py-12'}`}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#DCE4F0]">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#1D4ED8] mb-1">
            {lang === 'bn' ? 'স্বচ্ছ ও সহজ মূল্য তালিকা' : 'Transparent Membership Pricing'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {lang === 'bn'
              ? 'সদস্যপদ ও অ্যাসিস্টেড ম্যাচমেকিং প্ল্যান'
              : 'Standard & Assisted Membership Plans'}
          </h2>
          <p className="mt-1.5 text-sm text-[#475569] max-w-2xl">
            {lang === 'bn'
              ? 'নিবন্ধন ও ব্রাউজিং সম্পূর্ণ ফ্রি। আসল নাম, অভিভাবকের ফোন নম্বর আনলক এবং সরাসরি বার্তা বিনিময়ের জন্য পছন্দের প্ল্যান বেছে নিন।'
              : 'Registration and profile browsing are free. Upgrade to unlock real names, guardian contacts, direct family messaging, or dedicated Dhaka matchmaker support.'}
          </p>
        </div>

        {/* Segmented Plan Tier Selector */}
        <div className="flex items-center gap-1 p-1 bg-[#E8F0FE] rounded-xl self-start md:self-auto">
          <button
            type="button"
            onClick={() => setTier('standard')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              tier === 'standard'
                ? 'bg-gradient-to-r from-[#163B9E] to-[#2563EB] text-white font-bold shadow-sm'
                : 'text-[#475569] hover:text-[#081A4B]'
            }`}
          >
            {lang === 'bn' ? 'স্ট্যান্ডার্ড (সেলফ-সার্ভিস)' : 'Standard (Self-Service)'}
          </button>
          <button
            type="button"
            onClick={() => setTier('assisted')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              tier === 'assisted'
                ? 'bg-gradient-to-r from-[#163B9E] to-[#2563EB] text-white font-bold shadow-sm'
                : 'text-[#475569] hover:text-[#081A4B]'
            }`}
          >
            {lang === 'bn' ? 'অ্যাসিস্টেড (ঘটক সেবা)' : 'Assisted (Matchmaker)'}
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div
        className={`mt-8 grid grid-cols-1 gap-6 ${
          tier === 'standard' ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'
        }`}
      >
        {visiblePlans.map((plan) => {
          const isCurrent = account?.membershipPlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`bg-white rounded-2xl p-6 flex flex-col justify-between transition-colors ${
                plan.popular
                  ? 'border-2 border-[#2563EB] ring-2 ring-[#FACC15]/70 shadow-lg shadow-[#1D4ED8]/10'
                  : 'border border-[#D6E2FF] hover:border-[#60A5FA] hover:shadow-md hover:shadow-[#1D4ED8]/10'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                  <span className="font-mono-tabular">
                    {plan.durationDays} {lang === 'bn' ? 'দিন' : 'Days'} · {plan.credits}{' '}
                    {lang === 'bn' ? 'টি যোগাযোগ' : 'Contacts'}
                  </span>
                  {plan.popular && (
                    <span className="font-bold text-[#A16207]">
                      {lang === 'bn' ? 'সর্বাধিক জনপ্রিয়' : 'Most Popular'}
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-xl font-bold text-[#0F172A]">
                  {lang === 'bn' ? plan.nameBn : plan.nameEn}
                </h3>

                <div className="mt-3 pb-4 border-b border-[#E8EEF7]">
                  <p className="font-mono-tabular text-2xl font-bold text-[#1E3A8A]">
                    {formatMoney(plan.priceBdt, plan.priceUsd, lang)}
                  </p>
                  <p className="mt-1 text-xs text-[#475569] font-mono-tabular">
                    {lang === 'bn'
                      ? `${plan.durationDays} দিন · ${plan.credits}টি যোগাযোগ আনলক`
                      : `${plan.durationDays} days · ${plan.credits} contact unlocks`}
                  </p>
                </div>

                <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-[#334155]">
                  {(lang === 'bn' ? plan.featuresBn : plan.featuresEn).map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check
                        className="w-4 h-4 text-[#1D4ED8] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E8F0FE]">
                <button
                  type="button"
                  onClick={() => handleOpenCheckout(plan)}
                  className={`w-full py-2.5 px-4 text-sm font-bold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                    plan.popular
                      ? 'bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#FBBF24] text-[#081A4B] shadow-md shadow-[#F59E0B]/25'
                      : 'bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE] hover:from-[#1D4ED8] hover:to-[#2563EB] text-[#163B9E] hover:text-white border border-[#BFDBFE] hover:border-[#1D4ED8]'
                  }`}
                >
                  {isCurrent
                    ? lang === 'bn'
                      ? 'বর্তমান প্ল্যান (পুনরায় নবায়ন)'
                      : 'Current Plan (Renew)'
                    : lang === 'bn'
                      ? 'এই প্ল্যান বেছে নিন'
                      : 'Select This Plan'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment Channels Strip */}
      <div className="mt-8 p-5 bg-white border border-[#DCE4F0] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-[#475569]">
        <div className="flex items-center gap-2.5">
          <CreditCard className="w-5 h-5 text-[#1E3A8A] shrink-0" aria-hidden="true" />
          <span>
            {lang === 'bn'
              ? `গ্রহণযোগ্য পেমেন্ট মাধ্যম: ${activePaymentMethods
                  .map((m) => `${m.labelBn} (${m.name})`)
                  .join(' · ')} — এডমিন যাচাইয়ের পর প্যাকেজ অ্যাক্টিভ হয়।`
              : `Accepted Payment Methods: ${activePaymentMethods
                  .map((m) => m.name)
                  .join(' · ')} — Packages activate after Admin verification.`}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#A16207] shrink-0">
          <ShieldCheck className="w-4 h-4 text-[#CA8A04]" />
          {lang === 'bn' ? 'নিরাপদ এডমিন যাচাই' : 'Verified by Admin'}
        </span>
      </div>

      {/* Payment Checkout Modal */}
      {selectedPlan && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#081A4B]/70 flex items-center justify-center p-4"
        >
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#D6E2FF] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-[#081A4B] via-[#13368F] to-[#1D4ED8] border-b border-[#2563EB]/50 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  {lang === 'bn' ? selectedPlan.nameBn : selectedPlan.nameEn}
                </h3>
                <p className="text-xs font-mono-tabular text-[#FDE047] font-semibold">
                  {formatMoney(selectedPlan.priceBdt, selectedPlan.priceUsd, lang)} ·{' '}
                  {selectedPlan.durationDays} {lang === 'bn' ? 'দিন' : 'Days'} ·{' '}
                  {selectedPlan.credits} {lang === 'bn' ? 'টি যোগাযোগ' : 'Contacts'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                aria-label="Close payment modal"
                className="p-2 text-blue-100 hover:bg-[#1E3A8A] rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmPayment} className="p-6 space-y-4 text-sm max-h-[80vh] overflow-y-auto">
              {/* Dynamic Admin-Configured Payment Methods */}
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-2">
                  {lang === 'bn' ? 'পেমেন্ট মাধ্যম বেছে নিন' : 'Choose Payment Method'}
                </label>
                {activePaymentMethods.length === 0 ? (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                    {lang === 'bn'
                      ? 'বর্তমানে কোনো পেমেন্ট মাধ্যম সক্রিয় নেই। অনুগ্রহ করে পরে চেষ্টা করুন।'
                      : 'No active payment options are configured yet. Please check back soon.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {activePaymentMethods.map((method) => {
                      const active = selectedMethod?.id === method.id;
                      const lower = method.name.toLowerCase();
                      const accent = lower.includes('bkash')
                        ? 'border-[#E2136E] bg-[#FDF2F8] text-[#BE185D]'
                        : lower.includes('nagad')
                          ? 'border-[#F7941D] bg-[#FFF7ED] text-[#C2410C]'
                          : lower.includes('rocket')
                            ? 'border-[#8C3494] bg-[#FAF5FF] text-[#7E22CE]'
                            : 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A]';
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => {
                            setSelectedMethodId(method.id);
                            setCopiedNumber(false);
                          }}
                          className={`min-h-[48px] px-3 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                            active
                              ? `${accent} shadow-sm`
                              : 'border-[#DCE4F0] bg-white text-[#475569] hover:border-[#93C5FD]'
                          }`}
                        >
                          {lang === 'bn'
                            ? method.labelBn && method.labelBn !== method.name
                              ? `${method.labelBn} (${method.name})`
                              : method.labelBn || method.name
                            : method.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Admin-Configured Payment Number & Instructions Box */}
              {selectedMethod && (
                <div className="p-4 rounded-xl bg-[#F8FAFF] border-2 border-[#BFDBFE] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#1D4ED8]">
                        {lang === 'bn'
                          ? `${selectedMethod.labelBn || selectedMethod.name} পেমেন্ট নাম্বার`
                          : `${selectedMethod.name} Payment Number`}
                      </p>
                      <p className="text-xs text-[#475569]">{selectedMethod.accountType}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyNumber(selectedMethod.accountNumber)}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedNumber ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#FDE047]" />
                          <span>{lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{lang === 'bn' ? 'নাম্বার কপি' : 'Copy Number'}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xl sm:text-2xl font-mono-tabular font-extrabold text-[#081A4B] tracking-wide select-all">
                    {selectedMethod.accountNumber}
                  </p>
                  {(lang === 'bn' ? selectedMethod.instructionsBn : selectedMethod.instructionsEn) && (
                    <p className="text-xs text-[#334155] leading-relaxed">
                      {lang === 'bn'
                        ? selectedMethod.instructionsBn
                        : selectedMethod.instructionsEn || selectedMethod.instructionsBn}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  {lang === 'bn'
                    ? `${selectedMethod?.labelBn || selectedMethod?.name || 'পেমেন্ট'} ট্রানজেকশন আইডি (TrxID)`
                    : `${selectedMethod?.name || 'Payment'} Transaction ID (TrxID)`}
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={80}
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="যেমন: BKS9A82710"
                  className="w-full px-3 py-2.5 border border-[#C7D3E6] rounded-xl font-mono-tabular focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  {lang === 'bn'
                    ? 'যে নম্বর থেকে টাকা পাঠিয়েছেন (মোবাইল নম্বর)'
                    : 'Sender Mobile Number'}
                </label>
                <input
                  type="tel"
                  required
                  minLength={6}
                  maxLength={30}
                  value={payerPhone}
                  onChange={(e) => setPayerPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3 py-2.5 border border-[#C7D3E6] rounded-xl font-mono-tabular focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div className="text-xs text-[#1E3A8A] bg-[#EFF6FF] p-3.5 rounded-xl border border-[#BFDBFE] leading-relaxed">
                {lang === 'bn'
                  ? `পেমেন্ট সাবমিট করলে আপনার অনুরোধ সরাসরি এডমিন প্যানেলে চলে যাবে। এডমিন পেমেন্ট যাচাই করে অনুমোদন (Approve) করলেই আপনার ${selectedPlan.nameBn} প্যাকেজ ও ${selectedPlan.credits}টি যোগাযোগ আনলক সুবিধা অ্যাক্টিভ হয়ে যাবে।`
                  : `Submitting sends a verification request to our Admin Panel. Once an admin verifies and approves your ${selectedMethod?.name || 'payment'}, your ${selectedPlan.nameEn} package and ${selectedPlan.credits} contact unlocks will activate automatically.`}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting || !selectedMethod}
                  className="px-5 py-2.5 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? lang === 'bn'
                      ? 'পাঠানো হচ্ছে...'
                      : 'Submitting...'
                    : lang === 'bn'
                      ? 'পেমেন্ট অনুরোধ সাবমিট করুন'
                      : 'Submit Payment Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
});
