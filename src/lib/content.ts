import type { LifeStage, CyclePhase, Workout, Exercise, DietType, Recipe, Language, MealType } from "./types";
import { adaptIngredientName, formatIngredient } from "./nutrition";
import { getSeason } from "./cycle";
import { t, translateUnit } from "./i18n";

export const LIFE_STAGES: LifeStage[] = [
  {
    id: "aufbau",
    label: "Aufbaujahre",
    ageRange: "ca. 15–29",
    tagline: "Knochendichte und Kraft aufbauen, solange das Fenster offen ist.",
    sport: [
      "Krafttraining 4x/Woche, Gewicht und Wiederholungen stetig steigern",
      "2x/Woche gezielt Stoßbelastung: Sprünge, Seilspringen, schwere Kniebeugen",
      "2x Zone-2-Cardio (30–40 Min) + optional 1x HIIT",
      "Schwerste Einheiten in die Follikelphase und Ovulation legen",
    ],
    ernaehrung: [
      "Kalorien mindestens auf Erhaltungsniveau, kein Dauer-Defizit",
      "Protein: 1,6–1,8 g pro kg Körpergewicht",
      "Kalzium: 1000 mg/Tag (Milchprodukte, angereicherte Pflanzendrinks, grünes Blattgemüse)",
      "Kohlenhydrate hoch an Trainingstagen",
    ],
    supplements: [
      "Vitamin D3, besonders Herbst/Winter",
      "Kreatin 3–5 g/Tag",
      "Omega-3, falls wenig fetter Fisch",
      "Eisen nur bei nachgewiesenem Mangel",
    ],
    proteinPerKg: 1.7,
  },
  {
    id: "familie",
    label: "Kernjahre",
    ageRange: "ca. 28–40",
    tagline: "Wie die Aufbaujahre, plus Beckenboden- und Belastungsanpassung, falls Schwangerschaft oder Stillzeit ansteht.",
    sport: [
      "Ohne Kinderwunsch: wie Aufbaujahre, Volumen an Alltag anpassen",
      "Schwangerschaft: moderates Krafttraining, keine neuen Höchstlasten, Beckenboden Pflicht – mit Ärztin/Hebamme abstimmen",
      "Postpartum: erst Rückbildung, dann 6–12 Wochen Beckenboden-/Rumpfreha, danach schrittweiser Aufbau",
    ],
    ernaehrung: [
      "Ohne Schwangerschaft/Stillzeit: wie Aufbaujahre",
      "Schwangerschaft: ca. +300 kcal ab 2. Trimester, Folsäure, mehr Eisen, kein Alkohol",
      "Stillzeit: ca. +500 kcal, mehr Flüssigkeit, Folat/Eisen/DHA weiterführen",
    ],
    supplements: [
      "Kinderwunsch/Schwangerschaft: Folsäure, Jod, DHA – mit Ärztin abstimmen",
      "Kreatin & hochdosierte Supplements in Schwangerschaft pausieren",
      "Stillzeit: Vitamin D3, DHA, Jod fortführen",
    ],
    proteinPerKg: 1.7,
  },
  {
    id: "perimenopause",
    label: "Perimenopause",
    ageRange: "ca. 38–50",
    tagline: "Jetzt intensivieren statt kürzertreten – das schützt Muskeln und Knochen am wirksamsten.",
    sport: [
      "Krafttraining 4x/Woche, Gewichte eher steigern als reduzieren",
      "Fokus auf Grundübungen: Kniebeugen, Kreuzheben, Rudern, Drücken",
      "Stoßbelastung für Knochendichte beibehalten",
      "Deload-Wochen häufiger einplanen, Regeneration ernster nehmen",
    ],
    ernaehrung: [
      "Protein hoch: 1,8–2,0 g pro kg Körpergewicht",
      "Fokus auf Nährstoffdichte statt Kalorienreduktion",
      "Kalzium 1200 mg/Tag",
      "Ballaststoffe hoch für Blutzuckerstabilität",
    ],
    supplements: [
      "Vitamin D3 + K2",
      "Kreatin, ggf. auf 5 g/Tag",
      "Magnesium – trägt zur normalen Funktion des Nervensystems bei",
      "Omega-3, B-Vitamin-Komplex – tragen zur normalen psychischen Funktion bei",
    ],
    proteinPerKg: 1.9,
  },
  {
    id: "menopause",
    label: "Menopause & danach",
    ageRange: "50+",
    tagline: "Knochendichte und Herz-Kreislauf werden gleichrangig zur Priorität Nummer eins.",
    sport: [
      "Krafttraining 3–4x/Woche, schwer, große Muskelgruppen",
      "Stoßbelastung soweit gelenkgesund vertretbar",
      "Cardio hochfahren: 150 Min/Woche moderat + 2x Zone-2 lang",
      "Gleichgewichtstraining aktiv einbauen",
    ],
    ernaehrung: [
      "Protein sehr hoch: 1,8–2,2 g pro kg Körpergewicht",
      "Kalzium 1200–1500 mg/Tag",
      "Herzgesunde Fette priorisieren (Omega-3, Olivenöl)",
      "Nährstoffdichte pro Kalorie erhöhen, nicht nur weniger essen",
    ],
    supplements: [
      "Vitamin D3 + K2",
      "Kalzium, falls Ernährung nicht ausreicht",
      "Kreatin und Vitamin B12",
      "Hormonersatztherapie ist ärztliche Entscheidung, kein Supplement – als Thema mit der Gynäkologin ansprechen",
    ],
    proteinPerKg: 2.0,
  },
];

