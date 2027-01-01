import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SafetyBanner } from '../components/SafetyBanner';
import { ArrowRightIcon, CheckCircleIcon } from '../components/Icons';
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
  const [checked, setChecked] = useState(false);
  const checkboxId = useId();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl items-center px-4 py-8">
      <div className="studio-card w-full overflow-hidden rounded-[2rem]">
        {/* Clean Bright Medical Header */}
        <div className="border-b border-[#F0F0F0] bg-white px-6 py-7 sm:px-8">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1A74FB] text-2xl font-black text-white shadow-sm">
              C+
            </span>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#111827] sm:text-3xl">
                {t('appName')}
              </h1>
              <p className="mt-0.5 text-base text-[#6B7280]">{t('tagline')}</p>
            </div>
          </div>
        </div>

        <div className="space-y-6 bg-[#FAFAFA] p-6 sm:p-8">
          {/* Interactive Language Cards */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              {t('welcome.heading')}
            </h2>
            <p className="mt-0.5 text-sm text-[#6B7280]">
              {t('welcome.subheading')}
            </p>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => void onChangeLocale('en')}
                aria-pressed={locale === 'en'}
                className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left transition-colors ${
                  locale === 'en'
                    ? 'border-[#1A74FB] bg-white text-[#111827] shadow-xs'
                    : 'border-[#E5E7EB] bg-white/70 text-[#4B5563] hover:bg-white'
                }`}
              >
                <div>
                  <span className="block text-base font-bold">English</span>
                  <span className="text-xs text-[#6B7280]">Plain clinical English</span>
                </div>
                {locale === 'en' && (
                  <CheckCircleIcon className="h-6 w-6 shrink-0 text-[#1A74FB]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => void onChangeLocale('fil')}
                aria-pressed={locale === 'fil'}
                className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left transition-colors ${
                  locale === 'fil'
                    ? 'border-[#1A74FB] bg-white text-[#111827] shadow-xs'
                    : 'border-[#E5E7EB] bg-white/70 text-[#4B5563] hover:bg-white'
                }`}
              >
                <div>
                  <span className="block text-base font-bold">Filipino / Taglish</span>
                  <span className="text-xs text-[#6B7280]">Pang-araw-araw na Filipino</span>
                </div>
                {locale === 'fil' && (
                  <CheckCircleIcon className="h-6 w-6 shrink-0 text-[#1A74FB]" />
                )}
              </button>
            </div>
          </section>

          <SafetyBanner />

          {/* Interactive Acknowledgment Checkbox */}
          <label
            htmlFor={checkboxId}
            className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-colors ${
              checked
                ? 'border-[#1A74FB] bg-white shadow-xs'
                : 'border-[#E5E7EB] bg-white/70 hover:bg-white'
            }`}
          >
            <input
              id={checkboxId}
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 rounded accent-[#1A74FB]"
              style={{ minHeight: '20px' }}
            />
            <span className="text-base font-semibold text-[#111827]">
              {t('welcome.acknowledgeCheckbox')}
            </span>
          </label>

          <p className="text-sm text-[#6B7280]">{t('welcome.privacyNote')}</p>

          <button
            type="button"
            disabled={!checked}
            onClick={() => void onAcceptDisclaimer()}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1A74FB] px-6 py-4 text-lg font-bold text-white shadow-sm transition-colors hover:bg-[#1562d6] disabled:cursor-not-allowed disabled:bg-[#C9C8C9] disabled:text-white"
          >
            <span>{t('welcome.continueButton')}</span>
            <ArrowRightIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </main>
  );
}
