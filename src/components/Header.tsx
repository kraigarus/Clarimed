import { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TrashIcon } from './Icons';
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
  const location = useLocation();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openConfirm = () => dialogRef.current?.showModal();
  const closeConfirm = () => dialogRef.current?.close();

  const handleConfirmClear = async () => {
    closeConfirm();
    await onClearAllData();
  };

  const isSearch = location.pathname === '/search';

  return (
    <header className="sticky top-0 z-30 border-b border-[#C9C8C9]/50 bg-[#F0F0F0]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex items-center gap-4">
          <Link
            to="/search"
            className="flex items-center gap-2 text-xl font-black tracking-tight text-[#111827] no-underline"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-black text-[#111827] shadow-xs ring-1 ring-[#C9C8C9]/60">
              C<span className="text-[#1A74FB]">+</span>
            </span>
            <span>{t('appName')}</span>
          </Link>

          {/* Reference-style top pill navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1.5 sm:flex">
            <Link
              to="/search"
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                isSearch
                  ? 'bg-white text-[#111827] shadow-xs ring-1 ring-[#C9C8C9]/50'
                  : 'text-[#6B7280] hover:bg-white/60 hover:text-[#111827]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  isSearch ? 'bg-[#1A74FB]' : 'bg-[#C9C8C9]'
                }`}
              />
              <span>{locale === 'fil' ? 'Mga Gamot' : 'My Medicines'}</span>
            </Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={t('header.languageLabel')}
            className="inline-flex rounded-full bg-white p-1 shadow-xs ring-1 ring-[#C9C8C9]/60"
          >
            <button
              type="button"
              onClick={() => void onChangeLocale('en')}
              aria-pressed={locale === 'en'}
              className={`rounded-full px-3.5 py-1 text-sm font-semibold transition-colors duration-150 ${
                locale === 'en'
                  ? 'bg-[#1A74FB] text-white'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => void onChangeLocale('fil')}
              aria-pressed={locale === 'fil'}
              className={`rounded-full px-3.5 py-1 text-sm font-semibold transition-colors duration-150 ${
                locale === 'fil'
                  ? 'bg-[#1A74FB] text-white'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              Filipino
            </button>
          </div>

          {showClearData && (
            <button
              type="button"
              onClick={openConfirm}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-[#4B5563] shadow-xs ring-1 ring-[#C9C8C9]/60 transition-colors hover:text-[#E72638] hover:ring-[#F77E8E]"
            >
              <TrashIcon className="h-4 w-4" />
              <span>{t('header.clearData')}</span>
            </button>
          )}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="clear-data-title"
        className="mx-auto my-auto w-[min(92vw,28rem)] rounded-3xl border border-[#C9C8C9]/60 bg-white p-6 text-[#111827] shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E72638]/10 text-[#E72638]">
            <TrashIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 id="clear-data-title" className="text-lg font-bold text-[#111827]">
              {t('header.clearDataTitle')}
            </h2>
            <p className="mt-1.5 text-base leading-relaxed text-[#6B7280]">
              {t('header.clearDataBody')}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={closeConfirm}
            className="rounded-full border border-[#C9C8C9] bg-white px-5 py-2 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#F0F0F0]"
          >
            {t('header.cancel')}
          </button>
          <button
            type="button"
            onClick={() => void handleConfirmClear()}
            className="rounded-full bg-[#E72638] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#c81e2e]"
          >
            {t('header.confirmClear')}
          </button>
        </div>
      </dialog>
    </header>
  );
}
