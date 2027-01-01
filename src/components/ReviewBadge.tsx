import { useTranslation } from 'react-i18next';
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
      className={`rounded-xl border-2 p-4 ${
        isDraft
          ? 'border-amber-600 bg-amber-50 text-amber-950'
          : 'border-emerald-700 bg-emerald-50 text-emerald-950'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
            isDraft
              ? 'bg-amber-700 text-white'
              : 'bg-emerald-700 text-white'
          }`}
        >
          {isDraft ? t('draftBannerTitle') : t('approvedBadge')}
        </span>
      </div>

      {isDraft && (
        <p className="mt-2 text-sm font-medium leading-relaxed">
          {t('draftBannerBody')}
        </p>
      )}

      <dl className="mt-3 space-y-1 text-sm">
        <div>
          <dt className="inline font-semibold">{t('reviewerLabel')}: </dt>
          <dd className="inline">
            {medicine.reviewer.name}
            {medicine.reviewer.credentials
              ? ` (${medicine.reviewer.credentials})`
              : ''}
          </dd>
        </div>
        <div>
          <dt className="inline font-semibold">{t('reviewDateLabel')}: </dt>
          <dd className="inline">{medicine.lastReviewedDate}</dd>
        </div>
        <div>
          <dt className="font-semibold">{t('sourcesLabel')}:</dt>
          <dd>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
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
