import { useState } from "react";
import { ExerciseLogRow } from "./ExerciseLogRow";
import { Icon } from "./icons";
import { t } from "../lib/i18n";
import type { Exercise, Language, TrainingLogEntry, TrainingSet } from "../lib/types";

/** "4 × 8 Wdh." – bei Zeitangaben ("30–45 Min.") nur die Zeit. */
export function saetzeText(ex: Exercise): string {
  if (ex.sets <= 1 && /Min/i.test(ex.reps)) return ex.reps;
  return `${ex.sets} × ${ex.reps}`;
}

/**
 * Uebungsliste zum Abhaken (Handoff v4), gemeinsam fuer Heute und Training.
 * Ein Tippen auf den Namen klappt das Satz-Protokoll auf – das gab es vorher
 * schon und bleibt: Wer Gewichte mitschreibt, soll das weiter koennen.
 */
export function UebungsListe({
  uebungen,
  rohNamen,
  datum,
  erledigt,
  onToggle,
  trainingLogs,
  onAddSet,
  onRemoveSet,
  lang,
}: {
  uebungen: Exercise[];
  rohNamen: string[];
  datum: string;
  erledigt: string[];
  onToggle: (rohName: string) => void;
  trainingLogs: TrainingLogEntry[];
  onAddSet: (rohName: string, set: TrainingSet) => void;
  onRemoveSet: (rohName: string, index: number) => void;
  lang: Language;
}) {
  const [offen, setOffen] = useState<string | null>(null);
  return (
    <div className="uebungen">
      {uebungen.map((ex, i) => {
        const roh = rohNamen[i];
        const an = erledigt.includes(roh);
        const saetze = trainingLogs.find((l) => l.date === datum && l.exerciseName === roh)?.sets ?? [];
        return (
          <div key={roh + i} className="uebung">
            <div className="uebung-zeile">
              <button
                type="button"
                className={`check blau ${an ? "on" : ""}`}
                aria-pressed={an}
                aria-label={`${ex.name} ${t(an ? "erledigt" : "abhaken", lang)}`}
                onClick={() => onToggle(roh)}
              >
                {an && <Icon name="check" size={16} strokeWidth={2.6} />}
              </button>
              <button
                type="button"
                className={`uebung-name ${an ? "durch" : ""}`}
                aria-expanded={offen === roh}
                onClick={() => setOffen(offen === roh ? null : roh)}
              >
                <span>{ex.name}</span>
                {saetze.length > 0 && <em>{saetze.length} {t(saetze.length === 1 ? "Satz" : "Sätze", lang)}</em>}
              </button>
              <span className="uebung-menge">{saetzeText(ex)}</span>
            </div>
            {offen === roh && (
              <div className="uebung-log">
                <ExerciseLogRow
                  exercise={ex}
                  loggedSets={saetze}
                  onAddSet={(set) => onAddSet(roh, set)}
                  onRemoveSet={(idx) => onRemoveSet(roh, idx)}
                  lang={lang}
                  ohneKopf
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
