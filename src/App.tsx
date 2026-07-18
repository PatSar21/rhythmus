import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppStateProvider, useAppState } from "./context/AppState";
import { BottomNav } from "./components/BottomNav";
import Onboarding from "./pages/Onboarding";
import Today from "./pages/Today";
import CalendarPage from "./pages/CalendarPage";
import SportPage from "./pages/SportPage";
import NutritionPage from "./pages/NutritionPage";
import CyclePage from "./pages/CyclePage";
import PhaseDetailPage from "./pages/PhaseDetailPage";
import SettingsPage from "./pages/SettingsPage";
import WeeklyPage from "./pages/WeeklyPage";
import SupplementsPage from "./pages/SupplementsPage";
import PrivacyPage from "./pages/PrivacyPage";

function Shell() {
  const { profile, loading } = useAppState();

  if (loading) {
    return (
      <div className="flex min-h-full items-center justify-center bg-bg">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent/25 border-t-accent" />
      </div>
    );
  }

  if (!profile.onboardingComplete) {
    return (
      <Routes>
        <Route path="/datenschutz" element={<PrivacyPage />} />
        <Route path="*" element={<Onboarding />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-full bg-bg">
      <Routes>
        <Route path="/" element={<Today />} />
        <Route path="/kalender" element={<CalendarPage />} />
        <Route path="/sport" element={<SportPage />} />
        <Route path="/ernaehrung" element={<NutritionPage />} />
        <Route path="/zyklus" element={<CyclePage />} />
        <Route path="/zyklus/:phaseId" element={<PhaseDetailPage />} />
        <Route path="/einstellungen" element={<SettingsPage />} />
        <Route path="/datenschutz" element={<PrivacyPage />} />
        <Route path="/woche" element={<WeeklyPage />} />
        <Route path="/supplemente" element={<SupplementsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <BottomNav />
    </div>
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
