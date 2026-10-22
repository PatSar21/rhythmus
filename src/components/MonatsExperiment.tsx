import { useState } from "react";
import { externalLinkProps } from "../lib/openExternal";
import { holeGesamtbild, schickeErgebnis } from "../lib/monatsApi";
import { MINDESTZAHL, ZUFALL_JA, abgabeAus, nimmtAn, type Gesamtbild, type MonatsExperiment } from "../lib/monatsExperiment";
import { kurzbeleg } from "../lib/phaseFakten";
import { SOURCES } from "../lib/sources";
import type { Language } from "../lib/types";

interface Texte {
  titel: string;
  mitmachen: string;
  dabei: string;
  vorbei: string;
  wissenTitel: string;
  beitragenTitel: string;
  beitragenText: (ergebnis: string) => string;
  beitragen: string;
  danke: string;
  fehler: string;
  gesamtbild: string;
  laedt: string;
  zuWenige: (mindest: number) => string;
  zahlen: (n: number, ja: number, nein: number, unklar: number) => string;
  keineStudie: string;
  abgeschlossenTitel: string;
  eureErgebnisse: string;
  abschluss: (n: number, ja: number, nein: number, unklar: number, von: number, bis: number, deutlich: number) => string;
  ergebnisWort: Record<"ja" | "nein" | "unklar", string>;
}

