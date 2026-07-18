import { Link } from "react-router-dom";
import { format } from "date-fns";
import { de, enUS } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { getCycleInfo, getEffectiveCycleParams, getOvulationPrediction } from "../lib/cycle";
import { CYCLE_PHASES, translatePhase } from "../lib/content";
import { IconChevronRight } from "../components/icons";
import { t, formatRelativeDays } from "../lib/i18n";

export default function CyclePage() {
  const { profile, periodLogs } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : de;
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const { dayOfCycle, phase: currentPhaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
  );
  const prediction = getOvulationPrediction(cycleParams.lastPeriodStart, cycleParams.cycleLength);

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-12">
      <div className="flex items-start justify-between">
        <h1 className="font-serif text-3xl text-ink">{t("Dein Zyklus", lang)}</h1>
        <Link to="/einstellungen" className="text-xs text-ink-soft underline underline-offset-2">
          {t("Zyklus ändern", lang)}
        </Link>
      </div>
      <p className="mt-1 text-sm text-ink-soft">
        {t("Tag", lang)} {dayOfCycle} {t("von ca.", lang)} {cycleParams.cycleLength} · {t("Tippe auf eine Phase für Training, Rezepte und Einkaufsliste.", lang)}
      </p>

      <div
        className="mt-5 rounded-2xl border border-ink/8 p-4"
        style={{ backgroundColor: "var(--color-phase-ovulation-soft)" }}
      >
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{t("Eisprung-Vorhersage", lang)}</h2>
        <div className="mt-2 flex items-center justify-between">
          <div>
            <p className="text-sm text-ink-soft">{t("Voraussichtlicher Eisprung", lang)}</p>
            <p className="font-serif text-xl text-ink">{format(prediction.ovulationDate, "d. MMMM", { locale })}</p>
          </div>
          <span
            className="rounded-md px-2.5 py-1 text-xs font-semibold text-accent-ink"
            style={{ backgroundColor: "var(--color-phase-ovulation)" }}
          >
            {formatRelativeDays(prediction.daysUntilOvulation, lang)}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-ink/10 pt-3 text-sm">
          <div>
            <p className="text-xs text-ink-soft">{t("Fruchtbares Fenster", lang)}</p>
            <p className="text-ink">
              {format(prediction.fertileWindowStart, "d.", { locale })}–{format(prediction.fertileWindowEnd, "d. MMM", { locale })}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-soft">{t("Nächste Periode", lang)}</p>
            <p className="text-ink">{format(prediction.nextPeriodDate, "d. MMM", { locale })}</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-soft">
          {t(
            "Schätzung nach der Kalendermethode — bei unregelmäßigem Zyklus (z. B. Perimenopause oder hormonelle Verhütung) weniger zuverlässig.",
            lang,
          )}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {CYCLE_PHASES.map((rawPhase) => {
          const phase = translatePhase(rawPhase, lang);
          const isCurrent = phase.id === currentPhaseId;
          return (
            <Link
              key={phase.id}
              to={`/zyklus/${phase.id}`}
              className="block rounded-2xl border p-4 transition-all active:opacity-90"
              style={{
                backgroundColor: phase.colorSoft,
                borderColor: isCurrent ? phase.color : "rgba(255,255,255,0.08)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-serif text-lg text-ink">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: phase.color }} />
                  {phase.label}
                </span>
                <div className="flex items-center gap-2">
                  {isCurrent && (
                    <span
                      className="rounded-md px-2.5 py-0.5 text-xs font-semibold text-accent-ink"
                      style={{ backgroundColor: phase.color }}
                    >
                      {t("Heute", lang)}
                    </span>
                  )}
                  <IconChevronRight className="h-4 w-4 text-ink-soft" />
                </div>
              </div>

              <div className="mt-3 space-y-2 text-sm">
                <p className="text-ink">
                  <span className="font-medium">{t("Training:", lang)} </span>
                  {phase.trainingFokus}
                </p>
                <p className="text-ink">
                  <span className="font-medium">{t("Ernährung:", lang)} </span>
                  {phase.ernaehrungFokus}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <p className="mt-6 text-xs text-ink-soft">
        {t(
          "Bei hormoneller Verhütung oder unregelmäßigem Zyklus (z. B. in der Perimenopause) sind diese Phasen eine grobe Orientierung — höre auf deine Tagesform.",
          lang,
        )}
      </p>
    </div>
  );
}
