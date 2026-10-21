import { useMemo, useState } from "react";
import { useAppState } from "../context/AppState";
import { SubPage } from "../components/AppScreen";
import { Icon } from "../components/icons";
import { useToast } from "../components/Toast";
import { getEffectiveCycleParams } from "../lib/cycle";
import { t } from "../lib/i18n";
import { baueZyklusbericht, type Zeitraum } from "../lib/zyklusbericht";
import type { BerichtOptionen } from "../lib/zyklusberichtPdf";
import { teileBinaerdatei } from "../lib/download";
import { Link } from "react-router-dom";
import { mitHerkunft } from "../lib/herkunft";
import { SCHWELLE_ART, SCHWELLE_TEXT, TERMIN_UI, terminAnlaesse } from "../lib/terminFragen";
import { ansicht, artikel } from "../lib/wissen";

type Zustand = "bereit" | "erstellt_wird" | "fertig";

/**
 * Export-Screen fuer den Zyklusbericht (Handoff v4, Screen 9). Alles passiert
 * auf dem Geraet; jsPDF und die Schriften werden erst beim Tippen geladen.
 */
export default function BerichtPage() {
  const { profile, periodLogs, symptomLogs } = useAppState();
  const lang = profile.language;
  const toast = useToast();
  const [zeitraum, setZeitraum] = useState<Zeitraum>(6);
  const [opt, setOpt] = useState<BerichtOptionen>({ zyklen: true, symptome: true, blutung: true, fragen: true, name: false });
  const [zustand, setZustand] = useState<Zustand>("bereit");
  const [pdf, setPdf] = useState<Uint8Array | null>(null);

  const bericht = useMemo(() => baueZyklusbericht(periodLogs, symptomLogs, zeitraum), [periodLogs, symptomLogs, zeitraum]);
  const anlaesse = useMemo(() => terminAnlaesse(bericht, periodLogs, symptomLogs, lang, new Date(), { lifeStage: profile.lifeStage, alter: profile.age || null, ohnePeriodeSeit: profile.ohnePeriodeSeit }),
    [bericht, periodLogs, symptomLogs, lang, profile.lifeStage, profile.age, profile.ohnePeriodeSeit]);
  const ui = TERMIN_UI[lang];
  const pmds = artikel("pmds-mehr-als-pms");
  const krise = pmds ? ansicht(pmds, lang).body[0][1] : null;
  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs, profile.periodLength);
  const jetzt = new Date();
  const dateiname = `Zyklusbericht_${opt.name && profile.name ? profile.name.replace(/[^\p{L}\p{N}-]+/gu, "_") + "_" : ""}${jetzt.getFullYear()}-${String(jetzt.getMonth() + 1).padStart(2, "0")}.pdf`;
  const zeitraumText =
    bericht.von && bericht.bis
      ? `${new Date(bericht.von).toLocaleDateString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "de-DE", { month: "short", year: "numeric" })} – ${new Date(bericht.bis).toLocaleDateString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "de-DE", { month: "short", year: "numeric" })}`
      : t("noch kein abgeschlossener Zyklus", lang);

  function aendern(fn: () => void) {
    fn();
    setZustand("bereit");
    setPdf(null);
  }

  async function erstellen() {
    if (!opt.zyklen && !opt.symptome && !opt.blutung) {
      toast(t("Wähle mindestens einen Inhalt aus.", lang));
      return;
    }
    if (bericht.zyklen.length === 0) {
      toast(t("Dafür braucht es mindestens zwei eingetragene Perioden.", lang));
      return;
    }
    setZustand("erstellt_wird");
    try {
      const { erstelleZyklusberichtPdf } = await import("../lib/zyklusberichtPdf");
      const bytes = await erstelleZyklusberichtPdf(bericht, opt, {
        name: profile.name,
        alter: profile.age || null,
        lang,
        zyklusLaenge: cycleParams.cycleLength,
        periodenLaenge: cycleParams.menstruationLength,
      }, anlaesse);
      setPdf(bytes);
      setZustand("fertig");
    } catch {
      setZustand("bereit");
      toast(t("Der Bericht ließ sich nicht erstellen.", lang));
    }
  }

  async function teilen() {
    if (!pdf) return;
    const ergebnis = await teileBinaerdatei(dateiname, pdf, "application/pdf");
    if (ergebnis === "geladen") toast(t("PDF gespeichert", lang));
  }

  const schalter: { key: keyof BerichtOptionen; label: string }[] = [
    { key: "zyklen", label: "Zykluslängen und Periode" },
    { key: "symptome", label: "Symptome nach Zyklustag" },
    { key: "blutung", label: "Blutungsstärke" },
    { key: "fragen", label: "Fragen für das Gespräch" },
    { key: "name", label: "Name auf dem Bericht" },
  ];

  return (
    <SubPage backTo="/zyklus?tab=verlauf" backLabel={t("← Zyklus", lang)} title={t("Zyklusbericht", lang)}>
      <p className="bericht-zweck">
        {t("Deine Einträge auf einer Seite – zum Mitnehmen in die gynäkologische Praxis oder zum Weiterleiten.", lang)}
      </p>

      <div className="bericht-vorschau">
        <div className="mini-seite" aria-hidden="true">
          <i className="mk" />
          <i className="mm" />
          <i className="mz" />
          {opt.zyklen && <i className="mt" />}
          {opt.symptome && <i className="mh" />}
          {opt.blutung && <i className="mb" />}
        </div>
        <div className="bericht-info">
          <b>{opt.fragen && anlaesse.length ? "A4" : t("1 Seite · A4", lang)}</b>
          <span>
            {bericht.zyklen.length} {t(bericht.zyklen.length === 1 ? "Zyklus" : "Zyklen", lang)} · {zeitraumText}
          </span>
          <span className="lokal">
            <Icon name="lock" size={14} /> {t("Wird auf deinem Gerät erstellt. Nichts wird hochgeladen.", lang)}
          </span>
        </div>
      </div>

      <div className="slabel">{ui.titel}</div>
      <div className="card termin">
        <p className="termin-einleitung">{ui.einleitung}</p>
        <p className="termin-schwelle">{SCHWELLE_TEXT[lang].pruefung}</p>
        {bericht.zyklen.length < 2 && anlaesse.length === 0 && <p className="termin-leer">{ui.kein}</p>}
        {bericht.zyklen.length >= 2 && anlaesse.length === 0 && <p className="termin-leer">{ui.leer}</p>}
        {anlaesse.map((a) => {
          const art = artikel(a.artikel);
          return (
            <section key={a.id} className="termin-anlass">
              <b className="termin-titel">{a.titel}</b>
              <p className="termin-beob">{a.beobachtung}</p>
              <p className="termin-hinweis">{a.hinweis}</p>
              <p className="termin-schwelle">{SCHWELLE_TEXT[lang][SCHWELLE_ART[a.id]]}</p>
              {a.id === "stimmung" && krise && <div className="infobox warn" style={{ margin: "8px 0" }}>{krise}</div>}
              <div className="termin-fragen-h">{ui.fragen}</div>
              <ul className="termin-fragen">
                {a.fragen.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {art && (
                <Link to={mitHerkunft(`/themen/${a.artikel}`, "/zyklus/bericht")} className="mythos-link">
                  {t("Hintergrund im Wissensbereich", lang)} →
                </Link>
              )}
            </section>
          );
        })}
      </div>

      <div className="slabel">{t("Zeitraum", lang)}</div>
      <div className="seg">
        {([3, 6, "alle"] as Zeitraum[]).map((z) => (
          <button key={String(z)} className={zeitraum === z ? "on" : ""} onClick={() => aendern(() => setZeitraum(z))}>
            {z === "alle" ? t("Alle", lang) : `${t("Letzte", lang)} ${z}`}
          </button>
        ))}
      </div>

      <div className="slabel">{t("Inhalt", lang)}</div>
      <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
        {schalter.map((s) => (
          <button
            key={s.key}
            type="button"
            className="switchrow"
            role="switch"
            aria-checked={opt[s.key]}
            onClick={() => aendern(() => setOpt((o) => ({ ...o, [s.key]: !o[s.key] })))}
          >
            <span className="tx">
              <b>{t(s.label, lang)}</b>
            </span>
            <span className={`sw ${opt[s.key] ? "on" : ""}`}>
              <i />
            </span>
          </button>
        ))}
      </div>

      {zustand === "fertig" && (
        <div className="datei-zeile">
          <Icon name="doc" />
          <span>{dateiname}</span>
          <Icon name="check" size={18} />
        </div>
      )}

      {zustand === "fertig" ? (
        <button type="button" className="savebig dunkel" onClick={teilen}>
          <Icon name="share" size={18} /> {t("Teilen oder speichern", lang)}
        </button>
      ) : (
        <button type="button" className={`savebig ${zustand === "erstellt_wird" ? "laeuft" : ""}`} disabled={zustand === "erstellt_wird"} onClick={erstellen}>
          {zustand === "erstellt_wird" ? t("Wird erstellt …", lang) : t("PDF erstellen", lang)}
        </button>
      )}
      <p className="hint">{t("Selbst erfasste Angaben, keine Diagnose.", lang)}</p>
    </SubPage>
  );
}