export const CYCLE_PHASES: CyclePhase[] = [
  {
    id: "menstruation",
    label: "Menstruation",
    color: "var(--color-phase-menstruation)",
    colorSoft: "var(--color-phase-menstruation-soft)",
    trainingFokus: "Leicht bis moderat: Mobility und leichtes Krafttraining",
    ernaehrungFokus: "Eisen, Magnesium, entzündungshemmend",
    intensityNote: "Gewicht und Sätze heute um ca. 20 % reduzieren – Fokus auf Technik statt Maximalkraft.",
    lebensmittel: [
      "Rotes Fleisch, Linsen, Kichererbsen, Spinat",
      "Dazu Vitamin C: Paprika, Zitrone, Orange",
      "Ingwer- und Kurkumatee",
      "Kürbiskerne, dunkle Schokolade (≥70 %)",
    ],
    meiden: ["Stark salzige, verarbeitete Lebensmittel", "Exzessiv Kaffee"],
    recipesBySeason: {
      winter: [
        {
          title: "Porridge mit Leinsamen und Beeren",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Haferflocken", amount: 50, unit: "g" },
            { name: "Milch oder Pflanzendrink", veganName: "Pflanzendrink", amount: 200, unit: "ml" },
            { name: "Gemahlene Leinsamen", amount: 1, unit: "EL" },
            { name: "Gemischte Beeren (TK)", amount: 100, unit: "g" },
            { name: "Honig (optional)", veganName: "Ahornsirup (optional)", amount: 0, unit: "" },
          ],
          steps: ["Haferflocken mit Milch aufkochen und 5 Min. köcheln lassen", "Leinsamen unterrühren", "Mit Beeren toppen"],
        },
        {
          title: "Linsensalat mit Paprika und Zitronendressing",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Gekochte Linsen", amount: 200, unit: "g" },
            { name: "Rote Paprika", amount: 1, unit: "Stück" },
            { name: "Zitronensaft", amount: 2, unit: "EL" },
            { name: "Olivenöl", amount: 2, unit: "EL" },
            { name: "Petersilie", amount: 0, unit: "" },
            { name: "Salz", amount: 0, unit: "" },
          ],
          steps: ["Linsen abtropfen lassen", "Paprika würfeln", "Alles mischen und mit Zitronen-Öl-Dressing anmachen"],
        },
        {
          title: "Lachs mit Brokkoli und Kurkuma-Reis",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Räuchertofu mit Brokkoli und Kurkuma-Reis",
          veganTitle: "Räuchertofu mit Brokkoli und Kurkuma-Reis",
          ingredients: [
            { name: "Lachsfilet", vegetarianName: "Räuchertofu", veganName: "Räuchertofu", amount: 150, unit: "g" },
            { name: "Brokkoli", amount: 200, unit: "g" },
            { name: "Reis", amount: 75, unit: "g" },
            { name: "Kurkuma", amount: 1, unit: "TL" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
            { name: "Knoblauch", amount: 1, unit: "Zehe" },
          ],
          steps: ["Reis mit Kurkuma kochen", "Lachs bzw. Tofu in der Pfanne braten", "Brokkoli dämpfen", "Alles anrichten"],
        },
        {
          title: "Warmes Buchweizen-Porridge mit Zimt und Granatapfelkernen",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Buchweizenflocken", amount: 50, unit: "g" },
            { name: "Milch oder Pflanzendrink", veganName: "Pflanzendrink", amount: 200, unit: "ml" },
            { name: "Zimt", amount: 1, unit: "TL" },
            { name: "Granatapfelkerne", amount: 30, unit: "g" },
            { name: "Kürbiskerne", amount: 10, unit: "g" },
          ],
          steps: ["Buchweizenflocken mit Milch bzw. Pflanzendrink aufkochen und 5 Min. köcheln lassen", "Mit Zimt würzen", "Mit Granatapfelkernen und Kürbiskernen toppen"],
        },
        {
          title: "Rote-Bete-Kichererbsen-Salat mit Feta und Walnüssen",
          mealType: "mittag",
          calorieShare: 0.35,
          veganTitle: "Rote-Bete-Kichererbsen-Salat mit gerösteten Walnüssen",
          ingredients: [
            { name: "Rote Bete (gekocht)", amount: 150, unit: "g" },
            { name: "Kichererbsen", amount: 150, unit: "g" },
            { name: "Feta", veganName: "Geröstete Kichererbsen (extra)", amount: 50, unit: "g" },
            { name: "Walnüsse", amount: 20, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Rote Bete würfeln", "Mit Kichererbsen und Walnüssen mischen", "Mit Feta bzw. extra Kichererbsen toppen, mit Öl beträufeln"],
        },
        {
          title: "Rinderhack-Pfanne mit schwarzen Bohnen und Süßkartoffel",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Linsen-Pfanne mit schwarzen Bohnen und Süßkartoffel",
          veganTitle: "Linsen-Pfanne mit schwarzen Bohnen und Süßkartoffel",
          ingredients: [
            { name: "Rinderhack", vegetarianName: "Gekochte Linsen", veganName: "Gekochte Linsen", amount: 150, unit: "g" },
            { name: "Schwarze Bohnen", amount: 150, unit: "g" },
            { name: "Süßkartoffel", amount: 200, unit: "g" },
            { name: "Kreuzkümmel", amount: 1, unit: "TL" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Süßkartoffel würfeln und im Ofen bei 200 °C rösten", "Hack bzw. Linsen mit Kreuzkümmel anbraten", "Bohnen unterheben und alles zusammen servieren"],
        },
        {
          title: "Herzhaftes Porridge mit Spinat und Ei",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Herzhaftes Porridge mit Spinat und Tofu-Rührei",
          ingredients: [
            { name: "Haferflocken", amount: 50, unit: "g" },
            { name: "Wasser oder Pflanzenmilch", veganName: "Pflanzenmilch", amount: 200, unit: "ml" },
            { name: "Spinat", amount: 0, unit: "Handvoll" },
            { name: "Ei", veganName: "Seidentofu (zerdrückt)", amount: 1, unit: "Stück", veganAmount: 60, veganUnit: "g" },
            { name: "Olivenöl", amount: 1, unit: "TL" },
          ],
          steps: ["Haferflocken mit Wasser bzw. Milch aufkochen und 5 Min. köcheln, salzen", "Spinat kurz in Öl anwelken", "Ei pochieren bzw. Tofu anbraten und mit dem Spinat auf dem Porridge anrichten"],
        },
        {
          title: "Pikante Haferbowl mit Spiegelei und Avocado",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Pikante Haferbowl mit Tofu-Spiegelei und Avocado",
          ingredients: [
            { name: "Haferflocken", amount: 50, unit: "g" },
            { name: "Gemüsebrühe", amount: 200, unit: "ml" },
            { name: "Ei", veganName: "Räuchertofu (in Scheiben)", amount: 1, unit: "Stück", veganAmount: 60, veganUnit: "g" },
            { name: "Avocado", amount: 0.5, unit: "Stück" },
          ],
          steps: ["Haferflocken in der Brühe herzhaft kochen", "Ei bzw. Tofu in der Pfanne braten", "Mit Avocado auf der Haferbowl anrichten"],
        },
        {
          title: "Rote-Linsen-Curry mit Kurkuma und Ingwer",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Rote Linsen", amount: 100, unit: "g" },
            { name: "Zwiebel", amount: 1, unit: "Stück" },
            { name: "Kurkuma", amount: 1, unit: "TL" },
            { name: "Ingwer (gerieben)", amount: 1, unit: "TL" },
            { name: "Kokosmilch", amount: 200, unit: "ml" },
            { name: "Vollkornreis", amount: 100, unit: "g" },
          ],
          steps: ["Zwiebel anschwitzen, Kurkuma und Ingwer kurz mitrösten", "Linsen und Kokosmilch zugeben, 15 Min. köcheln lassen", "Mit gekochtem Vollkornreis und Koriander servieren"],
        },
        {
          title: "Rote-Bete-Linsen-Suppe mit Kreuzkümmel",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Rote Bete", amount: 2, unit: "Stück" },
            { name: "Rote Linsen", amount: 100, unit: "g" },
            { name: "Zwiebel", amount: 1, unit: "Stück" },
            { name: "Kreuzkümmel", amount: 1, unit: "TL" },
            { name: "Gemüsebrühe", amount: 400, unit: "ml" },
          ],
          steps: ["Zwiebel anschwitzen, Rote Bete und Linsen zugeben", "Mit Brühe auffüllen und 20 Min. köcheln", "Pürieren und mit Kreuzkümmel abschmecken"],
        },
        {
          title: "Gebratener Tofu mit Grünkohl und Süßkartoffelpüree",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Tofu", amount: 150, unit: "g" },
            { name: "Grünkohl", amount: 100, unit: "g" },
            { name: "Süßkartoffel", amount: 1, unit: "Stück" },
            { name: "Sojasauce", amount: 1, unit: "EL" },
            { name: "Knoblauch", amount: 1, unit: "Zehe" },
          ],
          steps: ["Süßkartoffel weich kochen und stampfen", "Tofu würfeln, mit Sojasauce marinieren und anbraten", "Grünkohl mit Knoblauch kurz andünsten und alles zusammen anrichten"],
        },
        {
          title: "Ofengemüse mit weißen Bohnen und Kräuter-Joghurtsauce",
          mealType: "abendessen",
          calorieShare: 0.4,
          veganTitle: "Ofengemüse mit weißen Bohnen und Kräuter-Pflanzenjoghurtsauce",
          ingredients: [
            { name: "Gemischtes Ofengemüse", amount: 300, unit: "g" },
            { name: "Weiße Bohnen", amount: 150, unit: "g" },
            { name: "Joghurt", veganName: "Pflanzenjoghurt", amount: 100, unit: "g" },
            { name: "Frische Kräuter", amount: 0, unit: "" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Gemüse mit etwas Öl 25 Min. bei 200 °C rösten", "Bohnen untermischen", "Mit Kräuter-Joghurtsauce bzw. -Pflanzenjoghurtsauce servieren"],
        },
      ],
      sommer: [
        {
          title: "Beeren-Joghurt-Bowl mit Kürbiskernen",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Beeren-Pflanzenjoghurt-Bowl mit Kürbiskernen",
          ingredients: [
            { name: "Joghurt", veganName: "Pflanzenjoghurt", amount: 200, unit: "g" },
            { name: "Frische gemischte Beeren", amount: 100, unit: "g" },
            { name: "Kürbiskerne", amount: 20, unit: "g" },
            { name: "Honig (optional)", veganName: "Ahornsirup (optional)", amount: 0, unit: "" },
          ],
          steps: ["Joghurt in eine Schale geben", "Mit Beeren und Kürbiskernen toppen"],
        },
        {
          title: "Kichererbsen-Spinat-Salat mit Feta und Minze",
          mealType: "mittag",
          calorieShare: 0.35,
          veganTitle: "Kichererbsen-Spinat-Salat mit geröstetem Kichererbsen-Crunch und Minze",
          ingredients: [
            { name: "Kichererbsen", amount: 200, unit: "g" },
            { name: "Feta", veganName: "Geröstete Kichererbsen (extra)", amount: 50, unit: "g" },
            { name: "Babyspinat", amount: 80, unit: "g" },
            { name: "Gurke", amount: 0.5, unit: "Stück" },
            { name: "Minze", amount: 0, unit: "" },
            { name: "Olivenöl und Zitrone", amount: 2, unit: "EL" },
          ],
          steps: ["Kichererbsen abtropfen lassen", "Mit Spinat, Gurke und Minze mischen", "Mit Feta toppen, mit Öl und Zitrone abschmecken"],
        },
        {
          title: "Gegrillter Lachs mit Sommergemüse",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Gegrillter Räuchertofu mit Sommergemüse",
          veganTitle: "Gegrillter Räuchertofu mit Sommergemüse",
          ingredients: [
            { name: "Lachsfilet", vegetarianName: "Räuchertofu", veganName: "Räuchertofu", amount: 150, unit: "g" },
            { name: "Zucchini, Aubergine, Paprika (gegrillt)", amount: 250, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
            { name: "Zitrone", amount: 0.5, unit: "Stück" },
          ],
          steps: ["Gemüse in Scheiben schneiden, mit Öl bestreichen", "Lachs bzw. Tofu und Gemüse grillen", "Mit Zitrone beträufeln"],
        },
        {
          title: "Dunkle-Schokolade-Chia-Pudding mit Erdbeeren",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Chiasamen", amount: 3, unit: "EL" },
            { name: "Pflanzendrink", amount: 200, unit: "ml" },
            { name: "Dunkle Schokolade (gerieben, ≥70 %)", amount: 15, unit: "g" },
            { name: "Erdbeeren", amount: 100, unit: "g" },
          ],
          steps: ["Chiasamen mit Pflanzendrink verrühren und über Nacht quellen lassen", "Schokolade unterrühren", "Mit Erdbeeren toppen"],
        },
        {
          title: "Ofen-Kichererbsen-Paprika-Salat mit Zitrone",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Kichererbsen", amount: 200, unit: "g" },
            { name: "Rote und gelbe Paprika", amount: 150, unit: "g" },
            { name: "Petersilie", amount: 0, unit: "" },
            { name: "Zitronensaft", amount: 2, unit: "EL" },
            { name: "Olivenöl", amount: 2, unit: "EL" },
          ],
          steps: ["Paprika im Ofen rösten", "Mit Kichererbsen und Petersilie mischen", "Mit Zitronen-Öl-Dressing abschmecken"],
        },
        {
          title: "Gegrillte Hähnchenspieße mit Spinat-Kichererbsen-Salat",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Gegrillte Tofuspieße mit Spinat-Kichererbsen-Salat",
          veganTitle: "Gegrillte Tofuspieße mit Spinat-Kichererbsen-Salat",
          ingredients: [
            { name: "Hähnchenbrust", vegetarianName: "Tofu", veganName: "Tofu", amount: 150, unit: "g" },
            { name: "Kichererbsen", amount: 150, unit: "g" },
            { name: "Babyspinat", amount: 100, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
            { name: "Zitrone", amount: 0.5, unit: "Stück" },
          ],
          steps: ["Hähnchen bzw. Tofu würzen und grillen", "Spinat und Kichererbsen mischen", "Mit Spießen servieren, mit Zitrone beträufeln"],
        },
        {
          title: "Beeren-Chia-Pudding mit Kürbiskernen",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Chiasamen", amount: 3, unit: "EL" },
            { name: "Pflanzenmilch", amount: 200, unit: "ml" },
            { name: "Gemischte Beeren", amount: 100, unit: "g" },
            { name: "Kürbiskerne", amount: 1, unit: "EL" },
            { name: "Honig (optional)", veganName: "Ahornsirup (optional)", amount: 0, unit: "" },
          ],
          steps: ["Chiasamen mit Milch verrühren und über Nacht im Kühlschrank quellen lassen", "Am Morgen mit Beeren und Kürbiskernen toppen"],
        },
        {
          title: "Vollkorntoast mit Avocado, Ei und Kresse",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Vollkorntoast mit Avocado, Kichererbsen und Kresse",
          ingredients: [
            { name: "Vollkornbrot", amount: 2, unit: "Scheiben" },
            { name: "Avocado", amount: 0.5, unit: "Stück" },
            { name: "Ei", veganName: "Kichererbsen (zerdrückt)", amount: 1, unit: "Stück", veganAmount: 80, veganUnit: "g" },
            { name: "Kresse", amount: 0, unit: "" },
            { name: "Zitrone", amount: 0, unit: "" },
          ],
          steps: ["Ei kochen bzw. Kichererbsen würzig zerdrücken", "Avocado zerdrücken, mit Zitrone würzen und auf das Brot streichen", "Mit Ei bzw. Kichererbsen und Kresse toppen"],
        },
        {
          title: "Linsen-Bulgur-Salat mit Granatapfelkernen",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Bulgur", amount: 80, unit: "g" },
            { name: "Gekochte Linsen", amount: 100, unit: "g" },
            { name: "Granatapfelkerne", amount: 30, unit: "g" },
            { name: "Petersilie", amount: 0, unit: "" },
            { name: "Zitronensaft", amount: 1, unit: "EL" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Bulgur nach Packungsangabe zubereiten", "Mit Linsen, Granatapfelkernen und Petersilie mischen", "Mit Zitrone und Öl abschmecken"],
        },
        {
          title: "Kichererbsen-Bowl mit Grünkohl und Tahini-Dressing",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Kichererbsen", amount: 150, unit: "g" },
            { name: "Grünkohl", amount: 100, unit: "g" },
            { name: "Tahini", amount: 2, unit: "EL" },
            { name: "Zitrone", amount: 0.5, unit: "Stück" },
            { name: "Vollkornreis", amount: 75, unit: "g" },
          ],
          steps: ["Kichererbsen im Ofen knusprig rösten", "Grünkohl mit etwas Öl kurz massieren", "Mit Reis und Tahini-Zitronen-Dressing anrichten"],
        },
        {
          title: "Gefüllte Paprika mit Quinoa, schwarzen Bohnen und Tomatensauce",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Paprika", amount: 2, unit: "Stück" },
            { name: "Quinoa", amount: 80, unit: "g" },
            { name: "Schwarze Bohnen", amount: 100, unit: "g" },
            { name: "Tomatensauce", amount: 200, unit: "ml" },
            { name: "Gewürze nach Wahl", amount: 0, unit: "" },
          ],
          steps: ["Quinoa kochen und mit Bohnen und Gewürzen mischen", "Paprika damit füllen", "Mit Tomatensauce übergießen und 25 Min. bei 180 °C backen"],
        },
        {
          title: "Tempeh-Spieße mit Erdnuss-Sauce und Quinoa-Salat",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Tempeh", amount: 150, unit: "g" },
            { name: "Erdnussbutter", amount: 1, unit: "EL" },
            { name: "Sojasauce", amount: 1, unit: "EL" },
            { name: "Quinoa", amount: 80, unit: "g" },
            { name: "Gemüse nach Wahl", amount: 100, unit: "g" },
          ],
          steps: ["Tempeh würfeln, marinieren und in der Pfanne anbraten", "Erdnussbutter und Sojasauce zu einer Sauce verrühren", "Mit Quinoa-Gemüse-Salat servieren"],
        },
      ],
    },
  },
  {
    id: "follikel",
    label: "Follikelphase",
    color: "var(--color-phase-follikel)",
    colorSoft: "var(--color-phase-follikel-soft)",
    trainingFokus: "Hier die intensivsten Krafteinheiten und PR-Versuche",
    ernaehrungFokus: "Protein hoch, komplexe Kohlenhydrate",
    intensityNote: "Höchste Belastbarkeit im Zyklus – heute ist der beste Tag für schwere Sätze und mehr Gewicht.",
    lebensmittel: [
      "Vollkorn, Quinoa, Süßkartoffel",
      "Mageres Protein: Hähnchen, Fisch, Tofu",
      "Fermentiertes: Kimchi, Joghurt, Sauerkraut",
    ],
    meiden: [],
    recipesBySeason: {
      winter: [
        {
          title: "Rührei mit Vollkorntoast und Avocado",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Tofu-Rührei mit Vollkorntoast und Avocado",
          ingredients: [
            { name: "Eier", veganName: "Seidentofu (zerdrückt)", amount: 3, unit: "Stück", veganAmount: 150, veganUnit: "g" },
            { name: "Vollkornbrot", amount: 2, unit: "Scheiben" },
            { name: "Avocado", amount: 0.5, unit: "Stück" },
            { name: "Salz", amount: 0, unit: "" },
            { name: "Pfeffer", amount: 0, unit: "" },
          ],
          steps: ["Eier bzw. Seidentofu mit etwas Kurkuma verrühren und in der Pfanne stocken lassen", "Toast rösten", "Mit Avocado belegen"],
        },
        {
          title: "Hähnchen mit Quinoa und buntem Gemüse",
          mealType: "mittag",
          calorieShare: 0.35,
          vegetarianTitle: "Tofu mit Quinoa und buntem Gemüse",
          veganTitle: "Tofu mit Quinoa und buntem Gemüse",
          ingredients: [
            { name: "Hähnchenbrust", vegetarianName: "Tofu", veganName: "Tofu", amount: 150, unit: "g" },
            { name: "Quinoa", amount: 75, unit: "g" },
            { name: "Paprika", amount: 1, unit: "Stück" },
            { name: "Zucchini", amount: 1, unit: "Stück" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
            { name: "Gewürze", amount: 0, unit: "" },
          ],
          steps: ["Quinoa kochen", "Hähnchen bzw. Tofu und Gemüse anbraten", "Alles kombinieren"],
        },
        {
          title: "Putenschnitzel mit Ofengemüse und Kartoffeln",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Tofuschnitzel mit Ofengemüse und Kartoffeln",
          veganTitle: "Tofuschnitzel mit Ofengemüse und Kartoffeln",
          ingredients: [
            { name: "Putenschnitzel", vegetarianName: "Tofuschnitzel", veganName: "Tofuschnitzel", amount: 150, unit: "g" },
            { name: "Kartoffeln", amount: 250, unit: "g" },
            { name: "Gemischtes Ofengemüse (Paprika, Zucchini, rote Zwiebel)", amount: 200, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
            { name: "Kräuter", amount: 0, unit: "" },
          ],
          steps: [
            "Ofen auf 200 °C vorheizen",
            "Kartoffeln und Gemüse mit Öl vermengen, 25 Min. rösten",
            "Schnitzel bzw. Tofu separat anbraten",
            "Zusammen servieren",
          ],
        },
        {
          title: "Skyr-Bowl mit Walnüssen und Birne",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Pflanzenjoghurt-Bowl mit Walnüssen und Birne",
          ingredients: [
            { name: "Skyr", veganName: "Pflanzenjoghurt", amount: 200, unit: "g" },
            { name: "Birne", amount: 1, unit: "Stück" },
            { name: "Walnüsse", amount: 20, unit: "g" },
            { name: "Honig (optional)", veganName: "Ahornsirup (optional)", amount: 0, unit: "" },
          ],
          steps: ["Birne würfeln", "Skyr bzw. Pflanzenjoghurt in eine Schale geben", "Mit Birne und Walnüssen toppen"],
        },
        {
          title: "Linsen-Quinoa-Bowl mit Kimchi",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Quinoa", amount: 75, unit: "g" },
            { name: "Rote Linsen (gekocht)", amount: 100, unit: "g" },
            { name: "Kimchi", amount: 50, unit: "g" },
            { name: "Sesamöl", amount: 1, unit: "TL" },
            { name: "Sesam", amount: 0, unit: "" },
          ],
          steps: ["Quinoa kochen", "Mit Linsen und Kimchi anrichten", "Mit Sesamöl und Sesam abschmecken"],
        },
        {
          title: "Lachsfilet mit Süßkartoffelpüree und grünem Gemüse",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Tempeh mit Süßkartoffelpüree und grünem Gemüse",
          veganTitle: "Tempeh mit Süßkartoffelpüree und grünem Gemüse",
          ingredients: [
            { name: "Lachsfilet", vegetarianName: "Tempeh", veganName: "Tempeh", amount: 150, unit: "g" },
            { name: "Süßkartoffel", amount: 250, unit: "g" },
            { name: "Grünkohl oder Brokkoli", amount: 150, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Süßkartoffel kochen und pürieren", "Lachs bzw. Tempeh braten", "Gemüse dünsten, alles anrichten"],
        },
        {
          title: "Vollkorn-Pancakes mit Beeren und Ahornsirup",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Vollkornmehl", amount: 100, unit: "g" },
            { name: "Ei", veganName: "Leinsamen-Ei (1 EL Leinsamen + 3 EL Wasser)", amount: 1, unit: "Stück", veganAmount: 1, veganUnit: "Portion" },
            { name: "Milch oder Pflanzenmilch", veganName: "Pflanzenmilch", amount: 150, unit: "ml" },
            { name: "Beeren", amount: 80, unit: "g" },
            { name: "Ahornsirup", amount: 1, unit: "EL" },
          ],
          steps: ["Teig aus Mehl, Ei bzw. Leinsamen-Ei und Milch anrühren", "Kleine Pancakes in der Pfanne backen", "Mit Beeren und Ahornsirup servieren"],
        },
        {
          title: "Rührei mit Tomaten und Vollkorntoast",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Tofu-Rührei mit Tomaten und Vollkorntoast",
          ingredients: [
            { name: "Eier", veganName: "Seidentofu (zerdrückt)", amount: 2, unit: "Stück", veganAmount: 120, veganUnit: "g" },
            { name: "Tomate", amount: 1, unit: "Stück" },
            { name: "Vollkornbrot", amount: 2, unit: "Scheiben" },
          ],
          steps: ["Tomatenwürfel kurz anbraten", "Eier bzw. Tofu zugeben und verrühren", "Mit Toast servieren"],
        },
        {
          title: "Chana Masala mit Vollkornfladenbrot",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Kichererbsen", amount: 200, unit: "g" },
            { name: "Tomaten", amount: 2, unit: "Stück" },
            { name: "Zwiebel", amount: 1, unit: "Stück" },
            { name: "Currygewürze", amount: 1, unit: "TL" },
            { name: "Vollkornfladenbrot", amount: 1, unit: "Stück" },
          ],
          steps: ["Zwiebel anschwitzen, Gewürze zugeben", "Tomaten und Kichererbsen zugeben und köcheln lassen", "Mit Fladenbrot servieren"],
        },
        {
          title: "Linsensalat mit Rucola, Feta und Granatapfelkernen",
          mealType: "mittag",
          calorieShare: 0.35,
          veganTitle: "Linsensalat mit Rucola, gerösteten Kichererbsen und Granatapfelkernen",
          ingredients: [
            { name: "Linsen", amount: 150, unit: "g" },
            { name: "Rucola", amount: 60, unit: "g" },
            { name: "Feta", veganName: "Geröstete Kichererbsen", amount: 50, unit: "g" },
            { name: "Granatapfelkerne", amount: 30, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Linsen kochen und abkühlen lassen", "Mit Rucola, Feta bzw. Kichererbsen und Granatapfelkernen mischen", "Mit Öl abschmecken"],
        },
        {
          title: "Tofu-Gemüse-Pfanne mit Sojasauce und Vollkornreis",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Tofu", amount: 150, unit: "g" },
            { name: "Gemischtes Gemüse", amount: 200, unit: "g" },
            { name: "Sojasauce", amount: 1, unit: "EL" },
            { name: "Vollkornreis", amount: 75, unit: "g" },
          ],
          steps: ["Tofu anbraten", "Gemüse zugeben und mit Sojasauce würzen", "Mit Reis servieren"],
        },
        {
          title: "Mildes Tempeh-Curry mit Kokosmilch und Basmatireis",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Tempeh", amount: 150, unit: "g" },
            { name: "Currypulver", amount: 1, unit: "EL" },
            { name: "Kokosmilch", amount: 200, unit: "ml" },
            { name: "Gemüse nach Wahl", amount: 100, unit: "g" },
            { name: "Basmatireis", amount: 75, unit: "g" },
          ],
          steps: ["Tempeh anbraten", "Curry und Kokosmilch zugeben, köcheln lassen", "Mit Reis servieren"],
        },
      ],
      sommer: [
        {
          title: "Griechischer Joghurt mit Granola und frischen Früchten",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Pflanzenjoghurt mit Granola und frischen Früchten",
          ingredients: [
            { name: "Griechischer Joghurt", veganName: "Pflanzenjoghurt", amount: 200, unit: "g" },
            { name: "Granola", amount: 40, unit: "g" },
            { name: "Gemischte frische Früchte", amount: 100, unit: "g" },
          ],
          steps: ["Joghurt in eine Schale geben", "Mit Granola und Früchten toppen"],
        },
        {
          title: "Quinoa-Bowl mit Hähnchen, Mais und Avocado",
          mealType: "mittag",
          calorieShare: 0.35,
          vegetarianTitle: "Quinoa-Bowl mit Tofu, Mais und Avocado",
          veganTitle: "Quinoa-Bowl mit Tofu, Mais und Avocado",
          ingredients: [
            { name: "Quinoa", amount: 75, unit: "g" },
            { name: "Hähnchenbrust", vegetarianName: "Tofu", veganName: "Tofu", amount: 150, unit: "g" },
            { name: "Mais", amount: 80, unit: "g" },
            { name: "Kirschtomaten", amount: 100, unit: "g" },
            { name: "Avocado", amount: 0.5, unit: "Stück" },
            { name: "Limettendressing", amount: 0, unit: "" },
          ],
          steps: ["Quinoa kochen und abkühlen lassen", "Hähnchen bzw. Tofu anbraten", "Alles mit Mais, Tomaten und Avocado in einer Bowl anrichten"],
        },
        {
          title: "Gegrilltes Rinderfilet mit Ofenkartoffeln und grünem Bohnensalat",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Gegrilltes Tempeh mit Ofenkartoffeln und grünem Bohnensalat",
          veganTitle: "Gegrilltes Tempeh mit Ofenkartoffeln und grünem Bohnensalat",
          ingredients: [
            { name: "Rinderfilet", vegetarianName: "Tempeh", veganName: "Tempeh", amount: 150, unit: "g" },
            { name: "Kartoffeln", amount: 250, unit: "g" },
            { name: "Grüne Bohnen", amount: 150, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Kartoffeln im Ofen rösten", "Bohnen blanchieren", "Filet bzw. Tempeh grillen", "Zusammen servieren"],
        },
        {
          title: "Vollkorn-Pancakes mit Joghurt und Beeren",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Vollkorn-Pancakes mit Pflanzenjoghurt und Beeren",
          ingredients: [
            { name: "Vollkornmehl", amount: 60, unit: "g" },
            { name: "Eier", veganName: "Leinsamen-Ei (1 EL Leinsamen + 3 EL Wasser)", amount: 2, unit: "Stück", veganAmount: 1, veganUnit: "Portion" },
            { name: "Joghurt", veganName: "Pflanzenjoghurt", amount: 100, unit: "g" },
            { name: "Gemischte Beeren", amount: 100, unit: "g" },
          ],
          steps: ["Teig aus Mehl, Ei bzw. Leinsamen-Ei und etwas Milch anrühren", "Pancakes goldbraun backen", "Mit Joghurt und Beeren servieren"],
        },
        {
          title: "Falafel-Bowl mit Couscous und Joghurt-Dip",
          mealType: "mittag",
          calorieShare: 0.35,
          veganTitle: "Falafel-Bowl mit Couscous und Tahini-Dip",
          ingredients: [
            { name: "Falafel", amount: 150, unit: "g" },
            { name: "Couscous", amount: 75, unit: "g" },
            { name: "Kirschtomaten", amount: 100, unit: "g" },
            { name: "Joghurt-Dip", veganName: "Tahini-Dip", amount: 50, unit: "g" },
          ],
          steps: ["Couscous mit heißem Wasser quellen lassen", "Falafel braten oder backen", "Mit Tomaten und Dip anrichten"],
        },
        {
          title: "Hähnchenbrust mit Couscous-Tabouleh und Granatapfel",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Tofu mit Couscous-Tabouleh und Granatapfel",
          veganTitle: "Tofu mit Couscous-Tabouleh und Granatapfel",
          ingredients: [
            { name: "Hähnchenbrust", vegetarianName: "Tofu", veganName: "Tofu", amount: 150, unit: "g" },
            { name: "Couscous", amount: 75, unit: "g" },
            { name: "Petersilie", amount: 0, unit: "" },
            { name: "Granatapfelkerne", amount: 30, unit: "g" },
            { name: "Zitronensaft", amount: 1, unit: "EL" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Couscous quellen lassen", "Hähnchen bzw. Tofu braten", "Mit Petersilie, Granatapfelkernen, Zitrone und Öl mischen"],
        },
        {
          title: "Overnight Oats mit Mango und Kokosraspeln",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Haferflocken", amount: 50, unit: "g" },
            { name: "Pflanzenmilch", amount: 200, unit: "ml" },
            { name: "Mango", amount: 0.5, unit: "Stück" },
            { name: "Kokosraspeln", amount: 1, unit: "EL" },
            { name: "Chiasamen", amount: 1, unit: "EL" },
          ],
          steps: ["Alle Zutaten außer Mango mischen und über Nacht kühlen", "Am Morgen mit Mangowürfeln toppen"],
        },
        {
          title: "Chia-Pudding mit Mango und Kokosmilch",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Chiasamen", amount: 3, unit: "EL" },
            { name: "Kokosmilch", amount: 200, unit: "ml" },
            { name: "Mango", amount: 0.5, unit: "Stück" },
          ],
          steps: ["Chiasamen mit Kokosmilch verrühren und über Nacht quellen lassen", "Mit Mango toppen"],
        },
        {
          title: "Buddha Bowl mit Quinoa, Kichererbsen und Brokkoli",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Quinoa", amount: 80, unit: "g" },
            { name: "Kichererbsen", amount: 100, unit: "g" },
            { name: "Brokkoli", amount: 150, unit: "g" },
            { name: "Avocado", amount: 0.5, unit: "Stück" },
            { name: "Tahini-Dressing", amount: 2, unit: "EL" },
          ],
          steps: ["Quinoa kochen, Brokkoli dämpfen", "Alles zusammen in einer Bowl anrichten und mit Tahini beträufeln"],
        },
        {
          title: "Quinoa-Tabouleh mit Petersilie, Minze, Tomaten und Gurke",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Quinoa", amount: 80, unit: "g" },
            { name: "Petersilie", amount: 0, unit: "" },
            { name: "Minze", amount: 0, unit: "" },
            { name: "Tomaten", amount: 2, unit: "Stück" },
            { name: "Gurke", amount: 0.5, unit: "Stück" },
            { name: "Zitrone", amount: 1, unit: "EL" },
          ],
          steps: ["Quinoa kochen und abkühlen lassen", "Mit gehacktem Gemüse und Kräutern mischen", "Mit Zitrone abschmecken"],
        },
        {
          title: "Gefüllte Süßkartoffel mit schwarzen Bohnen, Mais und Avocado",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Süßkartoffel", amount: 1, unit: "Stück" },
            { name: "Schwarze Bohnen", amount: 100, unit: "g" },
            { name: "Mais", amount: 60, unit: "g" },
            { name: "Avocado", amount: 0.5, unit: "Stück" },
            { name: "Limette", amount: 0.5, unit: "Stück" },
          ],
          steps: ["Süßkartoffel bei 200 °C ca. 40 Min. backen", "Mit Bohnen, Mais und Avocado füllen", "Mit Limette beträufeln"],
        },
        {
          title: "Tempeh-Gemüse-Stir-Fry mit Reisnudeln und Sesam",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Tempeh", amount: 150, unit: "g" },
            { name: "Gemischtes Gemüse", amount: 200, unit: "g" },
            { name: "Reisnudeln", amount: 75, unit: "g" },
            { name: "Sojasauce", amount: 1, unit: "EL" },
            { name: "Sesam", amount: 1, unit: "TL" },
          ],
          steps: ["Tempeh und Gemüse im Wok scharf anbraten", "Gekochte Reisnudeln zugeben, mit Sojasauce würzen", "Mit Sesam bestreuen"],
        },
      ],
    },
  },
  {
    id: "ovulation",
    label: "Ovulation",
    color: "var(--color-phase-ovulation)",
    colorSoft: "var(--color-phase-ovulation-soft)",
    trainingFokus: "Höchste Leistungsfähigkeit – HIIT, schwere Sätze",
    ernaehrungFokus: "Antioxidantien, viel Wasser",
    intensityNote: "Spitzenleistung rund um den Eisprung möglich – heute sind PR-Versuche und explosive Übungen gut geeignet.",
    lebensmittel: [
      "Beeren, Zitrusfrüchte",
      "Grünes Blattgemüse",
      "Nüsse und Kürbiskerne (Zink)",
    ],
    meiden: [],
    recipesBySeason: {
      winter: [
        {
          title: "Beeren-Smoothie mit Spinat",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Gemischte Beeren (TK)", amount: 150, unit: "g" },
            { name: "Babyspinat", amount: 0, unit: "Handvoll" },
            { name: "Banane", amount: 0.5, unit: "Stück" },
            { name: "Pflanzendrink", amount: 200, unit: "ml" },
          ],
          steps: ["Alle Zutaten im Mixer pürieren"],
        },
        {
          title: "Großer bunter Salat mit Nüssen und magerem Protein",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Blattsalat", amount: 0, unit: "" },
            { name: "Hähnchen oder Tofu", vegetarianName: "Tofu", veganName: "Tofu", amount: 150, unit: "g" },
            { name: "Gemischte Nüsse", amount: 30, unit: "g" },
            { name: "Kirschtomaten", amount: 100, unit: "g" },
            { name: "Olivenöl-Balsamico-Dressing", amount: 0, unit: "" },
          ],
          steps: ["Zutaten waschen und schneiden", "Mit Protein und Dressing kombinieren"],
        },
        {
          title: "Garnelen-Pfanne mit buntem Gemüse und Reis",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Tempeh-Pfanne mit buntem Gemüse und Reis",
          veganTitle: "Tempeh-Pfanne mit buntem Gemüse und Reis",
          ingredients: [
            { name: "Garnelen", vegetarianName: "Tempeh", veganName: "Tempeh", amount: 150, unit: "g" },
            { name: "Reis", amount: 75, unit: "g" },
            { name: "Brokkoli, Paprika, Karotten", amount: 200, unit: "g" },
            { name: "Sojasauce", amount: 1, unit: "EL" },
            { name: "Sesamöl", amount: 1, unit: "TL" },
            { name: "Ingwer", amount: 0, unit: "" },
          ],
          steps: [
            "Reis kochen",
            "Gemüse in Sesamöl anbraten",
            "Garnelen bzw. Tempeh dazugeben und kurz mitbraten",
            "Mit Sojasauce und Ingwer abschmecken, mit Reis servieren",
          ],
        },
        {
          title: "Zitrus-Joghurt mit Walnüssen und Honig",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Zitrus-Pflanzenjoghurt mit Walnüssen und Ahornsirup",
          ingredients: [
            { name: "Joghurt", veganName: "Pflanzenjoghurt", amount: 200, unit: "g" },
            { name: "Orange", amount: 1, unit: "Stück" },
            { name: "Walnüsse", amount: 20, unit: "g" },
            { name: "Honig (optional)", veganName: "Ahornsirup (optional)", amount: 0, unit: "" },
          ],
          steps: ["Orange filetieren", "Joghurt bzw. Pflanzenjoghurt in eine Schale geben", "Mit Orange, Walnüssen und Honig toppen"],
        },
        {
          title: "Grünkohl-Zitrus-Salat mit geröstetem Kürbis und Feta",
          mealType: "mittag",
          calorieShare: 0.35,
          veganTitle: "Grünkohl-Zitrus-Salat mit geröstetem Kürbis und Kichererbsen",
          ingredients: [
            { name: "Grünkohl", amount: 100, unit: "g" },
            { name: "Hokkaidokürbis", amount: 200, unit: "g" },
            { name: "Feta", veganName: "Kichererbsen (geröstet)", amount: 50, unit: "g" },
            { name: "Orange", amount: 0.5, unit: "Stück" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Kürbis im Ofen rösten", "Grünkohl mit den Händen kurz massieren", "Mit Kürbis, Orange und Feta bzw. Kichererbsen anrichten"],
        },
        {
          title: "Zitronen-Hähnchen mit Grünkohl und Kürbiskern-Reis",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Zitronen-Tofu mit Grünkohl und Kürbiskern-Reis",
          veganTitle: "Zitronen-Tofu mit Grünkohl und Kürbiskern-Reis",
          ingredients: [
            { name: "Hähnchenbrust", vegetarianName: "Tofu", veganName: "Tofu", amount: 150, unit: "g" },
            { name: "Grünkohl", amount: 150, unit: "g" },
            { name: "Reis", amount: 75, unit: "g" },
            { name: "Kürbiskerne", amount: 20, unit: "g" },
            { name: "Zitrone", amount: 0.5, unit: "Stück" },
          ],
          steps: ["Reis kochen und Kürbiskerne unterheben", "Hähnchen bzw. Tofu mit Zitrone braten", "Grünkohl kurz andünsten, alles anrichten"],
        },
        {
          title: "Skyr-Bowl mit Granola und frischem Obst",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Pflanzenjoghurt-Bowl mit Granola und frischem Obst",
          ingredients: [
            { name: "Skyr", veganName: "Pflanzenjoghurt", amount: 200, unit: "g" },
            { name: "Granola", amount: 40, unit: "g" },
            { name: "Frisches Obst nach Wahl", amount: 100, unit: "g" },
          ],
          steps: ["Alle Zutaten in einer Schüssel schichten"],
        },
        {
          title: "Brokkoli-Blumenkohl-Salat mit gerösteten Kichererbsen",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Brokkoli", amount: 150, unit: "g" },
            { name: "Blumenkohl", amount: 150, unit: "g" },
            { name: "Kichererbsen", amount: 100, unit: "g" },
            { name: "Zitronen-Dressing", amount: 0, unit: "" },
          ],
          steps: ["Brokkoli und Blumenkohl fein raspeln oder kurz blanchieren", "Kichererbsen im Ofen knusprig rösten", "Alles mit Dressing mischen"],
        },
        {
          title: "Tofu-Gemüse-Curry mit Basmatireis",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Tofu", amount: 150, unit: "g" },
            { name: "Gemischtes Gemüse", amount: 200, unit: "g" },
            { name: "Kurkuma", amount: 1, unit: "TL" },
            { name: "Kokosmilch", amount: 200, unit: "ml" },
            { name: "Basmatireis", amount: 80, unit: "g" },
          ],
          steps: ["Tofu anbraten", "Gemüse und Gewürze zugeben, mit Kokosmilch ablöschen und köcheln", "Mit Reis servieren"],
        },
      ],
      sommer: [
        {
          title: "Wassermelonen-Minze-Smoothie mit Chiasamen",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Wassermelone", amount: 250, unit: "g" },
            { name: "Minze", amount: 0, unit: "" },
            { name: "Chiasamen", amount: 1, unit: "EL" },
            { name: "Limette", amount: 0.5, unit: "Stück" },
          ],
          steps: ["Alle Zutaten im Mixer pürieren", "Chiasamen unterrühren und kurz quellen lassen"],
        },
        {
          title: "Sommersalat mit Garnelen und Avocado",
          mealType: "mittag",
          calorieShare: 0.35,
          vegetarianTitle: "Sommersalat mit Tempeh und Avocado",
          veganTitle: "Sommersalat mit Tempeh und Avocado",
          ingredients: [
            { name: "Garnelen", vegetarianName: "Tempeh", veganName: "Tempeh", amount: 150, unit: "g" },
            { name: "Avocado", amount: 0.5, unit: "Stück" },
            { name: "Kirschtomaten", amount: 100, unit: "g" },
            { name: "Gurke", amount: 0.5, unit: "Stück" },
            { name: "Blattsalat", amount: 0, unit: "" },
            { name: "Olivenöl-Zitronen-Dressing", amount: 0, unit: "" },
          ],
          steps: ["Garnelen bzw. Tempeh anbraten", "Salat, Gemüse und Avocado anrichten", "Mit Dressing beträufeln"],
        },
        {
          title: "Gemüse-Halloumi-Spieße mit Couscous",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Gemüse-Halloumi-Spieße mit Couscous",
          veganTitle: "Gemüse-Räuchertofu-Spieße mit Couscous",
          ingredients: [
            { name: "Halloumi", veganName: "Räuchertofu", amount: 100, unit: "g" },
            { name: "Gemischtes Gemüse für Spieße (Paprika, Zucchini, Zwiebel)", amount: 200, unit: "g" },
            { name: "Couscous", amount: 75, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Gemüse und Halloumi bzw. Tofu auf Spieße stecken", "Auf dem Grill oder in der Pfanne braten", "Mit Couscous servieren"],
        },
        {
          title: "Beeren-Zitrus-Salat mit Minze und Pistazien",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Gemischte Beeren", amount: 100, unit: "g" },
            { name: "Orange", amount: 1, unit: "Stück" },
            { name: "Minze", amount: 0, unit: "" },
            { name: "Pistazien", amount: 20, unit: "g" },
          ],
          steps: ["Orange filetieren", "Mit Beeren und Minze mischen", "Mit gehackten Pistazien toppen"],
        },
        {
          title: "Zitrus-Quinoa-Salat mit Spinat und Mandeln",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Quinoa", amount: 75, unit: "g" },
            { name: "Babyspinat", amount: 80, unit: "g" },
            { name: "Orange", amount: 1, unit: "Stück" },
            { name: "Mandeln", amount: 20, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Quinoa kochen und abkühlen lassen", "Orange filetieren", "Alles mit Spinat und Mandeln mischen, mit Öl beträufeln"],
        },
        {
          title: "Gegrillter Wolfsbarsch mit Fenchel-Orangen-Salat",
          mealType: "abendessen",
          calorieShare: 0.4,
          vegetarianTitle: "Gegrillter Halloumi mit Fenchel-Orangen-Salat",
          veganTitle: "Gegrillter Räuchertofu mit Fenchel-Orangen-Salat",
          ingredients: [
            { name: "Wolfsbarschfilet", vegetarianName: "Halloumi", veganName: "Räuchertofu", amount: 150, unit: "g" },
            { name: "Fenchel", amount: 150, unit: "g" },
            { name: "Orange", amount: 1, unit: "Stück" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Fenchel dünn hobeln, Orange filetieren", "Fisch bzw. Halloumi/Tofu grillen", "Zusammen mit Fenchel-Orangen-Salat servieren"],
        },
        {
          title: "Grüner Smoothie mit Vollkornbrot und Nussmus",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Spinat", amount: 0, unit: "Handvoll" },
            { name: "Banane", amount: 1, unit: "Stück" },
            { name: "Mandelmilch", amount: 200, unit: "ml" },
            { name: "Chiasamen", amount: 1, unit: "EL" },
            { name: "Vollkornbrot mit Nussmus", amount: 1, unit: "Scheibe" },
          ],
          steps: ["Spinat, Banane, Milch und Chiasamen im Mixer pürieren", "Brot mit Nussmus bestreichen und dazu servieren"],
        },
        {
          title: "Falafel-Wrap mit Rotkohl-Salat und Joghurtsauce",
          mealType: "mittag",
          calorieShare: 0.35,
          veganTitle: "Falafel-Wrap mit Rotkohl-Salat und Pflanzenjoghurtsauce",
          ingredients: [
            { name: "Falafel", amount: 150, unit: "g" },
            { name: "Vollkorn-Wrap", amount: 1, unit: "Stück" },
            { name: "Rotkohl", amount: 100, unit: "g" },
            { name: "Joghurt", veganName: "Pflanzenjoghurt", amount: 50, unit: "g" },
          ],
          steps: ["Falafel braten", "Wrap mit Rotkohl, Falafel und Joghurtsauce füllen und rollen"],
        },
        {
          title: "Tempeh-Gemüsepfanne mit Ingwer-Sojasauce und Reis",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Tempeh", amount: 150, unit: "g" },
            { name: "Gemischtes Gemüse (Paprika, Karotte, Zucchini)", amount: 200, unit: "g" },
            { name: "Sojasauce", amount: 1, unit: "EL" },
            { name: "Ingwer", amount: 1, unit: "TL" },
            { name: "Reis", amount: 80, unit: "g" },
          ],
          steps: ["Tempeh würfeln und knusprig anbraten", "Gemüse zugeben, mit Sojasauce und Ingwer würzen", "Mit gekochtem Reis servieren"],
        },
      ],
    },
  },
  {
    id: "luteal",
    label: "Lutealphase",
    color: "var(--color-phase-luteal)",
    colorSoft: "var(--color-phase-luteal-soft)",
    trainingFokus: "Volumen runter, Fokus auf Ausdauer und Technik",
    ernaehrungFokus: "Mehr Kalorien (+100–300 kcal), Kalzium, Vitamin B6",
    intensityNote: "Volumen und Gewicht heute etwas reduzieren – Fokus auf saubere Technik und Ausdauer statt Maximalkraft.",
    lebensmittel: [
      "Vollkornprodukte, Hülsenfrüchte",
      "Milchprodukte oder angereicherte Alternativen (Kalzium)",
      "Bananen (B6, Kalium)",
      "Kürbiskerne, Spinat (Magnesium)",
    ],
    meiden: ["Zu viel Salz, Alkohol, Koffein – verstärken PMS-Symptome"],
    recipesBySeason: {
      winter: [
        {
          title: "Overnight Oats mit angereicherter Pflanzenmilch und Banane",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Haferflocken", amount: 50, unit: "g" },
            { name: "Angereicherte Pflanzenmilch", amount: 150, unit: "ml" },
            { name: "Banane", amount: 1, unit: "Stück" },
            { name: "Chiasamen", amount: 1, unit: "EL" },
          ],
          steps: ["Alle Zutaten mischen", "Über Nacht im Kühlschrank quellen lassen"],
        },
        {
          title: "Hülsenfrüchte-Bowl mit Gemüse",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Gemischte Hülsenfrüchte", amount: 200, unit: "g" },
            { name: "Süßkartoffel", amount: 1, unit: "Stück" },
            { name: "Spinat", amount: 100, unit: "g" },
            { name: "Tahini-Dressing", amount: 0, unit: "" },
          ],
          steps: ["Süßkartoffel rösten", "Mit Hülsenfrüchten und Spinat anrichten", "Mit Tahini beträufeln"],
        },
        {
          title: "Ofen-Süßkartoffel mit Spinat, Kürbiskernen und Feta",
          mealType: "abendessen",
          calorieShare: 0.4,
          veganTitle: "Ofen-Süßkartoffel mit Spinat, Kürbiskernen und Kichererbsen",
          ingredients: [
            { name: "Süßkartoffel", amount: 1, unit: "Stück" },
            { name: "Spinat", amount: 150, unit: "g" },
            { name: "Kürbiskerne", amount: 30, unit: "g" },
            { name: "Feta", veganName: "Geröstete Kichererbsen", amount: 50, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: [
            "Süßkartoffel im Ofen bei 200 °C ca. 35 Min. backen",
            "Spinat andünsten",
            "Süßkartoffel aufschneiden und mit Spinat, Kürbiskernen und Feta bzw. Kichererbsen füllen",
          ],
        },
        {
          title: "Bananen-Hafer-Pancakes mit Zimt",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Haferflocken", amount: 60, unit: "g" },
            { name: "Banane", amount: 1, unit: "Stück" },
            { name: "Eier", veganName: "Leinsamen-Ei (1 EL Leinsamen + 3 EL Wasser)", amount: 2, unit: "Stück", veganAmount: 1, veganUnit: "Portion" },
            { name: "Zimt", amount: 1, unit: "TL" },
          ],
          steps: ["Banane zerdrücken, mit Haferflocken, Ei bzw. Leinsamen-Ei und Zimt mischen", "Pancakes goldbraun backen"],
        },
        {
          title: "Kichererbsen-Kürbis-Curry mit Vollkornreis",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Kichererbsen", amount: 200, unit: "g" },
            { name: "Hokkaidokürbis", amount: 200, unit: "g" },
            { name: "Kokosmilch", amount: 100, unit: "ml" },
            { name: "Currypaste", amount: 1, unit: "EL" },
            { name: "Vollkornreis", amount: 75, unit: "g" },
          ],
          steps: ["Kürbis würfeln und mit Currypaste anbraten", "Kichererbsen und Kokosmilch dazugeben, köcheln lassen", "Mit Vollkornreis servieren"],
        },
        {
          title: "Linsen-Bolognese mit Vollkornnudeln",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Rote Linsen", amount: 150, unit: "g" },
            { name: "Passierte Tomaten", amount: 200, unit: "g" },
            { name: "Vollkornnudeln", amount: 75, unit: "g" },
            { name: "Karotte", amount: 1, unit: "Stück" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Karotte fein würfeln und anbraten", "Linsen und Tomaten dazugeben, 15 Min. köcheln lassen", "Mit Vollkornnudeln servieren"],
        },
        {
          title: "Vollkorn-Porridge mit Mandelmus und Kakao-Nibs",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Haferflocken", amount: 50, unit: "g" },
            { name: "Pflanzenmilch", amount: 200, unit: "ml" },
            { name: "Mandelmus", amount: 1, unit: "EL" },
            { name: "Kakao-Nibs", amount: 1, unit: "TL" },
          ],
          steps: ["Porridge kochen", "Mit Mandelmus und Kakao-Nibs toppen"],
        },
        {
          title: "Porridge mit Apfel und Zimt",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Haferflocken", amount: 50, unit: "g" },
            { name: "Pflanzenmilch", amount: 200, unit: "ml" },
            { name: "Apfel", amount: 1, unit: "Stück" },
            { name: "Zimt", amount: 1, unit: "TL" },
          ],
          steps: ["Porridge kochen", "Mit Apfelwürfeln und Zimt toppen"],
        },
        {
          title: "Rote-Linsen-Suppe mit Kokosmilch und Koriander",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Rote Linsen", amount: 150, unit: "g" },
            { name: "Kokosmilch", amount: 200, unit: "ml" },
            { name: "Koriander", amount: 0, unit: "" },
            { name: "Gemüsebrühe", amount: 200, unit: "ml" },
          ],
          steps: ["Linsen in Brühe köcheln, bis sie weich sind", "Kokosmilch zugeben und pürieren", "Mit Koriander garnieren"],
        },
        {
          title: "Linsensuppe mit Karotten und Sellerie",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Linsen", amount: 150, unit: "g" },
            { name: "Karotten", amount: 2, unit: "Stück" },
            { name: "Sellerie", amount: 1, unit: "Stange" },
            { name: "Gemüsebrühe", amount: 400, unit: "ml" },
          ],
          steps: ["Gemüse fein würfeln und anschwitzen", "Linsen und Brühe zugeben, köcheln bis weich"],
        },
        {
          title: "Tempeh-Gemüse-Curry mit braunem Reis",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Tempeh", amount: 150, unit: "g" },
            { name: "Currypaste", amount: 1, unit: "EL" },
            { name: "Kokosmilch", amount: 200, unit: "ml" },
            { name: "Gemüse nach Wahl", amount: 150, unit: "g" },
            { name: "Brauner Reis", amount: 75, unit: "g" },
          ],
          steps: ["Tempeh anbraten", "Curry und Gemüse zugeben, köcheln lassen", "Mit Reis servieren"],
        },
        {
          title: "Kartoffel-Lauch-Suppe mit Vollkornbrot",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Kartoffeln", amount: 300, unit: "g" },
            { name: "Lauch", amount: 1, unit: "Stange" },
            { name: "Gemüsebrühe", amount: 400, unit: "ml" },
            { name: "Vollkornbrot", amount: 1, unit: "Scheibe" },
          ],
          steps: ["Lauch anschwitzen, Kartoffeln und Brühe zugeben", "Köcheln, bis alles weich ist, dann pürieren", "Mit Brot servieren"],
        },
      ],
      sommer: [
        {
          title: "Pfirsich-Joghurt-Müsli",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Pfirsich-Pflanzenjoghurt-Müsli",
          ingredients: [
            { name: "Joghurt", veganName: "Pflanzenjoghurt", amount: 200, unit: "g" },
            { name: "Müsli", amount: 40, unit: "g" },
            { name: "Pfirsich", amount: 1, unit: "Stück" },
          ],
          steps: ["Pfirsich klein schneiden", "Mit Joghurt und Müsli mischen"],
        },
        {
          title: "Linsen-Sommergemüse-Salat mit Feta",
          mealType: "mittag",
          calorieShare: 0.35,
          veganTitle: "Linsen-Sommergemüse-Salat mit gerösteten Kichererbsen",
          ingredients: [
            { name: "Gekochte Linsen", amount: 200, unit: "g" },
            { name: "Feta", veganName: "Geröstete Kichererbsen", amount: 50, unit: "g" },
            { name: "Zucchini und Paprika", amount: 150, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Zucchini und Paprika kurz anbraten oder roh würfeln", "Mit Linsen mischen", "Mit Feta bzw. Kichererbsen toppen"],
        },
        {
          title: "Ofengemüse mit Kichererbsen und Tahini",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Süßkartoffel, Zucchini, Paprika", amount: 300, unit: "g" },
            { name: "Kichererbsen", amount: 150, unit: "g" },
            { name: "Tahini-Dressing", amount: 0, unit: "" },
            { name: "Kürbiskerne", amount: 20, unit: "g" },
          ],
          steps: ["Gemüse im Ofen bei 200 °C ca. 25 Min. rösten", "Mit Kichererbsen mischen", "Mit Tahini und Kürbiskernen toppen"],
        },
        {
          title: "Bananen-Erdnussbutter-Smoothie",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Banane", amount: 1, unit: "Stück" },
            { name: "Erdnussbutter", amount: 1, unit: "EL" },
            { name: "Milch oder Pflanzendrink", veganName: "Pflanzendrink", amount: 200, unit: "ml" },
            { name: "Kakao", amount: 1, unit: "TL" },
          ],
          steps: ["Alle Zutaten im Mixer pürieren"],
        },
        {
          title: "Bohnensalat mit Mais, Avocado und Limette",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Gemischte Bohnen", amount: 200, unit: "g" },
            { name: "Mais", amount: 80, unit: "g" },
            { name: "Avocado", amount: 0.5, unit: "Stück" },
            { name: "Limette", amount: 0.5, unit: "Stück" },
            { name: "Koriander", amount: 0, unit: "" },
          ],
          steps: ["Bohnen und Mais mischen", "Avocado würfeln und unterheben", "Mit Limettensaft und Koriander abschmecken"],
        },
        {
          title: "Gefüllte Zucchini mit Hirse und Kürbiskernen",
          mealType: "abendessen",
          calorieShare: 0.4,
          veganTitle: "Gefüllte Zucchini mit Hirse, Kürbiskernen und gerösteten Kichererbsen",
          ingredients: [
            { name: "Zucchini", amount: 2, unit: "Stück" },
            { name: "Hirse", amount: 75, unit: "g" },
            { name: "Kürbiskerne", amount: 20, unit: "g" },
            { name: "Feta", veganName: "Geröstete Kichererbsen", amount: 50, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
          ],
          steps: ["Zucchini halbieren und aushöhlen", "Hirse kochen, mit Kürbiskernen und Feta bzw. Kichererbsen mischen", "Zucchini füllen und im Ofen bei 200 °C 20 Min. backen"],
        },
        {
          title: "Griechischer Joghurt mit Nüssen, dunkler Schokolade und Beeren",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          veganTitle: "Pflanzenjoghurt mit Nüssen, dunkler Schokolade und Beeren",
          ingredients: [
            { name: "Griechischer Joghurt", veganName: "Pflanzenjoghurt", amount: 200, unit: "g" },
            { name: "Gemischte Nüsse", amount: 20, unit: "g" },
            { name: "Dunkle Schokolade (≥70 %)", amount: 15, unit: "g" },
            { name: "Beeren", amount: 80, unit: "g" },
          ],
          steps: ["Alle Zutaten in einer Schüssel anrichten"],
        },
        {
          title: "Chia-Pudding mit Mango",
          mealType: "fruehstueck",
          calorieShare: 0.25,
          ingredients: [
            { name: "Chiasamen", amount: 3, unit: "EL" },
            { name: "Pflanzenmilch", amount: 200, unit: "ml" },
            { name: "Mango", amount: 0.5, unit: "Stück" },
          ],
          steps: ["Chia mit Milch verrühren und quellen lassen", "Mit Mango toppen"],
        },
        {
          title: "Bohnensalat mit Walnüssen, Rucola und Olivenöl",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Weiße Bohnen", amount: 150, unit: "g" },
            { name: "Walnüsse", amount: 20, unit: "g" },
            { name: "Rucola", amount: 60, unit: "g" },
            { name: "Olivenöl", amount: 1, unit: "EL" },
            { name: "Zitrone", amount: 0.5, unit: "Stück" },
          ],
          steps: ["Bohnen abspülen", "Mit Rucola und Walnüssen mischen", "Mit Öl und Zitrone abschmecken"],
        },
        {
          title: "Quinoa-Salat mit Avocado, Gurke und Kräutern",
          mealType: "mittag",
          calorieShare: 0.35,
          ingredients: [
            { name: "Quinoa", amount: 80, unit: "g" },
            { name: "Avocado", amount: 0.5, unit: "Stück" },
            { name: "Gurke", amount: 0.5, unit: "Stück" },
            { name: "Frische Kräuter", amount: 0, unit: "" },
            { name: "Zitrone", amount: 1, unit: "EL" },
          ],
          steps: ["Quinoa kochen und abkühlen lassen", "Mit Gemüse und Kräutern mischen", "Mit Zitrone abschmecken"],
        },
        {
          title: "Gebackener Tofu mit grünem Spargel und Quinoa",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Tofu", amount: 150, unit: "g" },
            { name: "Grüner Spargel", amount: 150, unit: "g" },
            { name: "Quinoa", amount: 80, unit: "g" },
            { name: "Zitrone", amount: 0.5, unit: "Stück" },
          ],
          steps: ["Tofu marinieren und im Ofen backen", "Spargel dämpfen oder anbraten", "Mit Quinoa servieren, mit Zitrone abschmecken"],
        },
        {
          title: "Gemüsecurry mit Kokosmilch und Basmatireis",
          mealType: "abendessen",
          calorieShare: 0.4,
          ingredients: [
            { name: "Gemischtes Gemüse", amount: 250, unit: "g" },
            { name: "Kokosmilch", amount: 200, unit: "ml" },
            { name: "Currygewürze", amount: 1, unit: "EL" },
            { name: "Basmatireis", amount: 80, unit: "g" },
          ],
          steps: ["Gemüse anbraten und Gewürze zugeben", "Kokosmilch zugeben und köcheln lassen", "Mit Reis servieren"],
        },
      ],
    },
  },
];

