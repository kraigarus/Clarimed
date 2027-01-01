import { useTranslation } from 'react-i18next';
import { SafetyBanner } from '../components/SafetyBanner';
import type { SupportedLocale } from '../types/medicine';

interface WelcomePageProps {
  locale: SupportedLocale;
  onChangeLocale: (locale: SupportedLocale) => Promise<void>;
  onAcceptDisclaimer: () => Promise<void>;
}

export function WelcomePage({
  locale,
  onChangeLocale,
  onAcceptDisclaimer,
}: WelcomePageProps) {
  const { t } = useTranslation();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-900 text-2xl font-extrabold text-white"
          >
            +
          </span>
          <div>
            <h1 className="text-2xl font-extrabold text-teal-950">
              {t('appName')}
            </h1>
            <p className="text-base text-slate-700">{t('tagline')}</p>
          </div>
        </div>

        <section className="mt-7">
          <h2 className="text-lg font-bold text-slate-900">
            {t('welcome.heading')}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {t('welcome.subheading')}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void onChangeLocale('en')}
              aria-pressed={locale === 'en'}
              className={`rounded-xl border-2 px-4 py-3 text-base font-bold ${
                locale === 'en'
                  ? 'border-teal-900 bg-teal-900 text-white'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => void onChangeLocale('fil')}
              aria-pressed={locale === 'fil'}
              className={`rounded-xl border-2 px-4 py-3 text-base font-bold ${
                locale === 'fil'
                  ? 'border-teal-900 bg-teal-900 text-white'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              Filipino / Taglish
            </button>
          </div>
        </section>

        <div className="mt-6">
          <SafetyBanner />
        </div>

        <p className="mt-4 text-sm text-slate-600">{t('welcome.privacyNote')}</p>

        <button
          type="button"
          onClick={() => void onAcceptDisclaimer()}
          className="mt-6 w-full rounded-xl bg-teal-900 px-5 py-3.5 text-lg font-bold text-white hover:bg-teal-950"
        >
          {t('welcome.continueButton')}
        </button>
      </div>
    </main>
  );
}
