import { useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { de, enUS } from "date-fns/locale";
import { useAppState } from "../context/AppState";
import { SUPPLEMENTS, SUPPLEMENTS_SOURCE_DATE, translateSupplement } from "../lib/supplements";
import { t } from "../lib/i18n";

export default function SupplementsPage() {
  const { profile } = useAppState();
  const lang = profile.language;
  const locale = lang === "en" ? enUS : de;
  const [openId, setOpenId] = useState<string | null>(null);
  const supplements = SUPPLEMENTS.map((s) => translateSupplement(s, lang));

  return (
    <div className="mx-auto max-w-md px-5 pb-28 pt-12">
      <Link to="/ernaehrung" className="text-sm text-ink-soft">
        {t("← Ernährung", lang)}
      </Link>
      <h1 className="mt-4 font-serif text-3xl text-ink">{t("Supplemente", lang)}</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {t(
          "Eigener Bereich, getrennt von den allgemeinen Lebensphasen-Empfehlungen — konkrete Produkte mit Dosierung und Wirkstoffen.",
          lang,
        )}
      </p>

      <div className="mt-4 rounded-2xl bg-accent/10 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">{t("Empfehlung", lang)}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink">
          {t(
            "Diese Auswahl orientiert sich am Blueprint-Protokoll von Bryan Johnson — dem Grundgedanken von Rhythmus seit Projektstart — und überträgt dessen Ansatz einer optimierten, auf Langlebigkeit ausgerichteten Supplement-Aufnahme auf diese App. Keine medizinische Vorgabe, sondern eine Empfehlung als Ausgangspunkt für dein eigenes Protokoll.",
            lang,
          )}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {t(
            "Es besteht keine Werbepartnerschaft mit sunday.de. Das Sortiment passt lediglich ideal zum Protokoll, und die Empfehlung beruht auf eigener Nutzungserfahrung.",
            lang,
          )}
        </p>
      </div>

      <div className="mt-3 rounded-2xl bg-surface-alt p-4 text-xs leading-relaxed text-ink-soft">
        <strong className="font-medium text-ink">
          {t("Herstellerangaben, Stand", lang)} {format(new Date(SUPPLEMENTS_SOURCE_DATE), "d. MMMM yyyy", { locale })}.
        </strong>{" "}
        {t(
          "Keine unabhängige Laboranalyse. Bitte vor Einnahme gegen die aktuelle Produktseite bzw. das Etikett prüfen und Rücksprache mit Ärztin oder Arzt halten.",
          lang,
        )}
      </div>

      <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-ink-soft">
        {supplements.length} {t("Produkte", lang)}
      </p>
      <div className="mt-2 flex flex-col gap-2.5">
        {supplements.map((s) => {
          const isOpen = openId === s.id;
          return (
            <div key={s.id} className="rounded-2xl border border-ink/8 bg-surface p-4">
              <button
                onClick={() => setOpenId(isOpen ? null : s.id)}
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-[15px] text-ink">{s.name}</span>
                    {s.vegan && (
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-phase-follikel" style={{ backgroundColor: "var(--color-phase-follikel-soft)" }}>
                        {t("Vegan", lang)}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {s.doseLabel} {t("/ Tag", lang)}
                  </p>
                </div>
                <span className="shrink-0 text-ink-soft">{isOpen ? "–" : "+"}</span>
              </button>

              {isOpen && (
                <div className="mt-3 flex flex-col gap-3 text-sm">
                  {s.doseGroups
                    ? s.doseGroups.map((group) => (
                        <div key={group.label}>
                          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-accent">{group.label}</p>
                          <table className="w-full text-sm">
                            <tbody>
                              {group.ingredients.map((ing) => (
                                <tr key={ing.label} className="border-t border-ink/7 first:border-t-0">
                                  <td className="py-1.5 text-ink">{ing.label}</td>
                                  <td className="py-1.5 text-right text-ink-soft">
                                    {ing.amount} {ing.unit}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ))
                    : (
                      <table className="w-full text-sm">
                        <tbody>
                          {s.ingredients.map((ing) => (
                            <tr key={ing.label} className="border-t border-ink/7 first:border-t-0">
                              <td className="py-1.5 text-ink">{ing.label}</td>
                              <td className="py-1.5 text-right text-ink-soft">
                                {ing.amount} {ing.unit}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}

                  {s.contraindications?.map((c) => (
                    <p key={c} className="rounded-xl p-3 text-xs leading-relaxed text-ink" style={{ backgroundColor: "var(--color-phase-menstruation-soft)" }}>
                      <strong className="font-semibold text-phase-menstruation">{t("Nicht geeignet bei:", lang)}</strong> {c}
                    </p>
                  ))}

                  {s.flag && (
                    <p className="rounded-xl bg-accent/10 p-3 text-xs leading-relaxed text-ink">
                      <strong className="font-semibold text-accent">{t("Hinweis:", lang)}</strong> {s.flag}
                    </p>
                  )}

                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-xs text-accent">
                    {t("Produktseite ansehen ↗", lang)}
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