// Index 0 = Montag ... 6 = Sonntag
export const WEEKLY_WORKOUTS: Workout[] = [
  {
    title: "Krafttraining Unterkörper (schwer)",
    exercises: [
      { name: "Kniebeuge", sets: 4, reps: "8 Wdh." },
      { name: "Rumänisches Kreuzheben", sets: 3, reps: "10 Wdh." },
      { name: "Ausfallschritte", sets: 3, reps: "10 pro Seite" },
      { name: "Hüftheben (Glute Bridge)", sets: 3, reps: "12 Wdh." },
      { name: "Wadenheben", sets: 3, reps: "15 Wdh." },
    ],
  },
  {
    title: "Zone-2-Cardio",
    exercises: [
      { name: "Zügiges Gehen, Rad oder Schwimmen", sets: 1, reps: "30-45 Min." },
      { name: "Cool-down / lockeres Auslaufen", sets: 1, reps: "5 Min." },
    ],
  },
  {
    title: "Krafttraining Oberkörper + Rumpf",
    exercises: [
      { name: "Bankdrücken oder Liegestütz", sets: 4, reps: "8 Wdh." },
      { name: "Rudern vorgebeugt", sets: 4, reps: "10 Wdh." },
      { name: "Schulterdrücken", sets: 3, reps: "10 Wdh." },
      { name: "Bizepscurls", sets: 3, reps: "12 Wdh." },
      { name: "Plank", sets: 3, reps: "45 Sek." },
    ],
  },
  {
    title: "Mobility & aktive Erholung",
    exercises: [
      { name: "Katze-Kuh", sets: 2, reps: "10 Wdh." },
      { name: "Hüftöffner", sets: 2, reps: "30 Sek. pro Seite" },
      { name: "Schulterkreisen & Dehnung", sets: 2, reps: "10 Wdh." },
      { name: "Ruhiger Spaziergang", sets: 1, reps: "20 Min." },
    ],
  },
  {
    title: "Krafttraining Ganzkörper",
    exercises: [
      { name: "Kreuzheben", sets: 4, reps: "6 Wdh." },
      { name: "Kniebeuge", sets: 3, reps: "8 Wdh." },
      { name: "Klimmzüge oder Latzug", sets: 3, reps: "8 Wdh." },
      { name: "Überkopfdrücken", sets: 3, reps: "10 Wdh." },
      { name: "Ausfallschritte", sets: 3, reps: "10 pro Seite" },
    ],
  },
  {
    title: "HIIT oder lange, lockere Bewegung",
    exercises: [
      { name: "Seilspringen", sets: 3, reps: "1 Min." },
      { name: "Kettlebell Swings", sets: 4, reps: "15 Wdh." },
      { name: "Burpees", sets: 3, reps: "10 Wdh." },
      { name: "Sprints (Rad oder Laufen)", sets: 6, reps: "20 Sek." },
    ],
  },
  {
    title: "Ruhetag",
    exercises: [{ name: "Kein Training – optional leichter Spaziergang", sets: 1, reps: "frei" }],
  },
];

