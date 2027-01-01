import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { findMedicineById } from '../../data/medicines';
import { SafetyBanner } from '../components/SafetyBanner';
import { ReviewBadge } from '../components/ReviewBadge';
import type { SupportedLocale } from '../types/medicine';

interface WarningsPageProps {
  locale: SupportedLocale;
}

export function WarningsPage({ locale }: WarningsPageProps) {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const medicine = id ? findMedicineById(id) : undefined;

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
          to={`/medicine/${medicine.id}`}
          className="inline-flex items-center text-sm font-semibold text-teal-900 underline-offset-2 hover:underline"
        >
          ← {t('warnings.backToMedicine', { name: medicine.genericName })}
        </Link>

        <h1 className="mt-2 text-3xl font-extrabold text-slate-950">
          {medicine.genericName} — {t('warnings.heading')}
        </h1>
      </div>

      {/* Urgent Emergency Care — unmistakable red alert at the very top */}
      <section
        aria-labelledby="urgent-heading"
        className="rounded-2xl border-4 border-red-800 bg-red-50 p-5"
      >
        <h2
          id="urgent-heading"
          className="text-2xl font-extrabold text-red-900"
        >
          {t('warnings.urgentHeading')}
        </h2>
        <p className="mt-2 text-base font-semibold text-red-950">
          {t('warnings.urgentSubheading')}
        </p>
        <ul className="mt-3 list-disc space-y-2.5 pl-5 text-lg font-medium leading-relaxed text-red-950">
          {content.urgentWarnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      </section>

      {/* When to Call Doctor */}
      <section
        aria-labelledby="call-doctor-heading"
        className="rounded-xl border-2 border-amber-500 bg-amber-50 p-5"
      >
        <h2
          id="call-doctor-heading"
          className="text-xl font-bold text-amber-950"
        >
          {t('warnings.callDoctorHeading')}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-900">
          {content.whenToSeeDoctor.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Common Side Effects */}
      <section
        aria-labelledby="common-effects-heading"
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        <h2
          id="common-effects-heading"
          className="text-xl font-bold text-slate-950"
        >
          {t('warnings.commonHeading')}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {t('warnings.commonSubheading')}
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-900">
          {content.commonSideEffects.map((effect) => (
            <li key={effect}>{effect}</li>
          ))}
        </ul>
      </section>

      <SafetyBanner />
      <ReviewBadge medicine={medicine} />
    </main>
  );
}
