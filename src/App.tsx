import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import i18n from './i18n';
import {
  clearAllUserData,
  getDisclaimerAccepted,
  getSavedLanguage,
  saveLanguage,
  setDisclaimerAccepted,
} from './db/clarimedDb';
import { Header } from './components/Header';
import { WelcomePage } from './pages/WelcomePage';
import { SearchPage } from './pages/SearchPage';
import { MedicinePage } from './pages/MedicinePage';
import { WarningsPage } from './pages/WarningsPage';
import type { SupportedLocale } from './types/medicine';

function AppRoutes() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [locale, setLocale] = useState<SupportedLocale>('en');
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      const [savedLang, isAccepted] = await Promise.all([
        getSavedLanguage(),
        getDisclaimerAccepted(),
      ]);
      if (!active) return;
      setLocale(savedLang);
      setAccepted(isAccepted);
      await i18n.changeLanguage(savedLang);
      document.documentElement.lang = savedLang;
      setReady(true);
    }
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const handleChangeLocale = async (nextLocale: SupportedLocale) => {
    setLocale(nextLocale);
    await i18n.changeLanguage(nextLocale);
    document.documentElement.lang = nextLocale;
    await saveLanguage(nextLocale);
  };

  const handleAcceptDisclaimer = async () => {
    await setDisclaimerAccepted();
    setAccepted(true);
    navigate('/search', { replace: true });
  };

  const handleClearAllData = async () => {
    await clearAllUserData();
    setLocale('en');
    await i18n.changeLanguage('en');
    document.documentElement.lang = 'en';
    setAccepted(false);
    navigate('/', { replace: true });
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F0F0F0] text-base font-medium text-[#6B7280]">
        Loading Clarimed…
      </div>
    );
  }

  if (!accepted) {
    return (
      <div className="min-h-screen bg-[#F0F0F0]">
        <WelcomePage
          locale={locale}
          onChangeLocale={handleChangeLocale}
          onAcceptDisclaimer={handleAcceptDisclaimer}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F0F0] pb-14">
      <Header
        locale={locale}
        onChangeLocale={handleChangeLocale}
        onClearAllData={handleClearAllData}
      />
      <Routes>
        <Route path="/search" element={<SearchPage locale={locale} />} />
        <Route path="/medicine/:id" element={<MedicinePage locale={locale} />} />
        <Route
          path="/medicine/:id/warnings"
          element={<WarningsPage locale={locale} />}
        />
        <Route path="*" element={<Navigate to="/search" replace />} />
      </Routes>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