/** Wochentagsnamen, Index 0 = Montag ... 6 = Sonntag. */
export const WEEKDAY_LABELS_DE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

// Wie sich N Trainingstage/Woche auf Mo–So verteilen (0 = Montag ... 6 = Sonntag).
const TRAINING_DAY_PATTERN: Record<number, number[]> = {
  0: [],
  1: [0],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};

/**
 * Baut den 7-Tage-Plan (Mo–So) passend zu den tatsächlichen Trainingstagen/Woche.
 * An trainingsfreien Tagen steht automatisch der Ruhetag; sind für einen Tag eigene Übungen
 * hinterlegt (`customExercisesByDay[weekdayIndex]`), ersetzen sie an genau diesem Tag die
 * generischen Kraft-/Cardio-/Ruhetag-Übungen – unabhängig von den anderen Wochentagen.
 */
export function buildWeeklyPlan(
  trainingDaysPerWeek: number,
  customExercisesByDay?: Exercise[][],
  customTitleByDay?: string[],
): Workout[] {
  const days = Math.min(7, Math.max(0, Math.round(trainingDaysPerWeek)));
  const trainingIndices = new Set(TRAINING_DAY_PATTERN[days]);
  const gymWorkouts = WEEKLY_WORKOUTS.slice(0, 6);
  const restWorkout = WEEKLY_WORKOUTS[6];

  let gymSlot = 0;
  return Array.from({ length: 7 }, (_, weekdayIndex) => {
    const customExercises = customExercisesByDay?.[weekdayIndex];
    if (customExercises && customExercises.length > 0) {
      const title = customTitleByDay?.[weekdayIndex]?.trim() || "Eigenes Training";
      return { title, exercises: customExercises };
    }
    if (!trainingIndices.has(weekdayIndex)) return restWorkout;
    const workout = gymWorkouts[gymSlot % gymWorkouts.length];
    gymSlot++;
    return workout;
  });
}

