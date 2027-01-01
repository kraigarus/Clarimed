import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { findMedicineById, MEDICINES, searchMedicines } from '../../data/medicines';
import { db } from '../db/clarimedDb';
import { InteractionNotice } from '../components/InteractionNotice';
import { BodyViewport } from '../components/BodyViewport';
import { AlertTriangleIcon, ArrowRightIcon, PillIcon, SearchIcon } from '../components/Icons';
import type { BodyProfile, MedicineRecord, SupportedLocale } from '../types/medicine';

type FilterType = 'all' | 'single' | 'combo';

interface SearchPageProps {
  locale: SupportedLocale;
  profile: BodyProfile;
  onChangeProfile: (next: BodyProfile) => void;
}

export function SearchPage({ locale, profile, onChangeProfile }: SearchPageProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [previewId, setPreviewId] = useState<string>(MEDICINES[0]?.id ?? 'amlodipine');
  const searchInputId = useId();

  const results = searchMedicines(query).filter((med) => {
    if (filter === 'single') return !med.isCombination;
    if (filter === 'combo') return med.isCombination;
    return true;
  });

  const activePreview =
    results.find((m) => m.id === previewId) ?? results[0] ?? MEDICINES[0];

  const recentRecords = useLiveQuery(async () => {
    const views = await db.recentViews
      .orderBy('viewedAt')
      .reverse()
      .limit(3)
      .toArray();
    return views
      .map((v) => findMedicineById(v.medicineId))
      .filter((m): m is MedicineRecord => Boolean(m));
  }, []);

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-4 sm:py-5">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(440px,46%)_1fr]">
        {/* LEFT HERO STAGE: Full-Height 3D Medical Anatomy Stage */}
        <div className="order-2 lg:order-1 lg:sticky lg:top-20 lg:self-start">
          <BodyViewport
            medicine={activePreview}
            locale={locale}
            profile={profile}
            onChangeProfile={onChangeProfile}
          />
        </div>

        {/* RIGHT BENTO: Search, Filters & Medicine Cards */}
        <div className="order-1 space-y-5 lg:order-2">
          <section className="studio-card rounded-[2rem] p-5 sm:p-6">
            <h1 className="text-3xl font-black tracking-tight text-[#111827]">
              {t('search.heading')}
            </h1>
            <p className="mt-1 text-base text-[#6B7280]">
              {t('search.subheading')}
            </p>

            {/* Pill Search Bar */}
            <search className="mt-4">
              <label htmlFor={searchInputId} className="sr-only">
                {t('search.label')}
              </label>
              <div className="relative flex items-center gap-2">
                <SearchIcon className="pointer-events-none absolute left-4 h-5 w-5 text-[#A0A0A0]" />
                <input
                  id={searchInputId}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('search.placeholder')}
                  autoComplete="off"
                  className="w-full rounded-full border border-[#C9C8C9]/70 bg-[#F0F0F0]/70 py-3 pl-11 pr-4 text-base text-[#111827] placeholder:text-[#6B7280] transition-colors focus:border-[#1A74FB] focus:bg-white"
                />
                {query.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="shrink-0 rounded-full border border-[#C9C8C9] bg-white px-4 py-3 text-sm font-semibold text-[#374151] hover:bg-[#F0F0F0]"
                  >
                    {t('search.clearSearch')}
                  </button>
                )}
              </div>
            </search>

            {/* Filter Chips */}
            <div
              role="group"
              aria-label="Filter medicines"
              className="mt-4 flex flex-wrap gap-2"
            >
              {(
                [
                  { id: 'all', label: t('search.filterAll', { count: MEDICINES.length }) },
                  { id: 'single', label: t('search.filterSingle') },
                  { id: 'combo', label: t('search.filterCombo') },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  aria-pressed={filter === chip.id}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                    filter === chip.id
                      ? 'bg-[#1A74FB] text-white shadow-xs'
                      : 'bg-[#F0F0F0] text-[#4B5563] hover:bg-[#e5e5e5]'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </section>

          <InteractionNotice />

          {query.trim().length === 0 && recentRecords && recentRecords.length > 0 && (
            <section aria-labelledby="recent-heading">
              <h2
                id="recent-heading"
                className="flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-[#6B7280]"
              >
                <span className="h-2 w-2 rounded-full bg-[#1A74FB]" />
                {t('search.recentHeading')}
              </h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {recentRecords.map((med) => (
                  <Link
                    key={med.id}
                    to={`/medicine/${med.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#111827] shadow-xs ring-1 ring-[#C9C8C9]/60 hover:text-[#1A74FB] hover:ring-[#1A74FB]"
                  >
                    <PillIcon className="h-4 w-4 text-[#1A74FB]" />
                    <span>{med.genericName}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Medicine Bento Cards */}
          <section aria-labelledby="results-heading">
            <h2
              id="results-heading"
              className="flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-[#6B7280]"
            >
              <span className="h-2 w-2 rounded-full bg-[#1A74FB]" />
              {t('search.availableHeading')}
            </h2>

            {results.length === 0 ? (
              <div
                role="status"
                className="studio-card mt-3 rounded-3xl p-8 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0F0F0] text-[#6B7280]">
                  <SearchIcon className="h-6 w-6" />
                </div>
                <p className="mt-3 text-lg font-bold text-[#111827]">
                  {t('search.notFoundTitle')}
                </p>
                <p className="mt-1.5 text-base leading-relaxed text-[#6B7280]">
                  {t('search.notFoundBody', { query: query.trim() || filter })}
                </p>
              </div>
            ) : (
              <ul className="mt-3 space-y-3.5">
                {results.map((med) => {
                  const isSelected = activePreview?.id === med.id;
                  return (
                    <li
                      key={med.id}
                      onMouseEnter={() => setPreviewId(med.id)}
                      onFocus={() => setPreviewId(med.id)}
                      className={`studio-card rounded-3xl p-5 transition-all ${
                        isSelected
                          ? 'ring-2 ring-[#1A74FB]'
                          : 'hover:ring-1 hover:ring-[#C9C8C9]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={`/medicine/${med.id}`}
                              className="text-xl font-extrabold text-[#111827] no-underline hover:text-[#1A74FB]"
                            >
                              {med.genericName}
                            </Link>
                            {med.isCombination && (
                              <span className="rounded-full bg-[#1A74FB]/10 px-2.5 py-0.5 text-xs font-bold text-[#1A74FB]">
                                {t('combinationPillBadge')}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-sm text-[#6B7280]">
                            {med.drugClass}
                          </p>
                        </div>

                        {med.reviewStatus === 'draft' && (
                          <span className="rounded-full bg-[#F77E8E]/20 px-2.5 py-0.5 text-xs font-bold text-[#E72638]">
                            DRAFT
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#A0A0A0]">
                          {t('search.brandsPrefix')}
                        </span>
                        {med.commonBrandNames.map((brand) => (
                          <span
                            key={brand}
                            className="rounded-full bg-[#F0F0F0] px-2.5 py-0.5 text-xs font-medium text-[#374151]"
                          >
                            {brand}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <Link
                          to={`/medicine/${med.id}`}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1A74FB] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1562d6]"
                        >
                          <span>{t('search.readGuide')}</span>
                          <ArrowRightIcon className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/medicine/${med.id}/warnings`}
                          className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#E72638] bg-[#E72638]/5 px-4 py-2.5 text-sm font-bold text-[#E72638] transition-colors hover:bg-[#E72638] hover:text-white"
                        >
                          <AlertTriangleIcon className="h-4 w-4" />
                          <span>{t('search.viewWarningsQuick')}</span>
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
