import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppStateProvider, useAppState } from "./context/AppState";
import { BottomNav } from "./components/BottomNav";
import { ToastProvider } from "./components/Toast";
import { useSwipeNavigation } from "./components/useSwipeNavigation";
import { Walkthrough, walkthroughSeen } from "./components/Walkthrough";
import { applyPageMeta, metaForPath } from "./lib/pageMeta";
import { syncReminders } from "./lib/notifications";
import Today from "./pages/Today";
import SportPage from "./pages/SportPage";
import NutritionPage from "./pages/NutritionPage";
import CyclePage from "./pages/CyclePage";
import ProfilePage from "./pages/ProfilePage";
import SupplementsPage from "./pages/SupplementsPage";

// Die fuenf Tabs plus Supps bleiben im Hauptpaket: Zwischen ihnen wird
// gewischt, ein Ladekreisel beim Blaettern waere schlimmer als die Groesse.
// Alles, was man selten oder nur einmal sieht, kommt bei Bedarf nach –
// Landingpage und Onboarding lesen wiederkehrende Nutzerinnen nie wieder.
const Onboarding = lazy(() => import("./pages/Onboarding"));
const PhaseDetailPage = lazy(() => import("./pages/PhaseDetailPage"));
const PartnerPage = lazy(() => import("./pages/PartnerPage"));
const PartnerTeilenPage = lazy(() => import("./pages/PartnerTeilenPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const RecipePage = lazy(() => import("./pages/RecipePage"));
const BerichtPage = lazy(() => import("./pages/BerichtPage"));
const ExperimentePage = lazy(() => import("./pages/ExperimentePage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const HelpPage = lazy(() => import("./pages/HelpPage"));
const ImpressumPage = lazy(() => import("./pages/ImpressumPage"));
// Der Wissensbereich traegt alle Artikel als JSON (~200 KB) – nur laden, wenn
// jemand hineinschaut.
const WissenPage = lazy(() => import("./pages/WissenPage"));
const WissenArtikelPage = lazy(() => import("./pages/WissenArtikelPage"));
const MythenPage = lazy(() => import("./pages/MythenPage"));
const DatenPage = lazy(() => import("./pages/DatenPage"));
const AenderungenPage = lazy(() => import("./pages/AenderungenPage"));

function Laden() {
  return (
    <div className="flex min-h-full items-center justify-center" style={{ padding: 40 }}>
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" style={{ borderColor: "var(--coral)", borderTopColor: "transparent" }} />
    </div>
  );
}
import { sichereStillWennFaellig } from "./lib/autoBackup";

/** Unterseiten ohne Tabbar — sie tragen eine eigene Zurück-Leiste. */
const FULLSCREEN_PATHS = ["/einstellungen", "/hilfe", "/datenschutz", "/impressum", "/experimente"];

function Shell() {
  const { profile, loading, periodLogs, completedWorkouts } = useAppState();
  const location = useLocation();
  useSwipeNavigation();
  const [showTour, setShowTour] = useState(!walkthroughSeen());

  /**
   * Der Merker wird beim Mounten gelesen — da laeuft aber noch das Onboarding,
   * und das setzt ihn erst an seinem Ende. Ohne dieses erneute Lesen erschiene
   * der Rundgang trotzdem, direkt nach "Alles bereit, dein Plan ist da".
   *
   * "Rundgang erneut ansehen" in den Einstellungen laedt die Seite komplett neu
   * und trifft damit ohnehin den Zustand beim Mounten.
   */
  useEffect(() => {
    if (profile.onboardingComplete) setShowTour(!walkthroughSeen());
  }, [profile.onboardingComplete]);

  // Sprache der Seite an die Oberfläche koppeln. Bildschirmleser wählen danach
  // die Aussprache, der Browser die Silbentrennung; index.html sagt fest "de".
  useEffect(() => {
    document.documentElement.lang = profile.language;
  }, [profile.language]);

  // Titel und Beschreibung an die Route haengen. Ohne das traegt jede Seite
  // den Titel aus index.html, weil der Server ueberall dieselbe Datei liefert.
  useEffect(() => {
    applyPageMeta(metaForPath(location.pathname, profile.language));
  }, [location.pathname, profile.language]);

  // Die geplanten Benachrichtigungen folgen dem Profil: Wer einen Schalter
  // umlegt, die Uhrzeit oder die Trainingstage aendert, soll das ohne Neustart
  // der App merken. Auf dem Web ist das ein No-op.
  useEffect(() => {
    if (!profile.onboardingComplete) return;
    void syncReminders(profile);
  }, [profile]);

  // Stille Sicherung ins App-Verzeichnis, hoechstens woechentlich. Sie soll den
  // Verlust des Geraets abfedern — das ist die Kehrseite von "kein Konto".
  // Bewusst beim Start und nicht bei jeder Aenderung: Die Datei muss nicht
  // aktuell auf die Minute sein, sie muss existieren.
  useEffect(() => {
    if (!profile.onboardingComplete) return;
    void sichereStillWennFaellig(periodLogs.length > 0 || completedWorkouts.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.onboardingComplete]);

  // Die Leseseite fuer den Partner braucht kein Profil und keine App-Huelle:
  // Wer sie oeffnet, hat Rhythmus meist gar nicht (siehe lib/partnerLink.ts).
  if (location.pathname === "/partner") {
    return (
      <Suspense fallback={<Laden />}>
        <PartnerPage />
      </Suspense>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" style={{ borderColor: "var(--coral)", borderTopColor: "transparent" }} />
      </div>
    );
  }

  if (!profile.onboardingComplete) {
    return (
      <ToastProvider lang={profile.language}>
      <Suspense fallback={<Laden />}>
        <Routes>
          <Route path="/datenschutz" element={<PrivacyPage />} />
          <Route path="/hilfe" element={<HelpPage />} />
          <Route path="/impressum" element={<ImpressumPage />} />
          <Route path="*" element={<Onboarding />} />
        </Routes>
      </Suspense>
      </ToastProvider>
    );
  }

  const hideNav =
    FULLSCREEN_PATHS.includes(location.pathname) ||
    /^\/zyklus\/[^/]+$/.test(location.pathname) ||
    /^\/rezept\//.test(location.pathname) ||
    /^\/themen\/[^/]+$/.test(location.pathname);

  return (
    <ToastProvider lang={profile.language}>
    <div className="app-shell">
      {showTour && <Walkthrough onClose={() => setShowTour(false)} />}
      <Suspense fallback={<Laden />}>
      <Routes>
        <Route path="/" element={<Today />} />
        <Route path="/zyklus" element={<CyclePage />} />
        <Route path="/zyklus/bericht" element={<BerichtPage />} />
        <Route path="/experimente" element={<ExperimentePage />} />
        <Route path="/zyklus/teilen" element={<PartnerTeilenPage />} />
        <Route path="/zyklus/:phaseId" element={<PhaseDetailPage />} />
        <Route path="/ernaehrung" element={<NutritionPage />} />
        <Route path="/supplemente" element={<SupplementsPage />} />
        <Route path="/themen" element={<WissenPage />} />
        <Route path="/themen/mythen" element={<MythenPage />} />
        <Route path="/themen/aenderungen" element={<AenderungenPage />} />
        <Route path="/themen/:slug" element={<WissenArtikelPage />} />
        <Route path="/sport" element={<SportPage />} />
        <Route path="/profil" element={<ProfilePage />} />
        <Route path="/profil/daten" element={<DatenPage />} />
        <Route path="/einstellungen" element={<SettingsPage />} />
        {/* Der Kalender ist seit dem Handoff v4 ein Reiter von "Zyklus". */}
        <Route path="/kalender" element={<Navigate to="/zyklus?tab=kalender" replace />} />
        <Route path="/rezept/:phaseId/:mealType" element={<RecipePage />} />
        {/* Die Woche ist jetzt ein Tab der Ernaehrung. Die alte Adresse bleibt
            gueltig, weil Kalender und Profil dorthin verweisen — und weil sie
            jemand als Lesezeichen haben koennte. */}
        <Route path="/woche" element={<Navigate to="/ernaehrung?tab=woche" replace />} />
        <Route path="/datenschutz" element={<PrivacyPage />} />
        <Route path="/hilfe" element={<HelpPage />} />
        <Route path="/impressum" element={<ImpressumPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      {!hideNav && <BottomNav />}
    </div>
    </ToastProvider>
  );
}

function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AppStateProvider>
  );
}

export default App;