export const MONAT_TEXTE: Record<Language, Texte> = {
  de: {
    titel: "Experiment des Monats",
    mitmachen: "Mitmachen",
    dabei: "Du machst mit. Am Ende kannst du dein Ergebnis anonym beitragen.",
    vorbei: "Das nächste Monats-Experiment kommt mit dem nächsten Update.",
    wissenTitel: "Was Studien dazu sagen",
    beitragenTitel: "Dein Ergebnis beitragen?",
    beitragenText: (e) =>
      `Freiwillig. Geschickt wird nur „${e}“ und welches Experiment es war. Kein Datum, keine Kennung, keine Einträge. Mehrfachabgaben lassen sich ohne Kennung nicht verhindern, deshalb ist das Gesamtbild nur grob.`,
    beitragen: "Anonym beitragen",
    danke: "Danke, dein Ergebnis zählt mit.",
    fehler: "Gerade nicht erreichbar. Versuch es später noch einmal.",
    gesamtbild: "Gesamtbild ansehen",
    laedt: "Wird geladen …",
    zuWenige: (m) => `Noch weniger als ${m} Ergebnisse. Darunter zeigen wir nichts an, damit wenige Abgaben kein Bild vortäuschen.`,
    zahlen: (n, ja, nein, unklar) =>
      `${n} Ergebnisse: Bei ${Math.round((ja / n) * 100)} % zeigte sich ein Unterschied, bei ${Math.round((nein / n) * 100)} % keiner, ${Math.round((unklar / n) * 100)} % hatten zu wenige Einträge.`,
    keineStudie: "Das ist keine Studie: Wer mitmacht, ist nicht zufällig ausgewählt, und jede wertet nur sich selbst aus.",
    abgeschlossenTitel: "Abgeschlossene Experimente",
    eureErgebnisse: "Eure Ergebnisse, keine Studie",
    abschluss: (n, ja, nein, unklar, von, bis, deutlich) =>
      `${n} von euch haben ein Ergebnis beigetragen. Bei ${Math.round((ja / n) * 100)} % zeigte sich ein Unterschied, bei ${Math.round((nein / n) * 100)} % keiner, ${Math.round((unklar / n) * 100)} % hatten zu wenige Einträge. Zum Vergleich: Auch ohne jeden Effekt meldet die Auswertung bei ${von} bis ${bis} % einen Unterschied, bei einem deutlichen Effekt bei etwa ${deutlich} %.`,
    ergebnisWort: { ja: "Unterschied", nein: "kein Unterschied", unklar: "zu wenige Einträge" },
  },
  en: {
    titel: "Experiment of the month",
    mitmachen: "Join in",
    dabei: "You're taking part. At the end you can add your result anonymously.",
    vorbei: "The next monthly experiment comes with the next update.",
    wissenTitel: "What studies say",
    beitragenTitel: "Add your result?",
    beitragenText: (e) =>
      `Optional. Only “${e}” and which experiment it was are sent. No date, no identifier, no entries. Without an identifier, duplicate submissions can't be prevented, so the overall picture is only rough.`,
    beitragen: "Add anonymously",
    danke: "Thanks, your result is counted.",
    fehler: "Not reachable right now. Please try again later.",
    gesamtbild: "See the overall picture",
    laedt: "Loading …",
    zuWenige: (m) => `Fewer than ${m} results so far. Below that we show nothing, so that a few submissions don't fake a picture.`,
    zahlen: (n, ja, nein, unklar) =>
      `${n} results: ${Math.round((ja / n) * 100)} % saw a difference, ${Math.round((nein / n) * 100)} % didn't, ${Math.round((unklar / n) * 100)} % had too few entries.`,
    keineStudie: "This isn't a study: participants aren't randomly selected, and everyone only analyses themselves.",
    abgeschlossenTitel: "Completed experiments",
    eureErgebnisse: "Your results, not a study",
    abschluss: (n, ja, nein, unklar, von, bis, deutlich) =>
      `${n} of you added a result. ${Math.round((ja / n) * 100)} % saw a difference, ${Math.round((nein / n) * 100)} % didn't, ${Math.round((unklar / n) * 100)} % had too few entries. For comparison: even with no effect at all, the analysis reports a difference for ${von} to ${bis} %; with a clear effect, for about ${deutlich} %.`,
    ergebnisWort: { ja: "difference", nein: "no difference", unklar: "too few entries" },
  },
  es: {
    titel: "Experimento del mes",
    mitmachen: "Participar",
    dabei: "Participas. Al final puedes aportar tu resultado de forma anónima.",
    vorbei: "El próximo experimento del mes llegará con la próxima actualización.",
    wissenTitel: "Qué dicen los estudios",
    beitragenTitel: "¿Aportar tu resultado?",
    beitragenText: (e) =>
      `Voluntario. Solo se envía «${e}» y de qué experimento se trata. Sin fecha, sin identificador, sin registros. Sin identificador no se pueden evitar envíos repetidos, así que la imagen general es solo aproximada.`,
    beitragen: "Aportar de forma anónima",
    danke: "Gracias, tu resultado cuenta.",
    fehler: "No disponible ahora mismo. Inténtalo más tarde.",
    gesamtbild: "Ver la imagen general",
    laedt: "Cargando …",
    zuWenige: (m) => `Todavía hay menos de ${m} resultados. Por debajo no mostramos nada, para que pocos envíos no den una imagen engañosa.`,
    zahlen: (n, ja, nein, unklar) =>
      `${n} resultados: en el ${Math.round((ja / n) * 100)} % hubo diferencia, en el ${Math.round((nein / n) * 100)} % no, y el ${Math.round((unklar / n) * 100)} % tenía pocos registros.`,
    keineStudie: "Esto no es un estudio: quienes participan no se eligen al azar y cada una solo se analiza a sí misma.",
    abgeschlossenTitel: "Experimentos terminados",
    eureErgebnisse: "Vuestros resultados, no un estudio",
    abschluss: (n, ja, nein, unklar, von, bis, deutlich) =>
      `${n} de vosotras aportasteis un resultado. En el ${Math.round((ja / n) * 100)} % hubo diferencia, en el ${Math.round((nein / n) * 100)} % no, y el ${Math.round((unklar / n) * 100)} % tenía pocos registros. Para comparar: incluso sin ningún efecto, el análisis indica una diferencia en el ${von} al ${bis} %; con un efecto claro, en torno al ${deutlich} %.`,
    ergebnisWort: { ja: "diferencia", nein: "sin diferencia", unklar: "pocos registros" },
  },
};

export function MonatsWissen({ m, lang }: { m: MonatsExperiment; lang: Language }) {
  return (
    <details className="why">
      <summary>{MONAT_TEXTE[lang].wissenTitel}</summary>
      <p>{m.wissen[lang]}</p>
      <p className="fakt-quellen">
        {m.belege.map((id, i) => (
          <span key={id}>
            {i > 0 && " · "}
            <a {...externalLinkProps(SOURCES[id].url)} className="quellen-link">
              {kurzbeleg(id, lang)}
            </a>
          </span>
        ))}
      </p>
    </details>
  );
}

