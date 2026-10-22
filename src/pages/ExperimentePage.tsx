import { useState } from "react";
import { useAppState } from "../context/AppState";
import { SubPage } from "../components/AppScreen";
import { ExperimentHeute } from "../components/ExperimentHeute";
import { Icon } from "../components/icons";
import { useToast } from "../components/Toast";
import { toLocalDateKey } from "../lib/cycle";
import { buildCycleHistory } from "../lib/history";
import { MIN_TAGE_JE_SEITE, VORLAGEN, auswerten, type Bezug, type Experiment, type ExperimentArt, type ZyklusFenster } from "../lib/experimente";
import { ergebnisText, fensterText } from "../lib/experimenteText";
import { t } from "../lib/i18n";
import { OHNE_TEXTE, ohnePeriode } from "../lib/ohnePeriode";
import { MONATS_EXPERIMENTE, abgeschlossen, aktuellesMonatsExperiment } from "../lib/monatsExperiment";
import { AbschlussKarte, BeitragenKarte, MONAT_TEXTE, MonatsWissen } from "../components/MonatsExperiment";

/** Mehr als zwei gleichzeitig macht die taegliche Abfrage zur Pflicht. */
const MAX_AKTIV = 2;

/**
 * "Eigene Experimente" (1.8.0): selbst pruefen, was bei dir so ist. Die Regeln
 * stehen oben auf der Seite, damit niemand ein Ergebnis erwartet, das die
 * Auswertung nicht hergibt.
 */
