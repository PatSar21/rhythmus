import { LEBENSPHASEN_FAKTEN, LP_THEMA_LABEL, type LpThema } from "../lib/lebensphasenFakten";
import type { Language, LifeStageId } from "../lib/types";
import { warum } from "../lib/stufenBegruendung";
import { FaktenKarte } from "./FaktenKarte";

/**
 * Was je Lebensphase bekannt ist. Ersetzt seit 1.6.0 die Anweisungslisten
 * ("Krafttraining 4x/Woche", "Kalzium 1200 mg", "Beckenboden Pflicht").
 */
export function LebensphaseFakten({
  stage,
  lang,
  themen,
  titel,
  kinder,
}: {
  stage: LifeStageId;
  lang: Language;
  themen: LpThema[];
  titel: string;
  kinder?: React.ReactNode;
}) {
  const bloecke = LEBENSPHASEN_FAKTEN[lang][stage]
    .filter((b) => themen.includes(b.thema))
    .map((b) => ({ ...b, warum: warum(stage, b.thema, lang) }));
  if (bloecke.length === 0) return null;
  return (
    <FaktenKarte
      titel={titel}
      bloecke={bloecke}
      themaLabel={(t) => LP_THEMA_LABEL[lang][t as LpThema]}
      lang={lang}
      kinder={kinder}
    />
  );
}
