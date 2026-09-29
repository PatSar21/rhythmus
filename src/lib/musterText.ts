import type { Fenster, MusterBefund, MusterStand } from "./muster";
import type { Language, SymptomId } from "./types";

/**
 * Die Sätze zu "Dein Muster", je Sprache ausgeschrieben.
 *
 * Nicht über das `t()`-Wörterbuch, weil Zahlen mitten im Satz stehen und die
 * Wortstellung je Sprache wechselt ("an 11 von 16 Tagen" / "on 11 of 16 days" /
 * "en 11 de 16 días"). Gleiches Vorgehen wie `helpContent.ts`.
 *
 * Grundsatz: Zahlen nennen, nicht deuten. Kein "dein Körper braucht", kein
 * "du solltest". Was die Nutzerin daraus macht, entscheidet sie.
 */

const SYMPTOM: Record<Language, Partial<Record<SymptomId, string>>> = {
  de: { kopfschmerz: "Kopfschmerz", muedigkeit: "Müdigkeit", kraempfe: "Krämpfe", heisshunger: "Heißhunger", gute_laune: "Gute Laune" },
  en: { kopfschmerz: "Headache", muedigkeit: "Tiredness", kraempfe: "Cramps", heisshunger: "Cravings", gute_laune: "Good mood" },
  es: { kopfschmerz: "Dolor de cabeza", muedigkeit: "Cansancio", kraempfe: "Calambres", heisshunger: "Antojos", gute_laune: "Buen humor" },
};

function fensterText(f: Fenster, lang: Language): string {
  if (f.art === "vor") {
    return lang === "en"
      ? `in the ${f.breite} days before your period`
      : lang === "es"
        ? `en los ${f.breite} días antes de la regla`
        : `in den ${f.breite} Tagen vor der Periode`;
  }
  return lang === "en"
    ? `on the first ${f.breite} days of your period`
    : lang === "es"
      ? `en los primeros ${f.breite} días de la regla`
      : `an den ersten ${f.breite} Periodentagen`;
}

export function befundTitel(b: MusterBefund, lang: Language): string {
  if (b.reihe.art === "energie") return lang === "en" ? "Energy" : lang === "es" ? "Energía" : "Energie";
  return SYMPTOM[lang][b.reihe.symptom] ?? b.reihe.symptom;
}

/** z. B. "In den 4 Tagen vor der Periode öfter „Niedrig“: an 11 von 16 Tagen, sonst an 9 von 60." */
export function befundSatz(b: MusterBefund, lang: Language): string {
  const wo = fensterText(b.fenster, lang);
  const { treffer: a, tage: n } = b.imFenster;
  const { treffer: c, tage: m } = b.sonst;
  let was: string;
  if (b.reihe.art === "energie") {
    const stufe =
      b.richtung === "tiefer"
        ? lang === "en" ? "“Low”" : lang === "es" ? "«Baja»" : "„Niedrig“"
        : lang === "en" ? "“Good”" : lang === "es" ? "«Buena»" : "„Gut“";
    was = lang === "en" ? `more often ${stufe}` : lang === "es" ? `más a menudo ${stufe}` : `öfter ${stufe}`;
  } else {
    was =
      b.richtung === "hoeher"
        ? lang === "en" ? "more often" : lang === "es" ? "con más frecuencia" : "häufiger"
        : lang === "en" ? "less often" : lang === "es" ? "con menos frecuencia" : "seltener";
  }
  const Wo = wo.charAt(0).toUpperCase() + wo.slice(1);
  if (lang === "en") return `${Wo} ${was}: on ${a} of ${n} days, otherwise on ${c} of ${m}.`;
  if (lang === "es") return `${Wo} ${was}: ${a} de ${n} días; el resto del tiempo, ${c} de ${m}.`;
  return `${Wo} ${was}: an ${a} von ${n} Tagen, sonst an ${c} von ${m}.`;
}

