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
import { baueListe, meineListe, protokollKatalog, type Listeneintrag } from "../lib/supplementList";
import { Icon } from "../components/icons";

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
  const supplements = SUPPLEMENTS.map((s) => translateSupplement(s, lang));
  const cycleNotes = CYCLE_SUPPLEMENT_NOTES.map((n) => ({
    ...translateCyclePhaseSupplementNote(n, lang),
    phaseInfo: translatePhase(getCyclePhase(n.phase), lang),
  }));

  const cycleParams = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs, profile.periodLength);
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
  // Auf ihrer Liste steht nur, was sie selbst eingetragen oder uebernommen
  // hat. Das Protokoll ist ein Katalog zum Nachschlagen, keine Vorbelegung —
  // und nichts richtet sich nach der Zyklusphase.
  const liste = baueListe(supplementOverrides, customSupplements, supplements);
  const meine = meineListe(liste);
  const katalog = protokollKatalog(liste);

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

  function uebernehmen(e: Listeneintrag) {
    setSupplementOverride(e.id, { adopted: true });
    setOpenId(null);
  }

  function vonListeNehmen(e: Listeneintrag) {
    setSupplementOverride(e.id, { adopted: false });
    setOpenId(null);
    setEditId(null);
  }

  /** Wirkstoffe, Gegenanzeigen und Hinweise — im Katalog wie auf der Liste gleich. */
  function details(s: Listeneintrag) {
    return (
      <>
        {(s.quelle?.doseGroups ?? [{ label: "", ingredients: s.quelle?.ingredients ?? [] }]).map((group) => (
          <div key={group.label} style={{ marginBottom: 10 }}>
            {group.label && (
              <div className="card-h" style={{ color: "var(--coral-text)", marginBottom: 6 }}>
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
                  fontSize: "0.78125rem",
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
          <div key={c} className="infobox" style={{ background: "var(--tint-coral)", color: "var(--ink)" }}>
            <b style={{ color: "var(--coral-text)" }}>{t("Nicht geeignet bei:", lang)}</b> {c}
          </div>
        ))}

        {s.quelle?.flag && (
          <div className="infobox">
            <b>{t("Hinweis:", lang)}</b> {s.quelle.flag}
          </div>
        )}
      </>
    );
  }

  const zeilenknopf = {
    flex: 1,
    minWidth: 0,
    background: "none",
    border: "none",
    padding: 0,
    fontFamily: "inherit",
    cursor: "pointer",
    textAlign: "left" as const,
    display: "flex",
    alignItems: "center",
    gap: 12,
    color: "inherit",
  };

  return (
    <AppScreen title={t("Supplemente", lang)} greeting={`${currentPhase.label} · ${meine.length} ${t("auf deiner Liste", lang)}`}>
      {/* Steht bewusst ganz oben: Es ist die eine Aussage auf dieser Seite, die
          darueber entscheidet, ob jemand etwas Sinnvolles tut oder ins Blaue
          hinein schluckt. Frueher stand "Heute einnehmen" darueber — mit
          Praeparaten, ueber die sie nie entschieden hatte. */}
      <div className="card" style={{ background: "var(--tint-coral)" }}>
        <div className="card-h" style={{ color: "var(--coral-text)" }}>{t("Erst das Blutbild, dann die Dose", lang)}</div>
        <p style={{ fontSize: "0.78125rem", lineHeight: 1.6, color: "var(--ink)" }}>
          {t(
            "Nahrungsergänzung ergänzt – sie ersetzt keine Diagnostik. Ob dir etwas fehlt, zeigt ein Laborwert, nicht ein Gefühl: Bei Eisen ist das der Ferritinwert, bei anderen Nährstoffen sind es andere Marker. Besprich das mit deiner Ärztin oder deinem Arzt, bevor du etwas nimmst.",
            lang,
          )}
        </p>
        {/* Die Begruendung bleibt vollstaendig, steht aber hinter einem Aufklapper:
            Drei Absaetze Warntext vor der eigentlichen Liste haben die Seite
            erschlagen. Die Kernaussage oben bleibt immer sichtbar. */}
        <details className="why">
          <summary>{t("Warum wir hier vorsichtig sind", lang)}</summary>
        <p style={{ fontSize: "0.78125rem", lineHeight: 1.6, color: "var(--ink)", marginTop: 8 }}>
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
        </details>
      </div>

      <div className="card">
        <div className="card-h">
          {t("Deine Liste", lang)}
          <span style={{ color: "var(--muted)", textTransform: "none", letterSpacing: 0, fontSize: "0.6875rem" }}>
            {meine.length} {t("Einträge", lang)}
          </span>
        </div>
        <div className="shelp" style={{ marginTop: -4 }}>
          {meine.length === 0
            ? t(
                "Hier steht nur, was du selbst einträgst oder unten aus dem Protokoll übernimmst. Solange die Liste leer ist, schlägt dir die App nichts zur Einnahme vor.",
                lang,
              )
            : t("Hake ab, was du heute genommen hast. Tippe auf einen Eintrag für Wirkstoffe, Dosis und Notiz.", lang)}
        </div>

        {meine.map((s) => {
          const isOpen = openId === s.id;
          const bearbeitet = editId === s.id;
          const taken = takenToday.includes(s.id);
          return (
            <div key={s.id}>
              <div className="row">
                <button style={zeilenknopf} onClick={() => setOpenId(isOpen ? null : s.id)} aria-expanded={isOpen}>
                  <div className={`dot ${s.eigen ? "ic-orange" : "ic-green"}`}>
                    <Icon name={s.eigen ? "sparkle" : "leaf"} />
                  </div>
                  <div className="t">
                    <b>{s.name}</b>
                    <span>
                      {s.doseLabel ? `${s.doseLabel} ${t("/ Tag", lang)}` : t("ohne Mengenangabe", lang)}
                      {s.vorgabeDose && ` · ${t("deine Angabe", lang)}`}
                      {s.eigen ? ` · ${t("Eigener Eintrag", lang)}` : ""}
                    </span>
                  </div>
                </button>
                <button
                  className={`sup ${taken ? "on" : ""}`}
                  onClick={() => toggleSupplementIntake(todayKey, s.id)}
                  aria-label={t("Als genommen markieren", lang)}
                  aria-pressed={taken}
                >
                  {taken && <Icon name="check" size={16} strokeWidth={2.6} />}
                </button>
              </div>

              {isOpen && (
                <div style={{ padding: "10px 0 16px" }}>
                  {details(s)}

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
                          style={{ margin: 0, padding: 11, fontSize: "0.8125rem" }}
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
                        <button className="edit" style={{ color: "var(--coral-text)" }} onClick={() => deleteCustomSupplement(s.id)}>
                          {t("Eintrag löschen", lang)}
                        </button>
                      ) : (
                        <button className="edit" onClick={() => vonListeNehmen(s)}>
                          {t("Von meiner Liste nehmen", lang)}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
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

      <div className="card" style={{ background: "var(--tint-coral)" }}>
        <div className="card-h" style={{ color: "var(--coral-text)" }}>{t("Woher die Vorschläge kommen", lang)}</div>
        <p style={{ fontSize: "0.78125rem", lineHeight: 1.6, color: "var(--ink)" }}>
          {t(
            "Die Einträge unten stammen aus dem Blueprint-Protokoll von Bryan Johnson, dem Grundgedanken von Rhythmus seit Projektstart. Es ist das Protokoll einer einzelnen Person, keine medizinische Vorgabe und keine individuelle Beratung. Auf deine Liste kommt davon nur, was du selbst übernimmst – besprich das vorher mit deiner Ärztin oder deinem Arzt.",
            lang,
          )}
        </p>
        <p style={{ fontSize: "0.71875rem", lineHeight: 1.6, color: "var(--muted)", marginTop: 8 }}>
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

      {katalog.length > 0 && (
        <div className="card">
          <div className="card-h">
            {t("Im Blueprint-Protokoll", lang)}
            <span style={{ color: "var(--muted)", textTransform: "none", letterSpacing: 0, fontSize: "0.6875rem" }}>
              {katalog.length} {t("Einträge", lang)}
            </span>
          </div>
          <div className="shelp" style={{ marginTop: -4 }}>
            {t("Zum Nachschlagen. Tippe einen Eintrag an, um Wirkstoffe und Gegenanzeigen zu sehen.", lang)}
          </div>
          {katalog.map((s) => {
            const isOpen = openId === s.id;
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
                  aria-expanded={isOpen}
                >
                  <div className="dot ic-blue">
                    <Icon name="leaf" />
                  </div>
                  <div className="t">
                    <b>{s.name}</b>
                    <span>
                      {s.doseLabel ? `${s.doseLabel} ${t("/ Tag", lang)}` : t("ohne Mengenangabe", lang)}
                      {s.quelle?.vegan ? ` · ${t("Vegan", lang)}` : ""}
                    </span>
                  </div>
                  <div className="meta">{isOpen ? "−" : "+"}</div>
                </button>

                {isOpen && (
                  <div style={{ padding: "10px 0 16px" }}>
                    {details(s)}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
                      <button className="edit" onClick={() => uebernehmen(s)}>
                        {t("Auf meine Liste", lang)}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="card">
        <div className="card-h">{t("Zyklusrelevanz", lang)}</div>
        <div className="shelp" style={{ marginTop: -4 }}>
          {t(
            "Aus dem Fitnessplan-Projekt: welcher Nährstofffokus in welcher Zyklusphase im Vordergrund steht. Das ist Ernährungswissen, keine Einnahmeempfehlung – nichts davon landet automatisch auf deiner Liste.",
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
              <span style={{ display: "block", marginTop: 3 }}>{n.hint}</span>
            </div>
          </div>
        ))}
      </div>

      <SourceNote topic="supplemente" />
    </AppScreen>
  );
}
