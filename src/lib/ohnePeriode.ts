import { differenceInCalendarDays, format, subDays } from "date-fns";
import { parseLocalDateKey } from "./cycle";
import { istBlutung } from "./symptoms";
import type { EnergyCheckIn, Language, LifeStageId, PeriodLog, SymptomId, SymptomLog, UserProfile } from "./types";

/**
 * Rhythmus ohne Periode.
 *
 * Eine Nutzerin in der Postmenopause musste bis 1.8.x bei jeder Einrichtung
 * ein Periodendatum angeben, und die App zeigte ihr danach Zyklustag,
 * Eisprung und "Periode eintragen". Wer keine Periode (mehr) hat – nach der
 * Menopause, nach einer Gebaermutterentfernung, unter Verhuetung ohne
 * Blutung –, bekam so eine Rechnung, die zu ihr gar nicht passt.
 *
 * Der Modus haengt an `UserProfile.ohnePeriodeSeit`. Er schaltet die
 * Zyklusrechnung ab (keine Phasen, kein Eisprung, keine Vorhersage, Rezepte
 * ohne Phasenfilter) und laesst Energie, Symptome, Training und Ernaehrung
 * unveraendert. Eine Blutung laesst sich weiter eintragen; jede Blutung nach
 * dem Datum der Angabe ist ein Anlass im Zyklusbericht, weil der NHS jede
 * Blutung nach der Menopause abklaeren laesst (Artikel "nach-der-menopause").
 *
 * Wer "Menopause & danach" waehlt, bekommt den Modus gleich mit – die
 * Lebensphase setzt zwoelf Monate ohne Periode voraus. Abschalten laesst er
 * sich jederzeit in den Einstellungen.
 */

export const OHNE_PERIODE_ARTIKEL = "nach-der-menopause";

export function ohnePeriode(profile: Pick<UserProfile, "ohnePeriodeSeit">): boolean {
  return Boolean(profile.ohnePeriodeSeit);
}

/** Welcher Wert beim Wechsel der Lebensphase gilt: Menopause schaltet den Modus ein, sonst bleibt er, wie er ist. */
export function ohnePeriodeNachLebensphase(stage: LifeStageId, bisher: string | undefined, heute: string): string | undefined {
  if (stage === "menopause") return bisher ?? heute;
  return bisher;
}

/** Blutungen, die nach der Angabe "keine Periode" eingetragen wurden – jüngste zuerst. */
export function blutungenSeit(periodLogs: PeriodLog[], seit: string | undefined): PeriodLog[] {
  if (!seit) return [];
  return periodLogs.filter((l) => l.startDate >= seit).sort((a, b) => b.startDate.localeCompare(a.startDate));
}

export interface Rueckblick {
  tage: number;
  /** Tage mit Check-in je Stufe. */
  energie: Record<EnergyCheckIn["level"], number>;
  /** Häufigste Symptome: [id, Tage], höchstens fünf. */
  symptome: [SymptomId, number][];
}

/**
 * Die letzten Wochen ohne Zyklusbezug: wie oft welche Energie, welche Symptome
 * an wie vielen Tagen. Reine Zählung, keine Bewertung – ohne Zyklus gibt es
 * keinen Vergleichszeitraum, gegen den sich ein Muster prüfen ließe.
 */
export function rueckblick(checkIns: EnergyCheckIn[], symptomLogs: SymptomLog[], heute: Date = new Date(), tage = 30): Rueckblick {
  const grenze = format(subDays(heute, tage - 1), "yyyy-MM-dd");
  const bis = format(heute, "yyyy-MM-dd");
  const imFenster = (d: string) => d >= grenze && d <= bis;
  const energie: Rueckblick["energie"] = { niedrig: 0, ok: 0, gut: 0 };
  for (const c of checkIns) if (imFenster(c.date)) energie[c.level] += 1;
  const zaehlung = new Map<SymptomId, number>();
  for (const l of symptomLogs) {
    if (!imFenster(l.date)) continue;
    for (const s of l.symptoms) if (!istBlutung(s)) zaehlung.set(s, (zaehlung.get(s) ?? 0) + 1);
  }
  const symptome = [...zaehlung.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5);
  return { tage, energie, symptome };
}