export function standSatz(s: MusterStand, lang: Language): string {
  if (s.stand === "zu_wenig") {
    const z = s.fehlen;
    if (lang === "en") return `${z} more completed cycle${z === 1 ? "" : "s"}, then Rhythmus checks your entries for the first time.`;
    if (lang === "es") return `${z} ciclo${z === 1 ? "" : "s"} completo${z === 1 ? "" : "s"} más y Rhythmus revisará tus registros por primera vez.`;
    return `Noch ${z} abgeschlossene${z === 1 ? "r Zyklus" : " Zyklen"}, dann prüft Rhythmus deine Einträge zum ersten Mal.`;
  }
  if (s.stand === "nichts") {
    const n = s.abgeschlossen;
    if (lang === "en") return `Across ${n} cycles, nothing in your entries clearly repeats at the same point in the cycle. That's a common result: Rhythmus only reports what shows up clearly and repeatedly.`;
    if (lang === "es") return `En ${n} ciclos, nada en tus registros se repite con claridad en el mismo momento del ciclo. Es un resultado frecuente: Rhythmus solo señala lo que aparece de forma clara y repetida.`;
    return `In deinen Einträgen aus ${n} Zyklen kehrt nichts erkennbar an derselben Stelle im Zyklus wieder. Das ist ein häufiges Ergebnis: Rhythmus meldet nur, was deutlich und wiederholt auftritt.`;
  }
  const n = s.abgeschlossen;
  if (lang === "en") return `From your entries across ${n} cycles:`;
  if (lang === "es") return `De tus registros de ${n} ciclos:`;
  return `Aus deinen Einträgen von ${n} Zyklen:`;
}

export const WAS_GEPRUEFT: Record<Language, string> = {
  de: "Geprüft wird, ob deine Energie oder ein Symptom an denselben Stellen im Zyklus wiederkehrt: in den Tagen vor der Periode und an den ersten Periodentagen.",
  en: "Rhythmus checks whether your energy or a symptom keeps coming back at the same points in your cycle: in the days before your period and on its first days.",
  es: "Se comprueba si tu energía o algún síntoma se repite en los mismos momentos del ciclo: en los días antes de la regla y en sus primeros días.",
};

export const WIE_GEPRUEFT: Record<Language, { titel: string; text: string }> = {
  de: {
    titel: "Wie wir das prüfen",
    text: "Rhythmus schaut nur auf zwei Stellen im Zyklus. Wochentage werden herausgerechnet, damit ein regelmäßig schlechter Montag nicht als Zyklusmuster erscheint. Jede Beobachtung wird mit zufällig verschobenen Fassungen deiner eigenen Einträge verglichen, und gemeldet wird erst, wenn sie zwei Auswertungen hintereinander standhält. So entstehen selten Scheinmuster. Die Kehrseite: Manches, das es gibt, bleibt lange unentdeckt.",
  },
  en: {
    titel: "How we check",
    text: "Rhythmus only looks at two points in the cycle. Weekdays are factored out so that a regularly bad Monday doesn't show up as a cycle pattern. Each observation is compared with randomly shifted versions of your own entries, and it's only reported once it holds up in two checks in a row. That keeps false patterns rare. The flip side: some real ones stay undetected for a long time.",
  },
  es: {
    titel: "Cómo lo comprobamos",
    text: "Rhythmus solo mira dos momentos del ciclo. Los días de la semana se descuentan, para que un lunes malo de forma habitual no parezca un patrón del ciclo. Cada observación se compara con versiones desplazadas al azar de tus propios registros, y solo se señala cuando se mantiene en dos revisiones seguidas. Así casi no aparecen patrones falsos. La otra cara: algunos reales tardan mucho en detectarse.",
  },
};

export const KEINE_DIAGNOSE: Record<Language, string> = {
  de: "Das beschreibt deine Einträge. Es ist keine Diagnose und keine Empfehlung.",
  en: "This describes your entries. It is neither a diagnosis nor a recommendation.",
  es: "Esto describe tus registros. No es un diagnóstico ni una recomendación.",
};

/** Hinweis auf der Startseite, wenn eine bestätigte Stelle "vor der Periode" bevorsteht. */
export function vorschauSatz(b: MusterBefund, tageBisPeriode: number, lang: Language): string {
  const kern = befundSatz(b, lang);
  if (lang === "en") return `${kern} Your next period is expected in about ${tageBisPeriode} day${tageBisPeriode === 1 ? "" : "s"}.`;
  if (lang === "es") return `${kern} La próxima regla se espera en unos ${tageBisPeriode} día${tageBisPeriode === 1 ? "" : "s"}.`;
  return `${kern} Die nächste Periode wird in etwa ${tageBisPeriode} Tag${tageBisPeriode === 1 ? "" : "en"} erwartet.`;
}

export const AUS_DEINEN_EINTRAEGEN: Record<Language, string> = {
  de: "Aus deinen Einträgen",
  en: "From your entries",
  es: "De tus registros",
};

export const DEIN_MUSTER: Record<Language, string> = { de: "Dein Muster", en: "Your pattern", es: "Tu patrón" };