export function getWeeklyWorkout(
  weekdayIndex: number,
  trainingDaysPerWeek: number,
  customExercisesByDay?: Exercise[][],
  customTitleByDay?: string[],
): Workout {
  const plan = buildWeeklyPlan(trainingDaysPerWeek, customExercisesByDay, customTitleByDay);
  return plan[((weekdayIndex % 7) + 7) % 7];
}

/** Sanftere Alternative für Tage mit niedrig angegebener Energie – Mobility statt geplantem Krafttraining. */
export function getGentleAlternativeWorkout(): Workout {
  return WEEKLY_WORKOUTS[3];
}

export function getLifeStage(id: string): LifeStage {
  return LIFE_STAGES.find((s) => s.id === id) ?? LIFE_STAGES[0];
}

export function getCyclePhase(id: string): CyclePhase {
  return CYCLE_PHASES.find((p) => p.id === id) ?? CYCLE_PHASES[0];
}

/**
 * Weichere Verlaufsfarben je Zyklusphase – für große Flächen (Phasen-Banner, Kalendertage,
 * Ring-Diagramm), auf denen dunkle Schrift statt weißer Schrift genutzt wird. `CYCLE_PHASES[].color`
 * bleibt die dunklere, textlesbare Variante für Badges/kleine Schrift auf hellem Grund.
 */
