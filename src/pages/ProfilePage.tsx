import { Link } from "react-router-dom";
import { format } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { getEffectiveCycleParams, parseLocalDateKey } from "../lib/cycle";
import { getLifeStage, translateLifeStage } from "../lib/content";
import { dietLabel, getNutritionTargets } from "../lib/nutrition";
import { AppScreen } from "../components/AppScreen";
import { t, datePattern } from "../lib/i18n";
import { letzteManuelleSicherung, sicherungsHinweis } from "../lib/backup";

export default function ProfilePage() {
  const { profile, periodLogs, checkIns, trainingLogs, signOut, session } = useAppState();
  const hinweis = sicherungsHinweis(
    letzteManuelleSicherung(),
    new Date(),
    periodLogs.length + checkIns.length + trainingLogs.length,
  );
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const lifeStage = translateLifeStage(getLifeStage(profile.lifeStage), lang);
  const targets = getNutritionTargets(profile, getLifeStage(profile.lifeStage));
  const initial = (profile.name || "?").trim().charAt(0).toUpperCase();
  const memberSince = session?.user.created_at ? new Date(session.user.created_at) : null;

  return (
    <AppScreen title={t("Profil", lang)} greeting={t("Deine Angaben", lang)}>
      <div className="profhead">
        <div className="pav">{initial}</div>
        <b>{profile.name || t("Ohne Namen", lang)}</b>
        {memberSince && (
          <span>
            {t("Dabei seit", lang)} {format(memberSince, datePattern("MMMM yyyy", lang), { locale })}
          </span>
        )}
      </div>

      {hinweis.faellig && (
        <Link to="/einstellungen#sicherung" className="card backupnote" style={{ display: "block", textDecoration: "none" }}>
          <div className="row" style={{ borderBottom: "none", padding: 0 }}>
            <div className="dot ic-orange">💾</div>
            <div className="t">
              <b>
                {hinweis.tage === null
                  ? t("Noch keine Sicherung heruntergeladen", lang)
                  : lang === "en"
                    ? `Last backup ${hinweis.tage} days ago`
                    : lang === "es"
                      ? `Última copia hace ${hinweis.tage} días`
                      : `Letzte Sicherung vor ${hinweis.tage} Tagen`}
              </b>
              <span>{t("Deine Daten liegen nur auf diesem Gerät. Eine Sicherung schützt sie beim Handywechsel.", lang)}</span>
            </div>
            <div className="meta">→</div>
          </div>
        </Link>
      )}

      <div className="card">
        <div className="card-h">{t("Zyklus-Daten", lang)}</div>
        <div className="row">
          <div className="t">
            <b>{t("Zykluslänge", lang)}</b>
            <span>{t("individuell berechnet", lang)}</span>
          </div>
          <div className="meta">
            {cycleParams.cycleLength} {t("Tage", lang)}
          </div>
        </div>
        <div className="row">
          <div className="t">
            <b>{t("Letzte Periode", lang)}</b>
          </div>
          <div className="meta">{format(parseLocalDateKey(cycleParams.lastPeriodStart), datePattern("d. MMMM yyyy", lang), { locale })}</div>
        </div>
        <div className="row">
          <div className="t">
            <b>{t("Periodendauer", lang)}</b>
          </div>
          <div className="meta">
            {cycleParams.menstruationLength} {t("Tage", lang)}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-h">
          {t("Körperdaten", lang)}
          <Link to="/einstellungen" className="edit">
            {t("Anpassen", lang)}
          </Link>
        </div>
        <div className="row">
          <div className="t">
            <b>{t("Gewicht", lang)}</b>
          </div>
          <div className="meta">{profile.weightKg} kg</div>
        </div>
        <div className="row">
          <div className="t">
            <b>{t("Größe", lang)}</b>
          </div>
          <div className="meta">{profile.heightCm} cm</div>
        </div>
        <div className="row">
          <div className="t">
            <b>{t("BMI", lang)}</b>
            <span>{targets.bmiCategory}</span>
          </div>
          <div className="meta">{targets.bmi.toFixed(1)}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-h">{t("Dein Profil", lang)}</div>
        <div className="chips">
          <div className="chip on">{lifeStage.label}</div>
          <div className="chip on">{dietLabel(profile.dietType, lang)}</div>
          <div className="chip on">
            {profile.trainingDaysPerWeek}× {t("Training", lang)}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-h">{t("Einstellungen", lang)}</div>
        <Link to="/einstellungen" className="setrow2">
          <div className="si ic-coral">⚙️</div>
          {t("Alle Einstellungen", lang)}
          <span className="chev">›</span>
        </Link>
        <Link to="/woche" className="setrow2">
          <div className="si ic-orange">📅</div>
          {t("Wochenübersicht", lang)}
          <span className="chev">›</span>
        </Link>
        <Link to="/hilfe" className="setrow2">
          <div className="si ic-blue">💬</div>
          {t("Hilfe & FAQ", lang)}
          <span className="chev">›</span>
        </Link>
        <Link to="/datenschutz" className="setrow2">
          <div className="si ic-purple">🔒</div>
          {t("Datenschutzerklärung", lang)}
          <span className="chev">›</span>
        </Link>
      </div>

      <button className="share-btn" onClick={() => signOut()}>
        {t("Zum Startbildschirm", lang)}
      </button>
    </AppScreen>
  );
}
