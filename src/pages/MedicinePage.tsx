import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { findMedicineById } from '../../data/medicines';
import { recordRecentView } from '../db/clarimedDb';
import { SafetyBanner } from '../components/SafetyBanner';
import { InteractionNotice } from '../components/InteractionNotice';
import { ReviewBadge } from '../components/ReviewBadge';
import { BodyViewport } from '../components/BodyViewport';
import { ProfileSafetyCallouts } from '../components/ProfileSafetyCallouts';
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ChevronDownIcon,
} from '../components/Icons';
import type { BodyProfile, SupportedLocale } from '../types/medicine';

interface MedicinePageProps {
  locale: SupportedLocale;
  profile: BodyProfile;
  onChangeProfile: (next: BodyProfile) => void;
}

export function MedicinePage({
  locale,
  profile,
  onChangeProfile,
}: MedicinePageProps) {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const medicine = id ? findMedicineById(id) : undefined;

  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [openFacts, setOpenFacts] = useState<Record<number, boolean>>({ 0: true });

  useEffect(() => {
    setCheckedSteps({});
    setOpenFacts({ 0: true });
    if (medicine) {
      void recordRecentView(medicine.id);
    }
  }, [medicine]);

  if (!medicine) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <p className="text-lg font-bold text-[#111827]">
          {t('medicine.notFoundPage')}
        </p>
        <Link
          to="/search"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1A74FB] px-5 py-2.5 text-base font-semibold text-white"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>{t('medicine.backToSearch')}</span>
        </Link>
      </main>
    );
  }

  const content = medicine.content[locale];
  const doneCount = Object.values(checkedSteps).filter(Boolean).length;

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleFact = (idx: number) => {
    setOpenFacts((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-4 sm:py-5">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(440px,46%)_1fr]">
        {/* LEFT: Full-Height Sticky 3D Medical Anatomy Stage */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <BodyViewport
            medicine={medicine}
            locale={locale}
            profile={profile}
            onChangeProfile={onChangeProfile}
          />
        </div>

        {/* RIGHT: Clean White Bento Medicine Guide */}
        <div className="space-y-5">
          {/* Medicine Header Card */}
          <section className="studio-card rounded-[2rem] p-5 sm:p-6">
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A74FB] hover:underline"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>{t('medicine.backToSearch')}</span>
            </Link>

            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              <h1 className="text-3xl font-black tracking-tight text-[#111827]">
                {medicine.genericName}
              </h1>
              {medicine.isCombination && (
                <span className="rounded-full bg-[#1A74FB]/10 px-3 py-1 text-xs font-bold text-[#1A74FB]">
                  {t('combinationPillBadge')}
                </span>
              )}
            </div>

            <p className="mt-1 text-sm font-medium text-[#6B7280]">
              {medicine.drugClass}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[#A0A0A0]">
                {t('search.brandsPrefix')}
              </span>
              {medicine.commonBrandNames.map((brand) => (
                <span
                  key={brand}
                  className="rounded-full bg-[#F0F0F0] px-3 py-0.5 text-xs font-semibold text-[#374151]"
                >
                  {brand}
                </span>
              ))}
            </div>

            {/* Quick-Jump Pills */}
            <nav
              aria-label="Page sections"
              className="mt-4 flex flex-wrap gap-2 border-t border-[#F0F0F0] pt-4"
            >
              <a
                href="#purpose"
                className="rounded-full bg-[#F0F0F0] px-3.5 py-1.5 text-xs font-bold text-[#374151] hover:bg-[#1A74FB] hover:text-white"
              >
                {t('medicine.navPurpose')}
              </a>
              <a
                href="#how-to-take"
                className="rounded-full bg-[#F0F0F0] px-3.5 py-1.5 text-xs font-bold text-[#374151] hover:bg-[#1A74FB] hover:text-white"
              >
                {t('medicine.navHowToTake')}
              </a>
              {content.foodAndMineralCautions && content.foodAndMineralCautions.length > 0 && (
                <a
                  href="#cautions"
                  className="rounded-full bg-[#F0F0F0] px-3.5 py-1.5 text-xs font-bold text-[#374151] hover:bg-[#1A74FB] hover:text-white"
                >
                  {t('medicine.navCautions')}
                </a>
              )}
              {content.mythFactChecks && content.mythFactChecks.length > 0 && (
                <a
                  href="#fact-check"
                  className="rounded-full bg-[#F0F0F0] px-3.5 py-1.5 text-xs font-bold text-[#374151] hover:bg-[#1A74FB] hover:text-white"
                >
                  {t('medicine.navFactCheck')}
                </a>
              )}
            </nav>
          </section>

          {/* Unmistakable Alizarin Crimson Urgent Warnings CTA */}
          <Link
            to={`/medicine/${medicine.id}/warnings`}
            className="flex w-full items-center justify-between gap-4 rounded-3xl bg-[#E72638] px-6 py-4 text-white shadow-md transition-colors hover:bg-[#c81e2e]"
          >
            <div className="flex items-start gap-3">
              <AlertTriangleIcon className="mt-0.5 h-6 w-6 shrink-0 text-white" />
              <div>
                <span className="block text-lg font-extrabold leading-snug">
                  {t('medicine.openWarningsCta')}
                </span>
                <span className="block text-sm text-white/90">
                  {t('medicine.openWarningsSub')}
                </span>
              </div>
            </div>
            <ArrowRightIcon className="h-6 w-6 shrink-0" />
          </Link>

          {/* Pharmacist-Reviewed Questions to Ask Your Doctor (based on optional profile) */}
          <ProfileSafetyCallouts
            medicine={medicine}
            profile={profile}
            locale={locale}
          />

          {/* Purpose & How It Works */}
          <section
            id="purpose"
            className="studio-card scroll-mt-24 rounded-3xl p-5 sm:p-6"
          >
            <h2 className="text-xl font-extrabold text-[#111827]">
              {t('medicine.purposeHeading')}
            </h2>
            <p className="mt-2 text-lg leading-relaxed text-[#1F2937]">
              {content.purpose}
            </p>

            <div className="mt-4 rounded-2xl bg-[#F0F0F0]/75 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A74FB]">
                {t('medicine.howItWorksHeading')}
              </h3>
              <p className="mt-1 text-base leading-relaxed text-[#374151]">
                {content.howItWorks}
              </p>
            </div>
          </section>

          {/* Interactive How-to-Take Checklist */}
          <section
            id="how-to-take"
            className="studio-card scroll-mt-24 rounded-3xl p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-extrabold text-[#111827]">
                {t('medicine.howToTakeHeading')}
              </h2>
              <span className="rounded-full bg-[#1A74FB]/10 px-3 py-1 text-xs font-bold text-[#1A74FB]">
                {t('medicine.howToTakeHint', {
                  done: doneCount,
                  total: content.howToTake.length,
                })}
              </span>
            </div>

            <ul className="mt-3.5 space-y-2.5">
              {content.howToTake.map((step, idx) => {
                const isDone = Boolean(checkedSteps[idx]);
                return (
                  <li key={step}>
                    <button
                      type="button"
                      onClick={() => toggleStep(idx)}
                      aria-pressed={isDone}
                      className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                        isDone
                          ? 'border-[#1A74FB] bg-[#1A74FB]/5 text-[#111827]'
                          : 'border-[#E5E7EB] bg-[#FAFAFA] text-[#1F2937] hover:bg-white'
                      }`}
                    >
                      <CheckCircleIcon
                        className={`mt-0.5 h-5 w-5 shrink-0 ${
                          isDone ? 'text-[#1A74FB]' : 'text-[#C9C8C9]'
                        }`}
                      />
                      <span className="text-base leading-relaxed">{step}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Optional Food & Mineral Cautions */}
          {content.foodAndMineralCautions &&
            content.foodAndMineralCautions.length > 0 && (
              <section
                id="cautions"
                className="studio-card scroll-mt-24 rounded-3xl border-l-4 border-l-[#1A74FB] p-5 sm:p-6"
              >
                <h2 className="text-xl font-extrabold text-[#111827]">
                  {t('medicine.foodMineralHeading')}
                </h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-[#374151]">
                  {content.foodAndMineralCautions.map((caution) => (
                    <li key={caution}>{caution}</li>
                  ))}
                </ul>
              </section>
            )}

          {/* Interactive Myths & Online Fact-Check */}
          {content.mythFactChecks && content.mythFactChecks.length > 0 && (
            <section
              id="fact-check"
              className="studio-card scroll-mt-24 rounded-3xl p-5 sm:p-6"
            >
              <h2 className="text-xl font-extrabold text-[#111827]">
                {t('medicine.factCheckHeading')}
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                {t('medicine.factCheckSub')}
              </p>

              <div className="mt-4 space-y-3">
                {content.mythFactChecks.map((item, idx) => {
                  const isOpen = Boolean(openFacts[idx]);
                  return (
                    <div
                      key={item.claim}
                      className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFact(idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-start justify-between gap-3 p-4 text-left transition-colors hover:bg-white"
                      >
                        <div>
                          <span className="inline-block rounded-full bg-[#F0F0F0] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-[#6B7280]">
                            {t('medicine.claimLabel')}
                          </span>
                          <p className="mt-1.5 text-base font-semibold text-[#111827]">
                            {item.claim}
                          </p>
                        </div>
                        <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#1A74FB]">
                          <span>{isOpen ? t('medicine.hideFact') : t('medicine.showFact')}</span>
                          <ChevronDownIcon
                            className={`h-4 w-4 transition-transform duration-150 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-[#1A74FB]/20 bg-[#1A74FB]/5 p-4">
                          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#1A74FB]">
                            <CheckCircleIcon className="h-4 w-4" />
                            {t('medicine.factLabel')}
                          </span>
                          <p className="mt-1.5 text-base leading-relaxed text-[#111827]">
                            {item.fact}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <SafetyBanner />
          <InteractionNotice />
          <ReviewBadge medicine={medicine} />
        </div>
      </div>
    </main>
  );
}
