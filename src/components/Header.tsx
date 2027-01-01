import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { SupportedLocale } from '../types/medicine';

interface HeaderProps {
  locale: SupportedLocale;
  onChangeLocale: (locale: SupportedLocale) => Promise<void>;
  onClearAllData: () => Promise<void>;
  showClearData?: boolean;
}

export function Header({
  locale,
  onChangeLocale,
  onClearAllData,
  showClearData = true,
}: HeaderProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openConfirm = () => {
    dialogRef.current?.showModal();
  };

  const closeConfirm = () => {
    dialogRef.current?.close();
  };

  const handleConfirmClear = async () => {
    closeConfirm();
    await onClearAllData();
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          to="/search"
          className="flex items-center gap-2 text-xl font-bold text-teal-900 no-underline"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-900 text-lg font-extrabold text-white"
          >
            +
          </span>
          <span>{t('appName')}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={t('header.languageLabel')}
            className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5"
          >
            <button
              type="button"
              onClick={() => void onChangeLocale('en')}
              aria-pressed={locale === 'en'}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold ${
                locale === 'en'
                  ? 'bg-teal-900 text-white'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => void onChangeLocale('fil')}
              aria-pressed={locale === 'fil'}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold ${
                locale === 'fil'
                  ? 'bg-teal-900 text-white'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              Filipino
            </button>
          </div>

          {showClearData && (
            <button
              type="button"
              onClick={openConfirm}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {t('header.clearData')}
            </button>
          )}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="clear-data-title"
        className="mx-auto my-auto w-[min(92vw,28rem)] rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl"
      >
        <h2 id="clear-data-title" className="text-lg font-bold text-slate-900">
          {t('header.clearDataTitle')}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-slate-700">
          {t('header.clearDataBody')}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={closeConfirm}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-semibold text-slate-800 hover:bg-slate-100"
          >
            {t('header.cancel')}
          </button>
          <button
            type="button"
            onClick={() => void handleConfirmClear()}
            className="rounded-lg bg-red-700 px-4 py-2 text-base font-semibold text-white hover:bg-red-800"
          >
            {t('header.confirmClear')}
          </button>
        </div>
      </dialog>
    </header>
  );
}
