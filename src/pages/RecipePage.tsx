import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { getSeason, parseLocalDateKey, toLocalDateKey } from "../lib/cycle";
import { MEAL_ORDER, getLifeStage, getTagesMenue, translatePhase, translateRecipe } from "../lib/content";
import { adaptIngredientName, getMealCalories, getNutritionTargets, getRecipeTitle, mealLabel } from "../lib/nutrition";
import { SubPage } from "../components/AppScreen";
import { rezeptHinweis } from "../lib/phaseFakten";
import { SourceNote } from "../components/Sources";
import { leseHerkunft, mitHerkunft } from "../lib/herkunft";
import { datePattern, t } from "../lib/i18n";
import type { MealType } from "../lib/types";
import { usePhaseAm } from "../components/useWoche";
import { RezeptBild } from "../components/RezeptBild";
import { Icon } from "../components/icons";
import { MEAL_FARBE, MEAL_ICON } from "../components/Kalender";
import { formatMenge, mengeVon } from "../lib/einkauf";
import { phaseStil } from "../lib/phaseStil";
import { useToast } from "../components/Toast";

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
  const { mealType } = useParams<{ phaseId: string; mealType: MealType }>();
  const [searchParams] = useSearchParams();
  const { profile, customShoppingItems, addCustomShoppingItem } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const toast = useToast();
  const [portionen, setPortionen] = useState(1);
  const [aufListe, setAufListe] = useState(false);

  const dateParam = searchParams.get("date");
  const datum = dateParam ? parseLocalDateKey(dateParam) : new Date();
  const herkunft = leseHerkunft(searchParams.get("von"), { backTo: "/ernaehrung", backLabel: "← Ernährung" });

  const lifeStage = getLifeStage(profile.lifeStage);
  const { scaleFactor, calorieTarget } = getNutritionTargets(profile, lifeStage);
  const phaseAm = usePhaseAm();
  // Im Modus ohne Periode gibt es keine Phase, die Rezepte richten sich nur nach der Jahreszeit.
  const rawPhase = phaseAm(datum);
  const phase = rawPhase ? translatePhase(rawPhase, lang) : null;
  const stil = phaseStil(rawPhase?.id ?? "");
  const phasenPfad = rawPhase?.id ?? "jahreszeit";
  const tagesRezepte = getTagesMenue(datum, phaseAm);
  const rawRecipe = tagesRezepte.find((r) => r.mealType === mealType);

  if (!rawRecipe) {
    return (
      <SubPage backTo={herkunft.backTo} backLabel={t(herkunft.backLabel, lang)} title={t("Rezept", lang)}>
        <div className="card">
          <p style={{ fontSize: "0.875rem", color: "var(--muted-2)" }}>{t("Dieses Gericht gibt es an diesem Tag nicht mehr.", lang)}</p>
          <Link to={herkunft.backTo} className="addset" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
            {t(herkunft.backLabel, lang)}
          </Link>
        </div>
      </SubPage>
    );
  }

  const recipe = translateRecipe(rawRecipe, lang);
  const titel = getRecipeTitle(recipe, profile.dietType);
  const season = getSeason(datum);
  const datumKey = toLocalDateKey(datum);
  const faktor = scaleFactor * portionen;
  const zutaten = rawRecipe.ingredients
    .map((ing, i) => {
      const { amount, unit } = mengeVon(ing, profile.dietType);
      return { name: t(adaptIngredientName(ing, profile.dietType), lang), menge: formatMenge(amount * faktor, unit, lang), optional: /optional/i.test(recipe.ingredients[i].name) };
    });
  const listenTexte = zutaten.filter((z) => !z.optional).map((z) => (z.menge ? `${z.name} (${z.menge})` : z.name));
  const schonDrauf = aufListe || listenTexte.every((txt) => customShoppingItems.some((c) => c.text === txt));

  function aufDieListe() {
    for (const txt of listenTexte) if (!customShoppingItems.some((c) => c.text === txt)) void addCustomShoppingItem(txt);
    setAufListe(true);
    toast(t("Zutaten stehen auf der Einkaufsliste", lang));
  }

  /** Die beiden anderen Mahlzeiten desselben Tages, damit man nicht zurueck muss. */
  const weitere = MEAL_ORDER.filter((m) => m !== mealType)
    .map((m) => tagesRezepte.find((r) => r.mealType === m))
    .filter((r): r is NonNullable<typeof r> => !!r);

  return (
    <>
      <div className="backbar">
        <Link to={herkunft.backTo} className="bk">
          {t(herkunft.backLabel, lang)}
        </Link>
      </div>
      <div className="app-body rezept">
        <RezeptBild recipe={rawRecipe} diet={profile.dietType} gross />
        <div className="rezept-eyebrow" style={{ color: MEAL_FARBE[rawRecipe.mealType] }}>
          <Icon name={MEAL_ICON[rawRecipe.mealType]} size={16} />
          {mealLabel(recipe.mealType, lang)} · {format(datum, datePattern("EEEE, d. MMMM", lang), { locale })}
        </div>
        <h1 className="rezept-titel">{titel}</h1>

        <div className="naehr">
          <div>
            <b>~{Math.round((getMealCalories(calorieTarget, recipe) * portionen) / 10) * 10}</b>
            <span>{t("kcal", lang)}</span>
          </div>
          <div>
            <b>{zutaten.filter((z) => !z.optional).length}</b>
            <span>{t("Zutaten", lang)}</span>
          </div>
          <div>
            <b>{recipe.steps.length}</b>
            <span>{t("Schritte", lang)}</span>
          </div>
        </div>

        {rawPhase && phase && (
          <div className="card" style={{ background: stil.toenung }}>
            <span className="badge" style={{ background: stil.farbe, color: stil.schrift }}>
              {phase.label}
            </span>
            <p style={{ fontSize: "0.875rem", lineHeight: 1.55, color: "var(--ink)", margin: "10px 0 0" }}>{rezeptHinweis(rawPhase.id, lang)}</p>
          </div>
        )}

        <div className="card">
          <div className="zutaten-kopf">
            <div className="card-h" style={{ margin: 0 }}>
              {t("Zutaten", lang)}
            </div>
            <div className="pillen-stepper">
              <button type="button" aria-label={t("Weniger Portionen", lang)} disabled={portionen <= 1} onClick={() => setPortionen((p) => Math.max(1, p - 1))}>
                −
              </button>
              <span>
                {portionen} {t(portionen === 1 ? "Portion" : "Portionen", lang)}
              </span>
              <button type="button" aria-label={t("Mehr Portionen", lang)} disabled={portionen >= 6} onClick={() => setPortionen((p) => Math.min(6, p + 1))}>
                +
              </button>
            </div>
          </div>
          {zutaten.map((z, i) => (
            <div key={i} className="zutat">
              <span>{z.name}</span>
              <b>{z.menge}</b>
            </div>
          ))}
          <button type="button" className={`liste-btn ${schonDrauf ? "drauf" : ""}`} onClick={aufDieListe} disabled={schonDrauf}>
            {schonDrauf ? `${t("Auf der Einkaufsliste", lang)} ✓` : t("Zutaten auf die Einkaufsliste", lang)}
          </button>
          {/* Die Liste nennt keine Gewuerze, kein Salz, kein Oel zum Anbraten —
              das waere in 162 Rezepten dreimal derselbe Eintrag. Deshalb steht
              daneben, dass sie unvollstaendig ist und das Absicht hat. */}
          <div className="infobox">
            {t(
              "Mengen sind auf dein Kalorienziel umgerechnet. Gewürze, Salz, Öl und alles, was du sonst gern dazunimmst, stehen bewusst nicht in der Liste – die ist ein Vorschlag, kein Rezept zum Abarbeiten.",
              lang,
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-h">{t("Zubereitung", lang)}</div>
          <ol className="schritte-kreis">
            {recipe.steps.map((step, i) => (
              <li key={step}>
                <span>{i + 1}</span>
                <p>{step}</p>
              </li>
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
                  to={mitHerkunft(`/rezept/${phasenPfad}/${r.mealType}`, herkunft.backTo, { date: datumKey })}
                  className="row"
                  style={{ textDecoration: "none" }}
                >
                  <RezeptBild recipe={r} diet={profile.dietType} />
                  <div className="t">
                    <b>{getRecipeTitle(uebersetzt, profile.dietType)}</b>
                    <span>{mealLabel(r.mealType, lang)}</span>
                  </div>
                  <Icon name="chevron" size={16} className="chev" />
                </Link>
              );
            })}
          </div>
        )}

        <div className="card">
          <div className="card-h">{t("Mach was draus", lang)}</div>
          <p style={{ fontSize: "0.875rem", lineHeight: 1.6, color: "var(--ink)", margin: 0 }}>
            {t(
              "Tausch Zutaten, würze anders, nimm mehr oder weniger. Wenn daraus dein Gericht wird, leg es unter Ernährung als eigenes Rezept an – dann steht es dort dauerhaft.",
              lang,
            )}
          </p>
          <Link to="/ernaehrung" className="addset" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", marginTop: 10 }}>
            {t("Eigenes Rezept anlegen →", lang)}
          </Link>
        </div>

        <div className="shelp">
          {t("Jahreszeit:", lang)} {t(SEASON_LABELS[season], lang)}
        </div>

        <SourceNote topic="ernaehrung" />
      </div>
    </>
  );
}

const SEASON_LABELS: Record<string, string> = {
  fruehling: "Frühling",
  sommer: "Sommer",
  herbst: "Herbst",
  winter: "Winter",
};
