import { jsPDF } from "jspdf";
import regularUrl from "../assets/pdf-fonts/Poppins-Regular.ttf?url";
import semiUrl from "../assets/pdf-fonts/Poppins-SemiBold.ttf?url";
import boldUrl from "../assets/pdf-fonts/Poppins-Bold.ttf?url";
import { getPhaseSegments, parseLocalDateKey } from "./cycle";
import { t } from "./i18n";
import { symptomLabel } from "./symptoms";
import { blutungsStufe, type Zyklusbericht } from "./zyklusbericht";
import type { Language } from "./types";
import { SCHWELLE_ART, SCHWELLE_TEXT, TERMIN_UI, type Anlass } from "./terminFragen";

/**
 * Zeichnet den Zyklusbericht als A4-PDF (Handoff v4, Screen 10), ganz auf dem
 * Geraet. Masse im Design sind Pixel bei 96 dpi auf 794 × 1123; jsPDF rechnet
 * in Punkt, deshalb laeuft jede Angabe durch `p()` (× 0,75).
 *
 * Diese Datei wird nur beim Export nachgeladen – jsPDF und die Schriften
 * gehoeren nicht ins Startpaket.
 */

export interface BerichtOptionen {
  zyklen: boolean;
  symptome: boolean;
  blutung: boolean;
  /** Abschnitt "Für dein Gespräch" (terminFragen.ts). */
  fragen: boolean;
  name: boolean;
}

const p = (px: number) => px * 0.75;
const W = 794;
const H = 1123;
const RAND_X = 56;
const OBEN = 44;
const UNTEN = 32;
const INHALT = W - 2 * RAND_X;

const TINTE = "#2A1F38";
const GEDAEMPFT = "#6A5A7C";
const LINIE = "#EEE6EE";
const RAHMEN = "#E6DCE6";
const HEAT = ["#F5EFF3", "#F4CBD5", "#E28CA3", "#C8405F"];
const PHASEN = ["#C8405F", "#FFA43A", "#8646D2", "#1A6FC0"];

/** [25, 26, 27, 30] -> "25–27, 30" */
function tagSpanne(tage: number[]): string {
  const teile: string[] = [];
  for (let i = 0; i < tage.length; i++) {
    let j = i;
    while (j + 1 < tage.length && tage[j + 1] === tage[j] + 1) j++;
    teile.push(j > i ? `${tage[i]}–${tage[j]}` : String(tage[i]));
    i = j;
  }
  return teile.slice(0, 2).join(", ");
}

async function base64(url: string): Promise<string> {
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let s = "";
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
}