export const PHASE_GRADIENT_STOPS: Record<string, { start: string; end: string }> = {
  menstruation: { start: "#d4536f", end: "#e67a96" },
  follikel: { start: "#ff9a36", end: "#ffc85c" },
  ovulation: { start: "#a366ff", end: "#d49fff" },
  luteal: { start: "#1e90ff", end: "#5ac8ff" },
};

export const PHASE_FILL_GRADIENT: Record<string, string> = Object.fromEntries(
  Object.entries(PHASE_GRADIENT_STOPS).map(([id, s]) => [id, `linear-gradient(135deg, ${s.start} 0%, ${s.end} 100%)`]),
);

const MEAL_ORDER: MealType[] = ["fruehstueck", "mittag", "abendessen"];

function daysSinceEpoch(date: Date): number {
  return Math.floor(date.getTime() / 86_400_000);
}

/**
 * Die 3 Tagesrezepte einer Phase für die aktuelle Jahreszeit (Sommer-/Winterhalbjahr, wird monatlich neu geprüft).
 * Pro Mahlzeit gibt es mehrere Varianten im Pool; welche gezeigt wird, rotiert täglich (nach Kalendertag),
 * damit nicht über die ganze Phase hinweg (teils 10+ Tage) jeden Tag dasselbe Gericht erscheint.
 */