export default function ExperimentePage() {
  const { profile, periodLogs, experimente, experimentEintraege, speichereExperiment, loescheExperiment } = useAppState();
  const lang = profile.language;
  const toast = useToast();
  const [eigene, setEigene] = useState(false);
  const [loeschen, setLoeschen] = useState<string | null>(null);
  const [art, setArt] = useState<ExperimentArt>("gewohnheit");
  const [frage, setFrage] = useState("");
  const [messgroesse, setMessgroesse] = useState("");
  const [gewohnheit, setGewohnheit] = useState("");
  const [fenster, setFenster] = useState<ZyklusFenster>("vor5");
  const [nacht, setNacht] = useState(false);

  const { cycles } = buildCycleHistory(periodLogs);
  const mitErgebnis = experimente.map((e) => ({ e, r: auswerten(e, experimentEintraege, cycles) }));
  const aktiv = mitErgebnis.filter((x) => x.r.stand === "laeuft" && !x.e.beendet);
  const fertig = mitErgebnis.filter((x) => x.r.stand !== "laeuft" || x.e.beendet);
  const voll = aktiv.length >= MAX_AKTIV;
  const heute = toLocalDateKey(new Date());
  // Ohne Periode gibt es keinen Zyklus, gegen den eine Zyklus-Frage pruefen koennte – nur Gewohnheiten.
  const ohne = ohnePeriode(profile);
  const monat = aktuellesMonatsExperiment();
  const monatVorlage = monat ? VORLAGEN.find((v) => v.id === monat.vorlage) : undefined;
  const monatDabei = monat ? experimente.some((e) => e.monat === monat.id) : false;
  const planVorbei = !monat && heute.slice(0, 7) > MONATS_EXPERIMENTE[MONATS_EXPERIMENTE.length - 1].monat;
  const mtx = MONAT_TEXTE[lang];

  function starte(e: Omit<Experiment, "id" | "start">) {
    if (voll) {
      toast(t("Höchstens zwei Experimente gleichzeitig.", lang));
      return;
    }
    speichereExperiment({ ...e, id: `x${Date.now().toString(36)}`, start: heute });
    toast(t("Experiment gestartet", lang));
    setEigene(false);
    window.scrollTo(0, 0);
  }

  function starteEigene() {
    if (!frage.trim() || !messgroesse.trim() || (art === "gewohnheit" && !gewohnheit.trim())) {
      toast(t("Bitte Frage, Messgröße und Gewohnheit ausfüllen.", lang));
      return;
    }
    const bezug: Bezug = nacht ? "letzte_nacht" : "heute";
    starte(
      art === "zyklus"
        ? { art, frage: frage.trim(), messgroesse: messgroesse.trim(), bezug, fenster, dauer: 3 }
        : { art, frage: frage.trim(), messgroesse: messgroesse.trim(), bezug, gewohnheit: gewohnheit.trim(), dauer: 28 },
    );
    setFrage("");
    setMessgroesse("");
    setGewohnheit("");
  }

  const fortschritt = (e: Experiment, erreicht: number, dauer: number) =>
    e.art === "zyklus"
      ? lang === "en"
        ? `Cycle ${Math.min(erreicht + 1, dauer)} of ${dauer}`
        : lang === "es"
          ? `Ciclo ${Math.min(erreicht + 1, dauer)} de ${dauer}`
          : `Zyklus ${Math.min(erreicht + 1, dauer)} von ${dauer}`
      : lang === "en"
        ? `Day ${erreicht + 1} of ${dauer}`
        : lang === "es"
          ? `Día ${erreicht + 1} de ${dauer}`
          : `Tag ${erreicht + 1} von ${dauer}`;

  return (
    <SubPage backTo="/zyklus?tab=verlauf" backLabel={ohne ? `← ${OHNE_TEXTE[lang].navLabel}` : t("← Zyklus", lang)} title={t("Eigene Experimente", lang)}>
      <p className="bericht-zweck">{t("Finde selbst heraus, was bei dir so ist – mit einer Auswertung, die auch ehrlich sagt, wenn nichts herauskommt.", lang)}</p>

      <details className="card why exp-regeln">
        <summary>{t("So funktioniert es", lang)}</summary>
        <ul>
          <li>{t("Du bewertest jeden Tag eine Sache auf einer Skala von 1 bis 5. Tage ohne Eintrag sind kein Problem.", lang)}</li>
          <li>{t("Bei Gewohnheiten legt die App per Zufall fest, an welchen Tagen mit und an welchen ohne. So verteilen sich Wochentage und Launen auf beide Seiten.", lang)}</li>
          <li>{t("Ausgewertet wird erst am Ende: nach 3 Zyklen oder 28 Tagen. Wer zwischendurch nachschaut, findet sonst Zufall.", lang)}</li>
          <li>{t("Ein Ergebnis braucht mindestens einen halben Punkt Abstand und muss stärker sein als 95 % der Zufallsvergleiche. In unseren Simulationen lag die Fehlalarmquote bei 3 bis 4 %.", lang)}</li>
        </ul>
      </details>

      {/* Experiment des Monats: dieselbe Auswertung, nur fuer alle zur selben Zeit (lib/monatsExperiment.ts). */}
      {monat && monatVorlage && (
        <div className="card exp-karte monat-karte">
          <div className="exp-kopf">
            <span className="badge" style={{ background: "var(--coral)" }}>
              {mtx.titel}
            </span>
          </div>
          <b className="exp-titel">{monatVorlage.frage[lang]}</b>
          {monatVorlage.gewohnheit && <span className="exp-sub">{monatVorlage.gewohnheit[lang]}</span>}
          <MonatsWissen m={monat} lang={lang} />
          {monatDabei ? (
            <p className="hint" style={{ textAlign: "left" }}>{mtx.dabei}</p>
          ) : (
            <button
              type="button"
              className="pbtn"
              disabled={voll}
              onClick={() =>
                starte({
                  art: monatVorlage.art,
                  vorlage: monatVorlage.id,
                  frage: monatVorlage.frage[lang],
                  messgroesse: monatVorlage.messgroesse[lang],
                  bezug: monatVorlage.bezug,
                  gewohnheit: monatVorlage.gewohnheit?.[lang],
                  dauer: monatVorlage.dauer,
                  monat: monat.id,
                })
              }
            >
              {mtx.mitmachen}
            </button>
          )}
        </div>
      )}
      {planVorbei && <p className="hint" style={{ textAlign: "left" }}>{mtx.vorbei}</p>}

      {aktiv.length > 0 && <div className="slabel">{t("Läuft gerade", lang)}</div>}
      {aktiv.map(({ e, r }) => (
        <div key={e.id} className="card exp-karte">
          <div className="exp-kopf">
            <span className="badge" style={{ background: e.monat ? "var(--coral)" : e.art === "zyklus" ? "var(--violet)" : "var(--blue)" }}>
              {e.monat ? mtx.titel : e.art === "zyklus" ? t("Zyklus-Frage", lang) : t("Gewohnheit", lang)}
            </span>
            <span className="zaehler">{r.stand === "laeuft" ? fortschritt(e, r.erreicht, r.dauer) : ""}</span>
          </div>
          <b className="exp-titel">{e.frage}</b>
          {e.art === "zyklus" && (
            <span className="exp-sub">
              {t("Verglichen wird", lang)} {fensterText(e, lang)} {t("mit den übrigen Tagen.", lang)}
            </span>
          )}
          {r.stand === "laeuft" && (
            <div className="bar gruen" role="progressbar" aria-valuemin={0} aria-valuemax={r.dauer} aria-valuenow={r.erreicht}>
              <i style={{ width: `${(r.erreicht / r.dauer) * 100}%` }} />
            </div>
          )}
          <span className="exp-sub">
            {experimentEintraege.filter((x) => x.experimentId === e.id).length} {t("Einträge bisher", lang)}
          </span>
          <ExperimentHeute e={e} />
          {loeschen === e.id ? (
            <div className="knopfreihe">
              <button type="button" className="optbtn" onClick={() => setLoeschen(null)}>
                {t("Abbrechen", lang)}
              </button>
              <button type="button" className="loeschen-knopf" onClick={() => loescheExperiment(e.id)}>
                {t("Experiment löschen", lang)}
              </button>
            </div>
          ) : (
            <button type="button" className="text-knopf" onClick={() => setLoeschen(e.id)}>
              {t("Abbrechen und löschen", lang)}
            </button>
          )}
        </div>
      ))}

      {fertig.length > 0 && <div className="slabel">{t("Ergebnisse", lang)}</div>}
      {fertig.map(({ e, r }) => {
        const et = r.stand === "fertig" ? ergebnisText(e, r, lang) : null;
        return (
          <div key={e.id} className={`card exp-karte ${r.stand === "fertig" && r.unterschied ? "exp-ja" : ""}`}>
            <span className="exp-sub">{e.frage}</span>
            {et ? (
              <>
                <b className="exp-titel">{et.titel}</b>
                <p className="exp-text">{et.text}</p>
                <p className="hint" style={{ textAlign: "left" }}>
                  {et.hinweis}
                </p>
              </>
            ) : (
              <>
                <b className="exp-titel">{t("Zu wenig Einträge für eine Auswertung", lang)}</b>
                <p className="exp-text">{r.stand === "zu_wenig" ? t(r.grund, lang) : ""}</p>
              </>
            )}
            {e.monat && (
              <BeitragenKarte
                monatsId={e.monat}
                ergebnis={r}
                beigetragen={Boolean(e.beigetragen)}
                genugTeilgenommen={experimentEintraege.filter((x) => x.experimentId === e.id).length >= MIN_TAGE_JE_SEITE}
                lang={lang}
                onBeigetragen={() => speichereExperiment({ ...e, beigetragen: true })}
              />
            )}
            <button type="button" className="text-knopf" onClick={() => loescheExperiment(e.id)}>
              {t("Ergebnis löschen", lang)}
            </button>
          </div>
        );
      })}

      {abgeschlossen().length > 0 && <div className="slabel">{mtx.abgeschlossenTitel}</div>}
      {abgeschlossen().map((m) => (
        <AbschlussKarte key={m.id} m={m} frage={VORLAGEN.find((v) => v.id === m.vorlage)?.frage[lang] ?? m.id} lang={lang} />
      ))}

      <div className="slabel">{t("Neues Experiment", lang)}</div>
      {voll && <div className="infobox" style={{ marginTop: 0, marginBottom: 10 }}>{t("Höchstens zwei Experimente gleichzeitig.", lang)}</div>}
      <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
        {VORLAGEN.filter((v) => !(ohne && v.art === "zyklus") && v.id !== monat?.vorlage && !experimente.some((e) => e.vorlage === v.id && !e.beendet)).map((v) => (
          <button
            key={v.id}
            type="button"
            className="exp-vorlage"
            disabled={voll}
            onClick={() =>
              starte({
                art: v.art,
                vorlage: v.id,
                frage: v.frage[lang],
                messgroesse: v.messgroesse[lang],
                bezug: v.bezug,
                fenster: v.fenster,
                gewohnheit: v.gewohnheit?.[lang],
                dauer: v.dauer,
              })
            }
          >
            <span className={`dot ${v.art === "zyklus" ? "ic-purple" : "ic-blue"}`}>
              <Icon name={v.art === "zyklus" ? "calendar" : "sparkle"} size={20} />
            </span>
            <span className="rz-text">
              <b>{v.frage[lang]}</b>
              <span>{v.art === "zyklus" ? t("3 Zyklen", lang) : t("28 Tage, Zufallsplan", lang)}</span>
            </span>
            <Icon name="plus" size={18} className="chev" />
          </button>
        ))}
        <button type="button" className="exp-vorlage" disabled={voll} onClick={() => setEigene((v) => !v)} aria-expanded={eigene}>
          <span className="dot ic-lila">
            <Icon name="doc" size={20} />
          </span>
          <span className="rz-text">
            <b>{t("Eigene Frage", lang)}</b>
            <span>{t("Formuliere selbst, was du prüfen willst.", lang)}</span>
          </span>
          <Icon name="chevron" size={18} className="chev" />
        </button>
      </div>

      {eigene && !voll && (
        <div className="card exp-form">
          {!ohne && (
            <div className="seg">
              <button className={art === "gewohnheit" ? "on" : ""} onClick={() => setArt("gewohnheit")}>
                {t("Gewohnheit", lang)}
              </button>
              <button className={art === "zyklus" ? "on" : ""} onClick={() => setArt("zyklus")}>
                {t("Zyklus-Frage", lang)}
              </button>
            </div>
          )}
          <div className="field">
            <label htmlFor="exp-frage">{t("Deine Frage", lang)}</label>
            <input id="exp-frage" type="text" value={frage} onChange={(e) => setFrage(e.target.value)} placeholder={t("z. B. Bin ich konzentrierter an Tagen mit Mittagspause draußen?", lang)} />
          </div>
          <div className="field">
            <label htmlFor="exp-mess">{t("Was bewertest du jeden Tag (1–5)?", lang)}</label>
            <input id="exp-mess" type="text" value={messgroesse} onChange={(e) => setMessgroesse(e.target.value)} placeholder={t("z. B. Konzentration", lang)} />
          </div>
          {art === "gewohnheit" ? (
            <div className="field">
              <label htmlFor="exp-gew">{t("Welche Gewohnheit?", lang)}</label>
              <input id="exp-gew" type="text" value={gewohnheit} onChange={(e) => setGewohnheit(e.target.value)} placeholder={t("z. B. Mittagspause draußen", lang)} />
            </div>
          ) : (
            <>
              <div className="radio-titel">{t("Welches Zeitfenster?", lang)}</div>
              <div className="seg">
                <button className={fenster === "vor5" ? "on" : ""} onClick={() => setFenster("vor5")}>
                  {t("5 Tage vor der Periode", lang)}
                </button>
                <button className={fenster === "periode3" ? "on" : ""} onClick={() => setFenster("periode3")}>
                  {t("Erste 3 Periodentage", lang)}
                </button>
              </div>
            </>
          )}
          <label className="exp-abweichung">
            <input type="checkbox" checked={nacht} onChange={(e) => setNacht(e.target.checked)} />
            <span>{t("Ich bewerte morgens die letzte Nacht (z. B. Schlaf)", lang)}</span>
          </label>
          <button type="button" className="savebig" onClick={starteEigene}>
            {t("Experiment starten", lang)}
          </button>
        </div>
      )}

      <p className="hint">{t("Selbst erfasste Angaben, keine Diagnose.", lang)}</p>
    </SubPage>
  );
}