function datum(key: string | Date, lang: Language): string {
  const d = typeof key === "string" ? parseLocalDateKey(key) : key;
  return d.toLocaleDateString(lang === "en" ? "en-GB" : lang === "es" ? "es-ES" : "de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export async function erstelleZyklusberichtPdf(
  b: Zyklusbericht,
  opt: BerichtOptionen,
  meta: { name: string; alter: number | null; lang: Language; zyklusLaenge: number; periodenLaenge: number },
  anlaesse: Anlass[] = [],
): Promise<Uint8Array> {
  const { lang } = meta;
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const [r, s, f] = await Promise.all([base64(regularUrl), base64(semiUrl), base64(boldUrl)]);
  doc.addFileToVFS("Poppins-Regular.ttf", r);
  doc.addFont("Poppins-Regular.ttf", "Poppins", "normal");
  doc.addFileToVFS("Poppins-SemiBold.ttf", s);
  doc.addFont("Poppins-SemiBold.ttf", "PoppinsSemi", "normal");
  doc.addFileToVFS("Poppins-Bold.ttf", f);
  doc.addFont("Poppins-Bold.ttf", "Poppins", "bold");
  let logo: string | null = null;
  try {
    logo = "data:image/png;base64," + (await base64("/logo-mark.png"));
  } catch {
    logo = null;
  }

  const schrift = (gewicht: 400 | 600 | 700, px: number, farbe = TINTE) => {
    if (gewicht === 600) doc.setFont("PoppinsSemi", "normal");
    else doc.setFont("Poppins", gewicht === 700 ? "bold" : "normal");
    doc.setFontSize(p(px));
    doc.setTextColor(farbe);
  };
  const text = (x: number, y: number, s: string, opts?: { align?: "left" | "right" | "center"; maxWidth?: number }) =>
    doc.text(s, p(x), p(y), { baseline: "top", align: opts?.align, maxWidth: opts?.maxWidth ? p(opts.maxWidth) : undefined });
  const rect = (x: number, y: number, w: number, h: number, fill: string, radius = 0) => {
    doc.setFillColor(fill);
    if (radius) doc.roundedRect(p(x), p(y), p(w), p(h), p(radius), p(radius), "F");
    else doc.rect(p(x), p(y), p(w), p(h), "F");
  };
  const linie = (x1: number, y1: number, x2: number, y2: number, farbe: string, breite = 1) => {
    doc.setDrawColor(farbe);
    doc.setLineWidth(p(breite));
    doc.line(p(x1), p(y1), p(x2), p(y2));
  };

  // ---------- Kopf ----------
  function kopf(klein: boolean): number {
    let y = OBEN;
    const logoGr = klein ? 24 : 36;
    if (logo) doc.addImage(logo, "PNG", p(RAND_X), p(y), p(logoGr), p(logoGr));
    schrift(700, klein ? 14 : 18);
    text(RAND_X + logoGr + 10, y + (klein ? 2 : 2), "rhythmus");
    if (!klein) {
      schrift(400, 10.5, GEDAEMPFT);
      text(RAND_X + logoGr + 10, y + 24, t("Selbst erfasste Zyklusdaten", lang));
    }
    schrift(700, klein ? 16 : 26);
    text(W - RAND_X, y - (klein ? 0 : 4), t("Zyklusbericht", lang), { align: "right" });
    if (!klein) {
      schrift(400, 10.5, GEDAEMPFT);
      text(W - RAND_X, y + 30, `${t("Erstellt am", lang)} ${datum(new Date(), lang)}`, { align: "right" });
    }
    y += klein ? 34 : 52;
    linie(RAND_X, y, W - RAND_X, y, "#3D2B52", 2);
    return y + 16;
  }

  function fuss() {
    const seiten = doc.getNumberOfPages();
    for (let i = 1; i <= seiten; i++) {
      doc.setPage(i);
      const y = H - UNTEN - 30;
      linie(RAND_X, y, W - RAND_X, y, LINIE);
      schrift(400, 9.5, GEDAEMPFT);
      text(
        RAND_X,
        y + 8,
        t("Selbst erfasste Angaben aus der App Rhythmus. Der Bericht ersetzt keine ärztliche Untersuchung und stellt keine Diagnose.", lang),
        { maxWidth: INHALT - 110 },
      );
      text(W - RAND_X, y + 8, `${t("Seite", lang)} ${i} ${t("von", lang)} ${seiten}`, { align: "right" });
    }
  }

  const unten = H - UNTEN - 44;
  let y = kopf(false);
  function platz(hoehe: number) {
    if (y + hoehe > unten) {
      doc.addPage();
      y = kopf(true);
    }
  }
  const eyebrow = (s: string) => {
    schrift(700, 10.5, GEDAEMPFT);
    text(RAND_X, y, s.toUpperCase());
    y += 20;
  };

  // ---------- Meta ----------
  const spalte = INHALT / 4;
  const zeitraum = b.von && b.bis ? `${datum(b.von, lang)} – ${datum(b.bis, lang)}` : "–";
  [
    [t("Name", lang), opt.name && meta.name ? meta.name : t("nicht angegeben", lang)],
    [t("Alter", lang), meta.alter ? String(meta.alter) : "–"],
    [t("Zeitraum", lang), zeitraum],
    [t("Erfasste Zyklen", lang), String(b.zyklen.length)],
  ].forEach(([label, wert], i) => {
    schrift(700, 10.5, GEDAEMPFT);
    text(RAND_X + i * spalte, y, label.toUpperCase());
    schrift(600, 14);
    text(RAND_X + i * spalte, y + 16, wert, { maxWidth: spalte - 12 });
  });
  y += 56;

  // ---------- Kennzahlen ----------
  const top = b.heatmap[0];
  const kacheln: [string, string, string][] = [
    [
      t("Ø Zykluslänge", lang),
      b.schnittLaenge !== null ? `${String(b.schnittLaenge).replace(".", lang === "en" ? "." : ",")} ${t("Tage", lang)}` : "–",
      b.kuerzester !== null ? `${t("Spanne", lang)} ${b.kuerzester}–${b.laengster}` : "",
    ],
    [
      t("Ø Periodendauer", lang),
      b.schnittPeriode !== null ? `${String(b.schnittPeriode).replace(".", lang === "en" ? "." : ",")} ${t("Tage", lang)}` : "–",
      b.kuerzestePeriode !== null ? `${t("Spanne", lang)} ${b.kuerzestePeriode}–${b.laengstePeriode}` : "",
    ],
    [
      t("Häufigstes Symptom", lang),
      top ? t(symptomLabel(top.symptom), lang) : "–",
      top
        ? `${t("Tag", lang)} ${tagSpanne(top.spitzenTage)} · ${top.zyklenMit}/${b.zyklen.length} ${t("Zyklen", lang)}`
        : "",
    ],
    [t("Aktueller Zyklus", lang), b.aktuellerTag ? `${t("Tag", lang)} ${b.aktuellerTag}` : "–", ""],
  ];
  const kw = (INHALT - 3 * 10) / 4;
  kacheln.forEach(([label, wert, sub], i) => {
    const x = RAND_X + i * (kw + 10);
    doc.setDrawColor(RAHMEN);
    doc.setLineWidth(p(1));
    doc.roundedRect(p(x), p(y), p(kw), p(78), p(10), p(10), "S");
    schrift(700, 9.5, GEDAEMPFT);
    text(x + 12, y + 12, label.toUpperCase(), { maxWidth: kw - 24 });
    schrift(700, 16);
    text(x + 12, y + 30, wert, { maxWidth: kw - 24 });
    schrift(400, 10, GEDAEMPFT);
    if (sub) text(x + 12, y + 54, sub, { maxWidth: kw - 24 });
  });
  y += 78 + 22;

  // ---------- Zyklen im Überblick ----------
  if (opt.zyklen && b.zyklen.length) {
    platz(60 + 26 * Math.min(b.zyklen.length, 6));
    eyebrow(t("Zyklen im Überblick", lang));
    const spalten = [40, 110, 0, 90, 120, 80];
    const flex = INHALT - spalten.reduce((a, c) => a + c, 0);
    spalten[2] = flex;
    const xs = spalten.reduce<number[]>((acc, _w, i) => [...acc, i === 0 ? RAND_X : acc[i - 1] + spalten[i - 1]], []);
    const kopfzeile = [t("Nr.", lang), t("Beginn", lang), t("Zykluslänge", lang), t("Periode", lang), t("Stärkste Blutung", lang), t("Symptome", lang)];
    schrift(700, 9.5, GEDAEMPFT);
    kopfzeile.forEach((k, i) => text(xs[i], y, k.toUpperCase()));
    y += 18;
    linie(RAND_X, y, W - RAND_X, y, LINIE);
    const maxL = Math.max(...b.zyklen.map((z) => z.laenge), 1);
    for (const z of b.zyklen) {
      platz(26);
      schrift(400, 11.5);
      text(xs[0], y + 7, String(z.nr));
      text(xs[1], y + 7, datum(z.beginn, lang));
      const bw = flex - 60;
      rect(xs[2], y + 10, bw, 7, "#F3EDF4", 3.5);
      rect(xs[2], y + 10, (bw * z.laenge) / maxL, 7, "#9C84B8", 3.5);
      schrift(600, 11.5);
      text(xs[2] + bw + 8, y + 7, `${z.laenge} ${t("T.", lang)}`);
      schrift(400, 11.5);
      text(xs[3], y + 7, z.periode ? `${z.periode} ${t("Tage", lang)}` : "–");
      text(xs[4], y + 7, z.staerksteBlutung ? t(symptomLabel(z.staerksteBlutung), lang) : "–");
      text(xs[5], y + 7, String(z.symptomTage));
      y += 26;
      linie(RAND_X, y, W - RAND_X, y, LINIE);
    }
    y += 20;
  }

  // ---------- Symptome nach Zyklustag ----------
  if (opt.symptome) {
    const zeilen = b.heatmap;
    platz(96 + 18 * Math.max(zeilen.length, 1));
    eyebrow(t("Symptome nach Zyklustag", lang));
    const labelW = 130;
    const legendeW = 92;
    const zellenW = INHALT - labelW - legendeW - 12;
    const zw = zellenW / 30;
    const x0 = RAND_X + labelW;
    // Phasenband (errechnet)
    const seg = getPhaseSegments(meta.zyklusLaenge, meta.periodenLaenge);
    let xp = x0;
    [seg.menstruation, seg.follikel, seg.ovulation, seg.luteal].forEach((tage, i) => {
      const w = Math.min(tage, 30 - (xp - x0) / zw) * zw;
      if (w > 0) rect(xp, y, w, 6, PHASEN[i]);
      xp += Math.max(w, 0);
    });
    schrift(400, 9, GEDAEMPFT);
    text(RAND_X, y - 2, t("Phase (errechnet)", lang));
    y += 10;
    [1, 5, 10, 15, 20, 25, 30].forEach((tag) => text(x0 + (tag - 0.5) * zw, y, String(tag), { align: "center" }));
    y += 16;
    if (zeilen.length === 0) {
      schrift(400, 11, GEDAEMPFT);
      text(RAND_X, y, t("Im gewählten Zeitraum sind keine Symptome eingetragen.", lang));
      y += 22;
    }
    const legendeY = y;
    for (const z of zeilen) {
      schrift(400, 11);
      text(RAND_X, y + 1, t(symptomLabel(z.symptom), lang), { maxWidth: labelW - 10 });
      z.stufen.forEach((st, i) => rect(x0 + i * zw + 0.8, y, zw - 1.6, 14, HEAT[st], 3));
      y += 18;
    }
    // Legende rechts
    const lx = W - RAND_X - legendeW + 8;
    [
      [0, t("nie", lang)],
      [1, t("selten", lang)],
      [2, t("manchmal", lang)],
      [3, t("häufig", lang)],
    ].forEach(([st, label], i) => {
      rect(lx, legendeY + i * 18, 12, 12, HEAT[st as number], 3);
      schrift(400, 9.5, GEDAEMPFT);
      text(lx + 18, legendeY + i * 18, label as string);
    });
    y = Math.max(y, legendeY + 4 * 18) + 4;
    schrift(400, 9.5, GEDAEMPFT);
    text(
      RAND_X,
      y,
      `${t("Farbe = Anteil der Zyklen, in denen das Symptom an diesem Zyklustag eingetragen wurde (n =", lang)} ${b.zyklen.length}). ${t("Selten: unter einem Drittel, manchmal: bis zwei Drittel, häufig: mehr.", lang)}`,
      { maxWidth: INHALT },
    );
    y += 36;
  }

  // ---------- Blutungsstärke ----------
  if (opt.blutung) {
    platz(140);
    eyebrow(t("Blutungsstärke Tag 1–7", lang));
    const chartH = 64;
    const sw = 64;
    b.blutung.forEach((wert, i) => {
      const x = RAND_X + i * (sw + 14);
      rect(x, y, sw, chartH, "#F7F2F6", 6);
      if (wert !== null) {
        const h = (wert / 3) * chartH;
        const farbe = wert >= 2.5 ? "#C8405F" : wert >= 1.5 ? "#E28CA3" : "#F4CBD5";
        rect(x, y + chartH - h, sw, h, farbe, 6);
      }
      schrift(600, 10.5);
      text(x + sw / 2, y + chartH + 6, `${t("Tag", lang)} ${i + 1}`, { align: "center" });
      schrift(400, 9.5, GEDAEMPFT);
      text(x + sw / 2, y + chartH + 20, wert !== null ? t(blutungsStufe(wert), lang) : "–", { align: "center" });
    });
    y += chartH + 40;
    schrift(400, 9.5, GEDAEMPFT);
    text(
      RAND_X,
      y,
      `${t("Mittelwert über", lang)} ${b.blutungZyklen} ${t("Zyklen mit Eintrag. Skala: Schmier 0,5 · Leicht 1 · Mittel 2 · Stark 3.", lang)}`,
      { maxWidth: INHALT },
    );
    y += 24;
  }

  // ---------- Für dein Gespräch ----------
  if (opt.fragen && b.zyklen.length >= 2) {
    const ui = TERMIN_UI[lang];
    /** Schreibt einen umbrechenden Absatz und rückt y weiter; bricht bei Bedarf die Seite um. */
    const absatz = (s: string, px: number, farbe: string, gewicht: 400 | 600 | 700 = 400, einzug = 0, nach = 6) => {
      schrift(gewicht, px, farbe);
      const zeilen = doc.splitTextToSize(s, p(INHALT - einzug)) as string[];
      const zh = px * 1.45;
      platz(zeilen.length * zh);
      zeilen.forEach((z, i) => text(RAND_X + einzug, y + i * zh, z));
      y += zeilen.length * zh + nach;
    };
    platz(90);
    eyebrow(ui.titel);
    absatz(ui.einleitung, 9.5, GEDAEMPFT, 400, 0, 3);
    absatz(SCHWELLE_TEXT[lang].pruefung, 9, GEDAEMPFT, 400, 0, 10);
    if (anlaesse.length === 0) absatz(ui.leer, 10.5, TINTE);
    for (const a of anlaesse) {
      platz(80);
      absatz(a.titel, 12.5, TINTE, 600, 0, 3);
      absatz(a.beobachtung, 10.5, TINTE, 400, 0, 3);
      absatz(a.hinweis, 9.5, GEDAEMPFT, 400, 0, 3);
      absatz(SCHWELLE_TEXT[lang][SCHWELLE_ART[a.id]], 9, GEDAEMPFT, 400, 0, 5);
      absatz(ui.fragen, 9.5, GEDAEMPFT, 700, 0, 3);
      a.fragen.forEach((f, i) => absatz(`•  ${f}`, 10.5, TINTE, 400, 8, i === a.fragen.length - 1 ? 14 : 2));
    }
  }

  fuss();
  return new Uint8Array(doc.output("arraybuffer"));
}