/** Tage seit der jüngsten eingetragenen Blutung, oder null. */
export function tageSeitLetzterBlutung(periodLogs: PeriodLog[], heute: Date = new Date()): number | null {
  const letzte = [...periodLogs].sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
  return letzte ? differenceInCalendarDays(heute, parseLocalDateKey(letzte.startDate)) : null;
}

interface Texte {
  schalter: string;
  schalterHilfe: string;
  menopauseHinweis: string;
  heroTag: string;
  heroTitel: string;
  heroText: string;
  heroLink: string;
  kachelSymptome: string;
  navLabel: string;
  seitenTitel: string;
  seitenUnter: string;
  karteTitel: string;
  karteText: string;
  blutungTitel: string;
  blutungText: string;
  blutungKnopf: string;
  blutungEingetragen: (datum: string) => string;
  zurueck: string;
  mehr: string;
  kalenderTitel: string;
  kalenderHilfe: string;
  keineBlutung: string;
  rueckblickTitel: (tage: number) => string;
  rueckblickLeer: string;
  energieZeile: string;
  symptomZeile: string;
  keineSymptome: string;
  tageEinheit: (n: number) => string;
  rueckblickHinweis: string;
  symptomeHilfe: string;
  berichtLink: string;
  ernaehrungTitel: string;
  ernaehrungText: string;
  onboardingTitel: string;
  onboardingUnter: string;
  onboardingAn: string;
}

