import { useTranslation } from 'react-i18next';
import { InfoIcon } from './Icons';

export function InteractionNotice() {
  const { t } = useTranslation();

  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-3xl border border-[#F77E8E]/50 bg-white p-4 shadow-xs"
    >
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#F77E8E]/20 text-[#E72638]">
        <InfoIcon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm font-bold text-[#111827]">
          {t('interactionNoticeTitle')}
        </p>
        <p className="mt-0.5 text-sm leading-relaxed text-[#4B5563]">
          {t('interactionNoticeBody')}
        </p>
      </div>
    </div>
  );
}
