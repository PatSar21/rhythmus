import { useState } from "react";
import { format } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import {
  CYCLE_SUPPLEMENT_NOTES,
  SUPPLEMENTS,
  SUPPLEMENTS_SOURCE_DATE,
  translateCyclePhaseSupplementNote,
  translateSupplement,
} from "../lib/supplements";
import { getCycleInfo, getEffectiveCycleParams, toLocalDateKey } from "../lib/cycle";
import { getCyclePhase, translatePhase } from "../lib/content";
import { AppScreen } from "../components/AppScreen";
import { t, datePattern } from "../lib/i18n";
import { SourceNote } from "../components/Sources";
import { ausgeblendete, baueListe, sichtbare, type Listeneintrag } from "../lib/supplementList";

export default function SupplementsPage() {
  const {
    profile,
    periodLogs,
    supplementIntakeLogs,
    toggleSupplementIntake,
    customSupplements,
    addCustomSupplement,
    updateCustomSupplement,
    deleteCustomSupplement,
    supplementOverrides,
    setSupplementOverride,
  } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const [openId, setOpenId] = useState<string | null>(null);
  const [newSupplementName, setNewSupplementName] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [entwurfDose, setEntwurfDose] = useState("");
  const [entwurfNotiz, setEntwurfNotiz] = useState("");
  const [zeigeAusgeblendete, setZeigeAusgeblendete] = useState(false);
  const supplements = SUPPLEMENTS.map((s) => translateSupplement(s, lang));
  const cycleNotes = CYCLE_SUPPLEMENT_NOTES.map((n) => ({
    ...translateCyclePhaseSupplementNote(n, lang),
    phaseInfo: translatePhase(getCyclePhase(n.phase), lang),
  }));

  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs);
  const { phase: phaseId } = getCycleInfo(
    cycleParams.lastPeriodStart,
    cycleParams.cycleLength,
    new Date(),
    cycleParams.menstruationLength,
    periodLogs,
  );
  const currentPhase = translatePhase(getCyclePhase(phaseId), lang);
  const todayKey = toLocalDateKey(new Date());
  const takenToday = supplementIntakeLogs.find((l) => l.date === todayKey)?.takenIds ?? [];
  // Eine Liste statt zweier Haelften: Vorgaben und eigene Eintraege, versehen
  // mit dem, was die Nutzerin daran geaendert hat.
  const liste = baueListe(supplementOverrides, customSupplements, supplements);
  const offeneListe = sichtbare(liste);
  const versteckte = ausgeblendete(liste);
  const phaseSupplements = offeneListe.filter((e) => e.quelle?.cyclePhases?.includes(phaseId));
  const eigeneEintraege = offeneListe.filter((e) => e.eigen);
  const activeCount = phaseSupplements.length + eigeneEintraege.length;

  function handleAddCustomSupplement() {
    const name = newSupplementName.trim();
    if (!name) return;
    addCustomSupplement(name);
    setNewSupplementName("");
  }

  function beginneBearbeiten(e: Listeneintrag) {
    setEditId(e.id);
    setEntwurfDose(e.doseLabel);
    setEntwurfNotiz(e.note ?? "");
  }

  /** Eigene Eintraege werden direkt geaendert, Vorgaben ueber eine Abweichung. */
  function speichereBearbeitung(e: Listeneintrag) {
    if (e.eigen) {
      updateCustomSupplement(e.id, { doseLabel: entwurfDose.trim(), note: entwurfNotiz.trim() });
    } else {
      setSupplementOverride(e.id, { doseLabel: entwurfDose.trim(), note: entwurfNotiz.trim() });
    }
    setEditId(null);
  }

  return (
    <AppScreen title={t("Supplemente", lang)} greeting={`${currentPhase.label} · ${activeCount} ${t("aktiv", lang)}`}>
      <div className="card">
        <div className="card-h">
          {t("Heute einnehmen", lang)}
          <span style={{ color: currentPhase.color, textTransform: "none", letterSpacing: 0, fontSize: 11 }}>
            {currentPhase.label}
          </span>
        </div>

        {phaseSupplements.length === 0 && eigeneEintraege.length === 0 && (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            {t("Für deine aktuelle Phase ist nichts aus der Liste vorgemerkt.", lang)}
          </p>
        )}

        {phaseSupplements.map((s) => {
          const taken = takenToday.includes(s.id);
          return (
            <div key={s.id} className="row">
              <div className="dot ic-purple">🌿</div>
              <div className="t">
                <b>{s.name}</b>
                <span>
                  {s.doseLabel}
                  {s.vorgabeDose && ` · ${t("deine Angabe", lang)}`}
                </span>
              </div>
              <button
                className={`sup ${taken ? "on" : ""}`}
                onClick={() => toggleSupplementIntake(todayKey, s.id)}
                aria-label={t("Als genommen markieren", lang)}
              >
                ✓
              </button>
            </div>
          );
        })}

        {eigeneEintraege.map((s) => {
          const taken = takenToday.includes(s.id);
          return (
            <div key={s.id} className="row">
              <div className="dot ic-orange">✨</div>
              <div className="t">
                <b>{s.name}</b>
                <span>{s.doseLabel || t("Eigenes Supplement", lang)}</span>
              </div>
              <button
                className={`sup ${taken ? "on" : ""}`}
                onClick={() => toggleSupplementIntake(todayKey, s.id)}
                aria-label={t("Als genommen markieren", lang)}
              >
                ✓
              </button>
              <button className="rm" style={{ marginLeft: 8 }} onClick={() => deleteCustomSupplement(s.id)} aria-label={t("Entfernen", lang)}>
                ×
              </button>
            </div>
          );
        })}

        <div className="addfield">
          <input
            type="text"
            value={newSupplementName}
            onChange={(e) => setNewSupplementName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddCustomSupplement()}
            placeholder={t("+ Eigenes Supplement", lang)}
          />
          <button onClick={handleAddCustomSupplement} disabled={!newSupplementName.trim()} style={{ opacity: newSupplementName.trim() ? 1 : 0.4 }}>
            +
          </button>
        </div>
      </div>

      {/* Steht bewusst weit oben und nicht im Kleingedruckten: Es ist die eine
          Aussage auf dieser Seite, die daruber entscheidet, ob jemand etwas
          Sinnvolles tut oder ins Blaue hinein schluckt. */}
      <div className="card" style={{ background: "var(--tint-coral)" }}>
        <div className="card-h" style={{ color: "var(--coral)" }}>{t("Erst das Blutbild, dann die Dose", lang)}</div>
        <p style={{ fontSize: 12.5, lineHeight: 1.6, color: "var(--ink)" }}>
          {t(
            "Nahrungsergänzung ergänzt – sie ersetzt keine Diagnostik. Ob dir etwas fehlt, zeigt ein Laborwert, nicht ein Gefühl: Bei Eisen ist das der Ferritinwert, bei anderen Nährstoffen sind es andere Marker. Besprich das mit deiner Ärztin oder deinem Arzt, bevor du etwas nimmst.",
            lang,
          )}
        </p>
        <p style={{ fontSize: 12.5, lineHeight: 1.6, color: "var(--ink)", marginTop: 8 }}>
          {t(
            "Die Deutsche Gesellschaft für Ernährung hält fest, dass gesunde Menschen mit ausgewogener Ernährung in der Regel versorgt sind und ein Verdacht auf einen Mangel abgeklärt gehört – bei einigen Nährstoffen über eine Blutuntersuchung.",
            lang,
          )}
        </p>
        <div className="infobox">
          {t(
            "Auf gut Glück eingenommen bringt es wenig und ist nicht harmlos: Die US-Präventionskommission fand 2022 keine ausreichende Evidenz, dass Multivitaminpräparate Herz-Kreislauf-Erkrankungen oder Krebs vorbeugen. In den USA führen Nahrungsergänzungsmittel jährlich zu schätzungsweise 23.000 Notaufnahmebesuchen. Die Belege stehen unten auf dieser Seite.",
            lang,
          )}
        </div>
      </div>

      <div className="card" style={{ background: "var(--tint-coral)" }}>
        <div className="card-h" style={{ color: "var(--coral)" }}>{t("Woher diese Auswahl kommt", lang)}</div>
        <p style={{ fontSize: 12.5, lineHeight: 1.6, color: "var(--ink)" }}>
          {t(
            "Diese Auswahl orientiert sich am Blueprint-Protokoll von Bryan Johnson – dem Grundgedanken von Rhythmus seit Projektstart – und überträgt dessen Ansatz einer optimierten, auf Langlebigkeit ausgerichteten Supplement-Aufnahme auf diese App. Keine medizinische Vorgabe und keine individuelle Beratung, sondern ein Ausgangspunkt für dein eigenes Protokoll – besprich ihn mit deiner Ärztin oder deinem Arzt.",
            lang,
          )}
        </p>
        <p style={{ fontSize: 11.5, lineHeight: 1.6, color: "var(--muted)", marginTop: 8 }}>
          {t(
            "Rhythmus verkauft nichts, nennt keine Marke und verlinkt keinen Händler. Was hier steht, sind Wirkstoffe und Mengen – wo du ein Präparat kaufst und welches, entscheidest du.",
            lang,
          )}
        </p>
      </div>

      <div className="infobox" style={{ marginBottom: 14 }}>
        <b>
          {t("Herstellerangaben, Stand", lang)}{" "}
          {format(new Date(SUPPLEMENTS_SOURCE_DATE), datePattern("d. MMMM yyyy", lang), { locale })}.
        </b>{" "}
        {t(
          "Keine unabhängige Laboranalyse. Bitte vor Einnahme gegen das Etikett deines Präparats prüfen und Rücksprache mit Ärztin oder Arzt halten.",
          lang,
        )}
      </div>

      <div className="card">
        <div className="card-h">{t("Zyklusrelevanz", lang)}</div>
        <div className="shelp" style={{ marginTop: -4 }}>
          {t(
            "Aus dem Fitnessplan-Projekt: welcher Nährstofffokus in welcher Zyklusphase im Vordergrund steht, und wo die Liste oben das schon abdeckt.",
            lang,
          )}
        </div>
        {cycleNotes.map((n) => (
          <div key={n.phase} className="row">
            <div className="dot" style={{ background: n.phaseInfo.colorSoft, color: n.phaseInfo.color }}>
              ●
            </div>
            <div className="t">
              <b style={{ color: n.phaseInfo.color }}>{n.phaseInfo.label}</b>
              <span>{n.focus}</span>
              <span style={{ display: "block", marginTop: 3 }}>{n.gaps}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-h">
          {t("Deine Liste", lang)}
          <span style={{ color: "var(--muted)", textTransform: "none", letterSpacing: 0, fontSize: 11 }}>
            {offeneListe.length} {t("Einträge", lang)}
          </span>
        </div>
        <div className="shelp" style={{ marginTop: -4 }}>
          {t(
            "Tippe einen Eintrag an, um Wirkstoffe zu sehen. Dosis und Notiz kannst du überall ändern, Einträge ausblenden und eigene ergänzen.",
            lang,
          )}
        </div>
        {offeneListe.map((s) => {
          const isOpen = openId === s.id;
          const bearbeitet = editId === s.id;
          return (
            <div key={s.id}>
              <button
                className="row"
                style={{
                  width: "100%",
                  background: "none",
                  border: "none",
                  borderBottom: "1px solid var(--line)",
                  fontFamily: "inherit",
                  cursor: "pointer",
                  textAlign: "left",
                }}
                onClick={() => setOpenId(isOpen ? null : s.id)}
              >
                <div className={`dot ${s.eigen ? "ic-orange" : "ic-blue"}`}>{s.eigen ? "✨" : "🌿"}</div>
                <div className="t">
                  <b>{s.name}</b>
                  <span>
                    {s.doseLabel ? `${s.doseLabel} ${t("/ Tag", lang)}` : t("ohne Mengenangabe", lang)}
                    {s.quelle?.vegan ? ` · ${t("Vegan", lang)}` : ""}
                    {s.eigen ? ` · ${t("Eigener Eintrag", lang)}` : ""}
                  </span>
                </div>
                <div className="meta">{isOpen ? "−" : "+"}</div>
              </button>

              {isOpen && (
                <div style={{ padding: "10px 0 16px" }}>
                  {(s.quelle?.doseGroups ?? [{ label: "", ingredients: s.quelle?.ingredients ?? [] }]).map((group) => (
                    <div key={group.label} style={{ marginBottom: 10 }}>
                      {group.label && (
                        <div className="card-h" style={{ color: "var(--coral)", marginBottom: 6 }}>
                          {group.label}
                        </div>
                      )}
                      {group.ingredients.map((ing) => (
                        <div
                          key={ing.label}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 12,
                            fontSize: 12.5,
                            padding: "5px 0",
                            borderBottom: "1px solid var(--line)",
                          }}
                        >
                          <span style={{ color: "var(--ink)" }}>{ing.label}</span>
                          <span style={{ color: "var(--muted)", flexShrink: 0 }}>
                            {ing.amount} {ing.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}

                  {s.quelle?.contraindications?.map((c: string) => (
                    <div
                      key={c}
                      className="infobox"
                      style={{ background: "var(--tint-coral)", color: "var(--ink)" }}
                    >
                      <b style={{ color: "var(--coral)" }}>{t("Nicht geeignet bei:", lang)}</b> {c}
                    </div>
                  ))}

                  {s.quelle?.flag && (
                    <div className="infobox">
                      <b>{t("Hinweis:", lang)}</b> {s.quelle.flag}
                    </div>
                  )}

                  {/* Ab hier gehoert der Eintrag ihr. Die Vorgabe bleibt daneben
                      stehen, damit sich weiter sagen laesst, was aus dem
                      Protokoll stammt und was sie selbst eingetragen hat. */}
                  {s.note && (
                    <div className="infobox" style={{ background: "var(--tint-purple)" }}>
                      <b>{t("Deine Notiz:", lang)}</b> {s.note}
                    </div>
                  )}
                  {s.vorgabeDose && (
                    <div className="shelp" style={{ padding: 0, marginTop: 8 }}>
                      {t("Im Protokoll steht:", lang)} {s.vorgabeDose}
                    </div>
                  )}

                  {bearbeitet ? (
                    <div className="fieldwrap" style={{ marginTop: 12 }}>
                      <input
                        type="text"
                        className="tinput"
                        value={entwurfDose}
                        onChange={(e) => setEntwurfDose(e.target.value)}
                        placeholder={t("Dosierung, z. B. 300 mg abends", lang)}
                      />
                      <textarea
                        className="tinput"
                        style={{ marginTop: 10, resize: "vertical" }}
                        rows={2}
                        value={entwurfNotiz}
                        onChange={(e) => setEntwurfNotiz(e.target.value)}
                        placeholder={t("Notiz, z. B. woher die Empfehlung stammt", lang)}
                      />
                      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                        <button
                          className="savebig"
                          style={{ margin: 0, padding: 11, fontSize: 13 }}
                          onClick={() => speichereBearbeitung(s)}
                        >
                          {t("Speichern", lang)}
                        </button>
                        <button className="optbtn" style={{ padding: 11 }} onClick={() => setEditId(null)}>
                          {t("Abbrechen", lang)}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
                      <button className="edit" onClick={() => beginneBearbeiten(s)}>
                        {t("Dosis & Notiz ändern", lang)}
                      </button>
                      {s.eigen ? (
                        <button className="edit" style={{ color: "var(--coral)" }} onClick={() => deleteCustomSupplement(s.id)}>
                          {t("Eintrag löschen", lang)}
                        </button>
                      ) : (
                        <button className="edit" onClick={() => setSupplementOverride(s.id, { hidden: true })}>
                          {t("Ausblenden", lang)}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {versteckte.length > 0 && (
        <div className="card">
          <button
            className="card-h"
            style={{ width: "100%", background: "none", border: "none", fontFamily: "inherit", cursor: "pointer", textAlign: "left" }}
            onClick={() => setZeigeAusgeblendete((v) => !v)}
          >
            {t("Ausgeblendet", lang)} ({versteckte.length})
            <span className="meta">{zeigeAusgeblendete ? "−" : "+"}</span>
          </button>
          {/* Ausgeblendetes verschwindet nicht, es zieht nur um. Sonst waere ein
              Fehlgriff endgueltig und die Vorgabe waere weg. */}
          {zeigeAusgeblendete &&
            versteckte.map((e) => (
              <div key={e.id} className="row">
                <div className="dot ic-blue">🌿</div>
                <div className="t">
                  <b>{e.name}</b>
                  <span>{e.doseLabel}</span>
                </div>
                <button className="edit" onClick={() => setSupplementOverride(e.id, { hidden: false })}>
                  {t("Wieder einblenden", lang)}
                </button>
              </div>
            ))}
        </div>
      )}

      <SourceNote topic="supplemente" />
    </AppScreen>
  );
}
