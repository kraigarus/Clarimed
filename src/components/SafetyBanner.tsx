import { useTranslation } from 'react-i18next';

export function SafetyBanner() {
  const { t } = useTranslation();

  return (
    <aside
      aria-label={t('welcome.safetyHeading')}
      className="rounded-xl border-2 border-teal-800 bg-teal-50 p-4 text-slate-900"
    >
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-900">
        {t('welcome.safetyHeading')}
      </p>
      <p className="mt-1 text-base leading-relaxed text-slate-900">
        {t('safetyDisclaimer')}
      </p>
    </aside>
  );
}