export function getPhaseRecipes(phase: CyclePhase, onDate: Date = new Date()): Recipe[] {
  const pool = phase.recipesBySeason[getSeason(onDate)];
  const dayIndex = daysSinceEpoch(onDate);
  return MEAL_ORDER.map((mealType) => {
    const options = pool.filter((r) => r.mealType === mealType);
    return options[dayIndex % options.length];
  });
}

/** Aggregiert die Zutaten eines Satzes bereits ausgewählter Rezepte zu einer Einkaufsliste, angepasst an Ernährungsform, Portionsgröße und Sprache. */
export function getShoppingList(
  recipes: Recipe[],
  diet: DietType,
  scaleFactor: number,
  lang: Language = "de",
): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const recipe of recipes) {
    const translated = translateRecipe(recipe, lang);
    for (const ingredient of translated.ingredients) {
      const key = adaptIngredientName(ingredient, diet);
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(formatIngredient(ingredient, diet, scaleFactor));
    }
  }
  return list;
}

export function translateLifeStage(stage: LifeStage, lang: Language): LifeStage {
  if (lang === "de") return stage;
  return {
    ...stage,
    label: t(stage.label, lang),
    ageRange: t(stage.ageRange, lang),
    tagline: t(stage.tagline, lang),
    sport: stage.sport.map((s) => t(s, lang)),
    ernaehrung: stage.ernaehrung.map((s) => t(s, lang)),
    supplements: stage.supplements.map((s) => t(s, lang)),
  };
}

