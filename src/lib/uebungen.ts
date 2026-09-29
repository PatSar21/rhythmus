/**
 * Tausch-Alternativen und Vorschlagsliste fuer den Bearbeitungsmodus im
 * Training (Handoff v4: "⇄ Tauschen", "+ Vorschlag aus der Übungsliste").
 * Die Alternative trainiert dieselbe Bewegung mit anderem Geraet oder
 * einfacherer Ausfuehrung. Keine Phasenregel: Welche Uebung man macht,
 * haengt nicht am Zyklus.
 */
export const ALTERNATIVE: Record<string, string> = {
  Kniebeuge: "Goblet Squat",
  "Goblet Squat": "Kniebeuge",
  "Rumänisches Kreuzheben": "Beinpresse",
  Beinpresse: "Rumänisches Kreuzheben",
  Ausfallschritte: "Step-ups",
  "Step-ups": "Ausfallschritte",
  "Hüftheben (Glute Bridge)": "Hip Thrust",
  "Hip Thrust": "Hüftheben (Glute Bridge)",
  Wadenheben: "Seitlicher Ausfallschritt",
  "Seitlicher Ausfallschritt": "Wadenheben",
  "Bankdrücken oder Liegestütz": "Kurzhantel-Bankdrücken",
  "Kurzhantel-Bankdrücken": "Bankdrücken oder Liegestütz",
  "Rudern vorgebeugt": "Rudern am Kabel",
  "Rudern am Kabel": "Rudern vorgebeugt",
  Schulterdrücken: "Seitheben",
  Seitheben: "Schulterdrücken",
  "Überkopfdrücken": "Schulterdrücken",
  "Klimmzüge oder Latzug": "Rudern mit Band",
  "Rudern mit Band": "Klimmzüge oder Latzug",
  Bizepscurls: "Hammercurls",
  Hammercurls: "Bizepscurls",
  Kreuzheben: "Rumänisches Kreuzheben",
  Plank: "Seitstütz",
  Seitstütz: "Plank",
  "Kettlebell Swings": "Hip Thrust",
  Burpees: "Mountain Climbers",
  "Mountain Climbers": "Burpees",
  Seilspringen: "Hampelmann",
  Hampelmann: "Seilspringen",
  "Sprints (Rad oder Laufen)": "Bergauf gehen",
  "Bergauf gehen": "Sprints (Rad oder Laufen)",
};

export const VORSCHLAEGE: string[] = [
  "Kniebeuge",
  "Rumänisches Kreuzheben",
  "Ausfallschritte",
  "Hüftheben (Glute Bridge)",
  "Wadenheben",
  "Bankdrücken oder Liegestütz",
  "Rudern vorgebeugt",
  "Schulterdrücken",
  "Klimmzüge oder Latzug",
  "Plank",
  "Goblet Squat",
  "Step-ups",
  "Hip Thrust",
  "Seitstütz",
  "Bizepscurls",
];

/**
 * Wiederholungen oder Dauer als Zahl plus Einheit ("8 Wdh.", "10 pro Seite",
 * "30 Sek."). null bei Spannen ("30-45 Min.") oder "frei" – die bleiben ein Textfeld.
 */
export function zerlegeWdh(reps: string): { zahl: number; einheit: string; max: number } | null {
  const m = /^(\d+)\s*(Wdh\.|pro Seite|Sek\. pro Seite|Sek\.|Min\.)$/.exec(reps.trim());
  if (!m) return null;
  const max = m[2].startsWith("Sek") ? 120 : m[2] === "Min." ? 90 : 30;
  return { zahl: Number(m[1]), einheit: m[2], max };
}
