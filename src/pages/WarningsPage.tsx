import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { findMedicineById } from '../../data/medicines';
import { SafetyBanner } from '../components/SafetyBanner';
import { ReviewBadge } from '../components/ReviewBadge';
import { BodyViewport } from '../components/BodyViewport';
import { ProfileSafetyCallouts } from '../components/ProfileSafetyCallouts';
import { AlertTriangleIcon, ArrowLeftIcon, CheckCircleIcon } from '../components/Icons';
import type { BodyProfile, SupportedLocale } from '../types/medicine';

interface WarningsPageProps {
  locale: SupportedLocale;
  profile: BodyProfile;
  onChangeProfile: (next: BodyProfile) => void;
}

type WarningFilter = 'all' | 'urgent' | 'doctor' | 'common';
type SelfCheckAnswer = null | 'yes' | 'no';

export function WarningsPage({
  locale,
  profile,
  onChangeProfile,
}: WarningsPageProps) {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const [filter, setFilter] = useState<WarningFilter>('all');
  const [selfCheck, setSelfCheck] = useState<SelfCheckAnswer>(null);

  const medicine = id ? findMedicineById(id) : undefined;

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

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-4 sm:py-5">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(440px,46%)_1fr]">
        {/* LEFT: Full-Height Sticky 3D Medical Anatomy Stage */}
        <div className="order-2 lg:order-1 lg:sticky lg:top-20 lg:self-start">
          <BodyViewport
            medicine={medicine}
            locale={locale}
            profile={profile}
            onChangeProfile={onChangeProfile}
            mode="warnings"
          />
        </div>

        {/* RIGHT: Crystal-Clear Warnings & Self-Check */}
        <div className="order-1 space-y-5 lg:order-2">
          <section className="studio-card rounded-[2rem] p-5 sm:p-6">
            <Link
              to={`/medicine/${medicine.id}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A74FB] hover:underline"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>{t('warnings.backToMedicine', { name: medicine.genericName })}</span>
            </Link>

            <h1 className="mt-2 text-3xl font-black tracking-tight text-[#111827]">
              {medicine.genericName} — {t('warnings.heading')}
            </h1>

            {/* Filter Pills */}
            <div
              role="group"
              aria-label="Filter warning sections"
              className="mt-4 flex flex-wrap gap-2"
            >
              {(
                [
                  { id: 'all', label: t('warnings.filterAll') },
                  { id: 'urgent', label: t('warnings.filterUrgent') },
                  { id: 'doctor', label: t('warnings.filterDoctor') },
                  { id: 'common', label: t('warnings.filterCommon') },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  aria-pressed={filter === tab.id}
                  className={`rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${
                    filter === tab.id
                      ? tab.id === 'urgent'
                        ? 'bg-[#E72638] text-white shadow-xs'
                        : 'bg-[#1A74FB] text-white shadow-xs'
                      : 'bg-[#F0F0F0] text-[#4B5563] hover:bg-[#e5e5e5]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </section>

          {/* Urgent Emergency Care — Alizarin Crimson */}
          {(filter === 'all' || filter === 'urgent') && (
            <section
              aria-labelledby="urgent-heading"
              className="overflow-hidden rounded-3xl border-2 border-[#E72638] bg-white shadow-sm"
            >
              <div className="flex items-center gap-2.5 bg-[#E72638] px-5 py-4 text-white">
                <AlertTriangleIcon className="h-6 w-6 shrink-0" />
                <h2 id="urgent-heading" className="text-xl font-extrabold">
                  {t('warnings.urgentHeading')}
                </h2>
              </div>
              <div className="bg-[#E72638]/5 p-5">
                <p className="text-base font-semibold text-[#991b1b]">
                  {t('warnings.urgentSubheading')}
                </p>
                <ul className="mt-3 list-disc space-y-2.5 pl-5 text-lg font-medium leading-relaxed text-[#111827]">
                  {content.urgentWarnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Quick Safety Self-Check */}
          <section className="studio-card rounded-3xl p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#A0A0A0]">
              {t('warnings.selfCheckTitle')}
            </p>
            <p className="mt-1 text-base font-bold text-[#111827]">
              {t('warnings.selfCheckQuestion')}
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setSelfCheck('yes')}
                aria-pressed={selfCheck === 'yes'}
                className={`rounded-full border-2 px-4 py-2.5 text-sm font-bold transition-colors ${
                  selfCheck === 'yes'
                    ? 'border-[#E72638] bg-[#E72638] text-white'
                    : 'border-[#F77E8E] bg-[#E72638]/5 text-[#E72638] hover:bg-[#E72638]/10'
                }`}
              >
                {t('warnings.selfCheckYes')}
              </button>
              <button
                type="button"
                onClick={() => setSelfCheck('no')}
                aria-pressed={selfCheck === 'no'}
                className={`rounded-full border-2 px-4 py-2.5 text-sm font-bold transition-colors ${
                  selfCheck === 'no'
                    ? 'border-[#1A74FB] bg-[#1A74FB] text-white'
                    : 'border-[#C9C8C9] bg-[#F0F0F0] text-[#374151] hover:bg-white'
                }`}
              >
                {t('warnings.selfCheckNo')}
              </button>
            </div>

            {selfCheck === 'yes' && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2.5 rounded-2xl border-2 border-[#E72638] bg-[#E72638]/10 p-4 text-base font-bold text-[#991b1b]"
              >
                <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#E72638]" />
                <span>{t('warnings.selfCheckYesResponse')}</span>
              </div>
            )}

            {selfCheck === 'no' && (
              <div
                role="status"
                className="mt-3 flex items-start gap-2.5 rounded-2xl border border-[#1A74FB]/30 bg-[#1A74FB]/5 p-4 text-sm font-medium text-[#111827]"
              >
                <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#1A74FB]" />
                <span>{t('warnings.selfCheckNoResponse')}</span>
              </div>
            )}
          </section>

          {/* When to Call Doctor */}
          {(filter === 'all' || filter === 'doctor') && (
            <section
              aria-labelledby="call-doctor-heading"
              className="studio-card rounded-3xl border-l-4 border-l-[#F77E8E] p-5"
            >
              <h2
                id="call-doctor-heading"
                className="text-xl font-extrabold text-[#111827]"
              >
                {t('warnings.callDoctorHeading')}
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-[#374151]">
                {content.whenToSeeDoctor.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Common Side Effects */}
          {(filter === 'all' || filter === 'common') && (
            <section
              aria-labelledby="common-effects-heading"
              className="studio-card rounded-3xl p-5"
            >
              <h2
                id="common-effects-heading"
                className="text-xl font-extrabold text-[#111827]"
              >
                {t('warnings.commonHeading')}
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                {t('warnings.commonSubheading')}
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-[#374151]">
                {content.commonSideEffects.map((effect) => (
                  <li key={effect}>{effect}</li>
                ))}
              </ul>
            </section>
          )}

          <ProfileSafetyCallouts
            medicine={medicine}
            profile={profile}
            locale={locale}
          />

          <SafetyBanner />
          <ReviewBadge medicine={medicine} />
        </div>
      </div>
    </main>
  );
}
