import { useState } from "react";
import { t } from "../lib/i18n";
import type { Exercise, Language, TrainingSet } from "../lib/types";

interface ExerciseLogRowProps {
  exercise: Exercise;
  loggedSets: TrainingSet[];
  onAddSet: (set: TrainingSet) => void;
  onRemoveSet: (index: number) => void;
  lang: Language;
}

export function ExerciseLogRow({ exercise, loggedSets, onAddSet, onRemoveSet, lang }: ExerciseLogRowProps) {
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
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-ink">{exercise.name}</span>
        <span className="whitespace-nowrap text-xs text-ink-soft">
          {exercise.sets} × {exercise.reps}
        </span>
      </div>

      {loggedSets.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {loggedSets.map((s, i) => (
            <button
              key={i}
              onClick={() => onRemoveSet(i)}
              className="rounded-md bg-accent/10 px-2 py-1 text-[11px] text-ink transition-opacity active:opacity-70"
            >
              {s.weight > 0 ? `${s.weight} kg × ${s.reps}` : `${s.reps} ${t("Wdh.", lang)}`} <span className="text-ink-soft">×</span>
            </button>
          ))}
        </div>
      )}

      {showForm ? (
        <div className="mt-1.5 flex items-center gap-1.5">
          <input
            type="number"
            inputMode="decimal"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder={t("kg", lang)}
            className="w-16 rounded-md border border-ink/10 bg-bg px-2 py-1.5 text-xs text-ink outline-none focus:border-accent"
          />
          <input
            type="number"
            inputMode="numeric"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            placeholder={t("Wdh.", lang)}
            className="w-16 rounded-md border border-ink/10 bg-bg px-2 py-1.5 text-xs text-ink outline-none focus:border-accent"
          />
          <button onClick={handleAdd} className="rounded-md bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-ink">
            ✓
          </button>
          <button onClick={() => setShowForm(false)} className="text-xs text-ink-soft">
            {t("Abbrechen", lang)}
          </button>
        </div>
      ) : (
        <button onClick={() => setShowForm(true)} className="mt-1 text-xs text-accent">
          {t("+ Satz eintragen", lang)}
        </button>
      )}
    </div>
  );
}
