import { useEffect, useState } from "react";
import { getCyclePhase, translatePhase } from "../lib/content";
import { ENERGY_LABEL_DE } from "../lib/energy";
import { t } from "../lib/i18n";
import { PARTNER_TEXTE, abgelaufen, datumText, leseLink, zyklusHeute, type PartnerDaten } from "../lib/partnerLink";
import { phaseStil } from "../lib/phaseStil";
import { SYMPTOM_OPTIONS } from "../lib/symptoms";
import { SITE } from "../lib/teilen";
import type { Language } from "../lib/types";

const SPRACHEN: Language[] = ["de", "en", "es"];
const WISSEN: Record<Language, string> = {
  de: "/wissen/wie-lang-ist-ein-normaler-zyklus/",
  en: "/en/knowledge/how-long-is-a-normal-cycle/",
  es: "/es/conocimiento/cuanto-dura-un-ciclo-normal/",
};

function hashLesen(): PartnerDaten | null | undefined {
  const h = window.location.hash;
  return h.length > 1 ? leseLink(h) : undefined;
}

/**
 * Leseseite für den Partner (`/partner#…`). Braucht weder Profil noch Konto
 * und liest nichts aus dem Speicher dieses Browsers: Alles kommt aus dem Link.
 * Texte zu den Phasen sind dieselben Sachtexte wie in der App – keine
 * Ratschläge, wie man mit jemandem in Phase X umgehen soll.
 */
export default function PartnerPage() {
  const [daten, setDaten] = useState(hashLesen);
  const [lang, setLang] = useState<Language>(daten?.l ?? "de");

  useEffect(() => {
    const neu = () => {
      const d = hashLesen();
      setDaten(d);
      if (d) setLang(d.l);
    };
    window.addEventListener("hashchange", neu);
    return () => window.removeEventListener("hashchange", neu);
  }, []);

  const tx = PARTNER_TEXTE[lang];
  const kopf = (
    <div className="partner-kopf">
      <a href={SITE} className="partner-logo">
        <img src="/logo-mark.png" alt="" width={32} height={32} /> Rhythmus
      </a>
      <div className="ob-sprachen">
        {SPRACHEN.map((l) => (
          <button key={l} type="button" onClick={() => setLang(l)} className={lang === l ? "an" : ""} aria-pressed={lang === l}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );

  if (!daten || abgelaufen(daten)) {
    const kaputt = !daten;
    return (
      <div className="partner-seite">
        {kopf}
        <div className="card">
          <div className="card-h">{kaputt ? tx.kaputtTitel : tx.abgelaufenTitel}</div>
          <p style={{ fontSize: "0.875rem", lineHeight: 1.55, color: "var(--ink)", margin: 0 }}>{kaputt ? tx.kaputtText : tx.abgelaufenText}</p>
        </div>
        <p className="hint">{tx.fuss}</p>
      </div>
    );
  }

  const zyklus = daten.z ? zyklusHeute(daten.z) : null;
  const phase = zyklus?.art === "heute" ? translatePhase(getCyclePhase(zyklus.phase), lang) : null;
  const stil = zyklus?.art === "heute" ? phaseStil(zyklus.phase) : null;
  const symptomLabel = (id: string) => t(SYMPTOM_OPTIONS.find((s) => s.id === id)?.label ?? id, lang);
  const kurz = (d: Date) => d.toLocaleDateString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "de-DE", { day: "numeric", month: "long" });

  return (
    <div className="partner-seite">
      {kopf}
      <h1 className="partner-titel">{tx.von(daten.n)}</h1>

      {zyklus?.art === "heute" && phase && stil && (
        <section className="phasehero" style={{ background: stil.hero, color: stil.schrift }}>
          <div className="ring" />
          <div className="ring2" />
          <div className="day">{tx.zyklustag(zyklus.tag)}</div>
          <div className="phase">{phase.label}</div>
          <div className="desc">{phase.kurz}</div>
          <div className="hero-fuss">
            <span>
              {tx.naechste}: {kurz(zyklus.periode.frueh)}
              {zyklus.periode.spaet.getTime() !== zyklus.periode.frueh.getTime() ? ` – ${kurz(zyklus.periode.spaet)}` : ""}
            </span>
          </div>
        </section>
      )}
      {zyklus?.art === "veraltet" && <div className="infobox">{tx.veraltet}</div>}

      {(daten.e || daten.y) && (
        <div className="card">
          {daten.e && (
            <div className="row" style={daten.y ? undefined : { borderBottom: "none" }}>
              <div className="t">
                <b>{tx.energieAm(datumText(daten.e.d, lang))}</b>
                <span>{t(ENERGY_LABEL_DE[daten.e.w], lang)}</span>
              </div>
            </div>
          )}
          {daten.y && (
            <div className="row" style={{ borderBottom: "none" }}>
              <div className="t">
                <b>{tx.symptomeAm(datumText(daten.y.d, lang))}</b>
                <span>{daten.y.s.map(symptomLabel).join(", ")}</span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <p style={{ fontSize: "0.875rem", lineHeight: 1.55, color: "var(--ink)", marginTop: 0 }}>{tx.hinweisFragen}</p>
        {daten.z && <p className="hint" style={{ textAlign: "left" }}>{tx.rechnung}</p>}
        <a href={`${SITE}${WISSEN[lang]}`} className="mythos-link">
          {tx.mehr} →
        </a>
      </div>

      <p className="hint">
        {tx.gueltigBis(datumText(daten.b, lang))} {tx.fuss}
      </p>
    </div>
  );
}
