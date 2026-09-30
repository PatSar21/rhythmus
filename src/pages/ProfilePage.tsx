import { rueckmeldungLink } from "../lib/rueckmeldung";
import { EMPFEHLUNG, SITE, teile } from "../lib/teilen";
import { useToast } from "../components/Toast";
import { Capacitor } from "@capacitor/core";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { getEffectiveCycleParams, parseLocalDateKey } from "../lib/cycle";
import { getLifeStage, translateLifeStage } from "../lib/content";
import { dietLabel, getActivityFactor, getNutritionTargets } from "../lib/nutrition";
import { AppScreen } from "../components/AppScreen";
import { Icon, type IconName } from "../components/icons";
import { t, datePattern } from "../lib/i18n";
import { letzteManuelleSicherung, sicherungsHinweis } from "../lib/backup";

declare const __APP_VERSION__: string;

/**
 * Profil (Handoff v4): Kopfkarte mit Chips, Sicherungszeile, Zyklus- und
 * Koerperdaten. "Anpassen" springt direkt zum passenden Abschnitt der
 * Einstellungen.
 */
export default function ProfilePage() {
  const { profile, periodLogs, checkIns, trainingLogs, signOut, session } = useAppState();
  const hinweis = sicherungsHinweis(letzteManuelleSicherung(), new Date(), periodLogs.length + checkIns.length + trainingLogs.length);
  const letzte = letzteManuelleSicherung();
  const lang = profile.language;
  const toast = useToast();
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs, profile.periodLength);
  const lifeStage = translateLifeStage(getLifeStage(profile.lifeStage), lang);
  const targets = getNutritionTargets(profile, getLifeStage(profile.lifeStage));
  const faktor = getActivityFactor(profile.trainingDaysPerWeek, profile.trainingIntensity);
  const initial = (profile.name || "?").trim().charAt(0).toUpperCase();
  const memberSince = session?.user.created_at ? new Date(session.user.created_at) : null;

  const links: { to: string; icon: IconName; label: string }[] = [
    { to: "/einstellungen", icon: "gear", label: "Alle Einstellungen" },
    { to: "/profil/daten", icon: "search", label: "Was Rhythmus über dich weiß" },
    { to: "/ernaehrung?tab=woche", icon: "calendar", label: "Wochenübersicht" },
    { to: "/hilfe", icon: "chat", label: "Hilfe & FAQ" },
    { to: "/datenschutz", icon: "lock", label: "Datenschutzerklärung" },
  ];

  return (
    <AppScreen title={t("Profil", lang)} greeting={t("Einstellungen", lang)}>
      <div className="card profhead">
        <div className="pav">{initial}</div>
        <b>{profile.name || t("Ohne Namen", lang)}</b>
        <span>
          {memberSince && `${t("Dabei seit", lang)} ${format(memberSince, datePattern("MMMM yyyy", lang), { locale })} · `}
          {t("ohne Konto", lang)}
        </span>
        <div className="prof-chips">
          <Link to="/einstellungen#profil">{lifeStage.label}</Link>
          <Link to="/einstellungen#ernaehrung">{dietLabel(profile.dietType, lang)}</Link>
          <Link to="/einstellungen#training">
            {profile.trainingDaysPerWeek}× {t("Training", lang)}
          </Link>
        </div>
      </div>

      {hinweis.faellig ? (
        <div className="sicherung-zeile rot">
          <div>
            <b>
              {hinweis.tage === null
                ? t("Noch keine Sicherung heruntergeladen", lang)
                : lang === "en"
                  ? `Last backup ${hinweis.tage} days ago`
                  : lang === "es"
                    ? `Última copia hace ${hinweis.tage} días`
                    : `Letzte Sicherung vor ${hinweis.tage} Tagen`}
            </b>
            <span>{t("Deine Daten liegen nur auf diesem Gerät.", lang)}</span>
          </div>
          <Link to="/einstellungen#sicherung" className="knopf dunkel">
            {t("Sichern", lang)}
          </Link>
        </div>
      ) : (
        letzte && (
          <div className="sicherung-zeile gruen">
            <div>
              <b>
                {t("Gesichert am", lang)} {format(new Date(letzte), datePattern("d. MMMM", lang), { locale })} ✓
              </b>
              <span>{t("Deine Daten liegen nur auf diesem Gerät.", lang)}</span>
            </div>
            <Link to="/einstellungen#sicherung" className="knopf hell">
              {t("Sichern", lang)}
            </Link>
          </div>
        )
      )}

      <div className="card">
        <div className="card-h">
          {t("Zyklus-Daten", lang)}
          <Link to="/einstellungen#zyklus" className="edit">
            {t("Anpassen", lang)}
          </Link>
        </div>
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
          <Link to="/einstellungen#koerper" className="edit">
            {t("Anpassen", lang)}
          </Link>
        </div>
        <div className="row">
          <div className="t">
            <b>{t("Gewicht", lang)}</b>
            {profile.targetWeightKg && profile.targetWeightKg !== profile.weightKg ? (
              <span>
                {t("Zielgewicht", lang)} {profile.targetWeightKg} kg
              </span>
            ) : null}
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
        <div className="row">
          <div className="t">
            <b>{t("Kalorienziel", lang)}</b>
            <span>
              {t("Aktivitätsfaktor", lang)} {faktor.toFixed(2)}×
            </span>
          </div>
          <div className="meta">
            {targets.calorieTarget} {t("kcal", lang)}
          </div>
        </div>
      </div>

      <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="setrow2">
            <div className="si ic-lila">
              <Icon name={l.icon} size={18} />
            </div>
            {t(l.label, lang)}
            <Icon name="chevron" size={16} className="chev" />
          </Link>
        ))}
      </div>

      <button
        type="button"
        className="card setrow2 rueckmeldung-zeile empfehlen-zeile"
        onClick={async () => {
          const r = await teile({ titel: EMPFEHLUNG[lang].titel, text: EMPFEHLUNG[lang].text, url: SITE });
          if (r === "kopiert") toast(t("Link kopiert", lang));
        }}
      >
        <div className="si ic-lila">
          <Icon name="share" size={18} />
        </div>
        {t("Rhythmus weiterempfehlen", lang)}
        <Icon name="chevron" size={16} className="chev" />
      </button>

      <a className="card setrow2 rueckmeldung-zeile" href={rueckmeldungLink(lang, __APP_VERSION__, Capacitor.getPlatform())}>
        <div className="si ic-lila">
          <Icon name="chat" size={18} />
        </div>
        {t("Rückmeldung geben", lang)}
        <Icon name="chevron" size={16} className="chev" />
      </a>

      <p className="hint">{t("Rhythmus ist kein Medizinprodukt und stellt keine Diagnosen.", lang)}</p>
      <button type="button" className="text-knopf" onClick={() => signOut()}>
        {t("Zum Startbildschirm", lang)}
      </button>
    </AppScreen>
  );
}
