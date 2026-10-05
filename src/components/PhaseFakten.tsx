import { NUR_NATUERLICHER_ZYKLUS, PHASE_FAKTEN, THEMA_LABEL, WAS_BEKANNT_IST, type Thema } from "../lib/phaseFakten";
import type { CyclePhaseId, Language } from "../lib/types";
import { warum } from "../lib/stufenBegruendung";
import { FaktenKarte } from "./FaktenKarte";

/** "Was bekannt ist" zu einer Zyklusphase. `themen` begrenzt die Auswahl – die Trainingsseite zeigt nur "training". */
export function PhaseFakten({ phase, lang, themen, aufklappbar }: { phase: CyclePhaseId; lang: Language; themen?: Thema[]; aufklappbar?: boolean }) {
  return (
    <FaktenKarte
      titel={WAS_BEKANNT_IST[lang]}
      bloecke={PHASE_FAKTEN[lang][phase]
        .filter((b) => !themen || themen.includes(b.thema))
        .map((b) => ({ ...b, warum: warum(phase, b.thema, lang) }))}
      themaLabel={(t) => THEMA_LABEL[lang][t as Thema]}
      lang={lang}
      fuss={NUR_NATUERLICHER_ZYKLUS[lang]}
      aufklappbar={aufklappbar}
    />
  );
}
