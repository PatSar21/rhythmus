#!/usr/bin/env python3
"""Einmalig (29.09.2026): Gerichte, deren Titel für vegetarisch/vegan noch Fleisch,
Fisch, Ei oder Milchprodukte nannte, obwohl die Zutat schon ersetzt wird.
Setzt vegetarianTitle/veganTitle in recipes.ts und trägt EN/ES in i18n.ts nach."""
import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
REC = ROOT / "src/lib/recipes.ts"
I18N = ROOT / "src/lib/i18n.ts"

# Originaltitel -> {"veg"/"vegan": (DE, EN, ES)}
FIX = {
 "Bärlauch-Linsensalat mit Radieschen und Ei": {"vegan": ("Bärlauch-Linsensalat mit Radieschen und Räuchertofu", "Wild garlic and lentil salad with radishes and smoked tofu", "Ensalada de lentejas y ajo de oso con rabanitos y tofu ahumado")},
 "Mangold-Kichererbsen-Pfanne mit Zitrone und Feta": {"vegan": ("Mangold-Kichererbsen-Pfanne mit Zitrone und veganem Feta", "Chard and chickpea pan with lemon and vegan feta", "Salteado de acelgas y garbanzos con limón y feta vegano")},
 "Spargel-Kartoffel-Pfanne mit pochiertem Ei": {"vegan": ("Spargel-Kartoffel-Pfanne mit Seidentofu", "Asparagus and potato pan with silken tofu", "Salteado de espárragos y patatas con tofu sedoso")},
 "Lachs mit grünem Spargel und Frühkartoffeln": {"veg": ("Räuchertofu mit grünem Spargel und Frühkartoffeln", "Smoked tofu with green asparagus and new potatoes", "Tofu ahumado con espárragos verdes y patatas nuevas")},
 "Spinat-Linsen-Dal mit Joghurt": {"vegan": ("Spinat-Linsen-Dal mit Pflanzenjoghurt", "Spinach and lentil dal with plant-based yogurt", "Dal de lentejas y espinacas con yogur vegetal")},
 "Rhabarber-Kompott mit Skyr und Haferknusper": {"vegan": ("Rhabarber-Kompott mit Sojajoghurt und Haferknusper", "Rhubarb compote with soy yoghurt and oat crunch", "Compota de ruibarbo con yogur de soja y crujiente de avena")},
 "Erdbeer-Spinat-Salat mit Ziegenkäse und Walnüssen": {"vegan": ("Erdbeer-Spinat-Salat mit veganem Frischkäse und Walnüssen", "Strawberry and spinach salad with vegan cream cheese and walnuts", "Ensalada de fresas y espinacas con queso crema vegano y nueces")},
 "Kohlrabi-Schnitzel mit Kräuterquark und Kartoffeln": {"vegan": ("Kohlrabi-Schnitzel mit Kräuter-Sojajoghurt und Kartoffeln", "Kohlrabi schnitzel with herb soy yoghurt and potatoes", "Escalope de colinabo con yogur de soja a las hierbas y patatas")},
 "Ofenkürbis mit Kichererbsen, Feta und Kürbiskernen": {"vegan": ("Ofenkürbis mit Kichererbsen, veganem Feta und Kürbiskernen", "Roast pumpkin with chickpeas, vegan feta and pumpkin seeds", "Calabaza al horno con garbanzos, feta vegano y pipas de calabaza")},
 "Zwetschgen-Quark mit Haferflocken und Walnüssen": {"vegan": ("Zwetschgen-Sojajoghurt mit Haferflocken und Walnüssen", "Plum soy yoghurt with oats and walnuts", "Yogur de soja con ciruelas, copos de avena y nueces")},
 "Wirsing-Hackpfanne mit Kartoffeln": {"veg": ("Wirsingpfanne mit Sojaschnetzeln und Kartoffeln", "Savoy cabbage pan with soy chunks and potatoes", "Salteado de col rizada con soja texturizada y patatas")},
 "Gegrilltes Gemüse mit Bulgur, Minze und Feta": {"vegan": ("Gegrilltes Gemüse mit Bulgur, Minze und veganem Feta", "Grilled vegetables with bulgur, mint and vegan feta", "Verduras a la parrilla con bulgur, menta y feta vegano")},
 "Räucherfisch mit Gurken-Dill-Salat und Kartoffeln": {"veg": ("Räuchertofu mit Gurken-Dill-Salat und Kartoffeln", "Smoked tofu with cucumber and dill salad and potatoes", "Tofu ahumado con ensalada de pepino y eneldo y patatas")},
 "Vollkorn-Wrap mit Hüttenkäse, Möhre und Kichererbsen": {"vegan": ("Vollkorn-Wrap mit veganem Frischkäse, Möhre und Kichererbsen", "Wholegrain wrap with vegan cream cheese, carrot and chickpeas", "Wrap integral con queso crema vegano, zanahoria y garbanzos")},
 "Ofen-Lachs mit Brokkoli, Kartoffeln und Dill-Joghurt": {
   "veg": ("Ofen-Räuchertofu mit Brokkoli, Kartoffeln und Dill-Joghurt", "Baked smoked tofu with broccoli, potatoes and dill yogurt", "Tofu ahumado al horno con brócoli, patatas y yogur al eneldo"),
   "vegan": ("Ofen-Räuchertofu mit Brokkoli, Kartoffeln und Dill-Pflanzenjoghurt", "Baked smoked tofu with broccoli, potatoes and dill plant-based yogurt", "Tofu ahumado al horno con brócoli, patatas y yogur vegetal al eneldo")},
 "Bunte Bohnenpfanne mit Ei und Vollkornbrot": {"vegan": ("Bunte Bohnenpfanne mit Räuchertofu und Vollkornbrot", "Colourful bean pan with smoked tofu and wholegrain bread", "Salteado de alubias de colores con tofu ahumado y pan integral")},
 "Hähnchen-Gemüse-Suppe mit Vollkornnudeln": {"veg": ("Räuchertofu-Gemüse-Suppe mit Vollkornnudeln", "Smoked tofu and vegetable soup with wholegrain pasta", "Sopa de verduras con tofu ahumado y pasta integral")},
 "Herzhafter Buchweizen mit Linsen, Ei und Petersilie": {"vegan": ("Herzhafter Buchweizen mit Linsen, Räuchertofu und Petersilie", "Savoury buckwheat with lentils, smoked tofu and parsley", "Trigo sarraceno salado con lentejas, tofu ahumado y perejil")},
 "Kichererbsen-Rührei mit Paprika und Kresse": {"vegan": ("Kichererbsen-Tofu-Rührei mit Paprika und Kresse", "Chickpea and tofu scramble with pepper and cress", "Revuelto de garbanzos y tofu con pimiento y berros")},
 "Haferpfannkuchen mit Ricotta und Aprikosenkompott": {"vegan": ("Haferpfannkuchen mit veganem Frischkäse und Aprikosenkompott", "Oat pancakes with vegan cream cheese and apricot compote", "Tortitas de avena con queso crema vegano y compota de albaricoque")},
 "Skyr mit Himbeeren, Haferflocken und Kürbiskernen": {"vegan": ("Sojajoghurt mit Himbeeren, Haferflocken und Kürbiskernen", "Soy yoghurt with raspberries, oats and pumpkin seeds", "Yogur de soja con frambuesas, copos de avena y pipas de calabaza")},
 "Dinkel-Porridge mit Feige, Walnuss und Joghurt": {"vegan": ("Dinkel-Porridge mit Feige, Walnuss und Pflanzenjoghurt", "Spelt porridge with fig, walnut and plant-based yogurt", "Porridge de espelta con higo, nuez y yogur vegetal")},
 "Buchweizen-Bowl mit Ofengemüse, Kürbiskernen und Joghurt": {"vegan": ("Buchweizen-Bowl mit Ofengemüse, Kürbiskernen und Pflanzenjoghurt", "Buckwheat bowl with roast vegetables, pumpkin seeds and plant-based yogurt", "Bowl de trigo sarraceno con verduras al horno, pipas de calabaza y yogur vegetal")},
 "Ofenkartoffeln mit Kräuterquark, Leinöl und Bohnensalat": {"vegan": ("Ofenkartoffeln mit Kräuter-Sojajoghurt, Leinöl und Bohnensalat", "Baked potatoes with herb soy yoghurt, linseed oil and bean salad", "Patatas al horno con yogur de soja a las hierbas, aceite de linaza y ensalada de alubias")},
 "Vollkornrisotto mit Erbsen, Mandeln und Parmesan": {"vegan": ("Vollkornrisotto mit Erbsen, Mandeln und Hefeflocken", "Wholegrain risotto with peas, almonds and nutritional yeast", "Risotto integral con guisantes, almendras y levadura nutricional")},
 "Hafer-Gemüse-Risotto mit Kürbiskernen und Parmesan": {"vegan": ("Hafer-Gemüse-Risotto mit Kürbiskernen und Hefeflocken", "Oat and vegetable risotto with pumpkin seeds and nutritional yeast", "Risotto de avena y verduras con pipas de calabaza y levadura nutricional")},
 "Hirse-Gemüse-Salat mit Sonnenblumenkernen und Feta": {"vegan": ("Hirse-Gemüse-Salat mit Sonnenblumenkernen und veganem Feta", "Millet and vegetable salad with sunflower seeds and vegan feta", "Ensalada de mijo y verduras con pipas de girasol y feta vegano")},
 "Bärlauch-Bohnen-Pfanne mit Vollkornbrot und Ei": {"vegan": ("Bärlauch-Bohnen-Pfanne mit Vollkornbrot und Räuchertofu", "Wild garlic and bean pan with wholegrain bread and smoked tofu", "Salteado de alubias con ajo de oso, pan integral y tofu ahumado")},
 "Gefüllte Aubergine mit Bulgur, Kichererbsen und Joghurt": {"vegan": ("Gefüllte Aubergine mit Bulgur, Kichererbsen und Pflanzenjoghurt", "Stuffed aubergine with bulgur, chickpeas and plant-based yogurt", "Berenjena rellena de bulgur y garbanzos con yogur vegetal")},
 "Gegrillter Halloumi mit Quinoa-Tabouleh und Kürbiskernen": {"vegan": ("Gegrillter Räuchertofu mit Quinoa-Tabouleh und Kürbiskernen", "Grilled smoked tofu with quinoa tabbouleh and pumpkin seeds", "Tofu ahumado a la parrilla con tabulé de quinoa y pipas de calabaza")},
 "Rosenkohl-Hirse-Pfanne mit Walnüssen und Ziegenkäse": {"vegan": ("Rosenkohl-Hirse-Pfanne mit Walnüssen und veganem Frischkäse", "Brussels sprouts and millet pan with walnuts and vegan cream cheese", "Salteado de coles de Bruselas y mijo con nueces y queso crema vegano")},
}

rec = REC.read_text(encoding="utf-8")
en_neu, es_neu = [], []
for titel, var in FIX.items():
    zeile = f'    title: "{titel}",\n'
    assert rec.count(zeile) == 1, titel
    add = ""
    if "veg" in var:
        add += f'    vegetarianTitle: "{var["veg"][0]}",\n'
    if "vegan" in var:
        add += f'    veganTitle: "{var["vegan"][0]}",\n'
    rec = rec.replace(zeile, zeile + add)
    for de, en, es in var.values():
        en_neu.append(f'  "{de}": "{en}",\n'); es_neu.append(f'  "{de}": "{es}",\n')
REC.write_text(rec, encoding="utf-8")

src = I18N.read_text(encoding="utf-8")
def einfuegen(src, marke, zeilen):
    i = src.index(marke); j = src.index("\n};", i)
    return src[:j + 1] + "  // Diät-Titel, 29.09.2026\n" + "".join(zeilen) + src[j + 1:]
src = einfuegen(src, "const DE_EN", en_neu)
src = einfuegen(src, "const DE_ES", es_neu)
I18N.write_text(src, encoding="utf-8")
print(len(FIX), "Gerichte korrigiert")
