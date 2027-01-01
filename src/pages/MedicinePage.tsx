import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { findMedicineById } from '../../data/medicines';
import { recordRecentView } from '../db/clarimedDb';
import { SafetyBanner } from '../components/SafetyBanner';
import { InteractionNotice } from '../components/InteractionNotice';
import { ReviewBadge } from '../components/ReviewBadge';
import type { SupportedLocale } from '../types/medicine';

interface MedicinePageProps {
  locale: SupportedLocale;
}

export function MedicinePage({ locale }: MedicinePageProps) {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const medicine = id ? findMedicineById(id) : undefined;

  useEffect(() => {
    if (medicine) {
      void recordRecentView(medicine.id);
    }
  }, [medicine]);

  if (!medicine) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-lg font-bold text-slate-900">
          {t('medicine.notFoundPage')}
        </p>
        <Link
          to="/search"
          className="mt-4 inline-flex items-center rounded-lg bg-teal-900 px-4 py-2 text-base font-semibold text-white"
        >
          {t('medicine.backToSearch')}
        </Link>
      </main>
    );
  }

  const content = medicine.content[locale];

  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-6">
      <div>
        <Link
          to="/search"
          className="inline-flex items-center text-sm font-semibold text-teal-900 underline-offset-2 hover:underline"
        >
          ← {t('medicine.backToSearch')}
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-extrabold text-slate-950">
            {medicine.genericName}
          </h1>
          {medicine.isCombination && (
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-950">
              {t('combinationPillBadge')}
            </span>
          )}
        </div>
        <p className="mt-1 text-base text-slate-600">
          {t('search.brandsPrefix')} {medicine.commonBrandNames.join(', ')}
        </p>
      </div>

      {/* Prominent, zero-friction entry to urgent warnings */}
      <Link
        to={`/medicine/${medicine.id}/warnings`}
        className="flex w-full items-center justify-between rounded-xl border-2 border-red-800 bg-red-700 px-5 py-4 text-lg font-extrabold text-white hover:bg-red-800"
      >
        <span>{t('medicine.openWarningsCta')}</span>
        <span aria-hidden="true">→</span>
      </Link>

      {/* Clarity-first: Purpose & How to take appear immediately */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-bold text-slate-950">
          {t('medicine.purposeHeading')}
        </h2>
        <p className="mt-2 text-lg leading-relaxed text-slate-900">
          {content.purpose}
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-bold text-slate-950">
          {t('medicine.howToTakeHeading')}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-900">
          {content.howToTake.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-bold text-slate-950">
          {t('medicine.howItWorksHeading')}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-slate-900">
          {content.howItWorks}
        </p>
      </section>

      {/* Optional: shown only when clinically relevant to this medicine */}
      {content.foodAndMineralCautions &&
        content.foodAndMineralCautions.length > 0 && (
          <section className="rounded-xl border-2 border-sky-300 bg-sky-50 p-5">
            <h2 className="text-xl font-bold text-sky-950">
              {t('medicine.foodMineralHeading')}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-900">
              {content.foodAndMineralCautions.map((caution) => (
                <li key={caution}>{caution}</li>
              ))}
            </ul>
          </section>
        )}

      {/* Pharmacist-reviewed static fact-checks against viral online claims */}
      {content.mythFactChecks && content.mythFactChecks.length > 0 && (
        <section className="rounded-xl border border-slate-300 bg-white p-5">
          <h2 className="text-xl font-bold text-slate-950">
            {t('medicine.factCheckHeading')}
          </h2>
          <div className="mt-3 space-y-4">
            {content.mythFactChecks.map((item) => (
              <div
                key={item.claim}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4"
              >
                <p className="text-sm font-bold uppercase tracking-wide text-slate-600">
                  {t('medicine.claimLabel')}
                </p>
                <p className="mt-1 text-base font-medium text-slate-900">
                  {item.claim}
                </p>
                <p className="mt-3 text-sm font-bold uppercase tracking-wide text-teal-900">
                  {t('medicine.factLabel')}
                </p>
                <p className="mt-1 text-base leading-relaxed text-slate-900">
                  {item.fact}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <SafetyBanner />
      <InteractionNotice />
      <ReviewBadge medicine={medicine} />
    </main>
  );
}
