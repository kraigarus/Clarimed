import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { findMedicineById, searchMedicines } from '../../data/medicines';
import { db } from '../db/clarimedDb';
import { InteractionNotice } from '../components/InteractionNotice';
import type { MedicineRecord } from '../types/medicine';

export function SearchPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const searchInputId = useId();

  const results = searchMedicines(query);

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
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {t('search.heading')}
        </h1>

        <search className="mt-3">
          <label htmlFor={searchInputId} className="sr-only">
            {t('search.label')}
          </label>
          <div className="flex gap-2">
            <input
              id={searchInputId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search.placeholder')}
              autoComplete="off"
              className="w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-teal-800"
            />
            {query.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                {t('search.clearSearch')}
              </button>
            )}
          </div>
        </search>
      </div>

      <InteractionNotice />

      {query.trim().length === 0 && recentRecords && recentRecords.length > 0 && (
        <section aria-labelledby="recent-heading">
          <h2
            id="recent-heading"
            className="text-sm font-bold uppercase tracking-wide text-slate-600"
          >
            {t('search.recentHeading')}
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {recentRecords.map((med) => (
              <Link
                key={med.id}
                to={`/medicine/${med.id}`}
                className="inline-flex items-center rounded-lg border border-teal-800 bg-teal-50 px-3.5 py-2 text-sm font-semibold text-teal-950 hover:bg-teal-100"
              >
                {med.genericName}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="results-heading">
        <h2
          id="results-heading"
          className="text-sm font-bold uppercase tracking-wide text-slate-600"
        >
          {t('search.availableHeading')}
        </h2>

        {results.length === 0 ? (
          <div
            role="status"
            className="mt-3 rounded-xl border-2 border-slate-300 bg-white p-5 text-slate-900"
          >
            <p className="text-lg font-bold text-slate-900">
              {t('search.notFoundTitle')}
            </p>
            <p className="mt-2 text-base leading-relaxed text-slate-700">
              {t('search.notFoundBody', { query: query.trim() })}
            </p>
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {results.map((med) => (
              <li
                key={med.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      to={`/medicine/${med.id}`}
                      className="text-xl font-bold text-teal-900 underline-offset-2 hover:underline"
                    >
                      {med.genericName}
                    </Link>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {t('search.brandsPrefix')} {med.commonBrandNames.join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {med.isCombination && (
                      <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-950">
                        {t('combinationPillBadge')}
                      </span>
                    )}
                    {med.reviewStatus === 'draft' && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950">
                        DRAFT
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/medicine/${med.id}`}
                    className="inline-flex items-center justify-center rounded-lg bg-teal-900 px-4 py-2 text-sm font-bold text-white hover:bg-teal-950"
                  >
                    {med.genericName}
                  </Link>
                  <Link
                    to={`/medicine/${med.id}/warnings`}
                    className="inline-flex items-center justify-center rounded-lg border-2 border-red-700 bg-red-50 px-4 py-2 text-sm font-bold text-red-900 hover:bg-red-100"
                  >
                    {t('search.viewWarningsQuick')}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
