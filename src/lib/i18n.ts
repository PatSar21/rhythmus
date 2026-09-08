import type { Language } from "./types";

/**
 * German → English lookup. All content in this app is authored in German;
 * this dictionary is consulted at render time when the user's profile is
 * set to English. Unknown strings fall back to German rather than breaking.
 */
const DE_EN: Record<string, string> = {
  "Automatisch":
    "Automatic",
  "Automatisch folgt der Einstellung deines Geräts.":
    "Automatic follows your device setting.",
  "Rhythmus bewerten":
    "Rate Rhythmus",
  "Öffnet die Store-Seite. Bewertungen helfen anderen, die App zu finden.":
    "Opens the store page. Ratings help others find the app.",
  "Rundgang erneut ansehen":
    "Show the tour again",
  "Überspringen":
    "Skip",
  "Willkommen bei Rhythmus":
    "Welcome to Rhythmus",
  "Ein kurzer Rundgang durch die App — 30 Sekunden, dann kennst du dich aus. Du kannst jederzeit abbrechen.":
    "A quick tour of the app — 30 seconds and you'll know your way around. You can stop at any time.",
  "Heute und Zyklus":
    "Today and Cycle",
  "„Heute“ zeigt deine aktuelle Phase, dein Energielevel und das Training des Tages. Unter „Zyklus“ findest du das Zyklusrad, den Kalender und deine Symptome — dort trägst du auch deine Periode ein.":
    "“Today” shows your current phase, your energy level and the day's workout. Under “Cycle” you'll find the cycle wheel, the calendar and your symptoms — that's also where you log your period.",
  "Ernährung und Supplemente":
    "Nutrition and Supplements",
  "„Ernährung“ schlägt drei Mahlzeiten passend zu deiner Phase vor, skaliert auf dein Kalorienziel — mit Einkaufsliste. Unter „Supps“ siehst du, welche Nährstoffe in dieser Phase eine Rolle spielen.":
    "“Nutrition” suggests three meals matched to your phase, scaled to your calorie target — with a shopping list. Under “Supps” you'll see which nutrients matter in this phase.",
  "Training und Profil":
    "Training and Profile",
  "„Training“ hält deinen Wochenplan bereit, den du Tag für Tag abhaken kannst. Unter „Profil“ liegen deine Daten, die Einstellungen und die Datensicherung.":
    "“Training” holds your weekly plan, which you can tick off day by day. Under “Profile” you'll find your data, the settings and the backup.",
  "Deine Daten bleiben hier":
    "Your data stays here",
  "Alles wird nur auf diesem Gerät gespeichert — kein Konto, kein Server. Lade dir in den Einstellungen ab und zu eine Sicherung herunter, sonst sind die Daten weg, wenn du die App entfernst.":
    "Everything is stored on this device only — no account, no server. Download a backup from the settings now and then, otherwise the data is gone if you remove the app.",
  // ---- Life stages ----
  "Aufbaujahre": "Building Years",
  "ca. 15–29": "approx. 15–29",
  "Knochendichte und Kraft aufbauen, solange das Fenster offen ist.":
    "Build bone density and strength while the window is open.",
  "Krafttraining 4x/Woche, Gewicht und Wiederholungen stetig steigern":
    "Strength training 4x/week, steadily increase weight and reps",
  "2x/Woche gezielt Stoßbelastung: Sprünge, Seilspringen, schwere Kniebeugen":
    "2x/week targeted impact loading: jumps, jump rope, heavy squats",
  "2x Zone-2-Cardio (30–40 Min) + optional 1x HIIT": "2x Zone 2 cardio (30–40 min) + optional 1x HIIT",
  "Schwerste Einheiten in die Follikelphase und Ovulation legen":
    "Schedule your heaviest sessions during the follicular phase and ovulation",
  "Kalorien mindestens auf Erhaltungsniveau, kein Dauer-Defizit":
    "Calories at least at maintenance level, no ongoing deficit",
  "Protein: 1,6–1,8 g pro kg Körpergewicht": "Protein: 1.6–1.8 g per kg body weight",
  "Kalzium: 1000 mg/Tag (Milchprodukte, angereicherte Pflanzendrinks, grünes Blattgemüse)":
    "Calcium: 1000 mg/day (dairy, fortified plant drinks, leafy greens)",
  "Kohlenhydrate hoch an Trainingstagen": "Carbs high on training days",
  "Vitamin D3, besonders Herbst/Winter": "Vitamin D3, especially autumn/winter",
  "Kreatin 3–5 g/Tag": "Creatine 3–5 g/day",
  "Omega-3, falls wenig fetter Fisch": "Omega-3, if you eat little fatty fish",
  "Eisen nur bei nachgewiesenem Mangel": "Iron only if a deficiency is confirmed",

  "Kernjahre": "Core Years",
  "ca. 28–40": "approx. 28–40",
  "Wie die Aufbaujahre, plus Beckenboden- und Belastungsanpassung, falls Schwangerschaft oder Stillzeit ansteht.":
    "Same as the Building Years, plus pelvic floor and load adjustments if pregnancy or breastfeeding come up.",
  "Ohne Kinderwunsch: wie Aufbaujahre, Volumen an Alltag anpassen":
    "Without plans for children: same as Building Years, adjust volume to daily life",
  "Schwangerschaft: moderates Krafttraining, keine neuen Höchstlasten, Beckenboden Pflicht — mit Ärztin/Hebamme abstimmen":
    "Pregnancy: moderate strength training, no new max lifts, pelvic floor work mandatory — coordinate with your OB/midwife",
  "Postpartum: erst Rückbildung, dann 6–12 Wochen Beckenboden-/Rumpfreha, danach schrittweiser Aufbau":
    "Postpartum: recovery first, then 6–12 weeks of pelvic floor/core rehab, then gradual rebuilding",
  "Ohne Schwangerschaft/Stillzeit: wie Aufbaujahre": "Without pregnancy/breastfeeding: same as Building Years",
  "Schwangerschaft: ca. +300 kcal ab 2. Trimester, Folsäure, mehr Eisen, kein Alkohol":
    "Pregnancy: approx. +300 kcal from the 2nd trimester, folic acid, more iron, no alcohol",
  "Stillzeit: ca. +500 kcal, mehr Flüssigkeit, Folat/Eisen/DHA weiterführen":
    "Breastfeeding: approx. +500 kcal, more fluids, continue folate/iron/DHA",
  "Kinderwunsch/Schwangerschaft: Folsäure, Jod, DHA — mit Ärztin abstimmen":
    "Trying to conceive/pregnancy: folic acid, iodine, DHA — coordinate with your doctor",
  "Kreatin & hochdosierte Supplements in Schwangerschaft pausieren":
    "Pause creatine & high-dose supplements during pregnancy",
  "Stillzeit: Vitamin D3, DHA, Jod fortführen": "Breastfeeding: continue vitamin D3, DHA, iodine",

  "ca. 38–50": "approx. 38–50",
  "Jetzt intensivieren statt kürzertreten — das schützt Muskeln und Knochen am wirksamsten.":
    "Intensify now instead of easing off — this protects muscle and bone most effectively.",
  "Krafttraining 4x/Woche, Gewichte eher steigern als reduzieren":
    "Strength training 4x/week, increase weights rather than reduce them",
  "Fokus auf Grundübungen: Kniebeugen, Kreuzheben, Rudern, Drücken":
    "Focus on compound lifts: squats, deadlifts, rows, presses",
  "Stoßbelastung für Knochendichte beibehalten": "Keep up impact loading for bone density",
  "Deload-Wochen häufiger einplanen, Regeneration ernster nehmen":
    "Schedule deload weeks more often, take recovery more seriously",
  "Protein hoch: 1,8–2,0 g pro kg Körpergewicht": "Protein high: 1.8–2.0 g per kg body weight",
  "Fokus auf Nährstoffdichte statt Kalorienreduktion": "Focus on nutrient density rather than cutting calories",
  "Kalzium 1200 mg/Tag": "Calcium 1200 mg/day",
  "Ballaststoffe hoch für Blutzuckerstabilität": "Fiber high for blood sugar stability",
  "Vitamin D3 + K2": "Vitamin D3 + K2",
  "Kreatin, ggf. auf 5 g/Tag": "Creatine, up to 5 g/day if needed",
  "Magnesium gegen Schlafprobleme und PMS-ähnliche Symptome": "Magnesium for sleep issues and PMS-like symptoms",
  "Omega-3, B-Vitamin-Komplex bei Stimmungsschwankungen": "Omega-3, B-vitamin complex for mood swings",

  "Menopause & danach": "Menopause & Beyond",
  "Knochendichte und Herz-Kreislauf werden gleichrangig zur Priorität Nummer eins.":
    "Bone density and cardiovascular health become joint priority number one.",
  "Krafttraining 3–4x/Woche, schwer, große Muskelgruppen": "Strength training 3–4x/week, heavy, major muscle groups",
  "Stoßbelastung soweit gelenkgesund vertretbar": "Impact loading as far as your joints allow",
  "Cardio hochfahren: 150 Min/Woche moderat + 2x Zone-2 lang": "Ramp up cardio: 150 min/week moderate + 2x long Zone 2",
  "Gleichgewichtstraining aktiv einbauen": "Actively include balance training",
  "Protein sehr hoch: 1,8–2,2 g pro kg Körpergewicht": "Protein very high: 1.8–2.2 g per kg body weight",
  "Kalzium 1200–1500 mg/Tag": "Calcium 1200–1500 mg/day",
  "Herzgesunde Fette priorisieren (Omega-3, Olivenöl)": "Prioritize heart-healthy fats (omega-3, olive oil)",
  "Nährstoffdichte pro Kalorie erhöhen, nicht nur weniger essen":
    "Increase nutrient density per calorie, not just eat less",
  "Kalzium, falls Ernährung nicht ausreicht": "Calcium, if diet isn't enough",
  "Kreatin und Vitamin B12": "Creatine and vitamin B12",
  "Hormonersatztherapie ist ärztliche Entscheidung, kein Supplement — als Thema mit der Gynäkologin ansprechen":
    "Hormone replacement therapy is a medical decision, not a supplement — bring it up with your gynecologist",

  // ---- Cycle phases ----
  "Follikelphase": "Follicular Phase",
  "Lutealphase": "Luteal Phase",
  "Leicht bis moderat: Mobility und leichtes Krafttraining": "Light to moderate: mobility and light strength training",
  "Eisen, Magnesium, entzündungshemmend": "Iron, magnesium, anti-inflammatory",
  "Gewicht und Sätze heute um ca. 20 % reduzieren — Fokus auf Technik statt Maximalkraft.":
    "Reduce weight and sets by about 20% today — focus on technique rather than max strength.",
  "Rotes Fleisch, Linsen, Kichererbsen, Spinat": "Red meat, lentils, chickpeas, spinach",
  "Dazu Vitamin C: Paprika, Zitrone, Orange": "Pair with vitamin C: bell pepper, lemon, orange",
  "Ingwer- und Kurkumatee": "Ginger and turmeric tea",
  "Kürbiskerne, dunkle Schokolade (≥70 %)": "Pumpkin seeds, dark chocolate (≥70%)",
  "Stark salzige, verarbeitete Lebensmittel": "Heavily salted, processed foods",
  "Exzessiv Kaffee": "Excessive coffee",
  "Hier die intensivsten Krafteinheiten und PR-Versuche": "Your most intense strength sessions and PR attempts go here",
  "Protein hoch, komplexe Kohlenhydrate": "Protein high, complex carbs",
  "Höchste Belastbarkeit im Zyklus — heute ist der beste Tag für schwere Sätze und mehr Gewicht.":
    "Highest resilience in the cycle — today is the best day for heavy sets and more weight.",
  "Vollkorn, Quinoa, Süßkartoffel": "Whole grains, quinoa, sweet potato",
  "Mageres Protein: Hähnchen, Fisch, Tofu": "Lean protein: chicken, fish, tofu",
  "Fermentiertes: Kimchi, Joghurt, Sauerkraut": "Fermented foods: kimchi, yogurt, sauerkraut",
  "Höchste Leistungsfähigkeit — HIIT, schwere Sätze": "Peak performance — HIIT, heavy sets",
  "Antioxidantien, viel Wasser": "Antioxidants, plenty of water",
  "Spitzenleistung rund um den Eisprung möglich — heute sind PR-Versuche und explosive Übungen gut geeignet.":
    "Peak performance possible around ovulation — today is well suited for PR attempts and explosive exercises.",
  "Beeren, Zitrusfrüchte": "Berries, citrus fruits",
  "Grünes Blattgemüse": "Leafy greens",
  "Nüsse und Kürbiskerne (Zink)": "Nuts and pumpkin seeds (zinc)",
  "Volumen runter, Fokus auf Ausdauer und Technik": "Volume down, focus on endurance and technique",
  "Mehr Kalorien (+100–300 kcal), Kalzium, B6 gegen PMS": "More calories (+100–300 kcal), calcium, B6 for PMS",
  "Volumen und Gewicht heute etwas reduzieren — Fokus auf saubere Technik und Ausdauer statt Maximalkraft.":
    "Reduce volume and weight a bit today — focus on clean technique and endurance rather than max strength.",
  "Vollkornprodukte, Hülsenfrüchte": "Whole grain products, legumes",
  "Milchprodukte oder angereicherte Alternativen (Kalzium)": "Dairy or fortified alternatives (calcium)",
  "Bananen (B6, Kalium)": "Bananas (B6, potassium)",
  "Kürbiskerne, Spinat (Magnesium)": "Pumpkin seeds, spinach (magnesium)",
  "Zu viel Salz, Alkohol, Koffein — verstärken PMS-Symptome": "Too much salt, alcohol, caffeine — worsen PMS symptoms",

  // ---- Recipes: titles ----
  "Porridge mit Leinsamen und Beeren": "Porridge with Flaxseed and Berries",
  "Linsensalat mit Paprika und Zitronendressing": "Lentil Salad with Bell Pepper and Lemon Dressing",
  "Lachs mit Brokkoli und Kurkuma-Reis": "Salmon with Broccoli and Turmeric Rice",
  "Räuchertofu mit Brokkoli und Kurkuma-Reis": "Smoked Tofu with Broccoli and Turmeric Rice",
  "Beeren-Joghurt-Bowl mit Kürbiskernen": "Berry Yogurt Bowl with Pumpkin Seeds",
  "Beeren-Pflanzenjoghurt-Bowl mit Kürbiskernen": "Berry Plant-Yogurt Bowl with Pumpkin Seeds",
  "Kichererbsen-Spinat-Salat mit Feta und Minze": "Chickpea Spinach Salad with Feta and Mint",
  "Kichererbsen-Spinat-Salat mit geröstetem Kichererbsen-Crunch und Minze":
    "Chickpea Spinach Salad with Roasted Chickpea Crunch and Mint",
  "Gegrillter Lachs mit Sommergemüse": "Grilled Salmon with Summer Vegetables",
  "Gegrillter Räuchertofu mit Sommergemüse": "Grilled Smoked Tofu with Summer Vegetables",
  "Rührei mit Vollkorntoast und Avocado": "Scrambled Eggs with Whole Grain Toast and Avocado",
  "Tofu-Rührei mit Vollkorntoast und Avocado": "Scrambled Tofu with Whole Grain Toast and Avocado",
  "Hähnchen mit Quinoa und buntem Gemüse": "Chicken with Quinoa and Colorful Vegetables",
  "Tofu mit Quinoa und buntem Gemüse": "Tofu with Quinoa and Colorful Vegetables",
  "Putenschnitzel mit Ofengemüse und Kartoffeln": "Turkey Schnitzel with Roasted Vegetables and Potatoes",
  "Tofuschnitzel mit Ofengemüse und Kartoffeln": "Tofu Schnitzel with Roasted Vegetables and Potatoes",
  "Griechischer Joghurt mit Granola und frischen Früchten": "Greek Yogurt with Granola and Fresh Fruit",
  "Pflanzenjoghurt mit Granola und frischen Früchten": "Plant Yogurt with Granola and Fresh Fruit",
  "Quinoa-Bowl mit Hähnchen, Mais und Avocado": "Quinoa Bowl with Chicken, Corn, and Avocado",
  "Quinoa-Bowl mit Tofu, Mais und Avocado": "Quinoa Bowl with Tofu, Corn, and Avocado",
  "Gegrilltes Rinderfilet mit Ofenkartoffeln und grünem Bohnensalat":
    "Grilled Beef Fillet with Roasted Potatoes and Green Bean Salad",
  "Gegrilltes Tempeh mit Ofenkartoffeln und grünem Bohnensalat":
    "Grilled Tempeh with Roasted Potatoes and Green Bean Salad",
  "Beeren-Smoothie mit Spinat": "Berry Smoothie with Spinach",
  "Großer bunter Salat mit Nüssen und magerem Protein": "Big Colorful Salad with Nuts and Lean Protein",
  "Garnelen-Pfanne mit buntem Gemüse und Reis": "Shrimp Stir-Fry with Colorful Vegetables and Rice",
  "Tempeh-Pfanne mit buntem Gemüse und Reis": "Tempeh Stir-Fry with Colorful Vegetables and Rice",
  "Wassermelonen-Minze-Smoothie mit Chiasamen": "Watermelon-Mint Smoothie with Chia Seeds",
  "Sommersalat mit Garnelen und Avocado": "Summer Salad with Shrimp and Avocado",
  "Sommersalat mit Tempeh und Avocado": "Summer Salad with Tempeh and Avocado",
  "Gemüse-Halloumi-Spieße mit Couscous": "Vegetable Halloumi Skewers with Couscous",
  "Gemüse-Räuchertofu-Spieße mit Couscous": "Vegetable Smoked Tofu Skewers with Couscous",
  "Overnight Oats mit angereicherter Pflanzenmilch und Banane": "Overnight Oats with Fortified Plant Milk and Banana",
  "Hülsenfrüchte-Bowl mit Gemüse": "Legume Bowl with Vegetables",
  "Ofen-Süßkartoffel mit Spinat, Kürbiskernen und Feta": "Baked Sweet Potato with Spinach, Pumpkin Seeds, and Feta",
  "Ofen-Süßkartoffel mit Spinat, Kürbiskernen und Kichererbsen":
    "Baked Sweet Potato with Spinach, Pumpkin Seeds, and Chickpeas",
  "Pfirsich-Joghurt-Müsli": "Peach Yogurt Muesli",
  "Pfirsich-Pflanzenjoghurt-Müsli": "Peach Plant-Yogurt Muesli",
  "Linsen-Sommergemüse-Salat mit Feta": "Lentil Summer Vegetable Salad with Feta",
  "Linsen-Sommergemüse-Salat mit gerösteten Kichererbsen": "Lentil Summer Vegetable Salad with Roasted Chickpeas",
  "Ofengemüse mit Kichererbsen und Tahini": "Roasted Vegetables with Chickpeas and Tahini",

  // ---- Recipes: ingredient names ----
  "Haferflocken": "Oats",
  "Milch oder Pflanzendrink": "Milk or plant milk",
  "Pflanzendrink": "Plant milk",
  "Gemahlene Leinsamen": "Ground flaxseed",
  "Gemischte Beeren (TK)": "Mixed berries (frozen)",
  "Honig (optional)": "Honey (optional)",
  "Ahornsirup (optional)": "Maple syrup (optional)",
  "Gekochte Linsen": "Cooked lentils",
  "Rote Paprika": "Red bell pepper",
  "Zitronensaft": "Lemon juice",
  "Olivenöl": "Olive oil",
  "Petersilie": "Parsley",
  "Salz": "Salt",
  "Lachsfilet": "Salmon fillet",
  "Räuchertofu": "Smoked tofu",
  "Brokkoli": "Broccoli",
  "Reis": "Rice",
  "Kurkuma": "Turmeric",
  "Knoblauch": "Garlic",
  "Joghurt": "Yogurt",
  "Pflanzenjoghurt": "Plant-based yogurt",
  "Frische gemischte Beeren": "Fresh mixed berries",
  "Kürbiskerne": "Pumpkin seeds",
  "Kichererbsen": "Chickpeas",
  "Feta": "Feta",
  "Geröstete Kichererbsen (extra)": "Roasted chickpeas (extra)",
  "Babyspinat": "Baby spinach",
  "Gurke": "Cucumber",
  "Minze": "Mint",
  "Olivenöl und Zitrone": "Olive oil and lemon",
  "Zucchini, Aubergine, Paprika (gegrillt)": "Zucchini, eggplant, bell pepper (grilled)",
  "Zitrone": "Lemon",
  "Eier": "Eggs",
  "Seidentofu (zerdrückt)": "Silken tofu (mashed)",
  "Vollkornbrot": "Whole grain bread",
  "Avocado": "Avocado",
  "Pfeffer": "Pepper",
  "Hähnchenbrust": "Chicken breast",
  "Tofu": "Tofu",
  "Quinoa": "Quinoa",
  "Paprika": "Bell pepper",
  "Zucchini": "Zucchini",
  "Gewürze": "Spices",
  "Putenschnitzel": "Turkey schnitzel",
  "Tofuschnitzel": "Tofu schnitzel",
  "Kartoffeln": "Potatoes",
  "Gemischtes Ofengemüse (Paprika, Zucchini, rote Zwiebel)": "Mixed roasting vegetables (bell pepper, zucchini, red onion)",
  "Kräuter": "Herbs",
  "Griechischer Joghurt": "Greek yogurt",
  "Granola": "Granola",
  "Gemischte frische Früchte": "Mixed fresh fruit",
  "Mais": "Corn",
  "Kirschtomaten": "Cherry tomatoes",
  "Limettendressing": "Lime dressing",
  "Rinderfilet": "Beef fillet",
  "Tempeh": "Tempeh",
  "Grüne Bohnen": "Green beans",
  "Banane": "Banana",
  "Blattsalat": "Lettuce",
  "Hähnchen oder Tofu": "Chicken or tofu",
  "Gemischte Nüsse": "Mixed nuts",
  "Olivenöl-Balsamico-Dressing": "Olive oil balsamic dressing",
  "Garnelen": "Shrimp",
  "Brokkoli, Paprika, Karotten": "Broccoli, bell pepper, carrots",
  "Sojasauce": "Soy sauce",
  "Sesamöl": "Sesame oil",
  "Ingwer": "Ginger",
  "Wassermelone": "Watermelon",
  "Chiasamen": "Chia seeds",
  "Limette": "Lime",
  "Olivenöl-Zitronen-Dressing": "Olive oil lemon dressing",
  "Halloumi": "Halloumi",
  "Gemischtes Gemüse für Spieße (Paprika, Zucchini, Zwiebel)": "Mixed vegetables for skewers (bell pepper, zucchini, onion)",
  "Couscous": "Couscous",
  "Angereicherte Pflanzenmilch": "Fortified plant milk",
  "Gemischte Hülsenfrüchte": "Mixed legumes",
  "Süßkartoffel": "Sweet potato",
  "Spinat": "Spinach",
  "Tahini-Dressing": "Tahini dressing",
  "Geröstete Kichererbsen": "Roasted chickpeas",
  "Müsli": "Muesli",
  "Pfirsich": "Peach",
  "Zucchini und Paprika": "Zucchini and bell pepper",
  "Süßkartoffel, Zucchini, Paprika": "Sweet potato, zucchini, bell pepper",

  // ---- Recipes: steps ----
  "Haferflocken mit Milch aufkochen und 5 Min. köcheln lassen": "Bring oats and milk to a boil, simmer for 5 min.",
  "Leinsamen unterrühren": "Stir in flaxseed",
  "Mit Beeren toppen": "Top with berries",
  "Linsen abtropfen lassen": "Drain the lentils",
  "Paprika würfeln": "Dice the bell pepper",
  "Alles mischen und mit Zitronen-Öl-Dressing anmachen": "Mix everything and dress with lemon-oil dressing",
  "Reis mit Kurkuma kochen": "Cook rice with turmeric",
  "Lachs bzw. Tofu in der Pfanne braten": "Pan-fry the salmon or tofu",
  "Brokkoli dämpfen": "Steam the broccoli",
  "Alles anrichten": "Plate everything",
  "Joghurt in eine Schale geben": "Put yogurt in a bowl",
  "Mit Beeren und Kürbiskernen toppen": "Top with berries and pumpkin seeds",
  "Kichererbsen abtropfen lassen": "Drain the chickpeas",
  "Mit Spinat, Gurke und Minze mischen": "Mix with spinach, cucumber, and mint",
  "Mit Feta toppen, mit Öl und Zitrone abschmecken": "Top with feta, season with oil and lemon",
  "Gemüse in Scheiben schneiden, mit Öl bestreichen": "Slice the vegetables, brush with oil",
  "Lachs bzw. Tofu und Gemüse grillen": "Grill the salmon or tofu and vegetables",
  "Mit Zitrone beträufeln": "Drizzle with lemon",
  "Eier bzw. Seidentofu mit etwas Kurkuma verrühren und in der Pfanne stocken lassen":
    "Whisk eggs or silken tofu with a bit of turmeric and cook in the pan until set",
  "Toast rösten": "Toast the bread",
  "Mit Avocado belegen": "Top with avocado",
  "Quinoa kochen": "Cook the quinoa",
  "Hähnchen bzw. Tofu und Gemüse anbraten": "Sauté the chicken or tofu and vegetables",
  "Alles kombinieren": "Combine everything",
  "Ofen auf 200 °C vorheizen": "Preheat oven to 200 °C (390 °F)",
  "Kartoffeln und Gemüse mit Öl vermengen, 25 Min. rösten": "Toss potatoes and vegetables with oil, roast for 25 min.",
  "Schnitzel bzw. Tofu separat anbraten": "Pan-fry the schnitzel or tofu separately",
  "Zusammen servieren": "Serve together",
  "Mit Granola und Früchten toppen": "Top with granola and fruit",
  "Quinoa kochen und abkühlen lassen": "Cook quinoa and let it cool",
  "Hähnchen bzw. Tofu anbraten": "Sauté the chicken or tofu",
  "Alles mit Mais, Tomaten und Avocado in einer Bowl anrichten": "Arrange everything with corn, tomatoes, and avocado in a bowl",
  "Kartoffeln im Ofen rösten": "Roast the potatoes in the oven",
  "Bohnen blanchieren": "Blanch the beans",
  "Filet bzw. Tempeh grillen": "Grill the fillet or tempeh",
  "Alle Zutaten im Mixer pürieren": "Blend all ingredients",
  "Zutaten waschen und schneiden": "Wash and cut the ingredients",
  "Mit Protein und Dressing kombinieren": "Combine with protein and dressing",
  "Reis kochen": "Cook the rice",
  "Gemüse in Sesamöl anbraten": "Sauté the vegetables in sesame oil",
  "Garnelen bzw. Tempeh dazugeben und kurz mitbraten": "Add the shrimp or tempeh and stir-fry briefly",
  "Mit Sojasauce und Ingwer abschmecken, mit Reis servieren": "Season with soy sauce and ginger, serve with rice",
  "Chiasamen unterrühren und kurz quellen lassen": "Stir in chia seeds and let sit briefly to swell",
  "Garnelen bzw. Tempeh anbraten": "Sauté the shrimp or tempeh",
  "Salat, Gemüse und Avocado anrichten": "Arrange salad, vegetables, and avocado",
  "Mit Dressing beträufeln": "Drizzle with dressing",
  "Gemüse und Halloumi bzw. Tofu auf Spieße stecken": "Thread vegetables and halloumi or tofu onto skewers",
  "Auf dem Grill oder in der Pfanne braten": "Grill or pan-fry",
  "Mit Couscous servieren": "Serve with couscous",
  "Alle Zutaten mischen": "Mix all ingredients",
  "Über Nacht im Kühlschrank quellen lassen": "Let soak in the fridge overnight",
  "Süßkartoffel rösten": "Roast the sweet potato",
  "Mit Hülsenfrüchten und Spinat anrichten": "Arrange with legumes and spinach",
  "Mit Tahini beträufeln": "Drizzle with tahini",
  "Süßkartoffel im Ofen bei 200 °C ca. 35 Min. backen": "Bake the sweet potato at 200 °C (390 °F) for approx. 35 min.",
  "Spinat andünsten": "Sauté the spinach",
  "Süßkartoffel aufschneiden und mit Spinat, Kürbiskernen und Feta bzw. Kichererbsen füllen":
    "Cut open the sweet potato and fill with spinach, pumpkin seeds, and feta or chickpeas",
  "Pfirsich klein schneiden": "Cut the peach into small pieces",
  "Mit Joghurt und Müsli mischen": "Mix with yogurt and muesli",
  "Zucchini und Paprika kurz anbraten oder roh würfeln": "Briefly sauté or dice raw the zucchini and bell pepper",
  "Mit Linsen mischen": "Mix with lentils",
  "Mit Feta bzw. Kichererbsen toppen": "Top with feta or chickpeas",
  "Gemüse im Ofen bei 200 °C ca. 25 Min. rösten": "Roast the vegetables at 200 °C (390 °F) for approx. 25 min.",
  "Mit Kichererbsen mischen": "Mix with chickpeas",
  "Mit Tahini und Kürbiskernen toppen": "Top with tahini and pumpkin seeds",

  // ---- Weekly workouts ----
  "Krafttraining Unterkörper (schwer)": "Lower Body Strength (Heavy)",
  "Kniebeuge": "Squat",
  "Rumänisches Kreuzheben": "Romanian Deadlift",
  "Ausfallschritte": "Lunges",
  "Hüftheben (Glute Bridge)": "Hip Thrust (Glute Bridge)",
  "Wadenheben": "Calf Raises",
  "Zone-2-Cardio": "Zone 2 Cardio",
  "Zügiges Gehen, Rad oder Schwimmen": "Brisk walking, cycling, or swimming",
  "Cool-down / lockeres Auslaufen": "Cool-down / easy jog",
  "Krafttraining Oberkörper + Rumpf": "Upper Body + Core Strength",
  "Bankdrücken oder Liegestütz": "Bench Press or Push-ups",
  "Rudern vorgebeugt": "Bent-Over Row",
  "Schulterdrücken": "Shoulder Press",
  "Bizepscurls": "Bicep Curls",
  "Plank": "Plank",
  "Mobility & aktive Erholung": "Mobility & Active Recovery",
  "Katze-Kuh": "Cat-Cow",
  "Hüftöffner": "Hip Openers",
  "Schulterkreisen & Dehnung": "Shoulder Rolls & Stretching",
  "Ruhiger Spaziergang": "Easy walk",
  "Krafttraining Ganzkörper": "Full Body Strength",
  "Kreuzheben": "Deadlift",
  "Klimmzüge oder Latzug": "Pull-ups or Lat Pulldown",
  "Überkopfdrücken": "Overhead Press",
  "HIIT oder lange, lockere Bewegung": "HIIT or Long, Easy Movement",
  "Seilspringen": "Jump Rope",
  "Kettlebell Swings": "Kettlebell Swings",
  "Burpees": "Burpees",
  "Sprints (Rad oder Laufen)": "Sprints (bike or run)",
  "Ruhetag": "Rest Day",
  "Kein Training — optional leichter Spaziergang": "No training — optional easy walk",

  // ---- Reps strings ----
  "8 Wdh.": "8 reps",
  "10 Wdh.": "10 reps",
  "10 pro Seite": "10 per side",
  "12 Wdh.": "12 reps",
  "15 Wdh.": "15 reps",
  "30-45 Min.": "30-45 min",
  "5 Min.": "5 min",
  "45 Sek.": "45 sec",
  "30 Sek. pro Seite": "30 sec per side",
  "20 Min.": "20 min",
  "6 Wdh.": "6 reps",
  "1 Min.": "1 min",
  "20 Sek.": "20 sec",
  "frei": "as desired",

  // ---- Diet adaptation output text ----
  "Linsen, Kichererbsen, Tofu": "Lentils, chickpeas, tofu",
  "Tofu, Eier, Hülsenfrüchte": "Tofu, eggs, legumes",
  "Tofu, Hülsenfrüchte, Seitan": "Tofu, legumes, seitan",
  "Kimchi, Pflanzenjoghurt, Sauerkraut": "Kimchi, plant yogurt, sauerkraut",

  // ---- Meal / diet / BMI labels ----
  "Frühstück": "Breakfast",
  "Mittag": "Lunch",
  "Abendessen": "Dinner",
  "Alles": "Everything",
  "Vegetarisch": "Vegetarian",
  "Vegan": "Vegan",
  "Fleisch, Fisch, alles dabei": "Meat, fish, everything",
  "Kein Fleisch, kein Fisch": "No meat, no fish",
  "Rein pflanzlich": "Plant-based only",
  "Untergewicht": "Underweight",
  "Normalgewicht": "Normal weight",
  "Übergewicht": "Overweight",
  "Adipositas": "Obese",
  "Sommer": "Summer",
  "Winter": "Winter",

  // ---- App chrome: nav ----
  "Heute": "Today",
  "Kalender": "Calendar",
  "Sport": "Sport",
  "Ernährung": "Nutrition",
  "Zyklus": "Cycle",

  // ---- Onboarding ----
  "Willkommen bei": "Welcome to",
  "Sport, Ernährung und Energie abgestimmt auf deine Lebensphase und deinen Zyklus.":
    "Fitness, nutrition, and energy tailored to your life stage and cycle.",
  "Wird geöffnet …": "Opening …",
  "Mit Google anmelden": "Sign in with Google",
  "Mit Google registriert? Melde dich einmalig auf rhythmus.app an, lade dort in den Einstellungen eine Sicherung herunter und spiele sie hier über „Sicherung einspielen“ ein.":
    "Signed up with Google? Sign in once at rhythmus.app, download a backup there in the settings, and restore it here via “Restore backup”.",
  "Deine Daten sind privat und nur für dich sichtbar.": "Your data is private and visible only to you.",
  "Unverkäufliches Liebhaberprojekt, komplett kostenfrei.": "Not for sale — a passion project, completely free.",
  "Dein Zyklus, verstanden": "Your cycle, understood",
  "Erkenne auf einen Blick deine aktuelle Phase — und was sie für Energie, Körper und Stimmung bedeutet.":
    "See your current phase at a glance — and what it means for energy, body, and mood.",
  "Periode selbst eintragen": "Log your period yourself",
  "Zykluslänge und Phasen berechnen sich automatisch aus deinen eigenen Periodendaten — wie in Flo oder Clue.":
    "Cycle length and phases are calculated automatically from your own period data — like in Flo or Clue.",
  "Training nach Phase": "Training by phase",
  "Trainingspläne mit Satz-für-Satz-Log, die sich automatisch an deine Zyklusphase anpassen — schwer, wenn du kannst, sanft, wenn nötig.":
    "Training plans with a set-by-set log that automatically adapt to your cycle phase — heavy when you can, gentle when needed.",
  "Ernährung, die passt": "Nutrition that fits",
  "Rezepte und Einkaufslisten abgestimmt auf deine Ernährungsform und die aktuelle Phase — inklusive eigener Wunschgerichte.":
    "Recipes and shopping lists tailored to your diet type and current phase — including your own custom recipes.",
  "Energie im Blick": "Energy at a glance",
  "Täglicher Check-in zeigt dir, wie sich deine Energie über den Zyklus hinweg verändert.":
    "A daily check-in shows you how your energy shifts across your cycle.",
  "Supplemente & App fürs Handy": "Supplements & mobile app",
  "Blueprint-inspirierter Supplement-Stack je Zyklusphase, plus Installation als App auf deinem Homescreen.":
    "Blueprint-inspired supplement stack per cycle phase, plus installation as an app on your home screen.",
  "Die vier Zyklusphasen": "The four cycle phases",
  "Jede Phase bringt andere Bedürfnisse mit — Rhythmus passt Training und Ernährung automatisch an.":
    "Each phase brings different needs — Rhythmus automatically adapts training and nutrition.",
  "Sport, Ernährung & Energie auf deinen Zyklus abgestimmt": "Fitness, nutrition & energy tuned to your cycle",
  "Rhythmus begleitet dich durch alle Phasen deines Zyklus mit personalisierten Empfehlungen für Training, Ernährung und Wohlbefinden.":
    "Rhythmus accompanies you through every phase of your cycle with personalized recommendations for training, nutrition, and wellbeing.",
  "Dein Zyklus. Dein Rhythmus.": "Your cycle. Your rhythm.",
  "Warum Rhythmus?": "Why Rhythmus?",
  "Zyklus-synchrones Training": "Cycle-synced training",
  "Trainiere effektiver mit Empfehlungen, die zu deinem Zyklus passen.": "Train more effectively with recommendations that match your cycle.",
  "Personalisierte Ernährung": "Personalized nutrition",
  "Nährstoffe & Mahlzeiten abgestimmt auf deine Hormonphasen.": "Nutrients & meals tailored to your hormone phases.",
  "Bessere Energie & Balance": "Better energy & balance",
  "Verstehe deine Energiemuster und schaffe nachhaltige Balance.": "Understand your energy patterns and build lasting balance.",
  "Wissenschaftlich fundiert": "Science-based",
  "Basierend auf Hormonwissenschaft und Periodenkunde.": "Based on hormone science and menstrual cycle research.",
  "Bereit für deinen Rhythmus?": "Ready for your rhythm?",
  "Entdecke, wie dein Zyklus deine Energie, Leistung und Wohlbefinden beeinflusst.":
    "Discover how your cycle affects your energy, performance, and wellbeing.",
  "App entdecken": "Explore the app",
  "Ich habe die Datenschutzerklärung gelesen und willige ausdrücklich in die Verarbeitung meiner Gesundheits- und Zyklusdaten ein.":
    "I have read the privacy policy and expressly consent to the processing of my health and cycle data.",
  "Bitte bestätige oben die Einwilligung, um dich zu registrieren.": "Please confirm your consent above to register.",
  "Wie dürfen wir dich nennen?": "What should we call you?",
  "Vorname": "First name",
  "In welcher Lebensphase bist du gerade?": "Which life stage are you in right now?",
  "Das bestimmt Trainings- und Ernährungsschwerpunkte.": "This determines your training and nutrition focus.",
  "Ein Detail zu deinem Zyklus": "One detail about your cycle",
  "Damit wir wissen, in welcher Zyklusphase du heute bist. Du kannst das jederzeit ändern.":
    "So we know which cycle phase you're in today. You can change this anytime.",
  "Letzter Periodenbeginn": "Last period start",
  "Durchschnittliche Zykluslänge:": "Average cycle length:",
  "Tage": "days",

  // ---- Period tracking ----
  "Periode beginnt heute": "Period starts today",
  "Periode heute beendet": "Period ended today",
  "deiner Periode": "of your period",
  "Letzten Eintrag rückgängig machen": "Undo last entry",
  "Startwert, bis du deine Periode über \"Periode beginnt heute\" auf der Startseite einträgst — danach berechnet Rhythmus Zykluslänge und Periodendauer automatisch aus deiner Historie.":
    "A starting point until you log your period with \"Period starts today\" on the home screen — after that, Rhythmus calculates your cycle length and period duration automatically from your history.",
  "Aus deiner Historie berechnet": "Calculated from your history",
  "Tage Zyklus": "day cycle",
  "Tage Periode": "day period",
  "überschreibt die Werte oben automatisch.": "automatically overrides the values above.",
  "In der Perimenopause wird der Zyklus oft unregelmäßig — nutze einen groben Schätzwert, du kannst das Datum jederzeit korrigieren.":
    "In perimenopause the cycle is often irregular — use a rough estimate, you can correct the date anytime.",
  "Ein paar Körperdaten": "A few body stats",
  "Damit Portionsgrößen und Nährstoffziele zu dir passen, nicht zu einer Durchschnittsperson.":
    "So portion sizes and nutrient targets fit you, not an average person.",
  "Gewicht (kg)": "Weight (kg)",
  "Größe (cm)": "Height (cm)",
  "Alter": "Age",
  "Zielgewicht (kg)": "Target weight (kg)",
  "Kein Zielgewicht im Kopf? Einfach dasselbe wie dein aktuelles Gewicht eintragen.":
    "No target weight in mind? Just enter the same as your current weight.",
  "Wie ernährst du dich?": "How do you eat?",
  "Rezepte und Einkaufslisten passen sich automatisch an. Du kannst das jederzeit in den Einstellungen ändern.":
    "Recipes and shopping lists adapt automatically. You can change this anytime in Settings.",
  "Alles bereit": "All set",
  "Dein Plan für heute ist da.": "Your plan for today is ready.",
  "Los geht's": "Let's go",
  "← Zurück": "← Back",
  "Weiter": "Next",

  // ---- Today ----
  "Einstellungen": "Settings",
  "Rhythmus weiterempfehlen": "Share Rhythmus",
  "Link kopiert ✓": "Link copied ✓",
  "Abmelden": "Sign out",
  "Hallo": "Hi",
  "Heutiges Training": "Today's Training",
  "Ernährung heute": "Nutrition Today",
  "Rezepte & Einkaufsliste ansehen →": "View recipes & shopping list →",
  "Wie ist deine Energie heute?": "How's your energy today?",
  "Niedrig": "Low",
  "Geht so": "Okay",
  "Gut": "Good",
  "Deine Energie war die letzten 3 Tage niedrig.": "Your energy has been low for the last 3 days.",
  "Erwäge, deine Trainingsintensität für ein paar Tage zu reduzieren.": "Consider reducing your training intensity for a few days.",
  "Trainingsintensität anpassen →": "Adjust training intensity →",
  "Energie-Verlauf": "Energy history",

  // ---- Calendar ----
  "Wochenübersicht": "Weekly overview",
  "Woche": "Week",
  "Einkauf": "Shopping",
  "Tagesziel": "Daily goal",
  "kcal": "kcal",
  "Zutaten für deine heutigen Empfehlungen, automatisch zusammengestellt.":
    "Ingredients for today's recommendations, put together automatically.",
  "Heute einnehmen": "Take today",
  "Für deine aktuelle Phase ist kein Produkt aus dem Sortiment getaggt.":
    "No product in the range is tagged for your current phase.",
  "Als genommen markieren": "Mark as taken",
  "+ Eigenes Supplement": "+ Custom supplement",
  "Anpassen": "Adjust",
  "geplant": "planned",
  "Heutiges Workout": "Today's workout",
  "Alle Wochentage": "All weekdays",
  "Deine Mahlzeiten heute": "Your meals today",
  "Ohne Namen": "No name",
  "Hilfe & FAQ": "Help & FAQ",
  "Mitglied seit": "Member since",
  "Vorheriger Monat": "Previous month",
  "Nächster Monat": "Next month",
  "Training ·": "Training ·",
  "Ernährung an diesem Tag": "Nutrition on this day",
  "Rezepte & Einkaufsliste für diesen Tag ansehen →": "View recipes & shopping list for this day →",
  "Periode bearbeiten": "Edit period",
  "+ Periode nachtragen": "+ Add past period",
  "Vergangene oder laufende Periodentage nachtragen oder korrigieren.":
    "Add or correct past or ongoing period days.",
  "Start": "Start",
  "Ende (optional)": "End (optional)",
  "Noch keine Periode eingetragen.": "No period logged yet.",
  "läuft noch": "ongoing",
  "Bearbeiten": "Edit",
  "Löschen": "Delete",

  // ---- Sport ----
  "Jeder Wochentag hat sein eigenes Training, angepasst an": "Every weekday has its own training, adapted to",
  "und deine Zyklusphase.": "and your cycle phase.",
  "Dein Trainingsfokus in": "Your training focus in",
  "Wochenplan": "Weekly plan",
  "Herunterladen": "Download",
  "Intensität an die Zyklusphase anpassen — siehe Hinweis oben.": "Adjust intensity to your cycle phase — see note above.",

  // ---- Nutrition ----
  "ändern": "change",
  "Abgestimmt auf": "Tailored to",
  "deine Zyklusphase und deine Körperdaten.": "your cycle phase, and your body stats.",
  "Deine Tagesziele": "Your Daily Targets",
  "kcal/Tag": "kcal/day",
  "Protein/Tag": "Protein/day",
  "Grobe Schätzung auf Basis deiner Angaben — kein medizinischer Rat. Rezeptmengen unten sind bereits darauf skaliert.":
    "Rough estimate based on your inputs — not medical advice. Recipe amounts below are already scaled to it.",
  "Heute ·": "Today ·",
  "Heute eher meiden:": "Better avoid today:",
  "Rezepte mit Zutaten & Einkaufsliste ansehen →": "View recipes with ingredients & shopping list →",
  "Beispieltag heute": "Example day today",
  "Frühstück, Mittag und Abendessen zusammen decken dein Kalorienziel von": "Breakfast, lunch, and dinner together cover your calorie target of",
  "kcal. Die Rezepte wechseln automatisch je nach Jahreszeit.": "kcal. Recipes switch automatically by season.",
  "Grundsätze für": "Principles for",
  "Supplemente": "Supplements",
  "Vor der Einnahme mit Ärztin oder Arzt absprechen, idealerweise nach Blutbild.":
    "Discuss with your doctor before taking any supplement, ideally after a blood test.",
  "Blueprint-inspirierter Supplement-Stack ansehen →": "View Blueprint-inspired supplement stack →",

  // ---- Supplements page ----
  "← Ernährung": "← Nutrition",
  "Eigener Bereich, getrennt von den allgemeinen Lebensphasen-Empfehlungen — konkrete Produkte mit Dosierung und Wirkstoffen.":
    "A dedicated area, separate from the general life-stage guidance — specific products with dosage and active ingredients.",
  "Empfehlung": "Recommendation",
  "Diese Auswahl orientiert sich am Blueprint-Protokoll von Bryan Johnson — dem Grundgedanken von Rhythmus seit Projektstart — und überträgt dessen Ansatz einer optimierten, auf Langlebigkeit ausgerichteten Supplement-Aufnahme auf diese App. Keine medizinische Vorgabe, sondern eine Empfehlung als Ausgangspunkt für dein eigenes Protokoll.":
    "This selection follows Bryan Johnson's Blueprint protocol — the founding idea behind Rhythmus — applying its approach to optimized, longevity-focused supplement intake to this app. Not medical guidance, but a recommendation as a starting point for your own protocol.",
  "Es besteht keine Werbepartnerschaft mit sunday.de. Das Sortiment passt lediglich ideal zum Protokoll, und die Empfehlung beruht auf eigener Nutzungserfahrung.":
    "There is no advertising partnership with sunday.de. Their range simply fits the protocol well, and this recommendation is based on personal experience using it.",
  "Herstellerangaben, Stand": "Manufacturer data, as of",
  "Keine unabhängige Laboranalyse. Bitte vor Einnahme gegen die aktuelle Produktseite bzw. das Etikett prüfen und Rücksprache mit Ärztin oder Arzt halten.":
    "Not independently lab-tested. Please verify against the current product page or label before taking, and consult your doctor.",
  "Produkte": "Products",
  "/ Tag": "/ day",
  "Nicht geeignet bei:": "Not suitable for:",
  "Hinweis:": "Note:",
  "Produktseite ansehen ↗": "View product page ↗",
  "Zyklusrelevanz": "Cycle relevance",
  "Aus dem Fitnessplan-Projekt: welcher Nährstofffokus in welcher Zyklusphase im Vordergrund steht, und wo das aktuelle Sortiment das schon abdeckt.":
    "From the fitness-plan project: which nutrients are the focus in each cycle phase, and where the current range already covers that.",
  "Protein hoch, komplexe Kohlenhydrate, Fermentiertes für die Darmflora": "High protein, complex carbs, fermented foods for gut health",
  "Antioxidantien, Zink": "Antioxidants, zinc",
  "Kalzium, Vitamin B6 gegen PMS, Magnesium": "Calcium, vitamin B6 for PMS, magnesium",
  "Eisen und Magnesium sind jetzt über den Cycle Complex Botanicals abgedeckt — ein separates Eisenpräparat lohnt sich trotzdem erst nach einem Blutbild.":
    "Iron and magnesium are now covered by the Cycle Complex Botanicals — a separate iron supplement is still only worth it after a blood test.",
  "Kein spezifisches Supplement nötig — der Fokus liegt hier auf Ernährung, nicht auf Nahrungsergänzung.":
    "No specific supplement needed here — the focus is on food, not supplementation.",
  "Zink ist über den Cycle Complex Botanicals im Sortiment enthalten (Fokus Menstruation/Luteal) — ein eigenständiges Ovulations-Produkt gibt es dafür nicht.":
    "Zinc is included via the Cycle Complex Botanicals (focused on menstruation/luteal) — there's no standalone ovulation-phase product for it.",
  "Vitamin B6 und Magnesium sind jetzt über den Cycle Complex Botanicals abgedeckt, ergänzt um Melatonin Pflanzlich für die in dieser Phase häufigen Schlafstörungen. Kalzium bleibt im aktuellen Sortiment eine Lücke.":
    "Vitamin B6 and magnesium are now covered by the Cycle Complex Botanicals, complemented by Melatonin Plant-Based for the sleep disruption common in this phase. Calcium remains a gap in the current range.",

  "Long-Vty All in One Komplex": "Long-Vty All in One Complex",
  "Vitamin K2 MK7 Tropfen 100µg": "Vitamin K2 MK7 drops 100µg",
  "Lycopin-Kapseln (LycoBeads 20 %)": "Lycopene capsules (LycoBeads 20%)",
  "Astaxanthin BioAstin 8 mg": "Astaxanthin BioAstin 8 mg",
  "Lutein + Zeaxanthin": "Lutein + zeaxanthin",
  "Glutathion (S-Acetyl) 100 mg": "Glutathione (S-acetyl) 100 mg",
  "Curcuma 23000 Forte": "Turmeric 23000 Forte",
  "Ingwer-Extrakt, fermentiert": "Ginger extract, fermented",
  "Allicin Knoblauchextrakt": "Allicin garlic extract",
  "Omega-3 EPA/DHA Algenöl": "Omega-3 EPA/DHA algae oil",
  "Cycle Complex Botanicals": "Cycle Complex Botanicals",
  "Melatonin Pflanzlich 1mg": "Melatonin Plant-Based 1mg",
  "Kollagen Pulver SunGlow Pure": "Collagen Powder SunGlow Pure",

  "3 Kapseln": "3 capsules",
  "1 Tropfen": "1 drop",
  "1 Kapsel": "1 capsule",
  "2 Kapseln (im Plan)": "2 capsules (per plan)",
  "10 g (ca. 1 gehäufter EL)": "10 g (about 1 heaping tbsp)",

  "Herstellerempfehlung — 1 Kapsel": "Manufacturer recommendation — 1 capsule",
  "Rhythmus-Plan — 2 Kapseln": "Rhythmus plan — 2 capsules",

  "Vitamin D3": "Vitamin D3",
  "Vitamin K2 (MK7)": "Vitamin K2 (MK7)",
  "Nicotinamid-Ribosidchlorid (NR)": "Nicotinamide riboside chloride (NR)",
  "Niacin": "Niacin",
  "Selen": "Selenium",
  "CAAKG": "CAAKG",
  "Quercetin": "Quercetin",
  "Coenzym Q10 (Ubiquinol)": "Coenzyme Q10 (ubiquinol)",
  "Trans-Resveratrol": "Trans-resveratrol",
  "Fisetin": "Fisetin",
  "Pterostilben": "Pterostilbene",
  "PQQ": "PQQ",
  "Spermidin": "Spermidine",
  "Lycopin": "Lycopene",
  "Açaí-Pulver": "Açaí powder",
  "Astaxanthin": "Astaxanthin",
  "Lutein": "Lutein",
  "Zeaxanthin": "Zeaxanthin",
  "S-Acetyl-Glutathion": "S-acetyl glutathione",
  "Curcuminoide": "Curcuminoids",
  "Curcuma-Extrakt": "Turmeric extract",
  "Curcuma-Pulver": "Turmeric powder",
  "Piperin": "Piperine",
  "enthalten": "included",
  "Fermentiertes Ingwerpulver": "Fermented ginger powder",
  "Knoblauchextrakt": "Garlic extract",
  "Allicin": "Allicin",
  "Algenöl": "Algae oil",
  "EPA": "EPA",
  "DHA": "DHA",
  "Vitamin B6 (als P-5-P)": "Vitamin B6 (as P-5-P)",
  "Eisen (als Eisenbisglycinat)": "Iron (as iron bisglycinate)",
  "Magnesium (als Magnesiummalat)": "Magnesium (as magnesium malate)",
  "Zink (als Zinkpicolinat)": "Zinc (as zinc picolinate)",
  "Safranextrakt": "Saffron extract",
  "Frauenmantelextrakt": "Lady's mantle extract",
  "Mönchspfefferextrakt": "Chasteberry extract",
  "Melatonin (aus Johanniskraut-Extrakt)": "Melatonin (from St. John's wort extract)",
  "Kollagenhydrolysat (Typ I & III, 2000 Da)": "Collagen hydrolysate (type I & III, 2000 Da)",

  "Schwangerschaft, Stillzeit, unter 18 Jahren. Medikamenteneinnahme nur unter ärztlicher Aufsicht.":
    "Pregnancy, breastfeeding, under 18 years old. Only take alongside other medication under medical supervision.",
  "In Kombination mit Long-Vty-Komplex ergibt sich eine K2-Gesamtzufuhr von ca. 125 µg/Tag.":
    "Combined with Long-Vty Complex, total K2 intake is about 125 µg/day.",
  "Säuglinge, Kinder/Jugendliche unter 14 Jahren. Nicht mit weiteren Astaxanthinester-Präparaten am selben Tag kombinieren.":
    "Infants, children/adolescents under 14 years old. Don't combine with other astaxanthin ester products on the same day.",
  "Kinder unter 7 Jahren.": "Children under 7 years old.",
  "Piperin ist ein CYP3A4-Hemmer und kann den Medikamenten-Metabolismus beeinflussen.":
    "Piperine is a CYP3A4 inhibitor and can affect how medications are metabolized.",
  "Fermentiert mit Koji-Pilz (Aspergillus oryzae) — kein Speise-/Vitalpilz, erscheint nicht als Zutat im Endprodukt.":
    "Fermented with koji mold (Aspergillus oryzae) — not a culinary/medicinal mushroom, and doesn't appear as an ingredient in the final product.",
  "Kann die Blutgerinnung beeinflussen — Vorsicht bei Blutverdünnern oder vor Eingriffen.":
    "May affect blood clotting — use caution with blood thinners or before procedures.",
  "Der Plan sieht 2 Kapseln/Tag vor — das liegt über der Herstellerempfehlung von 1 Kapsel/Tag.":
    "The plan calls for 2 capsules/day — above the manufacturer's recommendation of 1 capsule/day.",
  "Schwangerschaft, Stillzeit. Mönchspfeffer kann den Hormonhaushalt beeinflussen — bei hormoneller Verhütung (z. B. der Pille) vorab ärztlich abklären.":
    "Pregnancy, breastfeeding. Chasteberry can affect hormone balance — check with a doctor beforehand if using hormonal contraception (e.g. the pill).",
  "Deckt Eisen, Magnesium, Vitamin B6 und Zink in einem Produkt ab — separate Einzelpräparate dafür sind bei Einnahme meist nicht zusätzlich nötig. Genaue mg-Angaben stehen auf der Produktseite.":
    "Covers iron, magnesium, vitamin B6, and zinc in one product — separate individual supplements for these usually aren't needed on top of it. Exact mg amounts are on the product page.",
  "Schwangerschaft, Stillzeit, Kinder und Jugendliche. Nur zur kurzfristigen Anwendung, abends vor dem Schlafengehen.":
    "Pregnancy, breastfeeding, children and adolescents. For short-term use only, in the evening before bed.",
  "Johanniskraut-Extrakt ist ein starker CYP3A4-Induktor und kann die Wirkung hormoneller Verhütungsmittel (z. B. der Pille), Antidepressiva und Blutverdünnern abschwächen — vor Einnahme unbedingt ärztlich abklären.":
    "St. John's wort extract is a strong CYP3A4 inducer and can weaken the effect of hormonal contraceptives (e.g. the pill), antidepressants, and blood thinners — check with a doctor before taking.",
  "Nicht vegan — aus Weiderind. Bei Fischallergie oder veganer Ernährung nicht geeignet.":
    "Not vegan — from grass-fed cattle. Not suitable for fish allergies or a vegan diet.",

  // ---- Cycle overview ----
  "Dein Zyklus": "Your Cycle",
  "Zyklus ändern": "Change cycle",
  "Tag": "Day",
  "von ca.": "of approx.",
  "Tippe auf eine Phase für Training, Rezepte und Einkaufsliste.": "Tap a phase for training, recipes, and shopping list.",
  "Training:": "Training:",
  "Ernährung:": "Nutrition:",
  "Bei hormoneller Verhütung oder unregelmäßigem Zyklus (z. B. in der Perimenopause) sind diese Phasen eine grobe Orientierung — höre auf deine Tagesform.":
    "If you're on hormonal birth control or have an irregular cycle (e.g. in perimenopause), these phases are a rough guide — listen to how you feel each day.",

  // ---- Ovulation prediction ----
  "Eisprung-Vorhersage": "Ovulation Prediction",
  "Voraussichtlicher Eisprung": "Predicted ovulation",
  "Morgen": "Tomorrow",
  "in": "in",
  "Tagen": "days",
  "Tag)": "day)",
  "Fruchtbares Fenster": "Fertile Window",
  "Nächste Periode": "Next Period",
  "Schätzung nach der Kalendermethode — bei unregelmäßigem Zyklus (z. B. Perimenopause oder hormonelle Verhütung) weniger zuverlässig.":
    "Estimate based on the calendar method — less reliable with an irregular cycle (e.g. perimenopause or hormonal birth control).",

  // ---- Phase detail ----
  "← Alle Phasen": "← All Phases",
  "Trainingsintensität in dieser Phase": "Training intensity in this phase",
  "Wochenplan mit Übungen je Tag ansehen →": "View weekly plan with exercises per day →",
  "Rezepte ·": "Recipes ·",
  "Portionen & Ernährungsform ändern": "Change portions & diet type",
  "Zutaten": "Ingredients",
  "Zubereitung": "Instructions",
  "Einkaufsliste": "Shopping List",

  // ---- Editable shopping list ----
  "Entfernen": "Remove",
  "Deine Einkaufsliste ist leer.": "Your shopping list is empty.",
  "Eigenen Artikel hinzufügen …": "Add your own item …",
  "Hinzufügen": "Add",

  // ---- Exercise logging ----
  "+ Satz eintragen": "+ Log a set",
  "kg": "kg",
  "Wdh.": "reps",
  "Du fühlst dich heute schwächer — hier ein sanfterer Vorschlag.": "You said you're feeling low today — here's a gentler suggestion.",
  "Trotzdem geplantes Training zeigen": "Show planned workout anyway",
  "Protokolliert": "Logged",
  "Sätze protokolliert": "sets logged",
  "Übungen bearbeiten": "Edit exercises",
  "Sportart / Überschrift für diesen Tag": "Sport / heading for this day",
  "z. B. Yoga, Schwimmen, Fußball …": "e.g. yoga, swimming, football …",
  "Standardplan wiederherstellen": "Restore default plan",
  "Übungsname": "Exercise name",
  "Übung entfernen": "Remove exercise",
  "+ Übung hinzufügen": "+ Add exercise",

  // ---- Custom recipes ----
  "Meine Rezepte": "My Recipes",
  "Abbrechen": "Cancel",
  "+ Wunschgericht hinzufügen": "+ Add your own dish",
  "Deine eigenen Rezepte — unabhängig von Phase und Jahreszeit, immer sichtbar.":
    "Your own recipes — independent of phase and season, always visible.",
  "Name des Gerichts": "Dish name",
  "Zutaten — eine pro Zeile": "Ingredients — one per line",
  "Zubereitung — ein Schritt pro Zeile": "Instructions — one step per line",
  "Rezept speichern": "Save recipe",
  "Noch keine eigenen Rezepte hinzugefügt.": "No recipes of your own yet.",
  "Rezept löschen": "Delete recipe",
  "Zutaten dieses Rezepts auch zur Einkaufsliste hinzufügen": "Also add this recipe's ingredients to the shopping list",

  // ---- Settings ----
  "Ernährungsform": "Diet Type",
  "Sprache": "Language",
  "Darstellung": "Appearance",
  "Dunkel": "Dark",
  "Hell": "Light",
  "Deutsch": "German",
  "Englisch": "English",
  "Spanisch": "Spanish",
  "Zyklus ": "Cycle ",
  "Körperdaten": "Body Stats",
  "Training": "Training",
  "Trainingstage pro Woche:": "Training days per week:",
  "Trainingsintensität": "Training Intensity",
  "Leicht": "Light",
  "Moderat": "Moderate",
  "Intensiv": "Intense",
  "Bestimmt zusammen mit deinen Trainingstagen deinen Aktivitätsfaktor für den Kalorienbedarf.":
    "Together with your training days, this determines your activity factor for calorie needs.",
  "Aktivitätsfaktor": "Activity factor",
  "Wird automatisch aus deinen Trainingsangaben berechnet und fließt in dein Kalorienziel ein.":
    "Automatically calculated from your training inputs and used in your calorie target.",
  "Eigene Sportart (optional)": "Your own sport (optional)",
  "Eigene Sportart pro Tag (optional)": "Your own sport per day (optional)",
  "Übungen pro Tag anpassen kannst du später jederzeit auf der Sport-Seite — direkt bei den Übungen, die du ändern möchtest.":
    "You can adjust exercises per day any time later on the Sport page — right where the exercises you want to change are shown.",
  "z. B. Laufen, Schwimmen, Yoga, Fußball …": "e.g. running, swimming, yoga, football …",
  "Trägst du für einen Tag eine eigene Sportart ein, ersetzt sie an genau diesem Tag den Rhythmus-Standardplan (Kraft/Cardio/Ruhetag).":
    "If you enter your own sport for a day, it replaces the default Rhythmus plan (strength/cardio/rest) on exactly that day.",
  "Eigenes Training": "Your own training",
  "Nach deinem eigenen Plan": "As per your own plan",
  "Konto löschen": "Delete account",
  "Konto wirklich löschen?": "Really delete your account?",
  "Training als erledigt markieren": "Mark training as done",
  "Training erledigt": "Training done",

  "Daten sichern": "Back up your data",
  "Rhythmus speichert alles nur auf diesem Gerät. Lade dir regelmäßig eine Sicherung herunter — sonst sind deine Daten weg, wenn du die App entfernst oder das Gerät wechselst.": "Rhythmus stores everything on this device only. Download a backup regularly — otherwise your data is gone if you remove the app or switch devices.",
  "Sicherung herunterladen": "Download backup",
  "Sicherung einspielen": "Restore backup",
  "Sicherung eingespielt — die App wird neu geladen.": "Backup restored — reloading the app.",
  "Datei konnte nicht gelesen werden.": "Could not read that file.",
  "Bitte wähle eine Sicherungsdatei, die du hier exportiert hast.": "Please pick a backup file you exported here.",
  "Beim Einspielen wird dein aktueller Stand vollständig ersetzt.": "Restoring replaces your current data completely.",

  "Schon eine Sicherung? Daten wiederherstellen": "Already have a backup? Restore your data",

  // ---- Datenübernahme aus dem alten Konto ----
  "Anmeldefenster konnte nicht geöffnet werden.": "Could not open the sign-in window.",
  "Daten übernehmen": "Import your data",
  "Hattest du Rhythmus schon mit einem Konto? Melde dich einmalig an, dann holen wir deine Daten auf dieses Gerät.": "Did you use Rhythmus with an account before? Sign in once and we will bring your data to this device.",
  "Einmalig anmelden": "Sign in once",
  "Anmeldung fehlgeschlagen. Bitte E-Mail und Passwort prüfen.": "Sign-in failed. Please check your email and password.",
  "Wird geprüft …": "Checking …",
  "Die Anmeldung dient ausschließlich diesem einen Abruf. Danach werden deine Daten nur noch lokal auf diesem Gerät gespeichert.": "This sign-in is only used for this single import. After that your data is stored on this device only.",
  "Daten werden geholt …": "Fetching your data …",
  "Übernommen": "Imported",
  "Willkommen zurück": "Welcome back",
  "Perioden-Einträge": "Period entries",
  "Energie-Check-ins": "Energy check-ins",
  "Trainingseinträge": "Training entries",
  "Symptom-Tage": "Symptom days",
  "Eigene Rezepte": "Your own recipes",
  "Eigene Supplemente": "Your own supplements",
  "Zur App": "Go to the app",
  "Lade dir am besten gleich in den Einstellungen eine Sicherung herunter — deine Daten liegen ab jetzt nur noch auf diesem Gerät.": "Best download a backup in the settings right away — from now on your data lives only on this device.",
  "Das hat nicht geklappt": "That did not work",
  "Erneut versuchen": "Try again",
  "Schon ein Konto gehabt? Daten übernehmen": "Had an account before? Import your data",
  "Daten aus altem Konto übernehmen": "Import data from your old account",

  // ---- Landing Page (Design-Projekt „Landing Page.html") ----
  "Dies ist ein unverkäufliches Liebhaberprojekt und komplett kostenfrei.": "This is a non-commercial passion project and completely free.",
  "Features": "Features",
  "So funktioniert's": "How it works",
  "Jetzt starten": "Get started",
  "Dein Zyklus.": "Your cycle.",
  "Dein Rhythmus.": "Your rhythm.",
  "Kalender, Ernährung, Sport und Zyklus – alles an einem Ort, abgestimmt auf deinen Körper.": "Calendar, nutrition, training and cycle — all in one place, tuned to your body.",
  "Jetzt kostenlos starten": "Start for free",
  "Rhythmus Dashboard": "Rhythmus dashboard",
  "Alles in einer App": "All in one app",
  "Vier Themen. Ein Rhythmus.": "Four topics. One rhythm.",
  "Keine Zettelwirtschaft, keine fünf Apps nebeneinander – Rhythmus bündelt, was zusammengehört.": "No scattered notes, no five apps side by side — Rhythmus brings together what belongs together.",
  "So einfach geht's": "It's this simple",
  "In 3 Schritten loslegen": "Get going in 3 steps",
  "Jede Phase braucht etwas anderes": "Every phase needs something different",
  "Kostenlos starten – in unter 2 Minuten.": "Start for free — in under 2 minutes.",
  "Produkt": "Product",
  "Hilfe": "Help",
  "Kontakt": "Contact",
  "Rechtliches": "Legal",
  "Zyklus-Tracking": "Cycle tracking",
  "Erkenne Muster, Phasen und Symptome auf einen Blick.": "Spot patterns, phases and symptoms at a glance.",
  "Empfehlungen, die zu deiner aktuellen Phase passen.": "Recommendations that match your current phase.",
  "Sport & Training": "Sport & training",
  "Trainingspläne, angepasst an dein Energielevel.": "Training plans adapted to your energy level.",
  "Alles an einem Ort – Termine, Zyklus, Ziele.": "Everything in one place — dates, cycle, goals.",
  "Menstruation": "Menstruation",
  "Ruhe & Regeneration": "Rest & recovery",
  "Energie steigt": "Energy rising",
  "Ovulation": "Ovulation",
  "Höchstleistung": "Peak performance",
  "Rückzug & Fokus": "Winding down & focus",
  "Profil anlegen": "Create your profile",
  "Ein paar Angaben zu deinem Zyklus – fertig in 2 Minuten.": "A few details about your cycle — done in 2 minutes.",
  "Muster entdecken": "Discover patterns",
  "Rhythmus lernt deinen Körper kennen und erkennt Phasen.": "Rhythmus gets to know your body and recognises phases.",
  "Passende Tipps erhalten": "Get matching tips",
  "Ernährung & Training, genau abgestimmt auf heute.": "Nutrition and training, tuned precisely to today.",

  // ---- Redesign (Design-System „App Subpages") ----
  "Profil": "Profile",
  "Supps": "Supps",
  "Dein Konto": "Your account",
  "Dein Profil": "Your profile",
  "Alle ansehen": "See all",
  "Alle Einstellungen": "All settings",
  "Diese Woche": "This week",
  "heute": "today",
  "erledigt": "done",
  "aktiv": "active",
  "seit": "since",
  "Sätze": "sets",
  "+ Satz protokollieren": "+ Log a set",
  "Auto": "Auto",
  "Eigenes Produkt hinzufügen…": "Add your own product…",
  "Deine Periode": "Your period",
  "Kalorien / Tag": "Calories / day",
  "Protein / Tag": "Protein / day",
  "Heute ist Ruhetag — Regeneration zählt auch.": "Today is a rest day — recovery counts too.",
  "Zyklus-Daten": "Cycle data",
  "Letzte Periode": "Last period",
  "Periodendauer": "Period length",
  "Gewicht": "Weight",
  "Größe": "Height",
  "individuell anpassbar": "adjustable",
  "+ Nachtragen": "+ Add entry",
  "Eigenes Supplement": "Your own supplement",
  "+ Wunschgericht": "+ Your own dish",
  "Aus deiner Historie berechnet:": "Calculated from your history:",
  "Tage Zyklus,": "day cycle,",
  "Aktivitätsfaktor:": "Activity factor:",
  "wird automatisch aus deinen Trainingsangaben berechnet und fließt in dein Kalorienziel ein.":
    "is calculated automatically from your training details and feeds into your calorie target.",
  "Deine Daten": "Your data",
  "Ohne Konto — deine Daten bleiben lokal auf diesem Gerät.": "No account needed — your data stays locally on this device.",
  "Alle Daten löschen": "Delete all data",
  "Alle Daten wirklich löschen?": "Really delete all data?",
  "Alle deine Daten — Profil, Zyklus- und Trainingshistorie, eigene Rezepte — werden unwiderruflich gelöscht. Das kann nicht rückgängig gemacht werden.":
    "All your data — profile, cycle and training history, your own recipes — will be permanently deleted. This cannot be undone.",
  "Wird gelöscht …": "Deleting …",
  "Endgültig löschen": "Delete permanently",
  "Datenschutzerklärung": "Privacy Policy",
  "Impressum": "Legal notice",
  "Wissen": "Knowledge",
  "Eisprung-Rechner": "Ovulation calculator",
  "Ohne Konto": "No account",
  "Erinnerungen": "Reminders",
  "Zyklustag": "Cycle day",
  "Lebensphase": "Life stage",
  "Übersicht": "Overview",
  "Symptome": "Symptoms",
  "von": "of",
  "individuell berechnet": "calculated individually",
  "Symptome heute": "Symptoms today",
  "Kopfschmerz": "Headache",
  "Müdigkeit": "Fatigue",
  "Krämpfe": "Cramps",
  "Heißhunger": "Cravings",
  "Gute Laune": "Good mood",
  "Tippe im Kalender auf einen Tag — auch vergangene Einträge lassen sich bearbeiten, und der errechnete Eisprung passt sich automatisch an.":
    "Tap a day in the calendar — past entries can be edited too, and the calculated ovulation adjusts automatically.",
  "läuft": "ongoing",
  "Periode läuft": "Period ongoing",
  "bis Periode": "until period",
  "Workouts diese Woche": "Workouts this week",
  "kcal-Ziel": "kcal goal",
  "Heute empfohlen": "Recommended today",
  "Tagesziele": "Daily goals",
  "Kalorienziel": "Calorie goal",
  "Proteinziel": "Protein goal",
  "BMI": "BMI",
  "Wähle selbst, an was dich Rhythmus auf der Startseite erinnern soll.":
    "Choose what you want Rhythmus to remind you about on the home screen.",
  "Tägliches Energie-Check-in": "Daily energy check-in",
  "Erinnert dich auf der Startseite, wenn du dein Energielevel heute noch nicht eingetragen hast.":
    "Reminds you on the home screen if you haven't logged your energy level yet today.",
  "Trainingstag-Erinnerung": "Training day reminder",
  "Zeigt einen Hinweis, wenn heute laut deinem Plan ein Trainingstag ist.":
    "Shows a note when today is a training day according to your plan.",
  "Supplement-Erinnerung": "Supplement reminder",
  "Zeigt die Supplement-Empfehlung deiner aktuellen Lebensphase auf der Startseite.":
    "Shows the supplement recommendation for your current life stage on the home screen.",
  "Du hast dein Energielevel heute noch nicht eingetragen.": "You haven't logged your energy level yet today.",
  "Heute ist Trainingstag:": "Today is a training day:",
  "Supplement-Tipp:": "Supplement tip:",
  "Gespeichert ✓": "Saved ✓",
  "Speichern": "Save",
  "Konto": "Account",
  "Angemeldet mit": "Signed in with",
  "E-Mail-Konto verbinden": "Connect an email account",
  "Verknüpfe zusätzlich eine E-Mail-Adresse, damit du dich auch ohne Google anmelden kannst.":
    "Link an email address as well, so you can also sign in without Google.",
  "E-Mail-Adresse": "Email address",
  "Passwort": "Password",
  "Verbinden": "Connect",
  "E-Mail-Konto verbunden ✓": "Email account connected ✓",

  // ---- Weekly ----
  "← Kalender": "← Calendar",
  "Deine Woche": "Your Week",
  "Vorschau auf Training, Mahlzeiten und Einkauf für die nächsten 7 Tage.":
    "A preview of training, meals, and shopping for the next 7 days.",
  "Rezepte & Übungen ansehen →": "View recipes & exercises →",
  "Einkaufsliste für die Woche": "Shopping List for the Week",
  "Zusammengefasst aus dieser Phase:": "Combined from this phase:",
  "Zusammengefasst aus diesen Phasen:": "Combined from these phases:",

  // ---- Download export ----
  "Zutaten:": "Ingredients:",
  "Zubereitung:": "Instructions:",
  "REZEPTE": "RECIPES",
  "EINKAUFSLISTE": "SHOPPING LIST",
  "EINKAUFSLISTE FÜR DIE WOCHE": "SHOPPING LIST FOR THE WEEK",
  "Trainingsintensität:": "Training intensity:",
  "Wochentrainingsplan": "Weekly Training Plan",
  "Deine Woche ": "Your Week ",
  "Montag": "Monday",
  "Dienstag": "Tuesday",
  "Mittwoch": "Wednesday",
  "Donnerstag": "Thursday",
  "Freitag": "Friday",
  "Samstag": "Saturday",
  "Sonntag": "Sunday",

  // ---- Auth (email) ----
  "oder": "or",
  "Mit E-Mail anmelden": "Sign in with email",
  "Registrieren": "Sign up",
  "Anmelden": "Sign in",
  "Neu hier? Registrieren": "New here? Sign up",
  "Schon ein Konto? Anmelden": "Already have an account? Sign in",
  "Bestätigungslink wurde an deine E-Mail geschickt — bitte E-Mail-Postfach prüfen.":
    "A confirmation link has been sent to your email — please check your inbox.",
  "Kein E-Mail erhalten? Erneut senden": "Didn't get an email? Resend",
  "Wird gesendet …": "Sending …",
  "Bestätigungslink erneut gesendet ✓": "Confirmation link resent ✓",

  // ---- Recipes: expanded variety (docx meal plan import) ----
  "Warmes Buchweizen-Porridge mit Zimt und Granatapfelkernen": "Warm buckwheat porridge with cinnamon and pomegranate seeds",
  "Buchweizenflocken": "Buckwheat flakes",
  "Zimt": "Cinnamon",
  "Granatapfelkerne": "Pomegranate seeds",
  "Buchweizenflocken mit Milch bzw. Pflanzendrink aufkochen und 5 Min. köcheln lassen": "Bring buckwheat flakes to a boil with milk or plant drink and simmer for 5 min.",
  "Mit Zimt würzen": "Season with cinnamon",
  "Mit Granatapfelkernen und Kürbiskernen toppen": "Top with pomegranate seeds and pumpkin seeds",
  "Rote-Bete-Kichererbsen-Salat mit Feta und Walnüssen": "Beetroot and chickpea salad with feta and walnuts",
  "Rote-Bete-Kichererbsen-Salat mit gerösteten Walnüssen": "Beetroot and chickpea salad with roasted walnuts",
  "Rote Bete (gekocht)": "Beetroot (cooked)",
  "Walnüsse": "Walnuts",
  "Rote Bete würfeln": "Dice the beetroot",
  "Mit Kichererbsen und Walnüssen mischen": "Mix with chickpeas and walnuts",
  "Mit Feta bzw. extra Kichererbsen toppen, mit Öl beträufeln": "Top with feta or extra chickpeas, drizzle with oil",
  "Rinderhack-Pfanne mit schwarzen Bohnen und Süßkartoffel": "Ground beef skillet with black beans and sweet potato",
  "Linsen-Pfanne mit schwarzen Bohnen und Süßkartoffel": "Lentil skillet with black beans and sweet potato",
  "Rinderhack": "Ground beef",
  "Schwarze Bohnen": "Black beans",
  "Kreuzkümmel": "Cumin",
  "Süßkartoffel würfeln und im Ofen bei 200 °C rösten": "Dice the sweet potato and roast in the oven at 200 °C",
  "Hack bzw. Linsen mit Kreuzkümmel anbraten": "Fry the ground beef or lentils with cumin",
  "Bohnen unterheben und alles zusammen servieren": "Fold in the beans and serve everything together",
  "Herzhaftes Porridge mit Spinat und Ei": "Savory porridge with spinach and egg",
  "Herzhaftes Porridge mit Spinat und Tofu-Rührei": "Savory porridge with spinach and scrambled tofu",
  "Wasser oder Pflanzenmilch": "Water or plant milk",
  "Pflanzenmilch": "Plant milk",
  "Ei": "Egg",
  "Haferflocken mit Wasser bzw. Milch aufkochen und 5 Min. köcheln, salzen": "Bring oats to a boil with water or milk, simmer for 5 min. and season with salt",
  "Spinat kurz in Öl anwelken": "Briefly wilt the spinach in oil",
  "Ei pochieren bzw. Tofu anbraten und mit dem Spinat auf dem Porridge anrichten": "Poach the egg or fry the tofu and arrange with the spinach on the porridge",
  "Pikante Haferbowl mit Spiegelei und Avocado": "Savory oat bowl with fried egg and avocado",
  "Pikante Haferbowl mit Tofu-Spiegelei und Avocado": "Savory oat bowl with fried tofu and avocado",
  "Gemüsebrühe": "Vegetable broth",
  "Räuchertofu (in Scheiben)": "Smoked tofu (sliced)",
  "Haferflocken in der Brühe herzhaft kochen": "Cook the oats savory in the broth",
  "Ei bzw. Tofu in der Pfanne braten": "Fry the egg or tofu in the pan",
  "Mit Avocado auf der Haferbowl anrichten": "Arrange with avocado on the oat bowl",
  "Rote-Linsen-Curry mit Kurkuma und Ingwer": "Red lentil curry with turmeric and ginger",
  "Rote Linsen": "Red lentils",
  "Zwiebel": "Onion",
  "Ingwer (gerieben)": "Ginger (grated)",
  "Kokosmilch": "Coconut milk",
  "Vollkornreis": "Whole-grain rice",
  "Zwiebel anschwitzen, Kurkuma und Ingwer kurz mitrösten": "Sauté the onion, briefly toast with turmeric and ginger",
  "Linsen und Kokosmilch zugeben, 15 Min. köcheln lassen": "Add lentils and coconut milk, simmer for 15 min.",
  "Mit gekochtem Vollkornreis und Koriander servieren": "Serve with cooked whole-grain rice and coriander",
  "Rote-Bete-Linsen-Suppe mit Kreuzkümmel": "Beetroot and lentil soup with cumin",
  "Rote Bete": "Beetroot",
  "Zwiebel anschwitzen, Rote Bete und Linsen zugeben": "Sauté the onion, add beetroot and lentils",
  "Mit Brühe auffüllen und 20 Min. köcheln": "Fill up with broth and simmer for 20 min.",
  "Pürieren und mit Kreuzkümmel abschmecken": "Purée and season with cumin",
  "Gebratener Tofu mit Grünkohl und Süßkartoffelpüree": "Fried tofu with kale and sweet potato mash",
  "Grünkohl": "Kale",
  "Süßkartoffel weich kochen und stampfen": "Boil the sweet potato until soft and mash it",
  "Tofu würfeln, mit Sojasauce marinieren und anbraten": "Dice the tofu, marinate in soy sauce and fry",
  "Grünkohl mit Knoblauch kurz andünsten und alles zusammen anrichten": "Briefly sauté the kale with garlic and arrange everything together",
  "Ofengemüse mit weißen Bohnen und Kräuter-Joghurtsauce": "Roasted vegetables with white beans and herb yogurt sauce",
  "Ofengemüse mit weißen Bohnen und Kräuter-Pflanzenjoghurtsauce": "Roasted vegetables with white beans and herb plant-yogurt sauce",
  "Gemischtes Ofengemüse": "Mixed roasting vegetables",
  "Weiße Bohnen": "White beans",
  "Frische Kräuter": "Fresh herbs",
  "Gemüse mit etwas Öl 25 Min. bei 200 °C rösten": "Roast the vegetables with a little oil for 25 min. at 200 °C",
  "Bohnen untermischen": "Mix in the beans",
  "Mit Kräuter-Joghurtsauce bzw. -Pflanzenjoghurtsauce servieren": "Serve with herb yogurt sauce or plant-yogurt sauce",
  "Dunkle-Schokolade-Chia-Pudding mit Erdbeeren": "Dark chocolate chia pudding with strawberries",
  "Dunkle Schokolade (gerieben, ≥70 %)": "Dark chocolate (grated, ≥70%)",
  "Erdbeeren": "Strawberries",
  "Chiasamen mit Pflanzendrink verrühren und über Nacht quellen lassen": "Mix chia seeds with plant drink and let soak overnight",
  "Schokolade unterrühren": "Stir in the chocolate",
  "Mit Erdbeeren toppen": "Top with strawberries",
  "Ofen-Kichererbsen-Paprika-Salat mit Zitrone": "Oven chickpea and pepper salad with lemon",
  "Rote und gelbe Paprika": "Red and yellow bell peppers",
  "Paprika im Ofen rösten": "Roast the bell peppers in the oven",
  "Mit Kichererbsen und Petersilie mischen": "Mix with chickpeas and parsley",
  "Mit Zitronen-Öl-Dressing abschmecken": "Season with lemon-oil dressing",
  "Gegrillte Hähnchenspieße mit Spinat-Kichererbsen-Salat": "Grilled chicken skewers with spinach chickpea salad",
  "Gegrillte Tofuspieße mit Spinat-Kichererbsen-Salat": "Grilled tofu skewers with spinach chickpea salad",
  "Hähnchen bzw. Tofu würzen und grillen": "Season the chicken or tofu and grill",
  "Spinat und Kichererbsen mischen": "Mix spinach and chickpeas",
  "Mit Spießen servieren, mit Zitrone beträufeln": "Serve with the skewers, drizzle with lemon",
  "Beeren-Chia-Pudding mit Kürbiskernen": "Berry chia pudding with pumpkin seeds",
  "Gemischte Beeren": "Mixed berries",
  "Chiasamen mit Milch verrühren und über Nacht im Kühlschrank quellen lassen": "Mix chia seeds with milk and let soak overnight in the fridge",
  "Am Morgen mit Beeren und Kürbiskernen toppen": "In the morning, top with berries and pumpkin seeds",
  "Vollkorntoast mit Avocado, Ei und Kresse": "Whole-grain toast with avocado, egg and cress",
  "Vollkorntoast mit Avocado, Kichererbsen und Kresse": "Whole-grain toast with avocado, chickpeas and cress",
  "Kichererbsen (zerdrückt)": "Chickpeas (mashed)",
  "Kresse": "Cress",
  "Ei kochen bzw. Kichererbsen würzig zerdrücken": "Boil the egg or mash the chickpeas with seasoning",
  "Avocado zerdrücken, mit Zitrone würzen und auf das Brot streichen": "Mash the avocado, season with lemon and spread on the bread",
  "Mit Ei bzw. Kichererbsen und Kresse toppen": "Top with egg or chickpeas and cress",
  "Linsen-Bulgur-Salat mit Granatapfelkernen": "Lentil and bulgur salad with pomegranate seeds",
  "Bulgur": "Bulgur",
  "Bulgur nach Packungsangabe zubereiten": "Prepare the bulgur according to package instructions",
  "Mit Linsen, Granatapfelkernen und Petersilie mischen": "Mix with lentils, pomegranate seeds and parsley",
  "Mit Zitrone und Öl abschmecken": "Season with lemon and oil",
  "Kichererbsen-Bowl mit Grünkohl und Tahini-Dressing": "Chickpea bowl with kale and tahini dressing",
  "Tahini": "Tahini",
  "Kichererbsen im Ofen knusprig rösten": "Roast the chickpeas in the oven until crispy",
  "Grünkohl mit etwas Öl kurz massieren": "Massage the kale briefly with a little oil",
  "Mit Reis und Tahini-Zitronen-Dressing anrichten": "Arrange with rice and tahini-lemon dressing",
  "Gefüllte Paprika mit Quinoa, schwarzen Bohnen und Tomatensauce": "Stuffed bell peppers with quinoa, black beans and tomato sauce",
  "Tomatensauce": "Tomato sauce",
  "Gewürze nach Wahl": "Spices of choice",
  "Quinoa kochen und mit Bohnen und Gewürzen mischen": "Cook the quinoa and mix with beans and spices",
  "Paprika damit füllen": "Fill the bell peppers with it",
  "Mit Tomatensauce übergießen und 25 Min. bei 180 °C backen": "Pour tomato sauce over and bake for 25 min. at 180 °C",
  "Tempeh-Spieße mit Erdnuss-Sauce und Quinoa-Salat": "Tempeh skewers with peanut sauce and quinoa salad",
  "Erdnussbutter": "Peanut butter",
  "Gemüse nach Wahl": "Vegetables of choice",
  "Tempeh würfeln, marinieren und in der Pfanne anbraten": "Dice the tempeh, marinate and fry in the pan",
  "Erdnussbutter und Sojasauce zu einer Sauce verrühren": "Mix peanut butter and soy sauce into a sauce",
  "Mit Quinoa-Gemüse-Salat servieren": "Serve with quinoa vegetable salad",
  "Skyr-Bowl mit Walnüssen und Birne": "Skyr bowl with walnuts and pear",
  "Pflanzenjoghurt-Bowl mit Walnüssen und Birne": "Plant-yogurt bowl with walnuts and pear",
  "Skyr": "Skyr",
  "Birne": "Pear",
  "Birne würfeln": "Dice the pear",
  "Skyr bzw. Pflanzenjoghurt in eine Schale geben": "Put the skyr or plant yogurt in a bowl",
  "Mit Birne und Walnüssen toppen": "Top with pear and walnuts",
  "Linsen-Quinoa-Bowl mit Kimchi": "Lentil and quinoa bowl with kimchi",
  "Rote Linsen (gekocht)": "Red lentils (cooked)",
  "Kimchi": "Kimchi",
  "Sesam": "Sesame",
  "Mit Linsen und Kimchi anrichten": "Arrange with lentils and kimchi",
  "Mit Sesamöl und Sesam abschmecken": "Season with sesame oil and sesame seeds",
  "Lachsfilet mit Süßkartoffelpüree und grünem Gemüse": "Salmon fillet with sweet potato mash and green vegetables",
  "Tempeh mit Süßkartoffelpüree und grünem Gemüse": "Tempeh with sweet potato mash and green vegetables",
  "Grünkohl oder Brokkoli": "Kale or broccoli",
  "Süßkartoffel kochen und pürieren": "Boil and purée the sweet potato",
  "Lachs bzw. Tempeh braten": "Fry the salmon or tempeh",
  "Gemüse dünsten, alles anrichten": "Steam the vegetables, arrange everything",
  "Vollkorn-Pancakes mit Beeren und Ahornsirup": "Whole-grain pancakes with berries and maple syrup",
  "Vollkornmehl": "Whole-grain flour",
  "Leinsamen-Ei (1 EL Leinsamen + 3 EL Wasser)": "Flax egg (1 tbsp flaxseed + 3 tbsp water)",
  "Milch oder Pflanzenmilch": "Milk or plant milk",
  "Beeren": "Berries",
  "Ahornsirup": "Maple syrup",
  "Teig aus Mehl, Ei bzw. Leinsamen-Ei und Milch anrühren": "Stir a batter from flour, egg or flax egg and milk",
  "Kleine Pancakes in der Pfanne backen": "Bake small pancakes in the pan",
  "Mit Beeren und Ahornsirup servieren": "Serve with berries and maple syrup",
  "Rührei mit Tomaten und Vollkorntoast": "Scrambled eggs with tomatoes and whole-grain toast",
  "Tofu-Rührei mit Tomaten und Vollkorntoast": "Scrambled tofu with tomatoes and whole-grain toast",
  "Tomate": "Tomato",
  "Tomatenwürfel kurz anbraten": "Briefly fry the diced tomato",
  "Eier bzw. Tofu zugeben und verrühren": "Add the eggs or tofu and stir",
  "Mit Toast servieren": "Serve with toast",
  "Chana Masala mit Vollkornfladenbrot": "Chana masala with whole-grain flatbread",
  "Tomaten": "Tomatoes",
  "Currygewürze": "Curry spices",
  "Vollkornfladenbrot": "Whole-grain flatbread",
  "Zwiebel anschwitzen, Gewürze zugeben": "Sauté the onion, add the spices",
  "Tomaten und Kichererbsen zugeben und köcheln lassen": "Add tomatoes and chickpeas and let simmer",
  "Mit Fladenbrot servieren": "Serve with flatbread",
  "Linsensalat mit Rucola, Feta und Granatapfelkernen": "Lentil salad with arugula, feta and pomegranate seeds",
  "Linsensalat mit Rucola, gerösteten Kichererbsen und Granatapfelkernen": "Lentil salad with arugula, roasted chickpeas and pomegranate seeds",
  "Linsen": "Lentils",
  "Rucola": "Arugula",
  "Linsen kochen und abkühlen lassen": "Cook the lentils and let cool",
  "Mit Rucola, Feta bzw. Kichererbsen und Granatapfelkernen mischen": "Mix with arugula, feta or chickpeas and pomegranate seeds",
  "Mit Öl abschmecken": "Season with oil",
  "Tofu-Gemüse-Pfanne mit Sojasauce und Vollkornreis": "Tofu vegetable skillet with soy sauce and whole-grain rice",
  "Gemischtes Gemüse": "Mixed vegetables",
  "Tofu anbraten": "Fry the tofu",
  "Gemüse zugeben und mit Sojasauce würzen": "Add the vegetables and season with soy sauce",
  "Mit Reis servieren": "Serve with rice",
  "Mildes Tempeh-Curry mit Kokosmilch und Basmatireis": "Mild tempeh curry with coconut milk and basmati rice",
  "Currypulver": "Curry powder",
  "Basmatireis": "Basmati rice",
  "Tempeh anbraten": "Fry the tempeh",
  "Curry und Kokosmilch zugeben, köcheln lassen": "Add curry and coconut milk, let simmer",
  "Vollkorn-Pancakes mit Joghurt und Beeren": "Whole-grain pancakes with yogurt and berries",
  "Vollkorn-Pancakes mit Pflanzenjoghurt und Beeren": "Whole-grain pancakes with plant yogurt and berries",
  "Teig aus Mehl, Ei bzw. Leinsamen-Ei und etwas Milch anrühren": "Stir a batter from flour, egg or flax egg and a little milk",
  "Pancakes goldbraun backen": "Bake the pancakes until golden brown",
  "Mit Joghurt und Beeren servieren": "Serve with yogurt and berries",
  "Falafel-Bowl mit Couscous und Joghurt-Dip": "Falafel bowl with couscous and yogurt dip",
  "Falafel-Bowl mit Couscous und Tahini-Dip": "Falafel bowl with couscous and tahini dip",
  "Falafel": "Falafel",
  "Joghurt-Dip": "Yogurt dip",
  "Tahini-Dip": "Tahini dip",
  "Couscous mit heißem Wasser quellen lassen": "Let the couscous soak in hot water",
  "Falafel braten oder backen": "Fry or bake the falafel",
  "Mit Tomaten und Dip anrichten": "Arrange with tomatoes and dip",
  "Hähnchenbrust mit Couscous-Tabouleh und Granatapfel": "Chicken breast with couscous tabbouleh and pomegranate",
  "Tofu mit Couscous-Tabouleh und Granatapfel": "Tofu with couscous tabbouleh and pomegranate",
  "Couscous quellen lassen": "Let the couscous soak",
  "Hähnchen bzw. Tofu braten": "Fry the chicken or tofu",
  "Mit Petersilie, Granatapfelkernen, Zitrone und Öl mischen": "Mix with parsley, pomegranate seeds, lemon and oil",
  "Overnight Oats mit Mango und Kokosraspeln": "Overnight oats with mango and coconut flakes",
  "Mango": "Mango",
  "Kokosraspeln": "Coconut flakes",
  "Alle Zutaten außer Mango mischen und über Nacht kühlen": "Mix all ingredients except mango and chill overnight",
  "Am Morgen mit Mangowürfeln toppen": "In the morning, top with diced mango",
  "Chia-Pudding mit Mango und Kokosmilch": "Chia pudding with mango and coconut milk",
  "Chiasamen mit Kokosmilch verrühren und über Nacht quellen lassen": "Mix chia seeds with coconut milk and let soak overnight",
  "Mit Mango toppen": "Top with mango",
  "Buddha Bowl mit Quinoa, Kichererbsen und Brokkoli": "Buddha bowl with quinoa, chickpeas and broccoli",
  "Quinoa kochen, Brokkoli dämpfen": "Cook the quinoa, steam the broccoli",
  "Alles zusammen in einer Bowl anrichten und mit Tahini beträufeln": "Arrange everything together in a bowl and drizzle with tahini",
  "Quinoa-Tabouleh mit Petersilie, Minze, Tomaten und Gurke": "Quinoa tabbouleh with parsley, mint, tomatoes and cucumber",
  "Mit gehacktem Gemüse und Kräutern mischen": "Mix with chopped vegetables and herbs",
  "Mit Zitrone abschmecken": "Season with lemon",
  "Gefüllte Süßkartoffel mit schwarzen Bohnen, Mais und Avocado": "Stuffed sweet potato with black beans, corn and avocado",
  "Süßkartoffel bei 200 °C ca. 40 Min. backen": "Bake the sweet potato at 200 °C for about 40 min.",
  "Mit Bohnen, Mais und Avocado füllen": "Fill with beans, corn and avocado",
  "Mit Limette beträufeln": "Drizzle with lime",
  "Tempeh-Gemüse-Stir-Fry mit Reisnudeln und Sesam": "Tempeh vegetable stir-fry with rice noodles and sesame",
  "Reisnudeln": "Rice noodles",
  "Tempeh und Gemüse im Wok scharf anbraten": "Sear the tempeh and vegetables in the wok",
  "Gekochte Reisnudeln zugeben, mit Sojasauce würzen": "Add cooked rice noodles, season with soy sauce",
  "Mit Sesam bestreuen": "Sprinkle with sesame",
  "Zitrus-Joghurt mit Walnüssen und Honig": "Citrus yogurt with walnuts and honey",
  "Zitrus-Pflanzenjoghurt mit Walnüssen und Ahornsirup": "Citrus plant yogurt with walnuts and maple syrup",
  "Orange": "Orange",
  "Orange filetieren": "Segment the orange",
  "Joghurt bzw. Pflanzenjoghurt in eine Schale geben": "Put the yogurt or plant yogurt in a bowl",
  "Mit Orange, Walnüssen und Honig toppen": "Top with orange, walnuts and honey",
  "Grünkohl-Zitrus-Salat mit geröstetem Kürbis und Feta": "Kale and citrus salad with roasted pumpkin and feta",
  "Grünkohl-Zitrus-Salat mit geröstetem Kürbis und Kichererbsen": "Kale and citrus salad with roasted pumpkin and chickpeas",
  "Hokkaidokürbis": "Hokkaido pumpkin",
  "Kichererbsen (geröstet)": "Chickpeas (roasted)",
  "Kürbis im Ofen rösten": "Roast the pumpkin in the oven",
  "Grünkohl mit den Händen kurz massieren": "Massage the kale briefly with your hands",
  "Mit Kürbis, Orange und Feta bzw. Kichererbsen anrichten": "Arrange with pumpkin, orange and feta or chickpeas",
  "Zitronen-Hähnchen mit Grünkohl und Kürbiskern-Reis": "Lemon chicken with kale and pumpkin-seed rice",
  "Zitronen-Tofu mit Grünkohl und Kürbiskern-Reis": "Lemon tofu with kale and pumpkin-seed rice",
  "Reis kochen und Kürbiskerne unterheben": "Cook the rice and fold in the pumpkin seeds",
  "Hähnchen bzw. Tofu mit Zitrone braten": "Fry the chicken or tofu with lemon",
  "Grünkohl kurz andünsten, alles anrichten": "Briefly sauté the kale, arrange everything",
  "Skyr-Bowl mit Granola und frischem Obst": "Skyr bowl with granola and fresh fruit",
  "Pflanzenjoghurt-Bowl mit Granola und frischem Obst": "Plant-yogurt bowl with granola and fresh fruit",
  "Frisches Obst nach Wahl": "Fresh fruit of choice",
  "Alle Zutaten in einer Schüssel schichten": "Layer all ingredients in a bowl",
  "Brokkoli-Blumenkohl-Salat mit gerösteten Kichererbsen": "Broccoli and cauliflower salad with roasted chickpeas",
  "Blumenkohl": "Cauliflower",
  "Zitronen-Dressing": "Lemon dressing",
  "Brokkoli und Blumenkohl fein raspeln oder kurz blanchieren": "Finely grate or briefly blanch the broccoli and cauliflower",
  "Alles mit Dressing mischen": "Mix everything with the dressing",
  "Tofu-Gemüse-Curry mit Basmatireis": "Tofu vegetable curry with basmati rice",
  "Gemüse und Gewürze zugeben, mit Kokosmilch ablöschen und köcheln": "Add vegetables and spices, deglaze with coconut milk and simmer",
  "Beeren-Zitrus-Salat mit Minze und Pistazien": "Berry and citrus salad with mint and pistachios",
  "Pistazien": "Pistachios",
  "Mit Beeren und Minze mischen": "Mix with berries and mint",
  "Mit gehackten Pistazien toppen": "Top with chopped pistachios",
  "Zitrus-Quinoa-Salat mit Spinat und Mandeln": "Citrus quinoa salad with spinach and almonds",
  "Mandeln": "Almonds",
  "Alles mit Spinat und Mandeln mischen, mit Öl beträufeln": "Mix everything with spinach and almonds, drizzle with oil",
  "Gegrillter Wolfsbarsch mit Fenchel-Orangen-Salat": "Grilled sea bass with fennel and orange salad",
  "Gegrillter Halloumi mit Fenchel-Orangen-Salat": "Grilled halloumi with fennel and orange salad",
  "Gegrillter Räuchertofu mit Fenchel-Orangen-Salat": "Grilled smoked tofu with fennel and orange salad",
  "Wolfsbarschfilet": "Sea bass fillet",
  "Fenchel": "Fennel",
  "Fenchel dünn hobeln, Orange filetieren": "Thinly slice the fennel, segment the orange",
  "Fisch bzw. Halloumi/Tofu grillen": "Grill the fish or halloumi/tofu",
  "Zusammen mit Fenchel-Orangen-Salat servieren": "Serve with the fennel and orange salad",
  "Grüner Smoothie mit Vollkornbrot und Nussmus": "Green smoothie with whole-grain bread and nut butter",
  "Mandelmilch": "Almond milk",
  "Vollkornbrot mit Nussmus": "Whole-grain bread with nut butter",
  "Spinat, Banane, Milch und Chiasamen im Mixer pürieren": "Blend spinach, banana, milk and chia seeds in a blender",
  "Brot mit Nussmus bestreichen und dazu servieren": "Spread the bread with nut butter and serve alongside",
  "Falafel-Wrap mit Rotkohl-Salat und Joghurtsauce": "Falafel wrap with red cabbage salad and yogurt sauce",
  "Falafel-Wrap mit Rotkohl-Salat und Pflanzenjoghurtsauce": "Falafel wrap with red cabbage salad and plant-yogurt sauce",
  "Vollkorn-Wrap": "Whole-grain wrap",
  "Rotkohl": "Red cabbage",
  "Falafel braten": "Fry the falafel",
  "Wrap mit Rotkohl, Falafel und Joghurtsauce füllen und rollen": "Fill the wrap with red cabbage, falafel and yogurt sauce and roll up",
  "Tempeh-Gemüsepfanne mit Ingwer-Sojasauce und Reis": "Tempeh vegetable skillet with ginger soy sauce and rice",
  "Gemischtes Gemüse (Paprika, Karotte, Zucchini)": "Mixed vegetables (bell pepper, carrot, zucchini)",
  "Tempeh würfeln und knusprig anbraten": "Dice the tempeh and fry until crispy",
  "Gemüse zugeben, mit Sojasauce und Ingwer würzen": "Add the vegetables, season with soy sauce and ginger",
  "Mit gekochtem Reis servieren": "Serve with cooked rice",
  "Bananen-Hafer-Pancakes mit Zimt": "Banana oat pancakes with cinnamon",
  "Banane zerdrücken, mit Haferflocken, Ei bzw. Leinsamen-Ei und Zimt mischen": "Mash the banana, mix with oats, egg or flax egg and cinnamon",
  "Kichererbsen-Kürbis-Curry mit Vollkornreis": "Chickpea and pumpkin curry with whole-grain rice",
  "Currypaste": "Curry paste",
  "Kürbis würfeln und mit Currypaste anbraten": "Dice the pumpkin and fry with curry paste",
  "Kichererbsen und Kokosmilch dazugeben, köcheln lassen": "Add chickpeas and coconut milk, let simmer",
  "Mit Vollkornreis servieren": "Serve with whole-grain rice",
  "Linsen-Bolognese mit Vollkornnudeln": "Lentil bolognese with whole-grain pasta",
  "Passierte Tomaten": "Passata",
  "Vollkornnudeln": "Whole-grain pasta",
  "Karotte": "Carrot",
  "Karotte fein würfeln und anbraten": "Finely dice the carrot and fry",
  "Linsen und Tomaten dazugeben, 15 Min. köcheln lassen": "Add lentils and tomatoes, simmer for 15 min.",
  "Mit Vollkornnudeln servieren": "Serve with whole-grain pasta",
  "Vollkorn-Porridge mit Mandelmus und Kakao-Nibs": "Whole-grain porridge with almond butter and cacao nibs",
  "Mandelmus": "Almond butter",
  "Kakao-Nibs": "Cacao nibs",
  "Porridge kochen": "Cook the porridge",
  "Mit Mandelmus und Kakao-Nibs toppen": "Top with almond butter and cacao nibs",
  "Porridge mit Apfel und Zimt": "Porridge with apple and cinnamon",
  "Apfel": "Apple",
  "Mit Apfelwürfeln und Zimt toppen": "Top with diced apple and cinnamon",
  "Rote-Linsen-Suppe mit Kokosmilch und Koriander": "Red lentil soup with coconut milk and coriander",
  "Koriander": "Coriander",
  "Linsen in Brühe köcheln, bis sie weich sind": "Simmer the lentils in broth until soft",
  "Kokosmilch zugeben und pürieren": "Add coconut milk and purée",
  "Mit Koriander garnieren": "Garnish with coriander",
  "Linsensuppe mit Karotten und Sellerie": "Lentil soup with carrots and celery",
  "Karotten": "Carrots",
  "Sellerie": "Celery",
  "Gemüse fein würfeln und anschwitzen": "Finely dice the vegetables and sauté",
  "Linsen und Brühe zugeben, köcheln bis weich": "Add lentils and broth, simmer until soft",
  "Tempeh-Gemüse-Curry mit braunem Reis": "Tempeh vegetable curry with brown rice",
  "Brauner Reis": "Brown rice",
  "Curry und Gemüse zugeben, köcheln lassen": "Add curry and vegetables, let simmer",
  "Kartoffel-Lauch-Suppe mit Vollkornbrot": "Potato and leek soup with whole-grain bread",
  "Lauch": "Leek",
  "Lauch anschwitzen, Kartoffeln und Brühe zugeben": "Sauté the leek, add potatoes and broth",
  "Köcheln, bis alles weich ist, dann pürieren": "Simmer until everything is soft, then purée",
  "Mit Brot servieren": "Serve with bread",
  "Bananen-Erdnussbutter-Smoothie": "Banana peanut butter smoothie",
  "Kakao": "Cocoa",
  "Bohnensalat mit Mais, Avocado und Limette": "Bean salad with corn, avocado and lime",
  "Gemischte Bohnen": "Mixed beans",
  "Bohnen und Mais mischen": "Mix beans and corn",
  "Avocado würfeln und unterheben": "Dice the avocado and fold in",
  "Mit Limettensaft und Koriander abschmecken": "Season with lime juice and coriander",
  "Gefüllte Zucchini mit Hirse und Kürbiskernen": "Stuffed zucchini with millet and pumpkin seeds",
  "Gefüllte Zucchini mit Hirse, Kürbiskernen und gerösteten Kichererbsen": "Stuffed zucchini with millet, pumpkin seeds and roasted chickpeas",
  "Hirse": "Millet",
  "Zucchini halbieren und aushöhlen": "Halve and hollow out the zucchini",
  "Hirse kochen, mit Kürbiskernen und Feta bzw. Kichererbsen mischen": "Cook the millet, mix with pumpkin seeds and feta or chickpeas",
  "Zucchini füllen und im Ofen bei 200 °C 20 Min. backen": "Fill the zucchini and bake in the oven at 200 °C for 20 min.",
  "Griechischer Joghurt mit Nüssen, dunkler Schokolade und Beeren": "Greek yogurt with nuts, dark chocolate and berries",
  "Pflanzenjoghurt mit Nüssen, dunkler Schokolade und Beeren": "Plant yogurt with nuts, dark chocolate and berries",
  "Dunkle Schokolade (≥70 %)": "Dark chocolate (≥70%)",
  "Alle Zutaten in einer Schüssel anrichten": "Arrange all ingredients in a bowl",
  "Chia-Pudding mit Mango": "Chia pudding with mango",
  "Chia mit Milch verrühren und quellen lassen": "Mix chia with milk and let it soak",
  "Bohnensalat mit Walnüssen, Rucola und Olivenöl": "Bean salad with walnuts, arugula and olive oil",
  "Bohnen abspülen": "Rinse the beans",
  "Mit Rucola und Walnüssen mischen": "Mix with arugula and walnuts",
  "Mit Öl und Zitrone abschmecken": "Season with oil and lemon",
  "Quinoa-Salat mit Avocado, Gurke und Kräutern": "Quinoa salad with avocado, cucumber and herbs",
  "Mit Gemüse und Kräutern mischen": "Mix with vegetables and herbs",
  "Gebackener Tofu mit grünem Spargel und Quinoa": "Baked tofu with green asparagus and quinoa",
  "Grüner Spargel": "Green asparagus",
  "Tofu marinieren und im Ofen backen": "Marinate the tofu and bake in the oven",
  "Spargel dämpfen oder anbraten": "Steam or fry the asparagus",
  "Mit Quinoa servieren, mit Zitrone abschmecken": "Serve with quinoa, season with lemon",
  "Gemüsecurry mit Kokosmilch und Basmatireis": "Vegetable curry with coconut milk and basmati rice",
  "Gemüse anbraten und Gewürze zugeben": "Fry the vegetables and add the spices",
  "Kokosmilch zugeben und köcheln lassen": "Add coconut milk and let simmer",
  // ---- Nachtraege (24.08.2026): fehlten und erschienen im Englischen auf Deutsch ----
  "Energielevel": "Energy level",
  "Zyklusphase": "Cycle phase",
  "Zykluslänge": "Cycle length",
  "Errechneter Eisprung": "Estimated ovulation",
  "Periode eintragen": "Log your period",
  "Portionen ändern": "Change servings",
  "Grobe Schätzung auf Basis deiner Angaben — kein medizinischer Rat. Rezeptmengen oben sind bereits darauf skaliert.":
    "A rough estimate based on your entries — not medical advice. The recipe amounts above are already scaled to it.",
  "Startwert, bis du deine Periode über „Periode beginnt heute\" auf der Startseite einträgst — danach berechnet Rhythmus Zykluslänge und Periodendauer automatisch aus deiner Historie.":
    "A starting value until you log your period via \u201CPeriod starts today\u201D on the home screen — after that, Rhythmus calculates cycle length and period duration from your history automatically.",
  "Quellen zu diesen Angaben": "Sources for this information",
  "Alle Quellen ansehen": "See all sources",
  "Rhythmus ist kein Medizinprodukt und ersetzt keine ärztliche Beratung.":
    "Rhythmus is not a medical device and does not replace medical advice.",
  "Training pro Phase": "Training per phase",
  "Sobald du Trainings abhakst, siehst du hier, in welcher Phase dir das leichter fällt.":
    "Once you tick off workouts, you will see here which phase makes that easier for you.",
  "Du trainierst in dieser Phase am häufigsten:":
    "You train most often in this phase:",
  "am seltensten:": "least often:",
  "Das beschreibt deine bisherigen Einträge und erklärt sie nicht: Ob das am Zyklus liegt oder am Kalender, weiß die App nicht.":
    "This describes your entries so far, it does not explain them: whether that is down to your cycle or your calendar, the app cannot know.",
  "Tage mit abgehaktem Training, geteilt durch die Tage dieser Phase — sonst stünde die längere Phase immer vorn.":
    "Days with a workout ticked off, divided by the days of that phase — otherwise the longer phase would always come out on top.",
  "Zusätzlich legt Rhythmus automatisch eine Sicherung im App-Ordner an — beim nächsten Start zum ersten Mal.":
    "Rhythmus also writes an automatic backup to the app folder — for the first time on your next start.",
  "Automatische Sicherung im App-Ordner: heute angelegt.":
    "Automatic backup in the app folder: written today.",
  "Automatische Sicherung im App-Ordner: vor":
    "Automatic backup in the app folder:",
  "Sie wandert in die Gerätesicherung von iOS bzw. Android und kommt auf einem neuen Gerät zurück. Ohne Gerätesicherung und für den Wechsel auf ein fremdes Gerät brauchst du den Knopf oben.":
    "It travels with your iOS or Android device backup and returns on a new device. Without a device backup, and to move to someone else's device, you need the button above.",
  "So holst du deine alten Daten": "How to bring your old data over",
  "Diese App kennt keine Konten und keine Anmeldung. Deine Daten aus der früheren Web-Fassung holst du in drei Schritten hierher:":
    "This app has no accounts and no sign-in. Here is how to bring over your data from the earlier web version, in three steps:",
  "Auf rhythmus.app im Browser anmelden.":
    "Sign in at rhythmus.app in your browser.",
  "Dort unter „Einstellungen“ eine Sicherung herunterladen.":
    "Download a backup there under “Settings”.",
  "Hier auf dem Startbildschirm „Daten wiederherstellen“ wählen und die Datei auswählen.":
    "Back here on the welcome screen, choose “Restore data” and pick that file.",
  "rhythmus.app öffnen ↗": "Open rhythmus.app ↗",
  "Die Sicherung ist eine einfache Datei. Sie wird beim Einspielen nur auf diesem Gerät gespeichert.":
    "The backup is a plain file. When you restore it, it is stored on this device only.",
  "Hattest du Rhythmus schon mit einem Konto auf der Website? Dann holst du deine Daten als Sicherung hierher.":
    "Used Rhythmus with an account on the website? Bring your data over as a backup file.",
  "Neu": "New",
  "Jetzt im App Store laden": "Get it on the App Store",
  "Für Android in Vorbereitung. Im Browser läuft Rhythmus schon jetzt auf jedem Gerät.":
    "Android is on the way. In the browser, Rhythmus already runs on any device.",
  // Startseite, Abschnitt "Kostenlos" mit Verweis auf den Wissensartikel
  "Kostenlos":
    "Free",
  "Kostenlos heißt hier kostenlos":
    "Free here means free",
  "Keine Werbung, kein Abo, keine Premium-Stufe – und keine Funktion, die wir für später hinter einer Schranke zurückhalten.":
    "No ads, no subscription, no premium tier — and no feature we hold back behind a paywall for later.",
  "Was eine „kostenlose“ Zyklus-App wirklich kostet":
    "What a “free” cycle app really costs",
  "Wie sich Gratis-Apps finanzieren, wie du das in fünf Minuten selbst prüfst – und wie wir es halten.":
    "How free apps make their money, how to check it yourself in five minutes — and how we do it. (in German)",
  "Weiterlesen":
    "Read on",
  // ---- Erinnerungen und Benachrichtigungen ----
  "Energie-Check-in":
    "Energy check-in",
  "Wie fühlst du dich heute? Ein Tipp genügt.":
    "How are you feeling today? One tap is enough.",
  "Denk an deine Supplemente für heute.":
    "Remember your supplements for today.",
  "Trainingstag":
    "Training day",
  "Heute steht an:":
    "On the plan today:",
  "Uhrzeit":
    "Time",
  "Erinnert dich einmal täglich daran, dein Energielevel einzutragen — und zeigt den Hinweis zusätzlich auf der Startseite.":
    "Reminds you once a day to log your energy level — and also shows the note on the home screen.",
  "Meldet sich an deinen Trainingstagen mit dem Training des Tages.":
    "Gets in touch on your training days with the day's workout.",
  "Erinnert dich täglich an deine Supplemente — und zeigt die Empfehlung deiner Lebensphase auf der Startseite.":
    "Reminds you daily about your supplements — and shows your life stage's recommendation on the home screen.",
  "Die Erinnerungen kommen als Benachrichtigung auf dein Gerät — auch wenn Rhythmus geschlossen ist.":
    "Reminders arrive as notifications on your device — even when Rhythmus is closed.",
  "Benachrichtigungen sind für Rhythmus ausgeschaltet.":
    "Notifications are turned off for Rhythmus.",
  "Erlaube sie in den Einstellungen deines Geräts. Bis dahin erscheinen die Erinnerungen nur auf der Startseite.":
    "Allow them in your device settings. Until then, reminders appear on the home screen only.",
  "Im Browser erscheinen die Erinnerungen auf der Startseite. Benachrichtigungen auf dein Gerät gibt es in der App aus dem App Store oder Play Store.":
    "In the browser, reminders appear on the home screen. Notifications on your device are available in the app from the App Store or Play Store.",
  // ---- Verlauf (Zyklushistorie) ----
  "Verlauf":
    "History",
  "Noch kein Verlauf":
    "No history yet",
  "Sobald zwei Perioden eingetragen sind, entsteht hier deine eigene Auswertung: Zykluslängen, Energie pro Phase und wiederkehrende Symptome.":
    "As soon as two periods are logged, your own analysis appears here: cycle lengths, energy per phase and recurring symptoms.",
  "Trage deine Periode auf der Startseite oder im Kalender ein — vergangene Zyklen kannst du nachtragen.":
    "Log your period on the home screen or in the calendar — you can add past cycles too.",
  "Ein Eintrag ist da. Mit dem nächsten Periodenbeginn steht dein erster Zyklus hier.":
    "One entry is in. With the next period start, your first cycle will appear here.",
  "Was auffällt":
    "What stands out",
  "Hier war deine Energie im Schnitt am niedrigsten.":
    "This is where your energy was lowest on average.",
  "deiner erfassten Tage in dieser Phase.":
    "of your recorded days in this phase.",
  "Beobachtungen aus deinen eigenen Einträgen — keine Diagnose.":
    "Observations from your own entries — not a diagnosis.",
  "Deine Zyklen":
    "Your cycles",
  "ausgewertet":
    "analysed",
  "Ø Zykluslänge":
    "Avg. cycle length",
  "Ø Periodendauer":
    "Avg. period length",
  "kürzester–längster":
    "shortest–longest",
  "Schwankung":
    "Variation",
  "sehr gleichmäßig":
    "very steady",
  "gleichmäßig":
    "steady",
  "schwankend":
    "variable",
  "stark schwankend":
    "highly variable",
  "Einträge lagen zu dicht beieinander und zählen nicht als eigener Zyklus.":
    "entries were too close together and do not count as a cycle of their own.",
  "Das beschreibt deine Einträge, es ist keine Diagnose. Wenn dein Zyklus dauerhaft stark schwankt oder sich plötzlich ändert, ist das einen ärztlichen Termin wert.":
    "This describes your entries; it is not a diagnosis. If your cycle stays highly variable or changes suddenly, that is worth a doctor's appointment.",
  "Zykluslängen":
    "Cycle lengths",
  "Energie pro Phase":
    "Energy per phase",
  "In Klammern: Tage mit Energie-Eintrag in dieser Phase.":
    "In brackets: days with an energy entry in this phase.",
  "Symptome pro Phase":
    "Symptoms per phase",
  "Noch keine Symptome eingetragen — du findest sie im Reiter „Symptome“.":
    "No symptoms logged yet — you'll find them in the “Symptoms” tab.",
  "Noch keine Einträge in dieser Phase.":
    "No entries in this phase yet.",
  "erfassten Tagen je Phase entsteht daraus oben eine Beobachtung.":
    "recorded days per phase, an observation appears above.",
  "Was du hier ankreuzt, wird im Reiter „Verlauf“ nach Zyklusphase ausgewertet.":
    "What you tick here is analysed by cycle phase in the “History” tab.",
  "Ab":
    "From",
  "an":
    "on",
  "In Klammern: Tage mit Energie-Eintrag in dieser Phase. Unter":
    "In brackets: days with an energy entry in this phase. Below",
  "Tagen steht nur die Anzahl — für eine Einordnung ist das zu wenig.":
    "days only the count is shown — too little to draw a conclusion from.",
  "Schritt":
    "Step",
  "Ohne dieses Datum kann Rhythmus deine Zyklusphase nicht berechnen — und genau daran hängt alles Weitere. Ungefähr genügt, du kannst es jederzeit korrigieren.":
    "Without this date Rhythmus cannot work out your cycle phase — and everything else depends on it. A rough date is enough, you can correct it any time.",
  "Trainingsfokus":
    "Training focus",
  "Nur wenn das gerade auf dich zutrifft":
    "Only if this applies to you right now",
  "Ohne Kinderwunsch":
    "Not trying to conceive",
  "Ohne Schwangerschaft/Stillzeit":
    "Not pregnant or breastfeeding",
  "Kinderwunsch/Schwangerschaft":
    "Trying to conceive / pregnancy",
  "Schwangerschaft":
    "Pregnancy",
  "Postpartum":
    "Postpartum",
  "Stillzeit":
    "Breastfeeding",
  "Kein Zielgewicht im Kopf? Lass das Feld einfach leer — dann rechnet Rhythmus mit deinem aktuellen Gewicht.":
    "No target weight in mind? Just leave the field empty — Rhythmus will use your current weight.",
  "Ein Wert liegt außerhalb des möglichen Bereichs — bitte noch einmal prüfen.":
    "One value is outside the possible range — please check it again.",
  "Gewicht, Größe und Alter braucht Rhythmus, um dein Kalorien- und Proteinziel zu berechnen. Ohne sie stünden dort Werte, die zu einer fremden Person gehören.":
    "Rhythmus needs your weight, height and age to work out your calorie and protein targets. Without them, those numbers would belong to someone else.",
  "Trage deine Periode ein — vergangene Zyklen kannst du dabei nachtragen.":
    "Log your period — you can add past cycles at the same time.",
  "Zum Kalender — Periode eintragen oder nachtragen →":
    "To the calendar — log or backfill a period →",
  "Zum Kalender — weiteren Zyklus nachtragen →":
    "To the calendar — add another cycle →",
  "Bitte Körperdaten prüfen.":
    "Please check your body data.",
  "Gewicht, Größe und Alter müssen ausgefüllt und plausibel sein — sie tragen dein Kalorien- und Proteinziel.":
    "Weight, height and age need to be filled in and plausible — they carry your calorie and protein targets.",
};

