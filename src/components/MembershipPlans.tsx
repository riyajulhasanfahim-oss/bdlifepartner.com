import React, { memo, useState } from 'react';
import { Check, CreditCard, ShieldCheck, X } from 'lucide-react';
import { useMatrimony } from '../context/MatrimonyContext';
import { formatMoney, MEMBERSHIP_PLANS, type PlanDefinition } from '../data/bilingual';
import type { PaymentMethod } from '../types/matrimony';

interface MembershipPlansProps {
  compact?: boolean;
}

export const MembershipPlans = memo(function MembershipPlans({ compact = false }: MembershipPlansProps) {
  const { lang, user, account, signIn, submitMembershipUpgrade } = useMatrimony();
  const [tier, setTier] = useState<'standard' | 'assisted'>('standard');
  const [selectedPlan, setSelectedPlan] = useState<PlanDefinition | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bKash');
  const [transactionRef, setTransactionRef] = useState('');
  const [payerPhone, setPayerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const visiblePlans = MEMBERSHIP_PLANS.filter((p) => p.tier === tier);

  const handleOpenCheckout = (plan: PlanDefinition) => {
    if (!user) {
      void signIn();
      return;
    }
    setSelectedPlan(plan);
    setTransactionRef('');
    setPayerPhone('');
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setSubmitting(true);
    try {
      await submitMembershipUpgrade({
        planId: selectedPlan.id,
        paymentMethod,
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
              ? 'গ্রহণযোগ্য পেমেন্ট মাধ্যম: bKash · Nagad · ব্যাংক ট্রান্সফার · পূর্ব রামপুরা ঢাকা অফিসে নগদ · PayPal (প্রবাসীদের জন্য)'
              : 'Accepted Payment Methods: bKash · Nagad · Bank Transfer · Cash at East Rampura Dhaka Office · PayPal (International USD)'}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#A16207] shrink-0">
          <ShieldCheck className="w-4 h-4 text-[#CA8A04]" />
          {lang === 'bn' ? 'কোনো অটো-রিনিউয়াল নেই' : 'No Auto-Renewal Charges'}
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
                  {selectedPlan.durationDays} {lang === 'bn' ? 'দিন' : 'Days'}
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

            <form onSubmit={handleConfirmPayment} className="p-6 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'bn' ? 'পেমেন্ট মাধ্যম নির্বাচন করুন' : 'Select Payment Method'}
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2.5 border border-[#C7D3E6] rounded-lg bg-white"
                >
                  <option value="bKash">bKash Merchant (+880 1912-131377)</option>
                  <option value="Nagad">Nagad Merchant (+880 1912-131377)</option>
                  <option value="Bank Transfer">Bangladesh Bank Transfer (City / BRAC Bank)</option>
                  <option value="Dhaka Office Cash">Cash at Molla Tower, East Rampura, Dhaka</option>
                  <option value="PayPal">PayPal / International Card (USD)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'bn' ? 'ট্রানজেকশন আইডি / রেফারেন্স নম্বর' : 'Transaction ID / Reference'}
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={80}
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="e.g., BKS9482710 / PAYPAL-4410"
                  className="w-full px-3 py-2.5 border border-[#C7D3E6] rounded-lg font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'bn' ? 'প্রেরকের মোবাইল নম্বর বা ইমেইল' : 'Payer Mobile Number or Email'}
                </label>
                <input
                  type="text"
                  required
                  minLength={6}
                  maxLength={30}
                  value={payerPhone}
                  onChange={(e) => setPayerPhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  className="w-full px-3 py-2.5 border border-[#C7D3E6] rounded-lg font-mono-tabular"
                />
              </div>

              <p className="text-xs text-[#475569] bg-[#F6F8FC] p-3 rounded-lg border border-[#E8EEF7]">
                {lang === 'bn'
                  ? `নিশ্চিত করার সাথে সাথে আপনার অ্যাকাউন্টে ${selectedPlan.credits}টি অভিভাবক যোগাযোগ আনলক ক্রেডিট যুক্ত হবে এবং অর্ডারটি নিরাপদে সংরক্ষিত থাকবে।`
                  : `Upon submission, your order is recorded and ${selectedPlan.credits} guardian contact unlock credits are immediately credited to your account.`}
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="px-4 py-2 text-xs font-medium text-[#475569] cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                >
                  {submitting
                    ? lang === 'bn'
                      ? 'প্রক্রিয়াধীন...'
                      : 'Processing...'
                    : lang === 'bn'
                      ? 'পেমেন্ট নিশ্চিত ও প্ল্যান চালু করুন'
                      : 'Confirm & Activate Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
});
