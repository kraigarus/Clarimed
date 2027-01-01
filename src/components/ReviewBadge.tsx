import { useTranslation } from 'react-i18next';
import { CheckCircleIcon, InfoIcon } from './Icons';
import type { MedicineRecord } from '../types/medicine';

interface ReviewBadgeProps {
  medicine: MedicineRecord;
}

export function ReviewBadge({ medicine }: ReviewBadgeProps) {
  const { t } = useTranslation();
  const isDraft = medicine.reviewStatus === 'draft';

  return (
    <section
      aria-label="Clinical review status"
      className="studio-card rounded-3xl p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wide ${
            isDraft
              ? 'bg-[#F77E8E]/20 text-[#b91c1c]'
              : 'bg-[#1A74FB]/15 text-[#1A74FB]'
          }`}
        >
          {isDraft ? (
            <InfoIcon className="h-3.5 w-3.5" />
          ) : (
            <CheckCircleIcon className="h-3.5 w-3.5" />
          )}
          {isDraft ? t('draftBannerTitle') : t('approvedBadge')}
        </span>
      </div>

      {isDraft && (
        <p className="mt-2.5 text-sm font-medium leading-relaxed text-[#4B5563]">
          {t('draftBannerBody')}
        </p>
      )}

      <dl className="mt-3.5 space-y-1.5 border-t border-[#F0F0F0] pt-3 text-sm text-[#374151]">
        <div>
          <dt className="inline font-semibold text-[#111827]">{t('reviewerLabel')}: </dt>
          <dd className="inline">
            {medicine.reviewer.name}
            {medicine.reviewer.credentials
              ? ` (${medicine.reviewer.credentials})`
              : ''}
          </dd>
        </div>
        <div>
          <dt className="inline font-semibold text-[#111827]">{t('reviewDateLabel')}: </dt>
          <dd className="inline">{medicine.lastReviewedDate}</dd>
        </div>
        <div>
          <dt className="font-semibold text-[#111827]">{t('sourcesLabel')}:</dt>
          <dd>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[#4B5563]">
              {medicine.sources.map((src) => (
                <li key={src}>{src}</li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </section>
  );
}
