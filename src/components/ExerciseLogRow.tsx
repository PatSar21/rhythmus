import { useState } from "react";
import { t } from "../lib/i18n";
import type { Exercise, Language, TrainingSet } from "../lib/types";

interface ExerciseLogRowProps {
  exercise: Exercise;
  loggedSets: TrainingSet[];
  onAddSet: (set: TrainingSet) => void;
  onRemoveSet: (index: number) => void;
  lang: Language;
  note?: string;
  /** In der Abhakliste steht der Name schon in der Zeile darueber. */
  ohneKopf?: boolean;
}

/** Satz-Logger im Design-System-Stil: Kopfzeile, Satz-Pillen, gestrichelter Hinzufügen-Button. */
export function ExerciseLogRow({ exercise, loggedSets, onAddSet, onRemoveSet, lang, note, ohneKopf }: ExerciseLogRowProps) {
  const [showForm, setShowForm] = useState(false);
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");

  function handleAdd() {
    const repsNum = Number(reps);
    if (!repsNum) return;
    onAddSet({ weight: Number(weight) || 0, reps: repsNum });
    setWeight("");
    setReps("");
    setShowForm(false);
  }

  return (
    <div>
      {!ohneKopf && (
        <div className="exhead">
          <b>{exercise.name}</b>
          <span>
            {exercise.sets} {t(exercise.sets === 1 ? "Satz" : "Sätze", lang)} · {exercise.reps}
          </span>
        </div>
      )}
      {note && <div className="exdesc">{note}</div>}

      {loggedSets.length > 0 && (
        <div className="sets">
          {loggedSets.map((s, i) => (
            <div key={i} className="setrow">
              <div className="n">{i + 1}</div>
              <div className="pill">
                {s.weight > 0 ? `${s.weight} kg × ${s.reps}` : `${s.reps} ${t("Wdh.", lang)}`}
              </div>
              <button className="rm" onClick={() => onRemoveSet(i)} aria-label={t("Entfernen", lang)}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {showForm ? (
        <div className="mt-2.5 flex items-center gap-2">
          <input
            type="number"
            inputMode="decimal"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder={t("kg", lang)}
            className="tinput w-20"
          />
          <input
            type="number"
            inputMode="numeric"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            placeholder={t("Wdh.", lang)}
            className="tinput w-20"
            autoFocus
          />
          <button onClick={handleAdd} className="satz-ok" aria-label={t("Satz speichern", lang)}>
            ✓
          </button>
          <button onClick={() => setShowForm(false)} className="satz-abbrechen">
            {t("Abbrechen", lang)}
          </button>
        </div>
      ) : (
        <button className="addset" onClick={() => setShowForm(true)}>
          {t("+ Satz protokollieren", lang)}
        </button>
      )}
    </div>
  );
}