/** Das Gesamtbild – erst auf Knopfdruck geladen, nie von selbst. */
export function GesamtbildKnopf({ id, lang }: { id: string; lang: Language }) {
  const tx = MONAT_TEXTE[lang];
  const [stand, setStand] = useState<"zu" | "laedt" | "fehler" | Gesamtbild>("zu");
  async function laden() {
    setStand("laedt");
    setStand((await holeGesamtbild(id)) ?? "fehler");
  }
  if (stand === "zu") {
    return (
      <button type="button" className="text-knopf" onClick={() => void laden()}>
        {tx.gesamtbild}
      </button>
    );
  }
  if (stand === "laedt") return <p className="hint" style={{ textAlign: "left" }}>{tx.laedt}</p>;
  if (stand === "fehler") return <p className="hint" style={{ textAlign: "left" }}>{tx.fehler}</p>;
  return (
    <div className="infobox">
      {stand.genug
        ? tx.zahlen(stand.zaehlung.n, stand.zaehlung.ja, stand.zaehlung.nein, stand.zaehlung.unklar)
        : tx.zuWenige(stand.mindest ?? MINDESTZAHL)}{" "}
      {tx.keineStudie}
    </div>
  );
}

/** Unter einem fertigen Monats-Experiment: freiwillig beitragen, dann Gesamtbild. */
export function BeitragenKarte({
  monatsId,
  ergebnis,
  beigetragen,
  genugTeilgenommen,
  lang,
  onBeigetragen,
}: {
  monatsId: string;
  ergebnis: { stand: string; unterschied?: boolean };
  beigetragen: boolean;
  /** Mindestens so viele bewertete Tage wie eine Seite des Vergleichs braucht – sonst verzerrt „unklar“ das Bild. */
  genugTeilgenommen: boolean;
  lang: Language;
  onBeigetragen: () => void;
}) {
  const tx = MONAT_TEXTE[lang];
  const abgabe = abgabeAus(ergebnis);
  const [meldung, setMeldung] = useState<string | null>(null);
  const [sendet, setSendet] = useState(false);

  async function senden() {
    if (!abgabe) return;
    setSendet(true);
    const ok = await schickeErgebnis(monatsId, abgabe);
    setSendet(false);
    if (ok) onBeigetragen();
    setMeldung(ok ? tx.danke : tx.fehler);
  }

  return (
    <div className="monat-beitrag">
      {!beigetragen && abgabe && genugTeilgenommen && nimmtAn(monatsId) && (
        <>
          <b>{tx.beitragenTitel}</b>
          <p className="exp-text">{tx.beitragenText(tx.ergebnisWort[abgabe])}</p>
          <button type="button" className="pbtn ghost" disabled={sendet} onClick={() => void senden()}>
            {tx.beitragen}
          </button>
        </>
      )}
      {meldung && <p className="hint" style={{ textAlign: "left" }}>{meldung}</p>}
      <GesamtbildKnopf id={monatsId} lang={lang} />
    </div>
  );
}

/**
 * Ein abgeschlossenes Monats-Experiment. Studien und eigene Ergebnisse stehen
 * getrennt, der Zufallswert immer daneben, und es folgt keine Empfehlung.
 */
export function AbschlussKarte({ m, frage, lang }: { m: MonatsExperiment; frage: string; lang: Language }) {
  const tx = MONAT_TEXTE[lang];
  const a = m.abschluss;
  if (!a || a.n < MINDESTZAHL) return null;
  return (
    <div className="card exp-karte">
      <b className="exp-titel">{frage}</b>
      <MonatsWissen m={m} lang={lang} />
      <div className="monat-beitrag">
        <b>{tx.eureErgebnisse}</b>
        <p className="exp-text">{tx.abschluss(a.n, a.ja, a.nein, a.unklar, ZUFALL_JA.von, ZUFALL_JA.bis, ZUFALL_JA.deutlich)}</p>
        <p className="hint" style={{ textAlign: "left" }}>{tx.keineStudie}</p>
      </div>
    </div>
  );
}