/** Deutsch → Spanisch. Aufbau wie DE_EN; fehlt ein Eintrag, bleibt der deutsche Text stehen. */
const DE_ES: Record<string, string> = {
  "Automatisch":
    "Automático",
  "Automatisch folgt der Einstellung deines Geräts.":
    "Automático sigue la configuración de tu dispositivo.",
  "Rhythmus bewerten":
    "Valorar Rhythmus",
  "Öffnet die Store-Seite. Bewertungen helfen anderen, die App zu finden.":
    "Abre la página de la tienda. Las valoraciones ayudan a que otras personas encuentren la app.",
  "Rundgang erneut ansehen":
    "Ver el recorrido otra vez",
  "Überspringen":
    "Saltar",
  "Willkommen bei Rhythmus":
    "Te damos la bienvenida a Rhythmus",
  "Ein kurzer Rundgang durch die App — 30 Sekunden, dann kennst du dich aus. Du kannst jederzeit abbrechen.":
    "Un recorrido rápido por la app — 30 segundos y ya sabrás moverte. Puedes salir cuando quieras.",
  "Heute und Zyklus":
    "Hoy y Ciclo",
  "„Heute“ zeigt deine aktuelle Phase, dein Energielevel und das Training des Tages. Unter „Zyklus“ findest du das Zyklusrad, den Kalender und deine Symptome — dort trägst du auch deine Periode ein.":
    "“Hoy” muestra tu fase actual, tu nivel de energía y el entrenamiento del día. En “Ciclo” encontrarás la rueda del ciclo, el calendario y tus síntomas — ahí también registras la regla.",
  "Ernährung und Supplemente":
    "Nutrición y suplementos",
  "„Ernährung“ schlägt drei Mahlzeiten passend zu deiner Phase vor, skaliert auf dein Kalorienziel — mit Einkaufsliste. Unter „Supps“ siehst du, welche Nährstoffe in dieser Phase eine Rolle spielen.":
    "“Nutrición” propone tres comidas acordes a tu fase, ajustadas a tu objetivo calórico — con lista de la compra. En “Supl.” ves qué nutrientes importan en esta fase.",
  "Training und Profil":
    "Entrenamiento y perfil",
  "„Training“ hält deinen Wochenplan bereit, den du Tag für Tag abhaken kannst. Unter „Profil“ liegen deine Daten, die Einstellungen und die Datensicherung.":
    "“Entrenamiento” tiene tu plan semanal, que puedes ir marcando día a día. En “Perfil” están tus datos, los ajustes y la copia de seguridad.",
  "Deine Daten bleiben hier":
    "Tus datos se quedan aquí",
  "Alles wird nur auf diesem Gerät gespeichert — kein Konto, kein Server. Lade dir in den Einstellungen ab und zu eine Sicherung herunter, sonst sind die Daten weg, wenn du die App entfernst.":
    "Todo se guarda solo en este dispositivo — sin cuenta, sin servidor. Descarga de vez en cuando una copia de seguridad desde los ajustes; si no, perderás los datos al desinstalar la app.",
  "Aufbaujahre": "Años de construcción",
  "ca. 15–29": "aprox. 15–29",
  "Knochendichte und Kraft aufbauen, solange das Fenster offen ist.":
    "Desarrolla densidad ósea y fuerza mientras la ventana está abierta.",
  "Krafttraining 4x/Woche, Gewicht und Wiederholungen stetig steigern":
    "Entrenamiento de fuerza 4x/semana, aumenta peso y repeticiones de forma constante",
  "2x/Woche gezielt Stoßbelastung: Sprünge, Seilspringen, schwere Kniebeugen":
    "2x/semana carga de impacto específica: saltos, comba, sentadillas pesadas",
  "2x Zone-2-Cardio (30–40 Min) + optional 1x HIIT":
    "2x cardio zona 2 (30–40 min) + opcional 1x HIIT",
  "Schwerste Einheiten in die Follikelphase und Ovulation legen":
    "Programa las sesiones más duras en la fase folicular y la ovulación",
  "Kalorien mindestens auf Erhaltungsniveau, kein Dauer-Defizit":
    "Calorías al menos en nivel de mantenimiento, sin déficit permanente",
  "Protein: 1,6–1,8 g pro kg Körpergewicht": "Proteína: 1,6–1,8 g por kg de peso corporal",
  "Kalzium: 1000 mg/Tag (Milchprodukte, angereicherte Pflanzendrinks, grünes Blattgemüse)":
    "Calcio: 1000 mg/día (lácteos, bebidas vegetales enriquecidas, hoja verde)",
  "Kohlenhydrate hoch an Trainingstagen": "Carbohidratos altos en los días de entrenamiento",
  "Vitamin D3, besonders Herbst/Winter": "Vitamina D3, sobre todo en otoño e invierno",
  "Kreatin 3–5 g/Tag": "Creatina 3–5 g/día",
  "Omega-3, falls wenig fetter Fisch": "Omega-3, si comes poco pescado azul",
  "Eisen nur bei nachgewiesenem Mangel": "Hierro solo con deficiencia confirmada",
  "Kernjahre": "Años centrales",
  "ca. 28–40": "aprox. 28–40",
  "Wie die Aufbaujahre, plus Beckenboden- und Belastungsanpassung, falls Schwangerschaft oder Stillzeit ansteht.":
    "Como los años de construcción, más ajustes de suelo pélvico y carga si llega un embarazo o la lactancia.",
  "Ohne Kinderwunsch: wie Aufbaujahre, Volumen an Alltag anpassen":
    "Sin deseo de hijos: como los años de construcción, ajusta el volumen a tu día a día",
  "Schwangerschaft: moderates Krafttraining, keine neuen Höchstlasten, Beckenboden Pflicht — mit Ärztin/Hebamme abstimmen":
    "Embarazo: fuerza moderada, sin nuevas cargas máximas, suelo pélvico obligatorio — acuérdalo con tu ginecóloga o matrona",
  "Postpartum: erst Rückbildung, dann 6–12 Wochen Beckenboden-/Rumpfreha, danach schrittweiser Aufbau":
    "Posparto: primero recuperación, luego 6–12 semanas de rehabilitación de suelo pélvico y core, después progresión gradual",
  "Ohne Schwangerschaft/Stillzeit: wie Aufbaujahre":
    "Sin embarazo ni lactancia: como los años de construcción",
  "Schwangerschaft: ca. +300 kcal ab 2. Trimester, Folsäure, mehr Eisen, kein Alkohol":
    "Embarazo: aprox. +300 kcal desde el 2º trimestre, ácido fólico, más hierro, nada de alcohol",
  "Stillzeit: ca. +500 kcal, mehr Flüssigkeit, Folat/Eisen/DHA weiterführen":
    "Lactancia: aprox. +500 kcal, más líquidos, continúa con folato, hierro y DHA",
  "Kinderwunsch/Schwangerschaft: Folsäure, Jod, DHA — mit Ärztin abstimmen":
    "Búsqueda de embarazo o embarazo: ácido fólico, yodo, DHA — acuérdalo con tu médica",
  "Kreatin & hochdosierte Supplements in Schwangerschaft pausieren":
    "Pausa la creatina y los suplementos en dosis altas durante el embarazo",
  "Stillzeit: Vitamin D3, DHA, Jod fortführen": "Lactancia: continúa con vitamina D3, DHA y yodo",
  "ca. 38–50": "aprox. 38–50",
  "Jetzt intensivieren statt kürzertreten — das schützt Muskeln und Knochen am wirksamsten.":
    "Ahora toca intensificar en vez de bajar el ritmo — así proteges músculo y hueso con más eficacia.",
  "Krafttraining 4x/Woche, Gewichte eher steigern als reduzieren":
    "Entrenamiento de fuerza 4x/semana, sube los pesos en lugar de bajarlos",
  "Fokus auf Grundübungen: Kniebeugen, Kreuzheben, Rudern, Drücken":
    "Céntrate en los básicos: sentadilla, peso muerto, remo, press",
  "Stoßbelastung für Knochendichte beibehalten": "Mantén la carga de impacto para la densidad ósea",
  "Deload-Wochen häufiger einplanen, Regeneration ernster nehmen":
    "Programa semanas de descarga con más frecuencia, toma en serio la recuperación",
  "Protein hoch: 1,8–2,0 g pro kg Körpergewicht": "Proteína alta: 1,8–2,0 g por kg de peso corporal",
  "Fokus auf Nährstoffdichte statt Kalorienreduktion":
    "Prioriza la densidad de nutrientes en lugar de recortar calorías",
  "Kalzium 1200 mg/Tag": "Calcio 1200 mg/día",
  "Ballaststoffe hoch für Blutzuckerstabilität": "Fibra alta para estabilizar la glucosa",
  "Vitamin D3 + K2": "Vitamina D3 + K2",
  "Kreatin, ggf. auf 5 g/Tag": "Creatina, si hace falta hasta 5 g/día",
  "Magnesium gegen Schlafprobleme und PMS-ähnliche Symptome":
    "Magnesio para problemas de sueño y síntomas tipo SPM",
  "Omega-3, B-Vitamin-Komplex bei Stimmungsschwankungen":
    "Omega-3 y complejo de vitaminas B si hay cambios de humor",
  "Menopause & danach": "Menopausia y después",
  "Knochendichte und Herz-Kreislauf werden gleichrangig zur Priorität Nummer eins.":
    "La densidad ósea y la salud cardiovascular pasan a ser la prioridad número uno por igual.",
  "Krafttraining 3–4x/Woche, schwer, große Muskelgruppen":
    "Entrenamiento de fuerza 3–4x/semana, pesado, grandes grupos musculares",
  "Stoßbelastung soweit gelenkgesund vertretbar":
    "Carga de impacto en la medida en que tus articulaciones lo permitan",
  "Cardio hochfahren: 150 Min/Woche moderat + 2x Zone-2 lang":
    "Sube el cardio: 150 min/semana moderado + 2x zona 2 largo",
  "Gleichgewichtstraining aktiv einbauen": "Incluye entrenamiento de equilibrio de forma activa",
  "Protein sehr hoch: 1,8–2,2 g pro kg Körpergewicht":
    "Proteína muy alta: 1,8–2,2 g por kg de peso corporal",
  "Kalzium 1200–1500 mg/Tag": "Calcio 1200–1500 mg/día",
  "Herzgesunde Fette priorisieren (Omega-3, Olivenöl)":
    "Prioriza grasas cardiosaludables (omega-3, aceite de oliva)",
  "Nährstoffdichte pro Kalorie erhöhen, nicht nur weniger essen":
    "Aumenta la densidad de nutrientes por caloría, no solo comas menos",
  "Kalzium, falls Ernährung nicht ausreicht": "Calcio, si la alimentación no basta",
  "Kreatin und Vitamin B12": "Creatina y vitamina B12",
  "Hormonersatztherapie ist ärztliche Entscheidung, kein Supplement — als Thema mit der Gynäkologin ansprechen":
    "La terapia hormonal sustitutiva es una decisión médica, no un suplemento — plantéalo con tu ginecóloga",
  "Follikelphase": "Fase folicular",
  "Lutealphase": "Fase lútea",
  "Leicht bis moderat: Mobility und leichtes Krafttraining":
    "Suave a moderado: movilidad y fuerza ligera",
  "Eisen, Magnesium, entzündungshemmend": "Hierro, magnesio, antiinflamatorio",
  "Gewicht und Sätze heute um ca. 20 % reduzieren — Fokus auf Technik statt Maximalkraft.":
    "Reduce hoy el peso y las series alrededor de un 20 % — céntrate en la técnica, no en la fuerza máxima.",
  "Rotes Fleisch, Linsen, Kichererbsen, Spinat": "Carne roja, lentejas, garbanzos, espinacas",
  "Dazu Vitamin C: Paprika, Zitrone, Orange": "Acompaña con vitamina C: pimiento, limón, naranja",
  "Ingwer- und Kurkumatee": "Infusión de jengibre y cúrcuma",
  "Kürbiskerne, dunkle Schokolade (≥70 %)": "Pipas de calabaza, chocolate negro (≥70 %)",
  "Stark salzige, verarbeitete Lebensmittel": "Alimentos muy salados y procesados",
  "Exzessiv Kaffee": "Café en exceso",
  "Hier die intensivsten Krafteinheiten und PR-Versuche":
    "Aquí van tus sesiones de fuerza más intensas y los intentos de récord",
  "Protein hoch, komplexe Kohlenhydrate": "Proteína alta, carbohidratos complejos",
  "Höchste Belastbarkeit im Zyklus — heute ist der beste Tag für schwere Sätze und mehr Gewicht.":
    "Máxima capacidad del ciclo — hoy es el mejor día para series pesadas y más peso.",
  "Vollkorn, Quinoa, Süßkartoffel": "Integrales, quinoa, boniato",
  "Mageres Protein: Hähnchen, Fisch, Tofu": "Proteína magra: pollo, pescado, tofu",
  "Fermentiertes: Kimchi, Joghurt, Sauerkraut": "Fermentados: kimchi, yogur, chucrut",
  "Höchste Leistungsfähigkeit — HIIT, schwere Sätze": "Máximo rendimiento — HIIT, series pesadas",
  "Antioxidantien, viel Wasser": "Antioxidantes, mucha agua",
  "Spitzenleistung rund um den Eisprung möglich — heute sind PR-Versuche und explosive Übungen gut geeignet.":
    "Rendimiento máximo posible alrededor de la ovulación — hoy van bien los intentos de récord y los ejercicios explosivos.",
  "Beeren, Zitrusfrüchte": "Frutos rojos, cítricos",
  "Grünes Blattgemüse": "Verduras de hoja verde",
  "Nüsse und Kürbiskerne (Zink)": "Frutos secos y pipas de calabaza (zinc)",
  "Volumen runter, Fokus auf Ausdauer und Technik":
    "Baja el volumen, céntrate en resistencia y técnica",
  "Mehr Kalorien (+100–300 kcal), Kalzium, B6 gegen PMS":
    "Más calorías (+100–300 kcal), calcio, B6 contra el SPM",
  "Volumen und Gewicht heute etwas reduzieren — Fokus auf saubere Technik und Ausdauer statt Maximalkraft.":
    "Reduce hoy un poco el volumen y el peso — céntrate en la técnica limpia y la resistencia, no en la fuerza máxima.",
  "Vollkornprodukte, Hülsenfrüchte": "Productos integrales, legumbres",
  "Milchprodukte oder angereicherte Alternativen (Kalzium)":
    "Lácteos o alternativas enriquecidas (calcio)",
  "Bananen (B6, Kalium)": "Plátanos (B6, potasio)",
  "Kürbiskerne, Spinat (Magnesium)": "Pipas de calabaza, espinacas (magnesio)",
  "Zu viel Salz, Alkohol, Koffein — verstärken PMS-Symptome":
    "Demasiada sal, alcohol o cafeína — agravan los síntomas del SPM",
  "Porridge mit Leinsamen und Beeren": "Porridge con semillas de lino y frutos rojos",
  "Linsensalat mit Paprika und Zitronendressing":
    "Ensalada de lentejas con pimiento y aliño de limón",
  "Lachs mit Brokkoli und Kurkuma-Reis": "Salmón con brócoli y arroz a la cúrcuma",
  "Räuchertofu mit Brokkoli und Kurkuma-Reis": "Tofu ahumado con brócoli y arroz a la cúrcuma",
  "Beeren-Joghurt-Bowl mit Kürbiskernen": "Bol de yogur con frutos rojos y pipas de calabaza",
  "Beeren-Pflanzenjoghurt-Bowl mit Kürbiskernen":
    "Bol de yogur vegetal con frutos rojos y pipas de calabaza",
  "Kichererbsen-Spinat-Salat mit Feta und Minze":
    "Ensalada de garbanzos y espinacas con feta y menta",
  "Kichererbsen-Spinat-Salat mit geröstetem Kichererbsen-Crunch und Minze":
    "Ensalada de garbanzos y espinacas con garbanzos crujientes y menta",
  "Gegrillter Lachs mit Sommergemüse": "Salmón a la plancha con verduras de verano",
  "Gegrillter Räuchertofu mit Sommergemüse": "Tofu ahumado a la plancha con verduras de verano",
  "Rührei mit Vollkorntoast und Avocado": "Huevos revueltos con tostada integral y aguacate",
  "Tofu-Rührei mit Vollkorntoast und Avocado": "Tofu revuelto con tostada integral y aguacate",
  "Hähnchen mit Quinoa und buntem Gemüse": "Pollo con quinoa y verduras variadas",
  "Tofu mit Quinoa und buntem Gemüse": "Tofu con quinoa y verduras variadas",
  "Putenschnitzel mit Ofengemüse und Kartoffeln": "Filete de pavo con verduras al horno y patatas",
  "Tofuschnitzel mit Ofengemüse und Kartoffeln": "Filete de tofu con verduras al horno y patatas",
  "Griechischer Joghurt mit Granola und frischen Früchten":
    "Yogur griego con granola y fruta fresca",
  "Pflanzenjoghurt mit Granola und frischen Früchten": "Yogur vegetal con granola y fruta fresca",
  "Quinoa-Bowl mit Hähnchen, Mais und Avocado": "Bol de quinoa con pollo, maíz y aguacate",
  "Quinoa-Bowl mit Tofu, Mais und Avocado": "Bol de quinoa con tofu, maíz y aguacate",
  "Gegrilltes Rinderfilet mit Ofenkartoffeln und grünem Bohnensalat":
    "Solomillo de ternera a la plancha con patatas al horno y ensalada de judías verdes",
  "Gegrilltes Tempeh mit Ofenkartoffeln und grünem Bohnensalat":
    "Tempeh a la plancha con patatas al horno y ensalada de judías verdes",
  "Beeren-Smoothie mit Spinat": "Batido de frutos rojos con espinacas",
  "Großer bunter Salat mit Nüssen und magerem Protein":
    "Ensalada grande y variada con frutos secos y proteína magra",
  "Garnelen-Pfanne mit buntem Gemüse und Reis": "Salteado de gambas con verduras variadas y arroz",
  "Tempeh-Pfanne mit buntem Gemüse und Reis": "Salteado de tempeh con verduras variadas y arroz",
  "Wassermelonen-Minze-Smoothie mit Chiasamen": "Batido de sandía y menta con semillas de chía",
  "Sommersalat mit Garnelen und Avocado": "Ensalada de verano con gambas y aguacate",
  "Sommersalat mit Tempeh und Avocado": "Ensalada de verano con tempeh y aguacate",
  "Gemüse-Halloumi-Spieße mit Couscous": "Brochetas de verduras y halloumi con cuscús",
  "Gemüse-Räuchertofu-Spieße mit Couscous": "Brochetas de verduras y tofu ahumado con cuscús",
  "Overnight Oats mit angereicherter Pflanzenmilch und Banane":
    "Avena remojada con bebida vegetal enriquecida y plátano",
  "Hülsenfrüchte-Bowl mit Gemüse": "Bol de legumbres con verduras",
  "Ofen-Süßkartoffel mit Spinat, Kürbiskernen und Feta":
    "Boniato al horno con espinacas, pipas de calabaza y feta",
  "Ofen-Süßkartoffel mit Spinat, Kürbiskernen und Kichererbsen":
    "Boniato al horno con espinacas, pipas de calabaza y garbanzos",
  "Pfirsich-Joghurt-Müsli": "Muesli de melocotón con yogur",
  "Pfirsich-Pflanzenjoghurt-Müsli": "Muesli de melocotón con yogur vegetal",
  "Linsen-Sommergemüse-Salat mit Feta": "Ensalada de lentejas y verduras de verano con feta",
  "Linsen-Sommergemüse-Salat mit gerösteten Kichererbsen":
    "Ensalada de lentejas y verduras de verano con garbanzos tostados",
  "Ofengemüse mit Kichererbsen und Tahini": "Verduras al horno con garbanzos y tahini",
  "Haferflocken": "Copos de avena",
  "Milch oder Pflanzendrink": "Leche o bebida vegetal",
  "Pflanzendrink": "Bebida vegetal",
  "Gemahlene Leinsamen": "Semillas de lino molidas",
  "Gemischte Beeren (TK)": "Frutos rojos variados (congelados)",
  "Honig (optional)": "Miel (opcional)",
  "Ahornsirup (optional)": "Sirope de arce (opcional)",
  "Gekochte Linsen": "Lentejas cocidas",
  "Rote Paprika": "Pimiento rojo",
  "Zitronensaft": "Zumo de limón",
  "Olivenöl": "Aceite de oliva",
  "Petersilie": "Perejil",
  "Salz": "Sal",
  "Lachsfilet": "Filete de salmón",
  "Räuchertofu": "Tofu ahumado",
  "Brokkoli": "Brócoli",
  "Reis": "Arroz",
  "Kurkuma": "Cúrcuma",
  "Knoblauch": "Ajo",
  "Joghurt": "Yogur",
  "Pflanzenjoghurt": "Yogur vegetal",
  "Frische gemischte Beeren": "Frutos rojos frescos variados",
  "Kürbiskerne": "Pipas de calabaza",
  "Kichererbsen": "Garbanzos",
  "Feta": "Feta",
  "Geröstete Kichererbsen (extra)": "Garbanzos tostados (extra)",
  "Babyspinat": "Espinacas baby",
  "Gurke": "Pepino",
  "Minze": "Menta",
  "Olivenöl und Zitrone": "Aceite de oliva y limón",
  "Zucchini, Aubergine, Paprika (gegrillt)": "Calabacín, berenjena, pimiento (a la plancha)",
  "Zitrone": "Limón",
  "Eier": "Huevos",
  "Seidentofu (zerdrückt)": "Tofu sedoso (desmenuzado)",
  "Vollkornbrot": "Pan integral",
  "Avocado": "Aguacate",
  "Pfeffer": "Pimienta",
  "Hähnchenbrust": "Pechuga de pollo",
  "Tofu": "Tofu",
  "Quinoa": "Quinoa",
  "Paprika": "Pimiento",
  "Zucchini": "Calabacín",
  "Gewürze": "Especias",
  "Putenschnitzel": "Filete de pavo",
  "Tofuschnitzel": "Filete de tofu",
  "Kartoffeln": "Patatas",
  "Gemischtes Ofengemüse (Paprika, Zucchini, rote Zwiebel)":
    "Verduras variadas al horno (pimiento, calabacín, cebolla roja)",
  "Kräuter": "Hierbas",
  "Griechischer Joghurt": "Yogur griego",
  "Granola": "Granola",
  "Gemischte frische Früchte": "Fruta fresca variada",
  "Mais": "Maíz",
  "Kirschtomaten": "Tomates cherry",
  "Limettendressing": "Aliño de lima",
  "Rinderfilet": "Solomillo de ternera",
  "Tempeh": "Tempeh",
  "Grüne Bohnen": "Judías verdes",
  "Banane": "Plátano",
  "Blattsalat": "Hojas de ensalada",
  "Hähnchen oder Tofu": "Pollo o tofu",
  "Gemischte Nüsse": "Frutos secos variados",
  "Olivenöl-Balsamico-Dressing": "Aliño de aceite de oliva y balsámico",
  "Garnelen": "Gambas",
  "Brokkoli, Paprika, Karotten": "Brócoli, pimiento, zanahoria",
  "Sojasauce": "Salsa de soja",
  "Sesamöl": "Aceite de sésamo",
  "Ingwer": "Jengibre",
  "Wassermelone": "Sandía",
  "Chiasamen": "Semillas de chía",
  "Limette": "Lima",
  "Olivenöl-Zitronen-Dressing": "Aliño de aceite de oliva y limón",
  "Halloumi": "Halloumi",
  "Gemischtes Gemüse für Spieße (Paprika, Zucchini, Zwiebel)":
    "Verduras variadas para brochetas (pimiento, calabacín, cebolla)",
  "Couscous": "Cuscús",
  "Angereicherte Pflanzenmilch": "Bebida vegetal enriquecida",
  "Gemischte Hülsenfrüchte": "Legumbres variadas",
  "Süßkartoffel": "Boniato",
  "Spinat": "Espinacas",
  "Tahini-Dressing": "Aliño de tahini",
  "Geröstete Kichererbsen": "Garbanzos tostados",
  "Müsli": "Muesli",
  "Pfirsich": "Melocotón",
  "Zucchini und Paprika": "Calabacín y pimiento",
  "Süßkartoffel, Zucchini, Paprika": "Boniato, calabacín, pimiento",
  "Haferflocken mit Milch aufkochen und 5 Min. köcheln lassen":
    "Lleva la avena a ebullición con la leche y cuece 5 min a fuego lento",
  "Leinsamen unterrühren": "Incorpora las semillas de lino",
  "Mit Beeren toppen": "Cubre con los frutos rojos",
  "Linsen abtropfen lassen": "Escurre las lentejas",
  "Paprika würfeln": "Corta el pimiento en dados",
  "Alles mischen und mit Zitronen-Öl-Dressing anmachen": "Mézclalo todo y aliña con limón y aceite",
  "Reis mit Kurkuma kochen": "Cuece el arroz con cúrcuma",
  "Lachs bzw. Tofu in der Pfanne braten": "Marca el salmón o el tofu en la sartén",
  "Brokkoli dämpfen": "Cuece el brócoli al vapor",
  "Alles anrichten": "Emplátalo todo",
  "Joghurt in eine Schale geben": "Pon el yogur en un bol",
  "Mit Beeren und Kürbiskernen toppen": "Cubre con frutos rojos y pipas de calabaza",
  "Kichererbsen abtropfen lassen": "Escurre los garbanzos",
  "Mit Spinat, Gurke und Minze mischen": "Mezcla con espinacas, pepino y menta",
  "Mit Feta toppen, mit Öl und Zitrone abschmecken": "Cubre con feta y aliña con aceite y limón",
  "Gemüse in Scheiben schneiden, mit Öl bestreichen":
    "Corta las verduras en rodajas y pincélalas con aceite",
  "Lachs bzw. Tofu und Gemüse grillen": "Asa el salmón o el tofu junto con las verduras",
  "Mit Zitrone beträufeln": "Rocía con limón",
  "Eier bzw. Seidentofu mit etwas Kurkuma verrühren und in der Pfanne stocken lassen":
    "Bate los huevos o el tofu sedoso con un poco de cúrcuma y cuájalos en la sartén",
  "Toast rösten": "Tuesta el pan",
  "Mit Avocado belegen": "Cubre con aguacate",
  "Quinoa kochen": "Cuece la quinoa",
  "Hähnchen bzw. Tofu und Gemüse anbraten": "Saltea el pollo o el tofu con las verduras",
  "Alles kombinieren": "Combínalo todo",
  "Ofen auf 200 °C vorheizen": "Precalienta el horno a 200 °C",
  "Kartoffeln und Gemüse mit Öl vermengen, 25 Min. rösten":
    "Mezcla las patatas y las verduras con aceite y asa 25 min",
  "Schnitzel bzw. Tofu separat anbraten": "Marca el filete o el tofu por separado",
  "Zusammen servieren": "Sirve todo junto",
  "Mit Granola und Früchten toppen": "Cubre con granola y fruta",
  "Quinoa kochen und abkühlen lassen": "Cuece la quinoa y déjala enfriar",
  "Hähnchen bzw. Tofu anbraten": "Saltea el pollo o el tofu",
  "Alles mit Mais, Tomaten und Avocado in einer Bowl anrichten":
    "Monta el bol con el maíz, los tomates y el aguacate",
  "Kartoffeln im Ofen rösten": "Asa las patatas en el horno",
  "Bohnen blanchieren": "Escalda las judías",
  "Filet bzw. Tempeh grillen": "Asa el solomillo o el tempeh a la plancha",
  "Alle Zutaten im Mixer pürieren": "Tritura todos los ingredientes en la batidora",
  "Zutaten waschen und schneiden": "Lava y corta los ingredientes",
  "Mit Protein und Dressing kombinieren": "Combina con la proteína y el aliño",
  "Reis kochen": "Cuece el arroz",
  "Gemüse in Sesamöl anbraten": "Saltea las verduras en aceite de sésamo",
  "Garnelen bzw. Tempeh dazugeben und kurz mitbraten":
    "Añade las gambas o el tempeh y saltea brevemente",
  "Mit Sojasauce und Ingwer abschmecken, mit Reis servieren":
    "Sazona con salsa de soja y jengibre y sirve con el arroz",
  "Chiasamen unterrühren und kurz quellen lassen":
    "Incorpora las semillas de chía y deja reposar un momento",
  "Garnelen bzw. Tempeh anbraten": "Saltea las gambas o el tempeh",
  "Salat, Gemüse und Avocado anrichten": "Monta la ensalada con las verduras y el aguacate",
  "Mit Dressing beträufeln": "Rocía con el aliño",
  "Gemüse und Halloumi bzw. Tofu auf Spieße stecken":
    "Ensarta las verduras y el halloumi o el tofu en las brochetas",
  "Auf dem Grill oder in der Pfanne braten": "Ásalas a la parrilla o en la sartén",
  "Mit Couscous servieren": "Sirve con cuscús",
  "Alle Zutaten mischen": "Mezcla todos los ingredientes",
  "Über Nacht im Kühlschrank quellen lassen": "Deja reposar toda la noche en la nevera",
  "Süßkartoffel rösten": "Asa el boniato",
  "Mit Hülsenfrüchten und Spinat anrichten": "Sirve con las legumbres y las espinacas",
  "Mit Tahini beträufeln": "Rocía con tahini",
  "Süßkartoffel im Ofen bei 200 °C ca. 35 Min. backen": "Hornea el boniato a 200 °C unos 35 min",
  "Spinat andünsten": "Rehoga las espinacas",
  "Süßkartoffel aufschneiden und mit Spinat, Kürbiskernen und Feta bzw. Kichererbsen füllen":
    "Abre el boniato y rellénalo con espinacas, pipas de calabaza y feta o garbanzos",
  "Pfirsich klein schneiden": "Corta el melocotón en trozos pequeños",
  "Mit Joghurt und Müsli mischen": "Mezcla con el yogur y el muesli",
  "Zucchini und Paprika kurz anbraten oder roh würfeln":
    "Saltea brevemente el calabacín y el pimiento o córtalos crudos en dados",
  "Mit Linsen mischen": "Mezcla con las lentejas",
  "Mit Feta bzw. Kichererbsen toppen": "Cubre con feta o garbanzos",
  "Gemüse im Ofen bei 200 °C ca. 25 Min. rösten":
    "Asa las verduras en el horno a 200 °C unos 25 min",
  "Mit Kichererbsen mischen": "Mezcla con los garbanzos",
  "Mit Tahini und Kürbiskernen toppen": "Cubre con tahini y pipas de calabaza",
  "Krafttraining Unterkörper (schwer)": "Fuerza de tren inferior (pesado)",
  "Kniebeuge": "Sentadilla",
  "Rumänisches Kreuzheben": "Peso muerto rumano",
  "Ausfallschritte": "Zancadas",
  "Hüftheben (Glute Bridge)": "Elevación de cadera (puente de glúteo)",
  "Wadenheben": "Elevación de talones",
  "Zone-2-Cardio": "Cardio zona 2",
  "Zügiges Gehen, Rad oder Schwimmen": "Caminar rápido, bici o natación",
  "Cool-down / lockeres Auslaufen": "Vuelta a la calma / trote suave",
  "Krafttraining Oberkörper + Rumpf": "Fuerza de tren superior y core",
  "Bankdrücken oder Liegestütz": "Press de banca o flexiones",
  "Rudern vorgebeugt": "Remo inclinado",
  "Schulterdrücken": "Press de hombros",
  "Bizepscurls": "Curl de bíceps",
  "Plank": "Plancha",
  "Mobility & aktive Erholung": "Movilidad y recuperación activa",
  "Katze-Kuh": "Gato-vaca",
  "Hüftöffner": "Apertura de cadera",
  "Schulterkreisen & Dehnung": "Círculos de hombros y estiramiento",
  "Ruhiger Spaziergang": "Paseo tranquilo",
  "Krafttraining Ganzkörper": "Fuerza de cuerpo completo",
  "Kreuzheben": "Peso muerto",
  "Klimmzüge oder Latzug": "Dominadas o jalón al pecho",
  "Überkopfdrücken": "Press por encima de la cabeza",
  "HIIT oder lange, lockere Bewegung": "HIIT o movimiento largo y suave",
  "Seilspringen": "Comba",
  "Kettlebell Swings": "Swings con kettlebell",
  "Burpees": "Burpees",
  "Sprints (Rad oder Laufen)": "Sprints (bici o carrera)",
  "Ruhetag": "Día de descanso",
  "Kein Training — optional leichter Spaziergang": "Sin entrenamiento — opcional, un paseo suave",
  "8 Wdh.": "8 reps",
  "10 Wdh.": "10 reps",
  "10 pro Seite": "10 por lado",
  "12 Wdh.": "12 reps",
  "15 Wdh.": "15 reps",
  "30-45 Min.": "30-45 min",
  "5 Min.": "5 min",
  "45 Sek.": "45 s",
  "30 Sek. pro Seite": "30 s por lado",
  "20 Min.": "20 min",
  "6 Wdh.": "6 reps",
  "1 Min.": "1 min",
  "20 Sek.": "20 s",
  "frei": "libre",
  "Linsen, Kichererbsen, Tofu": "Lentejas, garbanzos, tofu",
  "Tofu, Eier, Hülsenfrüchte": "Tofu, huevos, legumbres",
  "Tofu, Hülsenfrüchte, Seitan": "Tofu, legumbres, seitán",
  "Kimchi, Pflanzenjoghurt, Sauerkraut": "Kimchi, yogur vegetal, chucrut",
  "Frühstück": "Desayuno",
  "Mittag": "Comida",
  "Abendessen": "Cena",
  "Alles": "Todo",
  "Vegetarisch": "Vegetariana",
  "Vegan": "Vegana",
  "Fleisch, Fisch, alles dabei": "Carne, pescado, de todo",
  "Kein Fleisch, kein Fisch": "Sin carne, sin pescado",
  "Rein pflanzlich": "Cien por cien vegetal",
  "Untergewicht": "Bajo peso",
  "Normalgewicht": "Peso normal",
  "Übergewicht": "Sobrepeso",
  "Adipositas": "Obesidad",
  "Sommer": "Verano",
  "Winter": "Invierno",
  "Heute": "Hoy",
  "Kalender": "Calendario",
  "Sport": "Deporte",
  "Ernährung": "Nutrición",
  "Zyklus": "Ciclo",
  "Willkommen bei": "Te damos la bienvenida a",
  "Sport, Ernährung und Energie abgestimmt auf deine Lebensphase und deinen Zyklus.":
    "Deporte, nutrición y energía adaptados a tu etapa vital y a tu ciclo.",
  "Wird geöffnet …": "Abriendo …",
  "Mit Google anmelden": "Iniciar sesión con Google",
  "Mit Google registriert? Melde dich einmalig auf rhythmus.app an, lade dort in den Einstellungen eine Sicherung herunter und spiele sie hier über „Sicherung einspielen“ ein.":
    "¿Te registraste con Google? Inicia sesión una vez en rhythmus.app, descarga allí una copia de seguridad en los ajustes y restáurala aquí con “Restaurar copia de seguridad”.",
  "Deine Daten sind privat und nur für dich sichtbar.":
    "Tus datos son privados y solo tú puedes verlos.",
  "Unverkäufliches Liebhaberprojekt, komplett kostenfrei.":
    "Proyecto personal sin ánimo de lucro, totalmente gratuito.",
  "Dein Zyklus, verstanden": "Tu ciclo, entendido",
  "Erkenne auf einen Blick deine aktuelle Phase — und was sie für Energie, Körper und Stimmung bedeutet.":
    "Reconoce de un vistazo en qué fase estás — y qué significa para tu energía, tu cuerpo y tu ánimo.",
  "Periode selbst eintragen": "Registra tú misma la regla",
  "Zykluslänge und Phasen berechnen sich automatisch aus deinen eigenen Periodendaten — wie in Flo oder Clue.":
    "La duración del ciclo y las fases se calculan solas a partir de tus propios registros — como en Flo o Clue.",
  "Training nach Phase": "Entrenamiento según la fase",
  "Trainingspläne mit Satz-für-Satz-Log, die sich automatisch an deine Zyklusphase anpassen — schwer, wenn du kannst, sanft, wenn nötig.":
    "Planes de entrenamiento con registro serie a serie que se adaptan solos a tu fase del ciclo — duro cuando puedes, suave cuando toca.",
  "Ernährung, die passt": "Nutrición que encaja",
  "Rezepte und Einkaufslisten abgestimmt auf deine Ernährungsform und die aktuelle Phase — inklusive eigener Wunschgerichte.":
    "Recetas y listas de la compra adaptadas a tu tipo de alimentación y a la fase actual — incluidos tus platos favoritos.",
  "Energie im Blick": "Energía a la vista",
  "Täglicher Check-in zeigt dir, wie sich deine Energie über den Zyklus hinweg verändert.":
    "El registro diario te muestra cómo cambia tu energía a lo largo del ciclo.",
  "Supplemente & App fürs Handy": "Suplementos y app en el móvil",
  "Blueprint-inspirierter Supplement-Stack je Zyklusphase, plus Installation als App auf deinem Homescreen.":
    "Pauta de suplementos inspirada en Blueprint para cada fase del ciclo, además de instalación como app en tu pantalla de inicio.",
  "Die vier Zyklusphasen": "Las cuatro fases del ciclo",
  "Jede Phase bringt andere Bedürfnisse mit — Rhythmus passt Training und Ernährung automatisch an.":
    "Cada fase trae necesidades distintas — Rhythmus adapta el entrenamiento y la nutrición automáticamente.",
  "Sport, Ernährung & Energie auf deinen Zyklus abgestimmt":
    "Deporte, nutrición y energía adaptados a tu ciclo",
  "Rhythmus begleitet dich durch alle Phasen deines Zyklus mit personalisierten Empfehlungen für Training, Ernährung und Wohlbefinden.":
    "Rhythmus te acompaña por todas las fases de tu ciclo con recomendaciones personalizadas de entrenamiento, nutrición y bienestar.",
  "Dein Zyklus. Dein Rhythmus.": "Tu ciclo. Tu ritmo.",
  "Warum Rhythmus?": "¿Por qué Rhythmus?",
  "Zyklus-synchrones Training": "Entrenamiento sincronizado con el ciclo",
  "Trainiere effektiver mit Empfehlungen, die zu deinem Zyklus passen.":
    "Entrena de forma más eficaz con recomendaciones que encajan con tu ciclo.",
  "Personalisierte Ernährung": "Nutrición personalizada",
  "Nährstoffe & Mahlzeiten abgestimmt auf deine Hormonphasen.":
    "Nutrientes y comidas adaptados a tus fases hormonales.",
  "Bessere Energie & Balance": "Más energía y equilibrio",
  "Verstehe deine Energiemuster und schaffe nachhaltige Balance.":
    "Entiende tus patrones de energía y construye un equilibrio duradero.",
  "Wissenschaftlich fundiert": "Con base científica",
  "Basierend auf Hormonwissenschaft und Periodenkunde.":
    "Basado en el conocimiento hormonal y del ciclo menstrual.",
  "Bereit für deinen Rhythmus?": "¿Lista para tu ritmo?",
  "Entdecke, wie dein Zyklus deine Energie, Leistung und Wohlbefinden beeinflusst.":
    "Descubre cómo influye tu ciclo en tu energía, tu rendimiento y tu bienestar.",
  "App entdecken": "Descubrir la app",
  "Ich habe die Datenschutzerklärung gelesen und willige ausdrücklich in die Verarbeitung meiner Gesundheits- und Zyklusdaten ein.":
    "He leído la política de privacidad y consiento expresamente el tratamiento de mis datos de salud y de ciclo.",
  "Bitte bestätige oben die Einwilligung, um dich zu registrieren.":
    "Confirma arriba tu consentimiento para poder registrarte.",
  "Wie dürfen wir dich nennen?": "¿Cómo quieres que te llamemos?",
  "Vorname": "Nombre",
  "In welcher Lebensphase bist du gerade?": "¿En qué etapa vital estás ahora mismo?",
  "Das bestimmt Trainings- und Ernährungsschwerpunkte.":
    "Esto define los focos de entrenamiento y nutrición.",
  "Ein Detail zu deinem Zyklus": "Un detalle sobre tu ciclo",
  "Damit wir wissen, in welcher Zyklusphase du heute bist. Du kannst das jederzeit ändern.":
    "Así sabemos en qué fase del ciclo estás hoy. Puedes cambiarlo cuando quieras.",
  "Letzter Periodenbeginn": "Inicio de la última regla",
  "Durchschnittliche Zykluslänge:": "Duración media del ciclo:",
  "Tage": "días",
  "Periode beginnt heute": "La regla empieza hoy",
  "Periode heute beendet": "La regla ha terminado hoy",
  "deiner Periode": "de tu regla",
  "Letzten Eintrag rückgängig machen": "Deshacer el último registro",
  "Startwert, bis du deine Periode über \"Periode beginnt heute\" auf der Startseite einträgst — danach berechnet Rhythmus Zykluslänge und Periodendauer automatisch aus deiner Historie.":
    "Valor inicial hasta que registres tu regla con “La regla empieza hoy” en la pantalla de inicio — a partir de ahí Rhythmus calcula sola la duración del ciclo y de la regla a partir de tu historial.",
  "Aus deiner Historie berechnet": "Calculado a partir de tu historial",
  "Tage Zyklus": "días de ciclo",
  "Tage Periode": "días de regla",
  "überschreibt die Werte oben automatisch.": "sobrescribe automáticamente los valores de arriba.",
  "In der Perimenopause wird der Zyklus oft unregelmäßig — nutze einen groben Schätzwert, du kannst das Datum jederzeit korrigieren.":
    "En la perimenopausia el ciclo suele volverse irregular — usa una estimación aproximada, siempre puedes corregir la fecha.",
  "Ein paar Körperdaten": "Algunos datos corporales",
  "Damit Portionsgrößen und Nährstoffziele zu dir passen, nicht zu einer Durchschnittsperson.":
    "Para que las porciones y los objetivos de nutrientes encajen contigo y no con una persona media.",
  "Gewicht (kg)": "Peso (kg)",
  "Größe (cm)": "Altura (cm)",
  "Alter": "Edad",
  "Zielgewicht (kg)": "Peso objetivo (kg)",
  "Kein Zielgewicht im Kopf? Einfach dasselbe wie dein aktuelles Gewicht eintragen.":
    "¿No tienes un peso objetivo en mente? Pon simplemente el mismo que tu peso actual.",
  "Wie ernährst du dich?": "¿Cómo te alimentas?",
  "Rezepte und Einkaufslisten passen sich automatisch an. Du kannst das jederzeit in den Einstellungen ändern.":
    "Las recetas y las listas de la compra se adaptan solas. Puedes cambiarlo cuando quieras en los ajustes.",
  "Alles bereit": "Todo listo",
  "Dein Plan für heute ist da.": "Tu plan de hoy está aquí.",
  "Los geht's": "Empezamos",
  "← Zurück": "← Atrás",
  "Weiter": "Siguiente",
  "Einstellungen": "Ajustes",
  "Rhythmus weiterempfehlen": "Recomendar Rhythmus",
  "Link kopiert ✓": "Enlace copiado ✓",
  "Abmelden": "Cerrar sesión",
  "Hallo": "Hola",
  "Heutiges Training": "Entrenamiento de hoy",
  "Ernährung heute": "Nutrición de hoy",
  "Rezepte & Einkaufsliste ansehen →": "Ver recetas y lista de la compra →",
  "Wie ist deine Energie heute?": "¿Cómo está hoy tu energía?",
  "Niedrig": "Baja",
  "Geht so": "Regular",
  "Gut": "Bien",
  "Deine Energie war die letzten 3 Tage niedrig.": "Tu energía ha estado baja los últimos 3 días.",
  "Erwäge, deine Trainingsintensität für ein paar Tage zu reduzieren.":
    "Plantéate reducir la intensidad del entrenamiento durante unos días.",
  "Trainingsintensität anpassen →": "Ajustar la intensidad →",
  "Energie-Verlauf": "Evolución de la energía",
  "Wochenübersicht": "Resumen semanal",
  "Woche": "Semana",
  "Einkauf": "Compra",
  "Tagesziel": "Objetivo diario",
  "kcal": "kcal",
  "Zutaten für deine heutigen Empfehlungen, automatisch zusammengestellt.":
    "Ingredientes de tus recomendaciones de hoy, reunidos automáticamente.",
  "Heute einnehmen": "Tomar hoy",
  "Für deine aktuelle Phase ist kein Produkt aus dem Sortiment getaggt.":
    "No hay ningún producto del catálogo marcado para tu fase actual.",
  "Als genommen markieren": "Marcar como tomado",
  "+ Eigenes Supplement": "+ Suplemento propio",
  "Anpassen": "Ajustar",
  "geplant": "previsto",
  "Heutiges Workout": "Entrenamiento de hoy",
  "Alle Wochentage": "Todos los días de la semana",
  "Deine Mahlzeiten heute": "Tus comidas de hoy",
  "Ohne Namen": "Sin nombre",
  "Hilfe & FAQ": "Ayuda y preguntas frecuentes",
  "Mitglied seit": "Miembro desde",
  "Vorheriger Monat": "Mes anterior",
  "Nächster Monat": "Mes siguiente",
  "Training ·": "Entrenamiento ·",
  "Ernährung an diesem Tag": "Nutrición de ese día",
  "Rezepte & Einkaufsliste für diesen Tag ansehen →":
    "Ver recetas y lista de la compra de ese día →",
  "Periode bearbeiten": "Editar la regla",
  "+ Periode nachtragen": "+ Añadir regla",
  "Vergangene oder laufende Periodentage nachtragen oder korrigieren.":
    "Añade o corrige días de regla pasados o en curso.",
  "Start": "Inicio",
  "Ende (optional)": "Fin (opcional)",
  "Noch keine Periode eingetragen.": "Todavía no has registrado ninguna regla.",
  "läuft noch": "en curso",
  "Bearbeiten": "Editar",
  "Löschen": "Eliminar",
  "Jeder Wochentag hat sein eigenes Training, angepasst an":
    "Cada día de la semana tiene su propio entrenamiento, adaptado a",
  "und deine Zyklusphase.": "y a tu fase del ciclo.",
  "Dein Trainingsfokus in": "Tu foco de entrenamiento en",
  "Wochenplan": "Plan semanal",
  "Herunterladen": "Descargar",
  "Intensität an die Zyklusphase anpassen — siehe Hinweis oben.":
    "Adapta la intensidad a la fase del ciclo — mira el aviso de arriba.",
  "ändern": "cambiar",
  "Abgestimmt auf": "Adaptado a",
  "deine Zyklusphase und deine Körperdaten.": "tu fase del ciclo y tus datos corporales.",
  "Deine Tagesziele": "Tus objetivos diarios",
  "kcal/Tag": "kcal/día",
  "Protein/Tag": "proteína/día",
  "Grobe Schätzung auf Basis deiner Angaben — kein medizinischer Rat. Rezeptmengen unten sind bereits darauf skaliert.":
    "Estimación aproximada a partir de tus datos — no es consejo médico. Las cantidades de las recetas de abajo ya están ajustadas a ella.",
  "Heute ·": "Hoy ·",
  "Heute eher meiden:": "Hoy mejor evitar:",
  "Rezepte mit Zutaten & Einkaufsliste ansehen →":
    "Ver recetas con ingredientes y lista de la compra →",
  "Beispieltag heute": "Día de ejemplo de hoy",
  "Frühstück, Mittag und Abendessen zusammen decken dein Kalorienziel von":
    "El desayuno, la comida y la cena cubren juntos tu objetivo de",
  "kcal. Die Rezepte wechseln automatisch je nach Jahreszeit.":
    "kcal. Las recetas cambian solas según la estación.",
  "Grundsätze für": "Principios para",
  "Supplemente": "Suplementos",
  "Vor der Einnahme mit Ärztin oder Arzt absprechen, idealerweise nach Blutbild.":
    "Consulta con tu médica o médico antes de tomarlos, idealmente tras una analítica.",
  "Blueprint-inspirierter Supplement-Stack ansehen →":
    "Ver la pauta de suplementos inspirada en Blueprint →",
  "← Ernährung": "← Nutrición",
  "Eigener Bereich, getrennt von den allgemeinen Lebensphasen-Empfehlungen — konkrete Produkte mit Dosierung und Wirkstoffen.":
    "Un apartado propio, separado de las recomendaciones generales por etapa vital — productos concretos con dosis y principios activos.",
  "Empfehlung": "Recomendación",
  "Diese Auswahl orientiert sich am Blueprint-Protokoll von Bryan Johnson — dem Grundgedanken von Rhythmus seit Projektstart — und überträgt dessen Ansatz einer optimierten, auf Langlebigkeit ausgerichteten Supplement-Aufnahme auf diese App. Keine medizinische Vorgabe, sondern eine Empfehlung als Ausgangspunkt für dein eigenes Protokoll.":
    "Esta selección se orienta en el protocolo Blueprint de Bryan Johnson — la idea de fondo de Rhythmus desde el inicio del proyecto — y traslada a esta app su enfoque de una suplementación optimizada y orientada a la longevidad. No es una indicación médica, sino una recomendación como punto de partida para tu propio protocolo.",
  "Es besteht keine Werbepartnerschaft mit sunday.de. Das Sortiment passt lediglich ideal zum Protokoll, und die Empfehlung beruht auf eigener Nutzungserfahrung.":
    "No existe ninguna colaboración publicitaria con sunday.de. Su catálogo simplemente encaja bien con el protocolo, y la recomendación se basa en la experiencia propia de uso.",
  "Herstellerangaben, Stand": "Datos del fabricante, a fecha de",
  "Keine unabhängige Laboranalyse. Bitte vor Einnahme gegen die aktuelle Produktseite bzw. das Etikett prüfen und Rücksprache mit Ärztin oder Arzt halten.":
    "Sin análisis de laboratorio independiente. Antes de tomarlos, compruébalo con la página actual del producto o la etiqueta y consulta con tu médica o médico.",
  "Produkte": "Productos",
  "/ Tag": "/ día",
  "Nicht geeignet bei:": "No adecuado en caso de:",
  "Hinweis:": "Aviso:",
  "Produktseite ansehen ↗": "Ver la página del producto ↗",
  "Zyklusrelevanz": "Relevancia para el ciclo",
  "Aus dem Fitnessplan-Projekt: welcher Nährstofffokus in welcher Zyklusphase im Vordergrund steht, und wo das aktuelle Sortiment das schon abdeckt.":
    "Del proyecto del plan de fitness: qué foco de nutrientes destaca en cada fase del ciclo y dónde lo cubre ya el catálogo actual.",
  "Protein hoch, komplexe Kohlenhydrate, Fermentiertes für die Darmflora":
    "Proteína alta, carbohidratos complejos, fermentados para la flora intestinal",
  "Antioxidantien, Zink": "Antioxidantes, zinc",
  "Kalzium, Vitamin B6 gegen PMS, Magnesium": "Calcio, vitamina B6 contra el SPM, magnesio",
  "Eisen und Magnesium sind jetzt über den Cycle Complex Botanicals abgedeckt — ein separates Eisenpräparat lohnt sich trotzdem erst nach einem Blutbild.":
    "El hierro y el magnesio ya están cubiertos por Cycle Complex Botanicals — aun así, un preparado de hierro aparte solo tiene sentido tras una analítica.",
  "Kein spezifisches Supplement nötig — der Fokus liegt hier auf Ernährung, nicht auf Nahrungsergänzung.":
    "No hace falta ningún suplemento específico — aquí el foco está en la alimentación, no en la suplementación.",
  "Zink ist über den Cycle Complex Botanicals im Sortiment enthalten (Fokus Menstruation/Luteal) — ein eigenständiges Ovulations-Produkt gibt es dafür nicht.":
    "El zinc está incluido en el catálogo a través de Cycle Complex Botanicals (foco en menstruación y fase lútea) — no hay un producto propio para la ovulación.",
  "Vitamin B6 und Magnesium sind jetzt über den Cycle Complex Botanicals abgedeckt, ergänzt um Melatonin Pflanzlich für die in dieser Phase häufigen Schlafstörungen. Kalzium bleibt im aktuellen Sortiment eine Lücke.":
    "La vitamina B6 y el magnesio ya están cubiertos por Cycle Complex Botanicals, complementados con Melatonina Vegetal para los problemas de sueño frecuentes en esta fase. El calcio sigue siendo un hueco en el catálogo actual.",
  "Long-Vty All in One Komplex": "Long-Vty All in One Komplex",
  "Vitamin K2 MK7 Tropfen 100µg": "Vitamina K2 MK7 gotas 100 µg",
  "Lycopin-Kapseln (LycoBeads 20 %)": "Cápsulas de licopeno (LycoBeads 20 %)",
  "Astaxanthin BioAstin 8 mg": "Astaxantina BioAstin 8 mg",
  "Lutein + Zeaxanthin": "Luteína + zeaxantina",
  "Glutathion (S-Acetyl) 100 mg": "Glutatión (S-acetil) 100 mg",
  "Curcuma 23000 Forte": "Curcuma 23000 Forte",
  "Ingwer-Extrakt, fermentiert": "Extracto de jengibre fermentado",
  "Allicin Knoblauchextrakt": "Extracto de ajo con alicina",
  "Omega-3 EPA/DHA Algenöl": "Omega-3 EPA/DHA aceite de algas",
  "Cycle Complex Botanicals": "Cycle Complex Botanicals",
  "Melatonin Pflanzlich 1mg": "Melatonina vegetal 1 mg",
  "Kollagen Pulver SunGlow Pure": "Colágeno en polvo SunGlow Pure",
  "3 Kapseln": "3 cápsulas",
  "1 Tropfen": "1 gota",
  "1 Kapsel": "1 cápsula",
  "2 Kapseln (im Plan)": "2 cápsulas (en el plan)",
  "10 g (ca. 1 gehäufter EL)": "10 g (aprox. 1 cda colmada)",
  "Herstellerempfehlung — 1 Kapsel": "Recomendación del fabricante — 1 cápsula",
  "Rhythmus-Plan — 2 Kapseln": "Plan de Rhythmus — 2 cápsulas",
  "Vitamin D3": "Vitamina D3",
  "Vitamin K2 (MK7)": "Vitamina K2 (MK7)",
  "Nicotinamid-Ribosidchlorid (NR)": "Cloruro de ribósido de nicotinamida (NR)",
  "Niacin": "Niacina",
  "Selen": "Selenio",
  "CAAKG": "CAAKG",
  "Quercetin": "Quercetina",
  "Coenzym Q10 (Ubiquinol)": "Coenzima Q10 (ubiquinol)",
  "Trans-Resveratrol": "Trans-resveratrol",
  "Fisetin": "Fisetina",
  "Pterostilben": "Pterostilbeno",
  "PQQ": "PQQ",
  "Spermidin": "Espermidina",
  "Lycopin": "Licopeno",
  "Açaí-Pulver": "Açaí en polvo",
  "Astaxanthin": "Astaxantina",
  "Lutein": "Luteína",
  "Zeaxanthin": "Zeaxantina",
  "S-Acetyl-Glutathion": "S-acetil-glutatión",
  "Curcuminoide": "Curcuminoides",
  "Curcuma-Extrakt": "Extracto de cúrcuma",
  "Curcuma-Pulver": "Cúrcuma en polvo",
  "Piperin": "Piperina",
  "enthalten": "incluido",
  "Fermentiertes Ingwerpulver": "Jengibre fermentado en polvo",
  "Knoblauchextrakt": "Extracto de ajo",
  "Allicin": "Alicina",
  "Algenöl": "Aceite de algas",
  "EPA": "EPA",
  "DHA": "DHA",
  "Vitamin B6 (als P-5-P)": "Vitamina B6 (como P-5-P)",
  "Eisen (als Eisenbisglycinat)": "Hierro (como bisglicinato de hierro)",
  "Magnesium (als Magnesiummalat)": "Magnesio (como malato de magnesio)",
  "Zink (als Zinkpicolinat)": "Zinc (como picolinato de zinc)",
  "Safranextrakt": "Extracto de azafrán",
  "Frauenmantelextrakt": "Extracto de alquimila",
  "Mönchspfefferextrakt": "Extracto de sauzgatillo",
  "Melatonin (aus Johanniskraut-Extrakt)": "Melatonina (de extracto de hipérico)",
  "Kollagenhydrolysat (Typ I & III, 2000 Da)": "Colágeno hidrolizado (tipo I y III, 2000 Da)",
  "Schwangerschaft, Stillzeit, unter 18 Jahren. Medikamenteneinnahme nur unter ärztlicher Aufsicht.":
    "Embarazo, lactancia, menores de 18 años. Si tomas medicación, solo bajo supervisión médica.",
  "In Kombination mit Long-Vty-Komplex ergibt sich eine K2-Gesamtzufuhr von ca. 125 µg/Tag.":
    "Combinado con el complejo Long-Vty resulta una ingesta total de K2 de aprox. 125 µg/día.",
  "Säuglinge, Kinder/Jugendliche unter 14 Jahren. Nicht mit weiteren Astaxanthinester-Präparaten am selben Tag kombinieren.":
    "Lactantes, niñas, niños y adolescentes menores de 14 años. No combinar el mismo día con otros preparados de ésteres de astaxantina.",
  "Kinder unter 7 Jahren.": "Menores de 7 años.",
  "Piperin ist ein CYP3A4-Hemmer und kann den Medikamenten-Metabolismus beeinflussen.":
    "La piperina inhibe el CYP3A4 y puede alterar el metabolismo de los medicamentos.",
  "Fermentiert mit Koji-Pilz (Aspergillus oryzae) — kein Speise-/Vitalpilz, erscheint nicht als Zutat im Endprodukt.":
    "Fermentado con hongo koji (Aspergillus oryzae) — no es un hongo comestible ni medicinal y no aparece como ingrediente en el producto final.",
  "Kann die Blutgerinnung beeinflussen — Vorsicht bei Blutverdünnern oder vor Eingriffen.":
    "Puede afectar a la coagulación — precaución con anticoagulantes o antes de una intervención.",
  "Der Plan sieht 2 Kapseln/Tag vor — das liegt über der Herstellerempfehlung von 1 Kapsel/Tag.":
    "El plan prevé 2 cápsulas al día — por encima de la recomendación del fabricante de 1 cápsula al día.",
  "Schwangerschaft, Stillzeit. Mönchspfeffer kann den Hormonhaushalt beeinflussen — bei hormoneller Verhütung (z. B. der Pille) vorab ärztlich abklären.":
    "Embarazo, lactancia. El sauzgatillo puede alterar el equilibrio hormonal — si usas anticoncepción hormonal (por ejemplo la píldora), consúltalo antes con tu médica o médico.",
  "Deckt Eisen, Magnesium, Vitamin B6 und Zink in einem Produkt ab — separate Einzelpräparate dafür sind bei Einnahme meist nicht zusätzlich nötig. Genaue mg-Angaben stehen auf der Produktseite.":
    "Cubre hierro, magnesio, vitamina B6 y zinc en un solo producto — tomándolo, normalmente no hacen falta preparados sueltos adicionales. Las cantidades exactas en mg están en la página del producto.",
  "Schwangerschaft, Stillzeit, Kinder und Jugendliche. Nur zur kurzfristigen Anwendung, abends vor dem Schlafengehen.":
    "Embarazo, lactancia, niñas, niños y adolescentes. Solo para uso puntual, por la noche antes de dormir.",
  "Johanniskraut-Extrakt ist ein starker CYP3A4-Induktor und kann die Wirkung hormoneller Verhütungsmittel (z. B. der Pille), Antidepressiva und Blutverdünnern abschwächen — vor Einnahme unbedingt ärztlich abklären.":
    "El extracto de hipérico es un inductor potente del CYP3A4 y puede reducir el efecto de los anticonceptivos hormonales (por ejemplo la píldora), los antidepresivos y los anticoagulantes — consúltalo sin falta con tu médica o médico antes de tomarlo.",
  "Nicht vegan — aus Weiderind. Bei Fischallergie oder veganer Ernährung nicht geeignet.":
    "No es vegano — procede de ternera de pasto. No apto en caso de alergia al pescado ni para una alimentación vegana.",
  "Dein Zyklus": "Tu ciclo",
  "Zyklus ändern": "Cambiar el ciclo",
  "Tag": "Día",
  "von ca.": "de aprox.",
  "Tippe auf eine Phase für Training, Rezepte und Einkaufsliste.":
    "Toca una fase para ver entrenamiento, recetas y lista de la compra.",
  "Training:": "Entrenamiento:",
  "Ernährung:": "Nutrición:",
  "Bei hormoneller Verhütung oder unregelmäßigem Zyklus (z. B. in der Perimenopause) sind diese Phasen eine grobe Orientierung — höre auf deine Tagesform.":
    "Con anticoncepción hormonal o un ciclo irregular (por ejemplo en la perimenopausia), estas fases son solo una orientación aproximada — escucha cómo te encuentras cada día.",
  "Eisprung-Vorhersage": "Predicción de la ovulación",
  "Voraussichtlicher Eisprung": "Ovulación prevista",
  "Morgen": "Mañana",
  "in": "en",
  "Tagen": "días",
  "Tag)": "día)",
  "Fruchtbares Fenster": "Ventana fértil",
  "Nächste Periode": "Próxima regla",
  "Schätzung nach der Kalendermethode — bei unregelmäßigem Zyklus (z. B. Perimenopause oder hormonelle Verhütung) weniger zuverlässig.":
    "Estimación por el método del calendario — menos fiable con un ciclo irregular (por ejemplo en la perimenopausia o con anticoncepción hormonal).",
  "← Alle Phasen": "← Todas las fases",
  "Trainingsintensität in dieser Phase": "Intensidad del entrenamiento en esta fase",
  "Wochenplan mit Übungen je Tag ansehen →": "Ver el plan semanal con los ejercicios de cada día →",
  "Rezepte ·": "Recetas ·",
  "Portionen & Ernährungsform ändern": "Cambiar porciones y tipo de alimentación",
  "Zutaten": "Ingredientes",
  "Zubereitung": "Preparación",
  "Einkaufsliste": "Lista de la compra",
  "Entfernen": "Quitar",
  "Deine Einkaufsliste ist leer.": "Tu lista de la compra está vacía.",
  "Eigenen Artikel hinzufügen …": "Añadir un artículo propio …",
  "Hinzufügen": "Añadir",
  "+ Satz eintragen": "+ Registrar serie",
  "kg": "kg",
  "Wdh.": "reps",
  "Du fühlst dich heute schwächer — hier ein sanfterer Vorschlag.":
    "Hoy te sientes con menos fuerza — aquí tienes una propuesta más suave.",
  "Trotzdem geplantes Training zeigen": "Mostrar igualmente el entrenamiento previsto",
  "Protokolliert": "Registrado",
  "Sätze protokolliert": "series registradas",
  "Übungen bearbeiten": "Editar ejercicios",
  "Sportart / Überschrift für diesen Tag": "Deporte o título para este día",
  "z. B. Yoga, Schwimmen, Fußball …": "por ejemplo yoga, natación, fútbol …",
  "Standardplan wiederherstellen": "Restaurar el plan estándar",
  "Übungsname": "Nombre del ejercicio",
  "Übung entfernen": "Quitar ejercicio",
  "+ Übung hinzufügen": "+ Añadir ejercicio",
  "Meine Rezepte": "Mis recetas",
  "Abbrechen": "Cancelar",
  "+ Wunschgericht hinzufügen": "+ Añadir plato favorito",
  "Deine eigenen Rezepte — unabhängig von Phase und Jahreszeit, immer sichtbar.":
    "Tus propias recetas — independientes de la fase y la estación, siempre visibles.",
  "Name des Gerichts": "Nombre del plato",
  "Zutaten — eine pro Zeile": "Ingredientes — uno por línea",
  "Zubereitung — ein Schritt pro Zeile": "Preparación — un paso por línea",
  "Rezept speichern": "Guardar receta",
  "Noch keine eigenen Rezepte hinzugefügt.": "Todavía no has añadido recetas propias.",
  "Rezept löschen": "Eliminar receta",
  "Zutaten dieses Rezepts auch zur Einkaufsliste hinzufügen":
    "Añadir también los ingredientes de esta receta a la lista de la compra",
  "Ernährungsform": "Tipo de alimentación",
  "Sprache": "Idioma",
  "Darstellung": "Apariencia",
  "Dunkel": "Oscuro",
  "Hell": "Claro",
  "Deutsch": "Alemán",
  "Englisch": "Inglés",
  "Spanisch": "Español",
  "Zyklus ": "Ciclo ",
  "Körperdaten": "Datos corporales",
  "Training": "Entrenamiento",
  "Trainingstage pro Woche:": "Días de entrenamiento por semana:",
  "Trainingsintensität": "Intensidad del entrenamiento",
  "Leicht": "Suave",
  "Moderat": "Moderada",
  "Intensiv": "Intensa",
  "Bestimmt zusammen mit deinen Trainingstagen deinen Aktivitätsfaktor für den Kalorienbedarf.":
    "Junto con tus días de entrenamiento determina tu factor de actividad para las necesidades calóricas.",
  "Aktivitätsfaktor": "Factor de actividad",
  "Wird automatisch aus deinen Trainingsangaben berechnet und fließt in dein Kalorienziel ein.":
    "Se calcula automáticamente a partir de tus datos de entrenamiento y entra en tu objetivo calórico.",
  "Eigene Sportart (optional)": "Deporte propio (opcional)",
  "Eigene Sportart pro Tag (optional)": "Deporte propio por día (opcional)",
  "Übungen pro Tag anpassen kannst du später jederzeit auf der Sport-Seite — direkt bei den Übungen, die du ändern möchtest.":
    "Los ejercicios de cada día puedes ajustarlos después cuando quieras en la página de Deporte — justo en los ejercicios que quieras cambiar.",
  "z. B. Laufen, Schwimmen, Yoga, Fußball …": "por ejemplo correr, natación, yoga, fútbol …",
  "Trägst du für einen Tag eine eigene Sportart ein, ersetzt sie an genau diesem Tag den Rhythmus-Standardplan (Kraft/Cardio/Ruhetag).":
    "Si indicas un deporte propio para un día, ese día sustituye al plan estándar de Rhythmus (fuerza, cardio o descanso).",
  "Eigenes Training": "Entrenamiento propio",
  "Nach deinem eigenen Plan": "Según tu propio plan",
  "Konto löschen": "Eliminar cuenta",
  "Konto wirklich löschen?": "¿Seguro que quieres eliminar la cuenta?",
  "Training als erledigt markieren": "Marcar el entrenamiento como hecho",
  "Training erledigt": "Entrenamiento hecho",
  "Daten sichern": "Copia de seguridad",
  "Rhythmus speichert alles nur auf diesem Gerät. Lade dir regelmäßig eine Sicherung herunter — sonst sind deine Daten weg, wenn du die App entfernst oder das Gerät wechselst.":
    "Rhythmus lo guarda todo solo en este dispositivo. Descarga una copia de seguridad con regularidad — si no, perderás tus datos al desinstalar la app o cambiar de dispositivo.",
  "Sicherung herunterladen": "Descargar copia de seguridad",
  "Sicherung einspielen": "Restaurar copia de seguridad",
  "Sicherung eingespielt — die App wird neu geladen.": "Copia restaurada — la app se va a recargar.",
  "Datei konnte nicht gelesen werden.": "No se ha podido leer el archivo.",
  "Bitte wähle eine Sicherungsdatei, die du hier exportiert hast.":
    "Elige un archivo de copia de seguridad exportado desde aquí.",
  "Beim Einspielen wird dein aktueller Stand vollständig ersetzt.":
    "Al restaurar se sustituye por completo tu estado actual.",
  "Schon eine Sicherung? Daten wiederherstellen": "¿Ya tienes una copia? Restaurar datos",
  "Anmeldefenster konnte nicht geöffnet werden.":
    "No se ha podido abrir la ventana de inicio de sesión.",
  "Daten übernehmen": "Importar datos",
  "Hattest du Rhythmus schon mit einem Konto? Melde dich einmalig an, dann holen wir deine Daten auf dieses Gerät.":
    "¿Ya usabas Rhythmus con una cuenta? Inicia sesión una sola vez y traemos tus datos a este dispositivo.",
  "Einmalig anmelden": "Iniciar sesión una vez",
  "Anmeldung fehlgeschlagen. Bitte E-Mail und Passwort prüfen.":
    "Error al iniciar sesión. Comprueba el correo y la contraseña.",
  "Wird geprüft …": "Comprobando …",
  "Die Anmeldung dient ausschließlich diesem einen Abruf. Danach werden deine Daten nur noch lokal auf diesem Gerät gespeichert.":
    "El inicio de sesión sirve únicamente para esta consulta. Después tus datos se guardan solo en local, en este dispositivo.",
  "Daten werden geholt …": "Trayendo los datos …",
  "Übernommen": "Importado",
  "Willkommen zurück": "Bienvenida de nuevo",
  "Perioden-Einträge": "registros de regla",
  "Energie-Check-ins": "registros de energía",
  "Trainingseinträge": "registros de entrenamiento",
  "Symptom-Tage": "días con síntomas",
  "Eigene Rezepte": "recetas propias",
  "Eigene Supplemente": "suplementos propios",
  "Zur App": "Ir a la app",
  "Lade dir am besten gleich in den Einstellungen eine Sicherung herunter — deine Daten liegen ab jetzt nur noch auf diesem Gerät.":
    "Lo mejor es que descargues ahora mismo una copia de seguridad en los ajustes — a partir de ahora tus datos solo están en este dispositivo.",
  "Das hat nicht geklappt": "No ha funcionado",
  "Erneut versuchen": "Intentar de nuevo",
  "Schon ein Konto gehabt? Daten übernehmen": "¿Tenías una cuenta? Importar datos",
  "Daten aus altem Konto übernehmen": "Importar datos de la cuenta antigua",
  "Dies ist ein unverkäufliches Liebhaberprojekt und komplett kostenfrei.":
    "Este es un proyecto personal sin ánimo de lucro y totalmente gratuito.",
  "Features": "Funciones",
  "So funktioniert's": "Cómo funciona",
  "Jetzt starten": "Empezar ahora",
  "Dein Zyklus.": "Tu ciclo.",
  "Dein Rhythmus.": "Tu ritmo.",
  "Kalender, Ernährung, Sport und Zyklus – alles an einem Ort, abgestimmt auf deinen Körper.":
    "Calendario, nutrición, deporte y ciclo — todo en un sitio, adaptado a tu cuerpo.",
  "Jetzt kostenlos starten": "Empieza gratis",
  "Rhythmus Dashboard": "Panel de Rhythmus",
  "Alles in einer App": "Todo en una app",
  "Vier Themen. Ein Rhythmus.": "Cuatro temas. Un ritmo.",
  "Keine Zettelwirtschaft, keine fünf Apps nebeneinander – Rhythmus bündelt, was zusammengehört.":
    "Sin papelitos ni cinco apps a la vez — Rhythmus reúne lo que va junto.",
  "So einfach geht's": "Así de fácil",
  "In 3 Schritten loslegen": "Empieza en 3 pasos",
  "Jede Phase braucht etwas anderes": "Cada fase necesita algo distinto",
  "Kostenlos starten – in unter 2 Minuten.": "Empieza gratis — en menos de 2 minutos.",
  "Produkt": "Producto",
  "Hilfe": "Ayuda",
  "Kontakt": "Contacto",
  "Rechtliches": "Aviso legal",
  "Zyklus-Tracking": "Seguimiento del ciclo",
  "Erkenne Muster, Phasen und Symptome auf einen Blick.":
    "Reconoce patrones, fases y síntomas de un vistazo.",
  "Empfehlungen, die zu deiner aktuellen Phase passen.":
    "Recomendaciones que encajan con tu fase actual.",
  "Sport & Training": "Deporte y entrenamiento",
  "Trainingspläne, angepasst an dein Energielevel.":
    "Planes de entrenamiento adaptados a tu nivel de energía.",
  "Alles an einem Ort – Termine, Zyklus, Ziele.": "Todo en un sitio — citas, ciclo, objetivos.",
  "Menstruation": "Menstruación",
  "Ruhe & Regeneration": "Descanso y recuperación",
  "Energie steigt": "La energía sube",
  "Ovulation": "Ovulación",
  "Höchstleistung": "Máximo rendimiento",
  "Rückzug & Fokus": "Repliegue y concentración",
  "Profil anlegen": "Crear perfil",
  "Ein paar Angaben zu deinem Zyklus – fertig in 2 Minuten.":
    "Unos pocos datos sobre tu ciclo — listo en 2 minutos.",
  "Muster entdecken": "Descubrir patrones",
  "Rhythmus lernt deinen Körper kennen und erkennt Phasen.":
    "Rhythmus conoce tu cuerpo y reconoce las fases.",
  "Passende Tipps erhalten": "Recibir consejos a medida",
  "Ernährung & Training, genau abgestimmt auf heute.":
    "Nutrición y entrenamiento, ajustados justo para hoy.",
  "Profil": "Perfil",
  "Supps": "Supl.",
  "Dein Konto": "Tu cuenta",
  "Dein Profil": "Tu perfil",
  "Alle ansehen": "Ver todo",
  "Alle Einstellungen": "Todos los ajustes",
  "Diese Woche": "Esta semana",
  "heute": "hoy",
  "erledigt": "hecho",
  "aktiv": "activos",
  "seit": "desde",
  "Sätze": "series",
  "+ Satz protokollieren": "+ Registrar serie",
  "Auto": "Auto",
  "Eigenes Produkt hinzufügen…": "Añadir producto propio…",
  "Deine Periode": "Tu regla",
  "Kalorien / Tag": "Calorías / día",
  "Protein / Tag": "Proteína / día",
  "Heute ist Ruhetag — Regeneration zählt auch.":
    "Hoy toca descanso — la recuperación también cuenta.",
  "Zyklus-Daten": "Datos del ciclo",
  "Letzte Periode": "Última regla",
  "Periodendauer": "Duración de la regla",
  "Gewicht": "Peso",
  "Größe": "Altura",
  "individuell anpassbar": "ajustable a mano",
  "+ Nachtragen": "+ Añadir",
  "Eigenes Supplement": "Suplemento propio",
  "+ Wunschgericht": "+ Plato favorito",
  "Aus deiner Historie berechnet:": "Calculado a partir de tu historial:",
  "Tage Zyklus,": "días de ciclo,",
  "Aktivitätsfaktor:": "Factor de actividad:",
  "wird automatisch aus deinen Trainingsangaben berechnet und fließt in dein Kalorienziel ein.":
    "se calcula automáticamente a partir de tus datos de entrenamiento y entra en tu objetivo calórico.",
  "Deine Daten": "Tus datos",
  "Ohne Konto — deine Daten bleiben lokal auf diesem Gerät.":
    "Sin cuenta — tus datos se quedan en local, en este dispositivo.",
  "Alle Daten löschen": "Eliminar todos los datos",
  "Alle Daten wirklich löschen?": "¿Seguro que quieres eliminar todos los datos?",
  "Alle deine Daten — Profil, Zyklus- und Trainingshistorie, eigene Rezepte — werden unwiderruflich gelöscht. Das kann nicht rückgängig gemacht werden.":
    "Todos tus datos — perfil, historial de ciclo y entrenamiento, recetas propias — se eliminarán de forma irreversible. Esto no se puede deshacer.",
  "Wird gelöscht …": "Eliminando …",
  "Endgültig löschen": "Eliminar definitivamente",
  "Datenschutzerklärung": "Política de privacidad",
  "Impressum": "Aviso legal",
  "Wissen": "Conocimiento",
  "Eisprung-Rechner": "Calculadora de ovulación",
  "Ohne Konto": "Sin cuenta",
  "Erinnerungen": "Recordatorios",
  "Zyklustag": "Día del ciclo",
  "Lebensphase": "Etapa vital",
  "Übersicht": "Resumen",
  "Symptome": "Síntomas",
  "von": "de",
  "individuell berechnet": "calculado a medida",
  "Symptome heute": "Síntomas de hoy",
  "Kopfschmerz": "Dolor de cabeza",
  "Müdigkeit": "Cansancio",
  "Krämpfe": "Calambres",
  "Heißhunger": "Antojos",
  "Gute Laune": "Buen ánimo",
  "Tippe im Kalender auf einen Tag — auch vergangene Einträge lassen sich bearbeiten, und der errechnete Eisprung passt sich automatisch an.":
    "Toca un día en el calendario — también puedes editar registros pasados, y la ovulación calculada se ajusta sola.",
  "läuft": "en curso",
  "Periode läuft": "Regla en curso",
  "bis Periode": "hasta la regla",
  "Workouts diese Woche": "Entrenamientos esta semana",
  "kcal-Ziel": "objetivo kcal",
  "Heute empfohlen": "Recomendado hoy",
  "Tagesziele": "Objetivos diarios",
  "Kalorienziel": "Objetivo calórico",
  "Proteinziel": "Objetivo de proteína",
  "BMI": "IMC",
  "Wähle selbst, an was dich Rhythmus auf der Startseite erinnern soll.":
    "Elige tú de qué quieres que Rhythmus te avise en la pantalla de inicio.",
  "Tägliches Energie-Check-in": "Registro diario de energía",
  "Erinnert dich auf der Startseite, wenn du dein Energielevel heute noch nicht eingetragen hast.":
    "Te avisa en la pantalla de inicio si aún no has registrado tu nivel de energía de hoy.",
  "Trainingstag-Erinnerung": "Aviso de día de entrenamiento",
  "Zeigt einen Hinweis, wenn heute laut deinem Plan ein Trainingstag ist.":
    "Muestra un aviso cuando hoy toca entrenar según tu plan.",
  "Supplement-Erinnerung": "Aviso de suplementos",
  "Zeigt die Supplement-Empfehlung deiner aktuellen Lebensphase auf der Startseite.":
    "Muestra en la pantalla de inicio la recomendación de suplementos de tu etapa vital actual.",
  "Du hast dein Energielevel heute noch nicht eingetragen.":
    "Todavía no has registrado tu nivel de energía de hoy.",
  "Heute ist Trainingstag:": "Hoy toca entrenar:",
  "Supplement-Tipp:": "Consejo de suplementos:",
  "Gespeichert ✓": "Guardado ✓",
  "Speichern": "Guardar",
  "Konto": "Cuenta",
  "Angemeldet mit": "Sesión iniciada con",
  "E-Mail-Konto verbinden": "Vincular cuenta de correo",
  "Verknüpfe zusätzlich eine E-Mail-Adresse, damit du dich auch ohne Google anmelden kannst.":
    "Vincula además una dirección de correo para poder entrar también sin Google.",
  "E-Mail-Adresse": "Dirección de correo",
  "Passwort": "Contraseña",
  "Verbinden": "Vincular",
  "E-Mail-Konto verbunden ✓": "Cuenta de correo vinculada ✓",
  "← Kalender": "← Calendario",
  "Deine Woche": "Tu semana",
  "Vorschau auf Training, Mahlzeiten und Einkauf für die nächsten 7 Tage.":
    "Vista previa del entrenamiento, las comidas y la compra de los próximos 7 días.",
  "Rezepte & Übungen ansehen →": "Ver recetas y ejercicios →",
  "Einkaufsliste für die Woche": "Lista de la compra de la semana",
  "Zusammengefasst aus dieser Phase:": "Resumido de esta fase:",
  "Zusammengefasst aus diesen Phasen:": "Resumido de estas fases:",
  "Zutaten:": "Ingredientes:",
  "Zubereitung:": "Preparación:",
  "REZEPTE": "RECETAS",
  "EINKAUFSLISTE": "LISTA DE LA COMPRA",
  "EINKAUFSLISTE FÜR DIE WOCHE": "LISTA DE LA COMPRA DE LA SEMANA",
  "Trainingsintensität:": "Intensidad del entrenamiento:",
  "Wochentrainingsplan": "Plan de entrenamiento semanal",
  "Deine Woche ": "Tu semana ",
  "Montag": "Lunes",
  "Dienstag": "Martes",
  "Mittwoch": "Miércoles",
  "Donnerstag": "Jueves",
  "Freitag": "Viernes",
  "Samstag": "Sábado",
  "Sonntag": "Domingo",
  "oder": "o",
  "Mit E-Mail anmelden": "Entrar con correo",
  "Registrieren": "Registrarse",
  "Anmelden": "Iniciar sesión",
  "Neu hier? Registrieren": "¿Nueva por aquí? Regístrate",
  "Schon ein Konto? Anmelden": "¿Ya tienes cuenta? Inicia sesión",
  "Bestätigungslink wurde an deine E-Mail geschickt — bitte E-Mail-Postfach prüfen.":
    "Te hemos enviado un enlace de confirmación por correo — revisa tu bandeja de entrada.",
  "Kein E-Mail erhalten? Erneut senden": "¿No has recibido el correo? Enviar de nuevo",
  "Wird gesendet …": "Enviando …",
  "Bestätigungslink erneut gesendet ✓": "Enlace de confirmación reenviado ✓",
  "Warmes Buchweizen-Porridge mit Zimt und Granatapfelkernen":
    "Porridge templado de trigo sarraceno con canela y granada",
  "Buchweizenflocken": "Copos de trigo sarraceno",
  "Zimt": "Canela",
  "Granatapfelkerne": "Granos de granada",
  "Buchweizenflocken mit Milch bzw. Pflanzendrink aufkochen und 5 Min. köcheln lassen":
    "Lleva a ebullición los copos de trigo sarraceno con leche o bebida vegetal y cuece 5 min a fuego lento",
  "Mit Zimt würzen": "Sazona con canela",
  "Mit Granatapfelkernen und Kürbiskernen toppen": "Cubre con granos de granada y pipas de calabaza",
  "Rote-Bete-Kichererbsen-Salat mit Feta und Walnüssen":
    "Ensalada de remolacha y garbanzos con feta y nueces",
  "Rote-Bete-Kichererbsen-Salat mit gerösteten Walnüssen":
    "Ensalada de remolacha y garbanzos con nueces tostadas",
  "Rote Bete (gekocht)": "Remolacha (cocida)",
  "Walnüsse": "Nueces",
  "Rote Bete würfeln": "Corta la remolacha en dados",
  "Mit Kichererbsen und Walnüssen mischen": "Mezcla con los garbanzos y las nueces",
  "Mit Feta bzw. extra Kichererbsen toppen, mit Öl beträufeln":
    "Cubre con feta o garbanzos extra y rocía con aceite",
  "Rinderhack-Pfanne mit schwarzen Bohnen und Süßkartoffel":
    "Salteado de carne picada de ternera con alubias negras y boniato",
  "Linsen-Pfanne mit schwarzen Bohnen und Süßkartoffel":
    "Salteado de lentejas con alubias negras y boniato",
  "Rinderhack": "Carne picada de ternera",
  "Schwarze Bohnen": "Alubias negras",
  "Kreuzkümmel": "Comino",
  "Süßkartoffel würfeln und im Ofen bei 200 °C rösten":
    "Corta el boniato en dados y ásalo en el horno a 200 °C",
  "Hack bzw. Linsen mit Kreuzkümmel anbraten": "Saltea la carne picada o las lentejas con comino",
  "Bohnen unterheben und alles zusammen servieren": "Incorpora las alubias y sirve todo junto",
  "Herzhaftes Porridge mit Spinat und Ei": "Porridge salado con espinacas y huevo",
  "Herzhaftes Porridge mit Spinat und Tofu-Rührei": "Porridge salado con espinacas y tofu revuelto",
  "Wasser oder Pflanzenmilch": "Agua o bebida vegetal",
  "Pflanzenmilch": "Bebida vegetal",
  "Ei": "Huevo",
  "Haferflocken mit Wasser bzw. Milch aufkochen und 5 Min. köcheln, salzen":
    "Lleva la avena a ebullición con agua o leche, cuece 5 min y sala",
  "Spinat kurz in Öl anwelken": "Rehoga brevemente las espinacas en aceite",
  "Ei pochieren bzw. Tofu anbraten und mit dem Spinat auf dem Porridge anrichten":
    "Escalfa el huevo o saltea el tofu y sírvelo con las espinacas sobre el porridge",
  "Pikante Haferbowl mit Spiegelei und Avocado": "Bol de avena salado con huevo frito y aguacate",
  "Pikante Haferbowl mit Tofu-Spiegelei und Avocado":
    "Bol de avena salado con tofu a la plancha y aguacate",
  "Gemüsebrühe": "Caldo de verduras",
  "Räuchertofu (in Scheiben)": "Tofu ahumado (en lonchas)",
  "Haferflocken in der Brühe herzhaft kochen": "Cuece la avena en el caldo, en versión salada",
  "Ei bzw. Tofu in der Pfanne braten": "Fríe el huevo o marca el tofu en la sartén",
  "Mit Avocado auf der Haferbowl anrichten": "Sírvelo con el aguacate sobre el bol de avena",
  "Rote-Linsen-Curry mit Kurkuma und Ingwer": "Curry de lentejas rojas con cúrcuma y jengibre",
  "Rote Linsen": "Lentejas rojas",
  "Zwiebel": "Cebolla",
  "Ingwer (gerieben)": "Jengibre (rallado)",
  "Kokosmilch": "Leche de coco",
  "Vollkornreis": "Arroz integral",
  "Zwiebel anschwitzen, Kurkuma und Ingwer kurz mitrösten":
    "Pocha la cebolla y tuesta brevemente la cúrcuma y el jengibre",
  "Linsen und Kokosmilch zugeben, 15 Min. köcheln lassen":
    "Añade las lentejas y la leche de coco y cuece 15 min a fuego lento",
  "Mit gekochtem Vollkornreis und Koriander servieren": "Sirve con arroz integral cocido y cilantro",
  "Rote-Bete-Linsen-Suppe mit Kreuzkümmel": "Sopa de remolacha y lentejas con comino",
  "Rote Bete": "Remolacha",
  "Zwiebel anschwitzen, Rote Bete und Linsen zugeben":
    "Pocha la cebolla y añade la remolacha y las lentejas",
  "Mit Brühe auffüllen und 20 Min. köcheln": "Cubre con caldo y cuece 20 min",
  "Pürieren und mit Kreuzkümmel abschmecken": "Tritura y sazona con comino",
  "Gebratener Tofu mit Grünkohl und Süßkartoffelpüree":
    "Tofu a la plancha con col rizada y puré de boniato",
  "Grünkohl": "Col rizada",
  "Süßkartoffel weich kochen und stampfen": "Cuece el boniato hasta que esté blando y aplástalo",
  "Tofu würfeln, mit Sojasauce marinieren und anbraten":
    "Corta el tofu en dados, márinalo con salsa de soja y sáltealo",
  "Grünkohl mit Knoblauch kurz andünsten und alles zusammen anrichten":
    "Rehoga brevemente la col rizada con ajo y sírvelo todo junto",
  "Ofengemüse mit weißen Bohnen und Kräuter-Joghurtsauce":
    "Verduras al horno con alubias blancas y salsa de yogur a las hierbas",
  "Ofengemüse mit weißen Bohnen und Kräuter-Pflanzenjoghurtsauce":
    "Verduras al horno con alubias blancas y salsa de yogur vegetal a las hierbas",
  "Gemischtes Ofengemüse": "Verduras variadas al horno",
  "Weiße Bohnen": "Alubias blancas",
  "Frische Kräuter": "Hierbas frescas",
  "Gemüse mit etwas Öl 25 Min. bei 200 °C rösten":
    "Asa las verduras con un poco de aceite 25 min a 200 °C",
  "Bohnen untermischen": "Incorpora las alubias",
  "Mit Kräuter-Joghurtsauce bzw. -Pflanzenjoghurtsauce servieren":
    "Sirve con la salsa de yogur o de yogur vegetal a las hierbas",
  "Dunkle-Schokolade-Chia-Pudding mit Erdbeeren": "Pudin de chía con chocolate negro y fresas",
  "Dunkle Schokolade (gerieben, ≥70 %)": "Chocolate negro (rallado, ≥70 %)",
  "Erdbeeren": "Fresas",
  "Chiasamen mit Pflanzendrink verrühren und über Nacht quellen lassen":
    "Mezcla las semillas de chía con la bebida vegetal y deja reposar toda la noche",
  "Schokolade unterrühren": "Incorpora el chocolate",
  "Mit Erdbeeren toppen": "Cubre con las fresas",
  "Ofen-Kichererbsen-Paprika-Salat mit Zitrone":
    "Ensalada de garbanzos y pimiento al horno con limón",
  "Rote und gelbe Paprika": "Pimiento rojo y amarillo",
  "Paprika im Ofen rösten": "Asa los pimientos en el horno",
  "Mit Kichererbsen und Petersilie mischen": "Mezcla con los garbanzos y el perejil",
  "Mit Zitronen-Öl-Dressing abschmecken": "Sazona con aliño de limón y aceite",
  "Gegrillte Hähnchenspieße mit Spinat-Kichererbsen-Salat":
    "Brochetas de pollo a la plancha con ensalada de espinacas y garbanzos",
  "Gegrillte Tofuspieße mit Spinat-Kichererbsen-Salat":
    "Brochetas de tofu a la plancha con ensalada de espinacas y garbanzos",
  "Hähnchen bzw. Tofu würzen und grillen": "Sazona el pollo o el tofu y ásalo a la plancha",
  "Spinat und Kichererbsen mischen": "Mezcla las espinacas y los garbanzos",
  "Mit Spießen servieren, mit Zitrone beträufeln": "Sirve con las brochetas y rocía con limón",
  "Beeren-Chia-Pudding mit Kürbiskernen": "Pudin de chía con frutos rojos y pipas de calabaza",
  "Gemischte Beeren": "Frutos rojos variados",
  "Chiasamen mit Milch verrühren und über Nacht im Kühlschrank quellen lassen":
    "Mezcla las semillas de chía con la leche y deja reposar toda la noche en la nevera",
  "Am Morgen mit Beeren und Kürbiskernen toppen":
    "Por la mañana, cubre con los frutos rojos y las pipas de calabaza",
  "Vollkorntoast mit Avocado, Ei und Kresse": "Tostada integral con aguacate, huevo y berros",
  "Vollkorntoast mit Avocado, Kichererbsen und Kresse":
    "Tostada integral con aguacate, garbanzos y berros",
  "Kichererbsen (zerdrückt)": "Garbanzos (aplastados)",
  "Kresse": "Berros",
  "Ei kochen bzw. Kichererbsen würzig zerdrücken":
    "Cuece el huevo o aplasta los garbanzos bien sazonados",
  "Avocado zerdrücken, mit Zitrone würzen und auf das Brot streichen":
    "Aplasta el aguacate, sazónalo con limón y úntalo en el pan",
  "Mit Ei bzw. Kichererbsen und Kresse toppen": "Cubre con el huevo o los garbanzos y los berros",
  "Linsen-Bulgur-Salat mit Granatapfelkernen": "Ensalada de lentejas y bulgur con granos de granada",
  "Bulgur": "Bulgur",
  "Bulgur nach Packungsangabe zubereiten": "Prepara el bulgur según el paquete",
  "Mit Linsen, Granatapfelkernen und Petersilie mischen":
    "Mezcla con las lentejas, la granada y el perejil",
  "Mit Zitrone und Öl abschmecken": "Sazona con limón y aceite",
  "Kichererbsen-Bowl mit Grünkohl und Tahini-Dressing":
    "Bol de garbanzos con col rizada y aliño de tahini",
  "Tahini": "Tahini",
  "Kichererbsen im Ofen knusprig rösten": "Asa los garbanzos en el horno hasta que estén crujientes",
  "Grünkohl mit etwas Öl kurz massieren": "Masajea brevemente la col rizada con un poco de aceite",
  "Mit Reis und Tahini-Zitronen-Dressing anrichten": "Sirve con arroz y aliño de tahini y limón",
  "Gefüllte Paprika mit Quinoa, schwarzen Bohnen und Tomatensauce":
    "Pimientos rellenos de quinoa, alubias negras y salsa de tomate",
  "Tomatensauce": "Salsa de tomate",
  "Gewürze nach Wahl": "Especias al gusto",
  "Quinoa kochen und mit Bohnen und Gewürzen mischen":
    "Cuece la quinoa y mézclala con las alubias y las especias",
  "Paprika damit füllen": "Rellena los pimientos con la mezcla",
  "Mit Tomatensauce übergießen und 25 Min. bei 180 °C backen":
    "Cúbrelos con salsa de tomate y hornea 25 min a 180 °C",
  "Tempeh-Spieße mit Erdnuss-Sauce und Quinoa-Salat":
    "Brochetas de tempeh con salsa de cacahuete y ensalada de quinoa",
  "Erdnussbutter": "Crema de cacahuete",
  "Gemüse nach Wahl": "Verduras al gusto",
  "Tempeh würfeln, marinieren und in der Pfanne anbraten":
    "Corta el tempeh en dados, márinalo y sáltealo en la sartén",
  "Erdnussbutter und Sojasauce zu einer Sauce verrühren":
    "Mezcla la crema de cacahuete con la salsa de soja hasta obtener una salsa",
  "Mit Quinoa-Gemüse-Salat servieren": "Sirve con ensalada de quinoa y verduras",
  "Skyr-Bowl mit Walnüssen und Birne": "Bol de skyr con nueces y pera",
  "Pflanzenjoghurt-Bowl mit Walnüssen und Birne": "Bol de yogur vegetal con nueces y pera",
  "Skyr": "Skyr",
  "Birne": "Pera",
  "Birne würfeln": "Corta la pera en dados",
  "Skyr bzw. Pflanzenjoghurt in eine Schale geben": "Pon el skyr o el yogur vegetal en un bol",
  "Mit Birne und Walnüssen toppen": "Cubre con la pera y las nueces",
  "Linsen-Quinoa-Bowl mit Kimchi": "Bol de lentejas y quinoa con kimchi",
  "Rote Linsen (gekocht)": "Lentejas rojas (cocidas)",
  "Kimchi": "Kimchi",
  "Sesam": "Sésamo",
  "Mit Linsen und Kimchi anrichten": "Monta el bol con las lentejas y el kimchi",
  "Mit Sesamöl und Sesam abschmecken": "Sazona con aceite de sésamo y sésamo",
  "Lachsfilet mit Süßkartoffelpüree und grünem Gemüse":
    "Filete de salmón con puré de boniato y verdura verde",
  "Tempeh mit Süßkartoffelpüree und grünem Gemüse": "Tempeh con puré de boniato y verdura verde",
  "Grünkohl oder Brokkoli": "Col rizada o brócoli",
  "Süßkartoffel kochen und pürieren": "Cuece el boniato y tritúralo",
  "Lachs bzw. Tempeh braten": "Marca el salmón o el tempeh",
  "Gemüse dünsten, alles anrichten": "Cuece la verdura al vapor y emplátalo todo",
  "Vollkorn-Pancakes mit Beeren und Ahornsirup":
    "Tortitas integrales con frutos rojos y sirope de arce",
  "Vollkornmehl": "Harina integral",
  "Leinsamen-Ei (1 EL Leinsamen + 3 EL Wasser)": "Huevo de lino (1 cda de lino + 3 cdas de agua)",
  "Milch oder Pflanzenmilch": "Leche o bebida vegetal",
  "Beeren": "Frutos rojos",
  "Ahornsirup": "Sirope de arce",
  "Teig aus Mehl, Ei bzw. Leinsamen-Ei und Milch anrühren":
    "Prepara una masa con la harina, el huevo o el huevo de lino y la leche",
  "Kleine Pancakes in der Pfanne backen": "Haz tortitas pequeñas en la sartén",
  "Mit Beeren und Ahornsirup servieren": "Sirve con frutos rojos y sirope de arce",
  "Rührei mit Tomaten und Vollkorntoast": "Huevos revueltos con tomate y tostada integral",
  "Tofu-Rührei mit Tomaten und Vollkorntoast": "Tofu revuelto con tomate y tostada integral",
  "Tomate": "Tomate",
  "Tomatenwürfel kurz anbraten": "Saltea brevemente el tomate en dados",
  "Eier bzw. Tofu zugeben und verrühren": "Añade los huevos o el tofu y remueve",
  "Mit Toast servieren": "Sirve con la tostada",
  "Chana Masala mit Vollkornfladenbrot": "Chana masala con pan plano integral",
  "Tomaten": "Tomates",
  "Currygewürze": "Especias de curry",
  "Vollkornfladenbrot": "Pan plano integral",
  "Zwiebel anschwitzen, Gewürze zugeben": "Pocha la cebolla y añade las especias",
  "Tomaten und Kichererbsen zugeben und köcheln lassen":
    "Añade los tomates y los garbanzos y deja cocer a fuego lento",
  "Mit Fladenbrot servieren": "Sirve con el pan plano",
  "Linsensalat mit Rucola, Feta und Granatapfelkernen":
    "Ensalada de lentejas con rúcula, feta y granada",
  "Linsensalat mit Rucola, gerösteten Kichererbsen und Granatapfelkernen":
    "Ensalada de lentejas con rúcula, garbanzos tostados y granada",
  "Linsen": "Lentejas",
  "Rucola": "Rúcula",
  "Linsen kochen und abkühlen lassen": "Cuece las lentejas y déjalas enfriar",
  "Mit Rucola, Feta bzw. Kichererbsen und Granatapfelkernen mischen":
    "Mezcla con la rúcula, el feta o los garbanzos y la granada",
  "Mit Öl abschmecken": "Sazona con aceite",
  "Tofu-Gemüse-Pfanne mit Sojasauce und Vollkornreis":
    "Salteado de tofu y verduras con salsa de soja y arroz integral",
  "Gemischtes Gemüse": "Verduras variadas",
  "Tofu anbraten": "Saltea el tofu",
  "Gemüse zugeben und mit Sojasauce würzen": "Añade las verduras y sazona con salsa de soja",
  "Mit Reis servieren": "Sirve con arroz",
  "Mildes Tempeh-Curry mit Kokosmilch und Basmatireis":
    "Curry suave de tempeh con leche de coco y arroz basmati",
  "Currypulver": "Curry en polvo",
  "Basmatireis": "Arroz basmati",
  "Tempeh anbraten": "Saltea el tempeh",
  "Curry und Kokosmilch zugeben, köcheln lassen":
    "Añade el curry y la leche de coco y deja cocer a fuego lento",
  "Vollkorn-Pancakes mit Joghurt und Beeren": "Tortitas integrales con yogur y frutos rojos",
  "Vollkorn-Pancakes mit Pflanzenjoghurt und Beeren":
    "Tortitas integrales con yogur vegetal y frutos rojos",
  "Teig aus Mehl, Ei bzw. Leinsamen-Ei und etwas Milch anrühren":
    "Prepara una masa con la harina, el huevo o el huevo de lino y un poco de leche",
  "Pancakes goldbraun backen": "Dora las tortitas",
  "Mit Joghurt und Beeren servieren": "Sirve con yogur y frutos rojos",
  "Falafel-Bowl mit Couscous und Joghurt-Dip": "Bol de falafel con cuscús y salsa de yogur",
  "Falafel-Bowl mit Couscous und Tahini-Dip": "Bol de falafel con cuscús y salsa de tahini",
  "Falafel": "Falafel",
  "Joghurt-Dip": "Salsa de yogur",
  "Tahini-Dip": "Salsa de tahini",
  "Couscous mit heißem Wasser quellen lassen": "Hidrata el cuscús con agua caliente",
  "Falafel braten oder backen": "Fríe u hornea los falafel",
  "Mit Tomaten und Dip anrichten": "Sirve con los tomates y la salsa",
  "Hähnchenbrust mit Couscous-Tabouleh und Granatapfel":
    "Pechuga de pollo con tabulé de cuscús y granada",
  "Tofu mit Couscous-Tabouleh und Granatapfel": "Tofu con tabulé de cuscús y granada",
  "Couscous quellen lassen": "Hidrata el cuscús",
  "Hähnchen bzw. Tofu braten": "Marca el pollo o el tofu",
  "Mit Petersilie, Granatapfelkernen, Zitrone und Öl mischen":
    "Mezcla con perejil, granada, limón y aceite",
  "Overnight Oats mit Mango und Kokosraspeln": "Avena remojada con mango y coco rallado",
  "Mango": "Mango",
  "Kokosraspeln": "Coco rallado",
  "Alle Zutaten außer Mango mischen und über Nacht kühlen":
    "Mezcla todos los ingredientes menos el mango y refrigera toda la noche",
  "Am Morgen mit Mangowürfeln toppen": "Por la mañana, cubre con el mango en dados",
  "Chia-Pudding mit Mango und Kokosmilch": "Pudin de chía con mango y leche de coco",
  "Chiasamen mit Kokosmilch verrühren und über Nacht quellen lassen":
    "Mezcla las semillas de chía con la leche de coco y deja reposar toda la noche",
  "Mit Mango toppen": "Cubre con el mango",
  "Buddha Bowl mit Quinoa, Kichererbsen und Brokkoli": "Buddha bowl con quinoa, garbanzos y brócoli",
  "Quinoa kochen, Brokkoli dämpfen": "Cuece la quinoa y el brócoli al vapor",
  "Alles zusammen in einer Bowl anrichten und mit Tahini beträufeln":
    "Monta el bol con todo junto y rocía con tahini",
  "Quinoa-Tabouleh mit Petersilie, Minze, Tomaten und Gurke":
    "Tabulé de quinoa con perejil, menta, tomate y pepino",
  "Mit gehacktem Gemüse und Kräutern mischen": "Mezcla con la verdura picada y las hierbas",
  "Mit Zitrone abschmecken": "Sazona con limón",
  "Gefüllte Süßkartoffel mit schwarzen Bohnen, Mais und Avocado":
    "Boniato relleno de alubias negras, maíz y aguacate",
  "Süßkartoffel bei 200 °C ca. 40 Min. backen": "Hornea el boniato a 200 °C unos 40 min",
  "Mit Bohnen, Mais und Avocado füllen": "Rellénalo con las alubias, el maíz y el aguacate",
  "Mit Limette beträufeln": "Rocía con lima",
  "Tempeh-Gemüse-Stir-Fry mit Reisnudeln und Sesam":
    "Salteado de tempeh y verduras con fideos de arroz y sésamo",
  "Reisnudeln": "Fideos de arroz",
  "Tempeh und Gemüse im Wok scharf anbraten":
    "Saltea el tempeh y las verduras a fuego fuerte en el wok",
  "Gekochte Reisnudeln zugeben, mit Sojasauce würzen":
    "Añade los fideos cocidos y sazona con salsa de soja",
  "Mit Sesam bestreuen": "Espolvorea con sésamo",
  "Zitrus-Joghurt mit Walnüssen und Honig": "Yogur con cítricos, nueces y miel",
  "Zitrus-Pflanzenjoghurt mit Walnüssen und Ahornsirup":
    "Yogur vegetal con cítricos, nueces y sirope de arce",
  "Orange": "Naranja",
  "Orange filetieren": "Pela la naranja a lo vivo",
  "Joghurt bzw. Pflanzenjoghurt in eine Schale geben": "Pon el yogur o el yogur vegetal en un bol",
  "Mit Orange, Walnüssen und Honig toppen": "Cubre con la naranja, las nueces y la miel",
  "Grünkohl-Zitrus-Salat mit geröstetem Kürbis und Feta":
    "Ensalada de col rizada y cítricos con calabaza asada y feta",
  "Grünkohl-Zitrus-Salat mit geröstetem Kürbis und Kichererbsen":
    "Ensalada de col rizada y cítricos con calabaza asada y garbanzos",
  "Hokkaidokürbis": "Calabaza hokkaido",
  "Kichererbsen (geröstet)": "Garbanzos (tostados)",
  "Kürbis im Ofen rösten": "Asa la calabaza en el horno",
  "Grünkohl mit den Händen kurz massieren": "Masajea brevemente la col rizada con las manos",
  "Mit Kürbis, Orange und Feta bzw. Kichererbsen anrichten":
    "Sirve con la calabaza, la naranja y el feta o los garbanzos",
  "Zitronen-Hähnchen mit Grünkohl und Kürbiskern-Reis":
    "Pollo al limón con col rizada y arroz con pipas de calabaza",
  "Zitronen-Tofu mit Grünkohl und Kürbiskern-Reis":
    "Tofu al limón con col rizada y arroz con pipas de calabaza",
  "Reis kochen und Kürbiskerne unterheben": "Cuece el arroz e incorpora las pipas de calabaza",
  "Hähnchen bzw. Tofu mit Zitrone braten": "Marca el pollo o el tofu con limón",
  "Grünkohl kurz andünsten, alles anrichten": "Rehoga brevemente la col rizada y emplátalo todo",
  "Skyr-Bowl mit Granola und frischem Obst": "Bol de skyr con granola y fruta fresca",
  "Pflanzenjoghurt-Bowl mit Granola und frischem Obst":
    "Bol de yogur vegetal con granola y fruta fresca",
  "Frisches Obst nach Wahl": "Fruta fresca al gusto",
  "Alle Zutaten in einer Schüssel schichten": "Coloca todos los ingredientes por capas en un bol",
  "Brokkoli-Blumenkohl-Salat mit gerösteten Kichererbsen":
    "Ensalada de brócoli y coliflor con garbanzos tostados",
  "Blumenkohl": "Coliflor",
  "Zitronen-Dressing": "Aliño de limón",
  "Brokkoli und Blumenkohl fein raspeln oder kurz blanchieren":
    "Ralla fino el brócoli y la coliflor o escáldalos brevemente",
  "Alles mit Dressing mischen": "Mézclalo todo con el aliño",
  "Tofu-Gemüse-Curry mit Basmatireis": "Curry de tofu y verduras con arroz basmati",
  "Gemüse und Gewürze zugeben, mit Kokosmilch ablöschen und köcheln":
    "Añade las verduras y las especias, moja con leche de coco y deja cocer",
  "Beeren-Zitrus-Salat mit Minze und Pistazien":
    "Ensalada de frutos rojos y cítricos con menta y pistachos",
  "Pistazien": "Pistachos",
  "Mit Beeren und Minze mischen": "Mezcla con los frutos rojos y la menta",
  "Mit gehackten Pistazien toppen": "Cubre con los pistachos picados",
  "Zitrus-Quinoa-Salat mit Spinat und Mandeln":
    "Ensalada de quinoa y cítricos con espinacas y almendras",
  "Mandeln": "Almendras",
  "Alles mit Spinat und Mandeln mischen, mit Öl beträufeln":
    "Mézclalo todo con las espinacas y las almendras y rocía con aceite",
  "Gegrillter Wolfsbarsch mit Fenchel-Orangen-Salat":
    "Lubina a la plancha con ensalada de hinojo y naranja",
  "Gegrillter Halloumi mit Fenchel-Orangen-Salat":
    "Halloumi a la plancha con ensalada de hinojo y naranja",
  "Gegrillter Räuchertofu mit Fenchel-Orangen-Salat":
    "Tofu ahumado a la plancha con ensalada de hinojo y naranja",
  "Wolfsbarschfilet": "Filete de lubina",
  "Fenchel": "Hinojo",
  "Fenchel dünn hobeln, Orange filetieren":
    "Corta el hinojo en láminas finas y pela la naranja a lo vivo",
  "Fisch bzw. Halloumi/Tofu grillen": "Asa el pescado, el halloumi o el tofu a la plancha",
  "Zusammen mit Fenchel-Orangen-Salat servieren": "Sirve junto con la ensalada de hinojo y naranja",
  "Grüner Smoothie mit Vollkornbrot und Nussmus":
    "Batido verde con pan integral y crema de frutos secos",
  "Mandelmilch": "Bebida de almendra",
  "Vollkornbrot mit Nussmus": "Pan integral con crema de frutos secos",
  "Spinat, Banane, Milch und Chiasamen im Mixer pürieren":
    "Tritura las espinacas, el plátano, la leche y las semillas de chía en la batidora",
  "Brot mit Nussmus bestreichen und dazu servieren":
    "Unta el pan con la crema de frutos secos y sírvelo al lado",
  "Falafel-Wrap mit Rotkohl-Salat und Joghurtsauce":
    "Wrap de falafel con ensalada de lombarda y salsa de yogur",
  "Falafel-Wrap mit Rotkohl-Salat und Pflanzenjoghurtsauce":
    "Wrap de falafel con ensalada de lombarda y salsa de yogur vegetal",
  "Vollkorn-Wrap": "Wrap integral",
  "Rotkohl": "Lombarda",
  "Falafel braten": "Fríe los falafel",
  "Wrap mit Rotkohl, Falafel und Joghurtsauce füllen und rollen":
    "Rellena el wrap con lombarda, falafel y salsa de yogur y enróllalo",
  "Tempeh-Gemüsepfanne mit Ingwer-Sojasauce und Reis":
    "Salteado de tempeh y verduras con salsa de soja y jengibre y arroz",
  "Gemischtes Gemüse (Paprika, Karotte, Zucchini)":
    "Verduras variadas (pimiento, zanahoria, calabacín)",
  "Tempeh würfeln und knusprig anbraten":
    "Corta el tempeh en dados y sáltealo hasta que esté crujiente",
  "Gemüse zugeben, mit Sojasauce und Ingwer würzen":
    "Añade las verduras y sazona con salsa de soja y jengibre",
  "Mit gekochtem Reis servieren": "Sirve con arroz cocido",
  "Bananen-Hafer-Pancakes mit Zimt": "Tortitas de plátano y avena con canela",
  "Banane zerdrücken, mit Haferflocken, Ei bzw. Leinsamen-Ei und Zimt mischen":
    "Aplasta el plátano y mézclalo con los copos de avena, el huevo o el huevo de lino y la canela",
  "Kichererbsen-Kürbis-Curry mit Vollkornreis": "Curry de garbanzos y calabaza con arroz integral",
  "Currypaste": "Pasta de curry",
  "Kürbis würfeln und mit Currypaste anbraten":
    "Corta la calabaza en dados y sáltéala con la pasta de curry",
  "Kichererbsen und Kokosmilch dazugeben, köcheln lassen":
    "Añade los garbanzos y la leche de coco y deja cocer a fuego lento",
  "Mit Vollkornreis servieren": "Sirve con arroz integral",
  "Linsen-Bolognese mit Vollkornnudeln": "Boloñesa de lentejas con pasta integral",
  "Passierte Tomaten": "Tomate triturado",
  "Vollkornnudeln": "Pasta integral",
  "Karotte": "Zanahoria",
  "Karotte fein würfeln und anbraten": "Corta la zanahoria en dados finos y sofríela",
  "Linsen und Tomaten dazugeben, 15 Min. köcheln lassen":
    "Añade las lentejas y el tomate y cuece 15 min a fuego lento",
  "Mit Vollkornnudeln servieren": "Sirve con pasta integral",
  "Vollkorn-Porridge mit Mandelmus und Kakao-Nibs":
    "Porridge integral con crema de almendra y nibs de cacao",
  "Mandelmus": "Crema de almendra",
  "Kakao-Nibs": "Nibs de cacao",
  "Porridge kochen": "Cuece el porridge",
  "Mit Mandelmus und Kakao-Nibs toppen": "Cubre con la crema de almendra y los nibs de cacao",
  "Porridge mit Apfel und Zimt": "Porridge con manzana y canela",
  "Apfel": "Manzana",
  "Mit Apfelwürfeln und Zimt toppen": "Cubre con la manzana en dados y la canela",
  "Rote-Linsen-Suppe mit Kokosmilch und Koriander":
    "Sopa de lentejas rojas con leche de coco y cilantro",
  "Koriander": "Cilantro",
  "Linsen in Brühe köcheln, bis sie weich sind":
    "Cuece las lentejas en el caldo hasta que estén blandas",
  "Kokosmilch zugeben und pürieren": "Añade la leche de coco y tritura",
  "Mit Koriander garnieren": "Decora con cilantro",
  "Linsensuppe mit Karotten und Sellerie": "Sopa de lentejas con zanahoria y apio",
  "Karotten": "Zanahorias",
  "Sellerie": "Apio",
  "Gemüse fein würfeln und anschwitzen": "Corta la verdura en dados finos y sofríela",
  "Linsen und Brühe zugeben, köcheln bis weich":
    "Añade las lentejas y el caldo y cuece hasta que estén blandas",
  "Tempeh-Gemüse-Curry mit braunem Reis": "Curry de tempeh y verduras con arroz integral",
  "Brauner Reis": "Arroz integral",
  "Curry und Gemüse zugeben, köcheln lassen":
    "Añade el curry y las verduras y deja cocer a fuego lento",
  "Kartoffel-Lauch-Suppe mit Vollkornbrot": "Crema de patata y puerro con pan integral",
  "Lauch": "Puerro",
  "Lauch anschwitzen, Kartoffeln und Brühe zugeben":
    "Sofríe el puerro y añade las patatas y el caldo",
  "Köcheln, bis alles weich ist, dann pürieren": "Cuece hasta que todo esté blando y luego tritura",
  "Mit Brot servieren": "Sirve con pan",
  "Bananen-Erdnussbutter-Smoothie": "Batido de plátano y crema de cacahuete",
  "Kakao": "Cacao",
  "Bohnensalat mit Mais, Avocado und Limette": "Ensalada de alubias con maíz, aguacate y lima",
  "Gemischte Bohnen": "Alubias variadas",
  "Bohnen und Mais mischen": "Mezcla las alubias y el maíz",
  "Avocado würfeln und unterheben": "Corta el aguacate en dados e incorpóralo",
  "Mit Limettensaft und Koriander abschmecken": "Sazona con zumo de lima y cilantro",
  "Gefüllte Zucchini mit Hirse und Kürbiskernen": "Calabacines rellenos de mijo y pipas de calabaza",
  "Gefüllte Zucchini mit Hirse, Kürbiskernen und gerösteten Kichererbsen":
    "Calabacines rellenos de mijo, pipas de calabaza y garbanzos tostados",
  "Hirse": "Mijo",
  "Zucchini halbieren und aushöhlen": "Corta los calabacines por la mitad y vacíalos",
  "Hirse kochen, mit Kürbiskernen und Feta bzw. Kichererbsen mischen":
    "Cuece el mijo y mézclalo con las pipas de calabaza y el feta o los garbanzos",
  "Zucchini füllen und im Ofen bei 200 °C 20 Min. backen":
    "Rellena los calabacines y hornea 20 min a 200 °C",
  "Griechischer Joghurt mit Nüssen, dunkler Schokolade und Beeren":
    "Yogur griego con frutos secos, chocolate negro y frutos rojos",
  "Pflanzenjoghurt mit Nüssen, dunkler Schokolade und Beeren":
    "Yogur vegetal con frutos secos, chocolate negro y frutos rojos",
  "Dunkle Schokolade (≥70 %)": "Chocolate negro (≥70 %)",
  "Alle Zutaten in einer Schüssel anrichten": "Coloca todos los ingredientes en un bol",
  "Chia-Pudding mit Mango": "Pudin de chía con mango",
  "Chia mit Milch verrühren und quellen lassen": "Mezcla la chía con la leche y deja reposar",
  "Bohnensalat mit Walnüssen, Rucola und Olivenöl":
    "Ensalada de alubias con nueces, rúcula y aceite de oliva",
  "Bohnen abspülen": "Enjuaga las alubias",
  "Mit Rucola und Walnüssen mischen": "Mezcla con la rúcula y las nueces",
  "Mit Öl und Zitrone abschmecken": "Sazona con aceite y limón",
  "Quinoa-Salat mit Avocado, Gurke und Kräutern":
    "Ensalada de quinoa con aguacate, pepino y hierbas",
  "Mit Gemüse und Kräutern mischen": "Mezcla con la verdura y las hierbas",
  "Gebackener Tofu mit grünem Spargel und Quinoa": "Tofu al horno con espárragos verdes y quinoa",
  "Grüner Spargel": "Espárragos verdes",
  "Tofu marinieren und im Ofen backen": "Marina el tofu y hornéalo",
  "Spargel dämpfen oder anbraten": "Cuece los espárragos al vapor o sáltealos",
  "Mit Quinoa servieren, mit Zitrone abschmecken": "Sirve con quinoa y sazona con limón",
  "Gemüsecurry mit Kokosmilch und Basmatireis":
    "Curry de verduras con leche de coco y arroz basmati",
  "Gemüse anbraten und Gewürze zugeben": "Saltea las verduras y añade las especias",
  "Kokosmilch zugeben und köcheln lassen": "Añade la leche de coco y deja cocer a fuego lento",
  "Energielevel": "Nivel de energía",
  "Zyklusphase": "Fase del ciclo",
  "Zykluslänge": "Duración del ciclo",
  "Errechneter Eisprung": "Ovulación estimada",
  "Periode eintragen": "Registrar la regla",
  "Portionen ändern": "Cambiar porciones",
  "Grobe Schätzung auf Basis deiner Angaben — kein medizinischer Rat. Rezeptmengen oben sind bereits darauf skaliert.":
    "Estimación aproximada a partir de tus datos — no es consejo médico. Las cantidades de las recetas de arriba ya están ajustadas a ella.",
  "Startwert, bis du deine Periode über „Periode beginnt heute\" auf der Startseite einträgst — danach berechnet Rhythmus Zykluslänge und Periodendauer automatisch aus deiner Historie.":
    "Valor inicial hasta que registres tu regla con “La regla empieza hoy” en la pantalla de inicio — a partir de ahí Rhythmus calcula sola la duración del ciclo y de la regla a partir de tu historial.",
  "Quellen zu diesen Angaben": "Fuentes de esta información",
  "Alle Quellen ansehen": "Ver todas las fuentes",
  "Rhythmus ist kein Medizinprodukt und ersetzt keine ärztliche Beratung.":
    "Rhythmus no es un producto sanitario y no sustituye el consejo médico.",
  "Training pro Phase": "Entrenamiento por fase",
  "Sobald du Trainings abhakst, siehst du hier, in welcher Phase dir das leichter fällt.":
    "En cuanto marques entrenamientos, verás aquí en qué fase te resulta más fácil.",
  "Du trainierst in dieser Phase am häufigsten:":
    "Entrenas más a menudo en esta fase:",
  "am seltensten:": "menos a menudo:",
  "Das beschreibt deine bisherigen Einträge und erklärt sie nicht: Ob das am Zyklus liegt oder am Kalender, weiß die App nicht.":
    "Esto describe tus registros, no los explica: si se debe al ciclo o a tu agenda, la app no puede saberlo.",
  "Tage mit abgehaktem Training, geteilt durch die Tage dieser Phase — sonst stünde die längere Phase immer vorn.":
    "Días con entrenamiento marcado, divididos por los días de esa fase — si no, la fase más larga siempre saldría primera.",
  "Zusätzlich legt Rhythmus automatisch eine Sicherung im App-Ordner an — beim nächsten Start zum ersten Mal.":
    "Rhythmus también guarda una copia automática en la carpeta de la app — la primera vez, al próximo inicio.",
  "Automatische Sicherung im App-Ordner: heute angelegt.":
    "Copia automática en la carpeta de la app: hecha hoy.",
  "Automatische Sicherung im App-Ordner: vor":
    "Copia automática en la carpeta de la app: hace",
  "Sie wandert in die Gerätesicherung von iOS bzw. Android und kommt auf einem neuen Gerät zurück. Ohne Gerätesicherung und für den Wechsel auf ein fremdes Gerät brauchst du den Knopf oben.":
    "Viaja con la copia de seguridad de tu dispositivo iOS o Android y vuelve en uno nuevo. Sin copia del dispositivo, y para pasar a un dispositivo ajeno, necesitas el botón de arriba.",
  "So holst du deine alten Daten": "Cómo traer tus datos anteriores",
  "Diese App kennt keine Konten und keine Anmeldung. Deine Daten aus der früheren Web-Fassung holst du in drei Schritten hierher:":
    "Esta app no tiene cuentas ni inicio de sesión. Así traes tus datos de la versión web anterior, en tres pasos:",
  "Auf rhythmus.app im Browser anmelden.":
    "Inicia sesión en rhythmus.app desde el navegador.",
  "Dort unter „Einstellungen“ eine Sicherung herunterladen.":
    "Allí, en “Ajustes”, descarga una copia de seguridad.",
  "Hier auf dem Startbildschirm „Daten wiederherstellen“ wählen und die Datei auswählen.":
    "Aquí, en la pantalla de bienvenida, elige “Restaurar datos” y selecciona ese archivo.",
  "rhythmus.app öffnen ↗": "Abrir rhythmus.app ↗",
  "Die Sicherung ist eine einfache Datei. Sie wird beim Einspielen nur auf diesem Gerät gespeichert.":
    "La copia es un archivo normal. Al restaurarla se guarda solo en este dispositivo.",
  "Hattest du Rhythmus schon mit einem Konto auf der Website? Dann holst du deine Daten als Sicherung hierher.":
    "¿Usabas Rhythmus con una cuenta en la web? Trae tus datos como copia de seguridad.",
  "Neu": "Nuevo",
  "Jetzt im App Store laden": "Descárgala en el App Store",
  "Für Android in Vorbereitung. Im Browser läuft Rhythmus schon jetzt auf jedem Gerät.":
    "Android está en camino. En el navegador, Rhythmus ya funciona en cualquier dispositivo.",
  // Startseite, Abschnitt "Kostenlos" mit Verweis auf den Wissensartikel
  "Kostenlos":
    "Gratis",
  "Kostenlos heißt hier kostenlos":
    "Aquí gratis significa gratis",
  "Keine Werbung, kein Abo, keine Premium-Stufe – und keine Funktion, die wir für später hinter einer Schranke zurückhalten.":
    "Sin publicidad, sin suscripción, sin nivel premium — y sin funciones que reservemos tras un muro de pago.",
  "Was eine „kostenlose“ Zyklus-App wirklich kostet":
    "Lo que cuesta de verdad una app de ciclo “gratuita”",
  "Wie sich Gratis-Apps finanzieren, wie du das in fünf Minuten selbst prüfst – und wie wir es halten.":
    "Cómo se financian las apps gratuitas, cómo comprobarlo tú misma en cinco minutos y cómo lo hacemos nosotros. (en alemán)",
  "Weiterlesen":
    "Seguir leyendo",
  // ---- Erinnerungen und Benachrichtigungen ----
  "Energie-Check-in":
    "Registro de energía",
  "Wie fühlst du dich heute? Ein Tipp genügt.":
    "¿Cómo te sientes hoy? Basta con un toque.",
  "Denk an deine Supplemente für heute.":
    "Acuérdate de tus suplementos de hoy.",
  "Trainingstag":
    "Día de entrenamiento",
  "Heute steht an:":
    "Hoy toca:",
  "Uhrzeit":
    "Hora",
  "Erinnert dich einmal täglich daran, dein Energielevel einzutragen — und zeigt den Hinweis zusätzlich auf der Startseite.":
    "Te recuerda una vez al día que registres tu nivel de energía — y además muestra el aviso en la pantalla de inicio.",
  "Meldet sich an deinen Trainingstagen mit dem Training des Tages.":
    "Te avisa en tus días de entrenamiento con la sesión del día.",
  "Erinnert dich täglich an deine Supplemente — und zeigt die Empfehlung deiner Lebensphase auf der Startseite.":
    "Te recuerda a diario tus suplementos — y muestra la recomendación de tu etapa vital en la pantalla de inicio.",
  "Die Erinnerungen kommen als Benachrichtigung auf dein Gerät — auch wenn Rhythmus geschlossen ist.":
    "Los recordatorios llegan como notificación a tu dispositivo, incluso con Rhythmus cerrado.",
  "Benachrichtigungen sind für Rhythmus ausgeschaltet.":
    "Las notificaciones están desactivadas para Rhythmus.",
  "Erlaube sie in den Einstellungen deines Geräts. Bis dahin erscheinen die Erinnerungen nur auf der Startseite.":
    "Actívalas en los ajustes de tu dispositivo. Hasta entonces, los recordatorios solo aparecen en la pantalla de inicio.",
  "Im Browser erscheinen die Erinnerungen auf der Startseite. Benachrichtigungen auf dein Gerät gibt es in der App aus dem App Store oder Play Store.":
    "En el navegador los recordatorios aparecen en la pantalla de inicio. Las notificaciones en tu dispositivo están disponibles en la app de la App Store o Play Store.",
  // ---- Verlauf (Zyklushistorie) ----
  "Verlauf":
    "Historial",
  "Noch kein Verlauf":
    "Todavía sin historial",
  "Sobald zwei Perioden eingetragen sind, entsteht hier deine eigene Auswertung: Zykluslängen, Energie pro Phase und wiederkehrende Symptome.":
    "En cuanto registres dos periodos, aquí aparecerá tu propio análisis: duración de los ciclos, energía por fase y síntomas recurrentes.",
  "Trage deine Periode auf der Startseite oder im Kalender ein — vergangene Zyklen kannst du nachtragen.":
    "Registra tu periodo en la pantalla de inicio o en el calendario; también puedes añadir ciclos pasados.",
  "Ein Eintrag ist da. Mit dem nächsten Periodenbeginn steht dein erster Zyklus hier.":
    "Ya hay un registro. Con el siguiente inicio de periodo aparecerá aquí tu primer ciclo.",
  "Was auffällt":
    "Lo que destaca",
  "Hier war deine Energie im Schnitt am niedrigsten.":
    "Aquí tu energía fue en promedio la más baja.",
  "deiner erfassten Tage in dieser Phase.":
    "de tus días registrados en esta fase.",
  "Beobachtungen aus deinen eigenen Einträgen — keine Diagnose.":
    "Observaciones a partir de tus propios registros, no un diagnóstico.",
  "Deine Zyklen":
    "Tus ciclos",
  "ausgewertet":
    "analizados",
  "Ø Zykluslänge":
    "Duración media",
  "Ø Periodendauer":
    "Duración media del periodo",
  "kürzester–längster":
    "más corto–más largo",
  "Schwankung":
    "Variación",
  "sehr gleichmäßig":
    "muy regular",
  "gleichmäßig":
    "regular",
  "schwankend":
    "variable",
  "stark schwankend":
    "muy variable",
  "Einträge lagen zu dicht beieinander und zählen nicht als eigener Zyklus.":
    "registros estaban demasiado juntos y no cuentan como un ciclo propio.",
  "Das beschreibt deine Einträge, es ist keine Diagnose. Wenn dein Zyklus dauerhaft stark schwankt oder sich plötzlich ändert, ist das einen ärztlichen Termin wert.":
    "Esto describe tus registros, no es un diagnóstico. Si tu ciclo es muy variable de forma continuada o cambia de repente, merece una cita médica.",
  "Zykluslängen":
    "Duración de los ciclos",
  "Energie pro Phase":
    "Energía por fase",
  "In Klammern: Tage mit Energie-Eintrag in dieser Phase.":
    "Entre paréntesis: días con registro de energía en esta fase.",
  "Symptome pro Phase":
    "Síntomas por fase",
  "Noch keine Symptome eingetragen — du findest sie im Reiter „Symptome“.":
    "Aún no hay síntomas registrados; los encontrarás en la pestaña «Síntomas».",
  "Noch keine Einträge in dieser Phase.":
    "Aún no hay registros en esta fase.",
  "erfassten Tagen je Phase entsteht daraus oben eine Beobachtung.":
    "días registrados por fase, arriba aparece una observación.",
  "Was du hier ankreuzt, wird im Reiter „Verlauf“ nach Zyklusphase ausgewertet.":
    "Lo que marques aquí se analiza por fase del ciclo en la pestaña «Historial».",
  "Ab":
    "A partir de",
  "an":
    "en",
  "In Klammern: Tage mit Energie-Eintrag in dieser Phase. Unter":
    "Entre paréntesis: días con registro de energía en esta fase. Por debajo de",
  "Tagen steht nur die Anzahl — für eine Einordnung ist das zu wenig.":
    "días solo se muestra el número: es demasiado poco para sacar conclusiones.",
  "Schritt":
    "Paso",
  "Ohne dieses Datum kann Rhythmus deine Zyklusphase nicht berechnen — und genau daran hängt alles Weitere. Ungefähr genügt, du kannst es jederzeit korrigieren.":
    "Sin esta fecha Rhythmus no puede calcular tu fase del ciclo, y todo lo demás depende de ella. Basta con una fecha aproximada, puedes corregirla cuando quieras.",
  "Trainingsfokus":
    "Enfoque del entrenamiento",
  "Nur wenn das gerade auf dich zutrifft":
    "Solo si esto te aplica ahora mismo",
  "Ohne Kinderwunsch":
    "Sin deseo de embarazo",
  "Ohne Schwangerschaft/Stillzeit":
    "Sin embarazo ni lactancia",
  "Kinderwunsch/Schwangerschaft":
    "Deseo de embarazo / embarazo",
  "Schwangerschaft":
    "Embarazo",
  "Postpartum":
    "Posparto",
  "Stillzeit":
    "Lactancia",
  "Kein Zielgewicht im Kopf? Lass das Feld einfach leer — dann rechnet Rhythmus mit deinem aktuellen Gewicht.":
    "¿No tienes un peso objetivo en mente? Deja el campo vacío: Rhythmus usará tu peso actual.",
  "Ein Wert liegt außerhalb des möglichen Bereichs — bitte noch einmal prüfen.":
    "Un valor está fuera del rango posible; revísalo, por favor.",
  "Gewicht, Größe und Alter braucht Rhythmus, um dein Kalorien- und Proteinziel zu berechnen. Ohne sie stünden dort Werte, die zu einer fremden Person gehören.":
    "Rhythmus necesita tu peso, altura y edad para calcular tus objetivos de calorías y proteína. Sin ellos, esas cifras serían de otra persona.",
  "Trage deine Periode ein — vergangene Zyklen kannst du dabei nachtragen.":
    "Registra tu periodo; de paso puedes añadir ciclos pasados.",
  "Zum Kalender — Periode eintragen oder nachtragen →":
    "Al calendario: registrar o añadir un periodo →",
  "Zum Kalender — weiteren Zyklus nachtragen →":
    "Al calendario: añadir otro ciclo →",
  "Bitte Körperdaten prüfen.":
    "Revisa tus datos corporales.",
  "Gewicht, Größe und Alter müssen ausgefüllt und plausibel sein — sie tragen dein Kalorien- und Proteinziel.":
    "El peso, la altura y la edad deben estar completos y ser plausibles: sostienen tus objetivos de calorías y proteína.",
};