export function translatePhase(phase: CyclePhase, lang: Language): CyclePhase {
  if (lang === "de") return phase;
  return {
    ...phase,
    label: t(phase.label, lang),
    trainingFokus: t(phase.trainingFokus, lang),
    ernaehrungFokus: t(phase.ernaehrungFokus, lang),
    intensityNote: t(phase.intensityNote, lang),
    lebensmittel: phase.lebensmittel.map((s) => t(s, lang)),
    meiden: phase.meiden.map((s) => t(s, lang)),
  };
}

export function translateRecipe(recipe: Recipe, lang: Language): Recipe {
  if (lang === "de") return recipe;
  return {
    ...recipe,
    title: t(recipe.title, lang),
    vegetarianTitle: recipe.vegetarianTitle ? t(recipe.vegetarianTitle, lang) : undefined,
    veganTitle: recipe.veganTitle ? t(recipe.veganTitle, lang) : undefined,
    ingredients: recipe.ingredients.map((ing) => ({
      ...ing,
      name: t(ing.name, lang),
      unit: translateUnit(ing.unit, lang),
      vegetarianName: ing.vegetarianName ? t(ing.vegetarianName, lang) : undefined,
      veganName: ing.veganName ? t(ing.veganName, lang) : undefined,
      veganUnit: ing.veganUnit ? translateUnit(ing.veganUnit, lang) : undefined,
    })),
    steps: recipe.steps.map((s) => t(s, lang)),
  };
}

export function translateWorkout(workout: Workout, lang: Language): Workout {
  if (lang === "de") return workout;
  return {
    ...workout,
    title: t(workout.title, lang),
    exercises: workout.exercises.map((ex) => ({ ...ex, name: t(ex.name, lang), reps: t(ex.reps, lang) })),
  };
}