export const OHNE_TEXTE: Record<Language, Texte> = {
  de: {
    schalter: "Ich habe keine Periode (mehr)",
    schalterHilfe:
      "Zum Beispiel nach der Menopause, nach einer Gebärmutterentfernung oder wenn die Blutung durch Verhütung ausbleibt. Rhythmus rechnet dann keine Zyklusphasen, keinen Eisprung und keine Periode voraus. Energie, Symptome, Training und Ernährung bleiben.",
    menopauseHinweis: "Mit „Menopause & danach“ schaltet Rhythmus die Zyklusrechnung ab. Hast du doch noch deine Periode, stell das unter „Zyklus“ wieder um.",
    heroTag: "Ohne Zyklusrechnung",
    heroTitel: "Dein Tag",
    heroText: "Ohne Periode gibt es keine Zyklusphasen, die Rhythmus ausrechnen könnte. Energie, Symptome und Training trägst du wie gewohnt ein.",
    heroLink: "Was nach der letzten Periode zählt",
    kachelSymptome: "Symptome heute",
    navLabel: "Körper",
    seitenTitel: "Dein Körper",
    seitenUnter: "Ohne Zyklusrechnung",
    karteTitel: "Ohne Periode in Rhythmus",
    karteText:
      "Du hast angegeben, keine Periode (mehr) zu haben. Deshalb zeigt Rhythmus keine Zyklusphasen, keinen Eisprung und keine Vorhersage. Rezepte werden nach Jahreszeit ausgewählt, nicht nach Phase.",
    blutungTitel: "Und wenn du doch blutest?",
    blutungText:
      "Trag es im Kalender ein. Nach der Menopause sollte jede Blutung ärztlich abgeklärt werden, auch wenn es nur wenig war oder nur einmal. Meist ist es harmlos, selten steckt Gebärmutterkrebs dahinter. Der Zyklusbericht nennt die Blutung dann unter „Themen für deinen Termin“.",
    blutungKnopf: "Blutung eintragen",
    blutungEingetragen: (d) => `Eingetragene Blutung am ${d}. Hast du sie schon ärztlich abklären lassen?`,
    zurueck: "Du hast doch wieder deine Periode? Unter Einstellungen → Zyklus schaltest du die Zyklusrechnung wieder ein.",
    mehr: "Zum Artikel: Nach der letzten Periode",
    kalenderTitel: "Blutung eintragen",
    kalenderHilfe: "Für den Fall, dass du doch blutest. Nach der Menopause gehört jede Blutung ärztlich abgeklärt.",
    keineBlutung: "Keine Blutung eingetragen.",
    rueckblickTitel: (n) => `Deine letzten ${n} Tage`,
    rueckblickLeer: "Noch keine Einträge in den letzten Wochen. Sobald du Energie oder Symptome einträgst, steht hier, wie oft was vorkam.",
    energieZeile: "Energie",
    symptomZeile: "Häufigste Symptome",
    keineSymptome: "Keine Symptome eingetragen.",
    tageEinheit: (n) => (n === 1 ? "1 Tag" : `${n} Tage`),
    rueckblickHinweis:
      "Eine Zählung deiner Einträge, keine Auswertung. Ohne Zyklus fehlt ein Vergleichszeitraum, gegen den sich ein Muster prüfen ließe. Belasten dich Beschwerden, ist das einen Termin wert, egal wie oft sie hier stehen.",
    symptomeHilfe: "Wird sofort gespeichert. Der Reiter „Verlauf“ zählt, wie oft was vorkam.",
    berichtLink: "Themen für deinen Termin",
    ernaehrungTitel: "Ohne Zyklusphase",
    ernaehrungText:
      "Die Rezeptideen sind nach Jahreszeit ausgewählt. Was für deine Lebensphase bekannt ist, steht weiter unten mit Quellen.",
    onboardingTitel: "Ohne Periode",
    onboardingUnter: "Rhythmus rechnet dann keinen Zyklus. Du kannst das jederzeit in den Einstellungen ändern.",
    onboardingAn: "Gut, dann braucht Rhythmus kein Periodendatum.",
  },
  en: {
    schalter: "I don't have periods (any more)",
    schalterHilfe:
      "For example after menopause, after a hysterectomy or when contraception stops your bleeding. Rhythmus then doesn't calculate cycle phases, ovulation or your next period. Energy, symptoms, training and nutrition stay.",
    menopauseHinweis: "With “Menopause & Beyond” Rhythmus turns off the cycle calculation. If you do still have periods, switch it back under “Cycle”.",
    heroTag: "No cycle calculation",
    heroTitel: "Your day",
    heroText: "Without periods there are no cycle phases for Rhythmus to calculate. Log energy, symptoms and training as usual.",
    heroLink: "What matters after your last period",
    kachelSymptome: "Symptoms today",
    navLabel: "Body",
    seitenTitel: "Your body",
    seitenUnter: "No cycle calculation",
    karteTitel: "Rhythmus without periods",
    karteText:
      "You've said you don't have periods (any more). So Rhythmus shows no cycle phases, no ovulation and no prediction. Recipes are chosen by season, not by phase.",
    blutungTitel: "What if you do bleed?",
    blutungText:
      "Log it in the calendar. After menopause, any bleeding should be checked by a doctor, even if it was only a little or only once. It's usually harmless; rarely it's a sign of womb cancer. The cycle report then lists it under “Topics for your appointment”.",
    blutungKnopf: "Log bleeding",
    blutungEingetragen: (d) => `Bleeding logged on ${d}. Have you had it checked by a doctor yet?`,
    zurueck: "Your periods are back? Turn the cycle calculation on again under Settings → Cycle.",
    mehr: "Read the article: After your last period",
    kalenderTitel: "Log bleeding",
    kalenderHilfe: "In case you do bleed. After menopause, any bleeding should be checked by a doctor.",
    keineBlutung: "No bleeding logged.",
    rueckblickTitel: (n) => `Your last ${n} days`,
    rueckblickLeer: "No entries in recent weeks yet. Once you log energy or symptoms, this shows how often what came up.",
    energieZeile: "Energy",
    symptomZeile: "Most frequent symptoms",
    keineSymptome: "No symptoms logged.",
    tageEinheit: (n) => (n === 1 ? "1 day" : `${n} days`),
    rueckblickHinweis:
      "A count of your entries, not an analysis. Without a cycle there's no comparison period to test a pattern against. If symptoms bother you, that's worth an appointment, however often they appear here.",
    symptomeHilfe: "Saved straight away. The “History” tab counts how often what came up.",
    berichtLink: "Topics for your appointment",
    ernaehrungTitel: "No cycle phase",
    ernaehrungText: "The recipe ideas are chosen by season. What's known for your life stage is further down, with sources.",
    onboardingTitel: "No periods",
    onboardingUnter: "Rhythmus then won't calculate a cycle. You can change this any time in the settings.",
    onboardingAn: "Fine, then Rhythmus doesn't need a period date.",
  },
  es: {
    schalter: "No tengo la regla (o ya no)",
    schalterHilfe:
      "Por ejemplo, tras la menopausia, tras una histerectomía o cuando el anticonceptivo hace que no sangres. Rhythmus deja de calcular fases del ciclo, ovulación y próxima regla. La energía, los síntomas, el entrenamiento y la alimentación se quedan.",
    menopauseHinweis: "Con «Menopausia y después», Rhythmus desactiva el cálculo del ciclo. Si aún tienes la regla, vuelve a activarlo en «Ciclo».",
    heroTag: "Sin cálculo del ciclo",
    heroTitel: "Tu día",
    heroText: "Sin regla no hay fases del ciclo que Rhythmus pueda calcular. Registra energía, síntomas y entrenamiento como siempre.",
    heroLink: "Qué cuenta después de la última regla",
    kachelSymptome: "Síntomas hoy",
    navLabel: "Cuerpo",
    seitenTitel: "Tu cuerpo",
    seitenUnter: "Sin cálculo del ciclo",
    karteTitel: "Rhythmus sin regla",
    karteText:
      "Has indicado que no tienes la regla (o ya no). Por eso Rhythmus no muestra fases del ciclo, ni ovulación, ni previsión. Las recetas se eligen según la estación, no según la fase.",
    blutungTitel: "¿Y si aun así sangras?",
    blutungText:
      "Anótalo en el calendario. Después de la menopausia, cualquier sangrado debe revisarlo un médico, aunque haya sido poco o una sola vez. Casi siempre es inofensivo; rara vez es señal de cáncer de endometrio. El informe del ciclo lo señala entonces en «Temas para tu consulta».",
    blutungKnopf: "Anotar sangrado",
    blutungEingetragen: (d) => `Sangrado anotado el ${d}. ¿Ya lo ha revisado un médico?`,
    zurueck: "¿Te ha vuelto la regla? Vuelve a activar el cálculo del ciclo en Ajustes → Ciclo.",
    mehr: "Ver el artículo: después de la última regla",
    kalenderTitel: "Anotar sangrado",
    kalenderHilfe: "Por si aun así sangras. Después de la menopausia, cualquier sangrado debe revisarlo un médico.",
    keineBlutung: "No hay ningún sangrado anotado.",
    rueckblickTitel: (n) => `Tus últimos ${n} días`,
    rueckblickLeer: "Todavía no hay registros en las últimas semanas. Cuando anotes energía o síntomas, aquí verás con qué frecuencia aparece cada cosa.",
    energieZeile: "Energía",
    symptomZeile: "Síntomas más frecuentes",
    keineSymptome: "No hay síntomas anotados.",
    tageEinheit: (n) => (n === 1 ? "1 día" : `${n} días`),
    rueckblickHinweis:
      "Un recuento de tus registros, no un análisis. Sin ciclo no hay un periodo de comparación con el que comprobar un patrón. Si las molestias te afectan, merece la pena consultarlo, aparezcan aquí las veces que aparezcan.",
    symptomeHilfe: "Se guarda al instante. La pestaña «Historial» cuenta con qué frecuencia aparece cada cosa.",
    berichtLink: "Temas para tu consulta",
    ernaehrungTitel: "Sin fase del ciclo",
    ernaehrungText: "Las ideas de recetas se eligen según la estación. Lo que se sabe de tu etapa de vida está más abajo, con fuentes.",
    onboardingTitel: "Sin regla",
    onboardingUnter: "Rhythmus no calculará ningún ciclo. Puedes cambiarlo cuando quieras en los ajustes.",
    onboardingAn: "Bien, entonces Rhythmus no necesita una fecha de regla.",
  },
};