const UNIT_EN: Record<string, string> = {
  g: "g",
  ml: "ml",
  EL: "tbsp",
  TL: "tsp",
  "Stück": "piece",
  Scheiben: "slices",
  Zehe: "clove",
  Handvoll: "handful",
  "": "",
};

/**
 * date-fns-Muster sind im Quelltext deutsch geschrieben ("8. September").
 * Mit englischer Locale allein wird daraus nicht "September 8" — die
 * Reihenfolge steckt im Muster selbst und muss mit uebersetzt werden.
 */
const DATE_PATTERN_ES: Record<string, string> = {
  "d. MMMM": "d 'de' MMMM",
  "d. MMMM yyyy": "d 'de' MMMM 'de' yyyy",
  "d. MMM": "d MMM",
  "EEEE, d. MMMM": "EEEE, d 'de' MMMM",
  "MMMM yyyy": "MMMM yyyy",
};

const DATE_PATTERN_EN: Record<string, string> = {
  "d. MMMM": "MMMM d",
  "d. MMMM yyyy": "MMMM d, yyyy",
  "d. MMM": "MMM d",
  "EEEE, d. MMMM": "EEEE, MMMM d",
  "MMMM yyyy": "MMMM yyyy",
};

/** Liefert das zur Sprache passende date-fns-Muster. */
export function datePattern(pattern: string, lang: Language): string {
  if (lang === "de") return pattern;
  if (lang === "es") return DATE_PATTERN_ES[pattern] ?? pattern;
  return DATE_PATTERN_EN[pattern] ?? pattern;
}

const UNIT_ES: Record<string, string> = {
  g: "g",
  ml: "ml",
  EL: "cda",
  TL: "cdta",
  "Stück": "unidad",
  Scheiben: "rebanadas",
  Zehe: "diente",
  Handvoll: "puñado",
  "": "",
};

/** Translates a known German string to English; falls back to the original text if no entry exists. */
export function t(text: string, lang: Language): string {
  if (lang === "de") return text;
  if (lang === "es") return DE_ES[text] ?? text;
  return DE_EN[text] ?? text;
}

/** Translates an ingredient unit abbreviation (g, EL, TL, Stück, …). */
export function translateUnit(unit: string, lang: Language): string {
  if (lang === "de") return unit;
  if (lang === "es") return UNIT_ES[unit] ?? unit;
  return UNIT_EN[unit] ?? unit;
}

/** "Heute" / "Morgen" / "in 5 Tagen" (or the English equivalent) for a day offset from today. */
export function formatRelativeDays(days: number, lang: Language): string {
  if (days === 0) return t("Heute", lang);
  if (days === 1) return t("Morgen", lang);
  if (lang === "en") return `in ${days} days`;
  if (lang === "es") return `en ${days} días`;
  return `in ${days} Tagen`;
}
