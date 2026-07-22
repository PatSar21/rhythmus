import { ExerciseLogRow } from "rhythmus-app";

export function NoSetsLogged() {
  return (
    <div className="rounded-2xl bg-surface p-4">
      <ExerciseLogRow
        exercise={{ name: "Kniebeugen", sets: 3, reps: "10-12" }}
        loggedSets={[]}
        onAddSet={() => {}}
        onRemoveSet={() => {}}
        lang="de"
      />
    </div>
  );
}

export function WithLoggedSets() {
  return (
    <div className="rounded-2xl bg-surface p-4">
      <ExerciseLogRow
        exercise={{ name: "Kreuzheben", sets: 4, reps: "8" }}
        loggedSets={[
          { weight: 40, reps: 8 },
          { weight: 42.5, reps: 8 },
          { weight: 45, reps: 6 },
        ]}
        onAddSet={() => {}}
        onRemoveSet={() => {}}
        lang="de"
      />
    </div>
  );
}
