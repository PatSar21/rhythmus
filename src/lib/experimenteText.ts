import type { Ergebnis, Experiment } from "./experimente";
import type { Language } from "./types";

const zahl = (x: number, lang: Language) => (lang === "en" ? x.toFixed(1) : x.toFixed(1).replace(".", ","));

export function fensterText(e: Experiment, lang: Language): string {
  if (e.fenster === "periode3")
    return lang === "en" ? "the first 3 days of your period" : lang === "es" ? "los 3 primeros días de la regla" : "den ersten 3 Periodentagen";
  return lang === "en" ? "the 5 days before your period" : lang === "es" ? "los 5 días antes de la regla" : "den 5 Tagen vor der Periode";
}

/** Das Ergebnis in Worten: Zahlen, keine Deutung, kein Rat. */
export function ergebnisText(e: Experiment, r: Extract<Ergebnis, { stand: "fertig" }>, lang: Language): { titel: string; text: string; hinweis: string } {
  const a = zahl(r.mittelA, lang);
  const b = zahl(r.mittelB, lang);
  const d = zahl(Math.abs(r.abstand), lang);
  const p = lang === "en" ? r.p.toFixed(3) : r.p.toFixed(3).replace(".", ",");
  const hoeher = r.abstand > 0;

  if (e.art === "zyklus") {
    const f = fensterText(e, lang);
    const titel = r.unterschied
      ? lang === "en"
        ? `Yes, ${hoeher ? "higher" : "lower"} in ${f}`
        : lang === "es"
          ? `Sí, ${hoeher ? "más alto" : "más bajo"} en ${f}`
          : `Ja, in ${f} ${hoeher ? "höher" : "niedriger"}`
      : lang === "en"
        ? "No difference found"
        : lang === "es"
          ? "No se aprecia diferencia"
          : "Kein Unterschied erkennbar";
    const text =
      lang === "en"
        ? `${e.messgroesse}: on average ${a} in ${f} and ${b} on the other days (difference ${d} points, ${r.zyklen} cycles, p = ${p}).`
        : lang === "es"
          ? `${e.messgroesse}: de media ${a} en ${f} y ${b} el resto de días (diferencia ${d} puntos, ${r.zyklen} ciclos, p = ${p}).`
          : `${e.messgroesse}: im Mittel ${a} in ${f} und ${b} an den übrigen Tagen (Abstand ${d} Punkte, ${r.zyklen} Zyklen, p = ${p}).`;
    const hinweis = r.unterschied
      ? lang === "en"
        ? "This describes your entries, not a cause, and it is not a diagnosis."
        : lang === "es"
          ? "Esto describe tus anotaciones, no una causa, y no es un diagnóstico."
          : "Das beschreibt deine Einträge, keine Ursache, und ist keine Diagnose."
      : lang === "en"
        ? "That does not mean there is no difference – only that it was not visible in these cycles."
        : lang === "es"
          ? "Eso no significa que no haya diferencia, solo que no se vio en estos ciclos."
          : "Das heißt nicht, dass es keinen Unterschied gibt – nur, dass er in diesen Zyklen nicht zu sehen war.";
    return { titel, text, hinweis };
  }

  const g = e.gewohnheit ?? "";
  const titel = r.unterschied
    ? lang === "en"
      ? `Yes, ${hoeher ? "higher" : "lower"} with “${g}”`
      : lang === "es"
        ? `Sí, ${hoeher ? "más alto" : "más bajo"} con «${g}»`
        : `Ja, mit „${g}“ ${hoeher ? "höher" : "niedriger"}`
    : lang === "en"
      ? "No difference found"
      : lang === "es"
        ? "No se aprecia diferencia"
        : "Kein Unterschied erkennbar";
  const text =
    lang === "en"
      ? `${e.messgroesse}: on average ${a} on ${r.tageA} days with and ${b} on ${r.tageB} days without (difference ${d} points, p = ${p}).`
      : lang === "es"
        ? `${e.messgroesse}: de media ${a} en ${r.tageA} días con y ${b} en ${r.tageB} días sin (diferencia ${d} puntos, p = ${p}).`
        : `${e.messgroesse}: im Mittel ${a} an ${r.tageA} Tagen mit und ${b} an ${r.tageB} Tagen ohne (Abstand ${d} Punkte, p = ${p}).`;
  const hinweis = r.unterschied
    ? lang === "en"
      ? "Because the app assigned the days at random, this points to an effect of the habit – for you and for these weeks. You knew which days were which, and that alone can change how you rate."
      : lang === "es"
        ? "Como la app repartió los días al azar, esto apunta a un efecto del hábito, para ti y en estas semanas. Sabías qué días tocaba, y eso por sí solo puede cambiar cómo valoras."
        : "Weil die App die Tage zufällig verteilt hat, spricht das für einen Einfluss der Gewohnheit – bei dir und in diesen Wochen. Du wusstest aber, welcher Tag welcher war, und das allein kann die Bewertung verändern."
    : lang === "en"
      ? "That does not mean the habit has no effect – only that none was visible in these four weeks."
      : lang === "es"
        ? "Eso no significa que el hábito no tenga efecto, solo que no se vio en estas cuatro semanas."
        : "Das heißt nicht, dass die Gewohnheit nichts bewirkt – nur, dass in diesen vier Wochen nichts zu sehen war.";
  return { titel, text, hinweis };
}
