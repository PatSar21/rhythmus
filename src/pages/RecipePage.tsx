import { Link, useParams, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { getEffectiveCycleParams, getSeason, parseLocalDateKey, toLocalDateKey } from "../lib/cycle";
import {
  MEAL_ORDER,
  getCyclePhase,
  getLifeStage,
  getTagesMenue,
  getShoppingList,
  translatePhase,
  translateRecipe,
} from "../lib/content";
import {
  formatIngredient,
  getMealCalories,
  getNutritionTargets,
  getRecipeTitle,
  mealLabel,
} from "../lib/nutrition";
import { SubPage } from "../components/AppScreen";
import { EditableShoppingList } from "../components/EditableShoppingList";
import { rezeptHinweis } from "../lib/phaseFakten";
import { SourceNote } from "../components/Sources";
import { leseHerkunft, mitHerkunft } from "../lib/herkunft";
import { datePattern, t } from "../lib/i18n";
import type { CyclePhaseId, MealType } from "../lib/types";
import { usePhaseAm } from "../components/useWoche";

/**
 * Ein einzelnes Gericht auf einer eigenen Seite.
 *
 * Vorher fuehrte jede Mahlzeit unter Ernaehrung auf `/zyklus/:phaseId`, also
 * auf die Seite einer Zyklusphase. Dort standen alle drei Gerichte des Tages
 * als Aufklappliste, die Zurueck-Leiste sagte "Alle Phasen" und fuehrte in den
 * Zyklusbereich. Wer auf "Falafel-Bowl" tippte, landete in einem anderen Teil
 * der App und kam nicht dahin zurueck, wo sie hergekommen war.
 *
 * Welches Gericht gemeint ist, steht vollstaendig in der Adresse: Phase,
 * Mahlzeit und Datum bestimmen es eindeutig, weil `getTagesMenue` fuer diese
 * drei Angaben immer dasselbe liefert. Damit ueberlebt die Seite Neuladen,
 * Teilen und den Zurueck-Knopf des Systems.
 */
export default function RecipePage() {
  const { phaseId, mealType } = useParams<{ phaseId: CyclePhaseId; mealType: MealType }>();
  const [searchParams] = useSearchParams();
  const { profile, periodLogs, customShoppingItems, addCustomShoppingItem, deleteCustomShoppingItem } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;

  const dateParam = searchParams.get("date");
  const datum = dateParam ? parseLocalDateKey(dateParam) : new Date();
  const herkunft = leseHerkunft(searchParams.get("von"), { backTo: "/ernaehrung", backLabel: "← Ernährung" });

  const rawPhase = getCyclePhase(phaseId ?? "menstruation");
  const phase = translatePhase(rawPhase, lang);
  const lifeStage = getLifeStage(profile.lifeStage);
  const { scaleFactor, calorieTarget } = getNutritionTargets(profile, lifeStage);

  const phaseAm = usePhaseAm();
  const tagesRezepte = getTagesMenue(datum, phaseAm);
  const rawRecipe = tagesRezepte.find((r) => r.mealType === mealType);

  // Der Zyklus wird nur fuer die Kopfzeile gebraucht; das Gericht selbst haengt
  // an Phase, Datum und Mahlzeit aus der Adresse.
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  void cycleParams;

  if (!rawRecipe) {
    return (
      <SubPage backTo={herkunft.backTo} backLabel={t(herkunft.backLabel, lang)} title={t("Rezept", lang)}>
        <div className="card">
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            {t("Dieses Gericht gibt es an diesem Tag nicht mehr.", lang)}
          </p>
          <Link to={herkunft.backTo} className="addset" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
            {t(herkunft.backLabel, lang)}
          </Link>
        </div>
      </SubPage>
    );
  }

  const recipe = translateRecipe(rawRecipe, lang);
  const titel = getRecipeTitle(recipe, profile.dietType);
  const einkauf = getShoppingList([rawRecipe], profile.dietType, scaleFactor, lang);
  const season = getSeason(datum);
  const datumKey = toLocalDateKey(datum);

  /** Die beiden anderen Mahlzeiten desselben Tages, damit man nicht zurueck muss. */
  const weitere = MEAL_ORDER.filter((m) => m !== mealType)
    .map((m) => tagesRezepte.find((r) => r.mealType === m))
    .filter((r): r is NonNullable<typeof r> => !!r);

  return (
    <SubPage
      backTo={herkunft.backTo}
      backLabel={t(herkunft.backLabel, lang)}
      title={titel}
      subtitle={`${mealLabel(recipe.mealType, lang)} · ${format(datum, datePattern("EEEE, d. MMMM", lang), { locale })}`}
    >
      <div className="card" style={{ background: phase.colorSoft }}>
        <div className="card-h">
          <span style={{ background: phase.color, color: "#fff", borderRadius: 6, padding: "4px 9px", fontSize: 9 }}>
            {phase.label}
          </span>
          <span style={{ color: "var(--purple-text)" }}>
            ~{getMealCalories(calorieTarget, recipe)} {t("kcal", lang)}
          </span>
        </div>
        <p style={{ fontSize: 12.5, lineHeight: 1.6, color: "var(--ink)", margin: 0 }}>{rezeptHinweis(phase.id, lang)}</p>
      </div>

      <div className="card">
        <div className="card-h">
          {t("Zutaten als Ausgangspunkt", lang)}
          <Link to="/einstellungen" className="edit">
            {t("Portionen ändern", lang)}
          </Link>
        </div>
        {recipe.ingredients.map((ing) => (
          <div key={ing.name} style={{ fontSize: 13, color: "var(--ink)", lineHeight: 1.9 }}>
            · {formatIngredient(ing, profile.dietType, scaleFactor)}
          </div>
        ))}
        {/* Die Liste nennt keine Gewuerze, kein Salz, kein Oel zum Anbraten —
            das waere in 162 Rezepten dreimal derselbe Eintrag und wuerde die
            Einkaufsliste zumuellen. Genau deshalb muss danebenstehen, dass sie
            unvollstaendig ist und das Absicht hat. */}
        <div className="infobox">
          {t(
            "Mengen sind auf dein Kalorienziel umgerechnet. Gewürze, Salz, Öl und alles, was du sonst gern dazunimmst, stehen bewusst nicht in der Liste – die ist ein Vorschlag, kein Rezept zum Abarbeiten.",
            lang,
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-h">{t("Zubereitung", lang)}</div>
        <ol className="schritte" style={{ fontSize: 13, color: "var(--ink)", lineHeight: 1.9 }}>
          {recipe.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      {weitere.length > 0 && (
        <div className="card">
          <div className="card-h">{t("Die anderen Mahlzeiten an diesem Tag", lang)}</div>
          {weitere.map((r) => {
            const uebersetzt = translateRecipe(r, lang);
            return (
              <Link
                key={r.title}
                to={mitHerkunft(`/rezept/${rawPhase.id}/${r.mealType}`, herkunft.backTo, { date: datumKey })}
                className="row"
                style={{ textDecoration: "none" }}
              >
                <div className="t">
                  <b>{getRecipeTitle(uebersetzt, profile.dietType)}</b>
                  <span>{mealLabel(r.mealType, lang)}</span>
                </div>
                <div className="meta">→</div>
              </Link>
            );
          })}
        </div>
      )}

      <EditableShoppingList
        title={t("Zutaten auf die Einkaufsliste", lang)}
        autoItems={einkauf}
        customItems={customShoppingItems}
        onAddCustomItem={addCustomShoppingItem}
        onDeleteCustomItem={deleteCustomShoppingItem}
        lang={lang}
      />

      <div className="card">
        <div className="card-h">{t("Mach was draus", lang)}</div>
        <p style={{ fontSize: 12.5, lineHeight: 1.6, color: "var(--ink)", margin: 0 }}>
          {t(
            "Tausch Zutaten, würze anders, nimm mehr oder weniger. Wenn daraus dein Gericht wird, leg es unter Ernährung als eigenes Rezept an – dann steht es dort dauerhaft.",
            lang,
          )}
        </p>
        <Link
          to="/ernaehrung"
          className="addset"
          style={{ display: "block", textAlign: "center", textDecoration: "none", marginTop: 10 }}
        >
          {t("Eigenes Rezept anlegen →", lang)}
        </Link>
      </div>

      <div className="shelp">
        {t("Jahreszeit:", lang)} {t(SEASON_LABELS[season], lang)}
      </div>

      <SourceNote topic="ernaehrung" />
    </SubPage>
  );
}

const SEASON_LABELS: Record<string, string> = {
  fruehling: "Frühling",
  sommer: "Sommer",
  herbst: "Herbst",
  winter: "Winter",
};
