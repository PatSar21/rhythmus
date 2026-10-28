import { useState } from "react";
import { useAppState } from "../context/AppState";
import { SubPage } from "../components/AppScreen";
import { Icon } from "../components/icons";
import { useToast } from "../components/Toast";
import { getEffectiveCycleParams, toLocalDateKey } from "../lib/cycle";
import { berechnePrognose } from "../lib/prognose";
import { OHNE_TEXTE, ohnePeriode } from "../lib/ohnePeriode";
import { GUELTIG_TAGE, PARTNER_TEXTE, datumText, gueltigBis, partnerUrl, type PartnerDaten } from "../lib/partnerLink";
import { teile } from "../lib/teilen";
import { t } from "../lib/i18n";

/**
 * Link für den Partner erstellen (siehe `lib/partnerLink.ts`). Die Grenzen des
 * Links stehen über dem Knopf, nicht darunter: Wer erst nach dem Teilen liest,
 * dass er sich nicht zurückholen lässt, liest es zu spät.
 */
export default function PartnerTeilenPage() {
  const { profile, periodLogs, todaysCheckIn, symptomLogs } = useAppState();
  const lang = profile.language;
  const tx = PARTNER_TEXTE[lang];
  const toast = useToast();
  const ohne = ohnePeriode(profile);
  const heute = toLocalDateKey(new Date());
  const symptomeHeute = symptomLogs.find((l) => l.date === heute)?.symptoms ?? [];

  const [zyklus, setZyklus] = useState(!ohne);
  const [energie, setEnergie] = useState(false);
  const [symptome, setSymptome] = useState(false);
  const [name, setName] = useState(Boolean(profile.name));
  const [tage, setTage] = useState<(typeof GUELTIG_TAGE)[number]>(30);

  const felder = [
    !ohne && { key: "zyklus", label: tx.feldZyklus, hilfe: tx.feldZyklusHilfe, an: zyklus, setzen: setZyklus, moeglich: true },
    { key: "energie", label: tx.feldEnergie, an: energie, setzen: setEnergie, moeglich: Boolean(todaysCheckIn) },
    { key: "symptome", label: tx.feldSymptome, an: symptome, setzen: setSymptome, moeglich: symptomeHeute.length > 0 },
    profile.name && { key: "name", label: `${tx.feldName} (${profile.name})`, an: name, setzen: setName, moeglich: true },
  ].filter(Boolean) as { key: string; label: string; hilfe?: string; an: boolean; setzen: (b: boolean) => void; moeglich: boolean }[];

  function daten(): PartnerDaten | null {
    const d: PartnerDaten = { v: 1, l: lang, c: heute, b: gueltigBis(new Date(), tage) };
    if (zyklus && !ohne) {
      const p = getEffectiveCycleParams(profile.lastPeriodStart, profile.cycleLength, periodLogs, profile.periodLength);
      const prognose = berechnePrognose(periodLogs, p.lastPeriodStart, p.cycleLength);
      d.z = { s: p.lastPeriodStart, zl: p.cycleLength, ml: p.menstruationLength };
      if (prognose.art === "spanne") {
        d.z.k = prognose.kuerzester;
        d.z.g = prognose.laengster;
      }
    }
    if (energie && todaysCheckIn) d.e = { d: heute, w: todaysCheckIn.level };
    if (symptome && symptomeHeute.length > 0) d.y = { d: heute, s: symptomeHeute };
    if (!d.z && !d.e && !d.y) return null;
    if (name && profile.name) d.n = profile.name.slice(0, 40);
    return d;
  }

  async function teilen() {
    const d = daten();
    if (!d) {
      toast(tx.nichts);
      return;
    }
    const ergebnis = await teile({ titel: "Rhythmus", text: tx.nachricht(d.n), url: partnerUrl(d) });
    if (ergebnis === "kopiert") toast(tx.kopiert);
  }

  return (
    <SubPage backTo="/zyklus" backLabel={ohne ? `← ${OHNE_TEXTE[lang].navLabel}` : t("← Zyklus", lang)} title={tx.titel}>
      <p className="shelp" style={{ marginTop: 0 }}>{tx.einleitung}</p>
      {ohne && <div className="infobox">{tx.ohneZyklus}</div>}

      <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
        {felder.map((f) => (
          <button
            key={f.key}
            type="button"
            className="switchrow"
            role="switch"
            aria-checked={f.an && f.moeglich}
            disabled={!f.moeglich}
            onClick={() => f.setzen(!f.an)}
            style={f.moeglich ? undefined : { opacity: 0.5 }}
          >
            <span className="tx">
              <b>{f.label}</b>
              {f.hilfe && <span>{f.hilfe}</span>}
            </span>
            <span className={`sw ${f.an && f.moeglich ? "on" : ""}`}>
              <i />
            </span>
          </button>
        ))}
      </div>

      <div className="slabel">{tx.gueltig}</div>
      <div className="seg">
        {GUELTIG_TAGE.map((n) => (
          <button key={n} className={tage === n ? "on" : ""} onClick={() => setTage(n)}>
            {tx.tage(n)}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-h">{tx.grenzenTitel}</div>
        {tx.grenzen.map((g) => (
          <p key={g} style={{ fontSize: "0.875rem", lineHeight: 1.55, color: "var(--ink)", margin: "0 0 10px" }}>
            {g}
          </p>
        ))}
        <p className="hint" style={{ textAlign: "left", marginBottom: 0 }}>
          {tx.gueltigBis(datumText(gueltigBis(new Date(), tage), lang))}
        </p>
      </div>

      <button type="button" className="savebig" onClick={() => void teilen()}>
        <Icon name="share" size={18} /> {tx.knopf}
      </button>
    </SubPage>
  );
}
