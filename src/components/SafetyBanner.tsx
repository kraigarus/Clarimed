import { useTranslation } from 'react-i18next';
import { ShieldIcon } from './Icons';

export function SafetyBanner() {
  const { t } = useTranslation();

  return (
    <aside
      aria-label={t('welcome.safetyHeading')}
      className="studio-card rounded-3xl p-4 sm:p-5"
    >
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1A74FB]/10 text-[#1A74FB]">
          <ShieldIcon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1A74FB]">
            {t('welcome.safetyHeading')}
          </p>
          <p className="mt-1 text-base leading-relaxed text-[#1F2937]">
            {t('safetyDisclaimer')}
          </p>
        </div>
      </div>
    </aside>
  );
}
