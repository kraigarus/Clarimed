import { useTranslation } from 'react-i18next';

export function InteractionNotice() {
  const { t } = useTranslation();

  return (
    <div
      role="note"
      className="rounded-xl border border-amber-400 bg-amber-50 p-4 text-slate-900"
    >
      <p className="text-sm font-bold text-amber-950">
        {t('interactionNoticeTitle')}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-amber-950">
        {t('interactionNoticeBody')}
      </p>
    </div>
  );
}
