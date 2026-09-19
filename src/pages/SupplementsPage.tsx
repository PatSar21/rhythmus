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
import { externalLinkProps } from "../lib/openExternal";

export default function SupplementsPage() {
  const {
    profile,
    periodLogs,
    supplementIntakeLogs,
    toggleSupplementIntake,
    customSupplements,
    addCustomSupplement,
    deleteCustomSupplement,
  } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : lang === "es" ? es : de;
  const [openId, setOpenId] = useState<string | null>(null);
  const [newSupplementName, setNewSupplementName] = useState("");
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
  const phaseSupplements = supplements.filter((s) => s.cyclePhases?.includes(phaseId));
  const activeCount = phaseSupplements.length + customSupplements.length;

  function handleAddCustomSupplement() {
    const name = newSupplementName.trim();
    if (!name) return;
    addCustomSupplement(name);
    setNewSupplementName("");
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

        {phaseSupplements.length === 0 && customSupplements.length === 0 && (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            {t("Für deine aktuelle Phase ist kein Produkt aus dem Sortiment getaggt.", lang)}
          </p>
        )}

        {phaseSupplements.map((s) => {
          const taken = takenToday.includes(s.id);
          return (
            <div key={s.id} className="row">
              <div className="dot ic-purple">🌿</div>
              <div className="t">
                <b>{s.name}</b>
                <span>{s.doseLabel}</span>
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

        {customSupplements.map((s) => {
          const taken = takenToday.includes(s.id);
          return (
            <div key={s.id} className="row">
              <div className="dot ic-orange">✨</div>
              <div className="t">
                <b>{s.name}</b>
                <span>{t("Eigenes Supplement", lang)}</span>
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
            "Es besteht keine Werbepartnerschaft mit sunday.de. Das Sortiment passt lediglich ideal zum Protokoll, und die Empfehlung beruht auf eigener Nutzungserfahrung.",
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
          "Keine unabhängige Laboranalyse. Bitte vor Einnahme gegen die aktuelle Produktseite bzw. das Etikett prüfen und Rücksprache mit Ärztin oder Arzt halten.",
          lang,
        )}
      </div>

      <div className="card">
        <div className="card-h">{t("Zyklusrelevanz", lang)}</div>
        <div className="shelp" style={{ marginTop: -4 }}>
          {t(
            "Aus dem Fitnessplan-Projekt: welcher Nährstofffokus in welcher Zyklusphase im Vordergrund steht, und wo das aktuelle Sortiment das schon abdeckt.",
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
          {supplements.length} {t("Produkte", lang)}
        </div>
        {supplements.map((s) => {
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
              >
                <div className="dot ic-blue">🌿</div>
                <div className="t">
                  <b>{s.name}</b>
                  <span>
                    {s.doseLabel} {t("/ Tag", lang)}
                    {s.vegan ? ` · ${t("Vegan", lang)}` : ""}
                  </span>
                </div>
                <div className="meta">{isOpen ? "−" : "+"}</div>
              </button>

              {isOpen && (
                <div style={{ padding: "10px 0 16px" }}>
                  {(s.doseGroups ?? [{ label: "", ingredients: s.ingredients }]).map((group) => (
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

                  {s.contraindications?.map((c) => (
                    <div
                      key={c}
                      className="infobox"
                      style={{ background: "var(--tint-coral)", color: "var(--ink)" }}
                    >
                      <b style={{ color: "var(--coral)" }}>{t("Nicht geeignet bei:", lang)}</b> {c}
                    </div>
                  ))}

                  {s.flag && (
                    <div className="infobox">
                      <b>{t("Hinweis:", lang)}</b> {s.flag}
                    </div>
                  )}

                  <a {...externalLinkProps(s.url)} className="edit" style={{ display: "inline-block", marginTop: 10 }}>
                    {t("Produktseite ansehen ↗", lang)}
                  </a>
                  <div style={{ fontSize: 11, lineHeight: 1.5, color: "var(--muted)", marginTop: 6 }}>
                    {t("Link zum Hersteller. Keine Werbepartnerschaft, keine Provision.", lang)}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <SourceNote topic="supplemente" />
    </AppScreen>
  );
}
