#!/usr/bin/env node
// Store-Screenshots aus der laufenden Web-App aufnehmen – drei Sprachen, sechs Bildschirme.
//
// Aufruf:  node store-screenshots/aufnahme.mjs [http://localhost:5173]
//
// Warum nicht mehr aus dem Simulator: Die Rohbilder für Deutsch lagen nicht im
// Repository, Demo-Daten liessen sich in der WKWebView nicht einspielen, und
// nach jeder Textänderung (1.6.0: beschreiben statt anweisen) mussten alle
// Bilder von Hand neu entstehen. Die App ist dieselbe Web-Oberfläche; die
// Statusleiste und die Abstände der iPhone-Hülle (Dynamic Island oben,
// Home-Indikator unten) werden hier nachgebildet.
//
// Ergebnis:
//   store-screenshots/<sprache>-raw/*.png   1320 x 2868, mit Statusleiste (Apple)
//   play-assets/screenshots{,-en,-es}/*.png 1320 x 2640, ohne Statusleiste (Play)
// Danach `python3 store-screenshots/build.py` (Apple-Größen, ohne Alpha) und
// `python3 store-screenshots/play-beschriften.py` (beschriftete Play-Fassung).
//
// Braucht: Google Chrome, einen laufenden Dev- oder Preview-Server.

import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url));
const REPO = join(HIER, "..");
const BASIS = process.argv[2] ?? "http://localhost:5173";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9333;

// Bildschirme: Pfad, Dateiname je Sprache.
const SCREENS = [
  { pfad: "/", name: { de: "01-heute", en: "01-today", es: "01-hoy" } },
  { pfad: "/zyklus", name: { de: "02-zyklus", en: "02-cycle", es: "02-ciclo" } },
  { pfad: "/ernaehrung?tab=woche", name: { de: "03-ernaehrung", en: "03-nutrition", es: "03-alimentacion" } },
  { pfad: "/sport", name: { de: "04-training", en: "04-training", es: "04-entrenamiento" } },
  { pfad: "/themen", name: { de: "05-wissen", en: "05-knowledge", es: "05-conocimiento" } },
  // Seit 1.7.0 ist der Kalender ein Reiter von Zyklus; /kalender leitet nur um.
  { pfad: "/zyklus?tab=kalender", name: { de: "06-kalender", en: "06-calendar", es: "06-calendario" } },
  // Seit 1.8.0 bis zum Abschnitt "Für dein Gespräch" gescrollt, dazu die Datenseite.
  { pfad: "/zyklus/bericht", name: { de: "07-bericht", en: "07-report", es: "07-informe" }, scroll: ".termin" },
  { pfad: "/profil/daten", name: { de: "08-daten", en: "08-data", es: "08-datos" } },
];

// ---------- Demo-Daten: "Lena", Periode seit gestern ----------

const pad = (n) => String(n).padStart(2, "0");
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const plus = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

function demoDaten(lang) {
  const heute = new Date();
  heute.setHours(12, 0, 0, 0);
  const start = plus(heute, -1); // Zyklustag 2
  const perioden = [];
  const laengen = [28, 29, 27, 28, 30, 28];
  let s = start;
  for (let i = 0; i < laengen.length; i++) {
    s = plus(s, -laengen[i]);
    perioden.unshift({ id: `p${i}`, startDate: key(s), endDate: key(plus(s, 4)) });
  }
  perioden.push({ id: "aktuell", startDate: key(start), endDate: null });

  // Energie: fester Zufall, damit jede Aufnahme gleich aussieht.
  let saat = 7;
  const zufall = () => ((saat = (saat * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const checkIns = [];
  for (let d = -60; d < 0; d++) {
    if (zufall() > 0.8) continue;
    const x = zufall();
    checkIns.push({ date: key(plus(heute, d)), level: x < 0.2 ? "niedrig" : x < 0.6 ? "ok" : "gut" });
  }
  checkIns.push({ date: key(heute), level: "gut" });

  // Symptome: Müdigkeit an drei Tagen vor jeder Periode, damit der
  // Zyklusbericht (seit 1.8.0) einen – bewusst unaufgeregten – Anlass zeigt.
  const symptome = [];
  for (const p of perioden) {
    const s0 = new Date(p.startDate + "T12:00:00");
    symptome.push({ date: key(s0), symptoms: ["blutung_mittel"] });
    if (p.id === "p5") continue; // der älteste Zyklus hat kein "davor"
    for (const t of [-3, -2, -1]) symptome.push({ date: key(plus(s0, t)), symptoms: ["muedigkeit"] });
  }

  // Wochenplan: Montag der laufenden Woche abgehakt, falls schon vorbei.
  const montag = plus(heute, -((heute.getDay() + 6) % 7));
  const erledigt = montag < heute ? [key(montag)] : [];

  const supps =
    lang === "en"
      ? [{ id: "c1", name: "Vitamin D3", doseLabel: "20 µg" }, { id: "c2", name: "Magnesium", doseLabel: "as on the pack" }]
      : lang === "es"
        ? [{ id: "c1", name: "Vitamina D3", doseLabel: "20 µg" }, { id: "c2", name: "Magnesio", doseLabel: "según el envase" }]
        : [{ id: "c1", name: "Vitamin D3", doseLabel: "20 µg" }, { id: "c2", name: "Magnesium", doseLabel: "laut Packung" }];

  return {
    "rhythmus:session": JSON.stringify("2026-03-01T09:00:00.000Z"),
    "rhythmus:profile": JSON.stringify({
      name: "Lena",
      lifeStage: "aufbau",
      lastPeriodStart: key(start),
      cycleLength: 28,
      dietType: "omnivor",
      weightKg: 64,
      heightCm: 168,
      age: 29,
      targetWeightKg: 64,
      language: lang,
      trainingDaysPerWeek: 4,
      trainingIntensity: "moderat",
      onboardingComplete: true,
    }),
    "rhythmus:walkthroughSeen": "1",
    "rhythmus:neuGesehen": "1.8.0",
    "rhythmus:symptomLogs": JSON.stringify(symptome),
    "rhythmus:periodLogs": JSON.stringify(perioden),
    "rhythmus:checkIns": JSON.stringify(checkIns),
    "rhythmus:completedWorkouts": JSON.stringify(erledigt),
    "rhythmus:customSupplements": JSON.stringify(supps),
    "rhythmus:supplementAuswahl": "1",
    "rhythmus-theme": "light",
  };
}

// ---------- iPhone-Hülle nachbilden ----------

const STATUSLEISTE = `
<div id="__sb" style="position:fixed;top:0;left:0;right:0;height:59px;z-index:9999;pointer-events:none;background:#faf3ec;
  font:600 17px -apple-system,'SF Pro Text',system-ui;color:#1c1c1e">
  <span style="position:absolute;left:52px;top:19px">9:41</span>
  <span style="position:absolute;left:50%;top:11px;width:125px;height:37px;margin-left:-62px;background:#000;border-radius:20px"></span>
  <svg style="position:absolute;right:30px;top:21px" width="78" height="14" viewBox="0 0 78 14">
    <rect x="0" y="9" width="3" height="4" rx="1" fill="#1c1c1e"/><rect x="5" y="6" width="3" height="7" rx="1" fill="#1c1c1e"/>
    <rect x="10" y="3" width="3" height="10" rx="1" fill="#1c1c1e"/><rect x="15" y="0" width="3" height="13" rx="1" fill="#1c1c1e"/>
    <path d="M32 3.5a10 10 0 0 1 14 0l-1.6 1.7a7.7 7.7 0 0 0-10.8 0zM35 6.8a5.6 5.6 0 0 1 8 0l-1.7 1.7a3.2 3.2 0 0 0-4.6 0zM39 12.5l-2-2a2.8 2.8 0 0 1 4 0z" fill="#1c1c1e"/>
    <rect x="53" y="1" width="22" height="12" rx="3.5" fill="none" stroke="#1c1c1e" stroke-opacity=".4"/>
    <rect x="55" y="3" width="18" height="8" rx="2" fill="#1c1c1e"/><rect x="76" y="5" width="1.5" height="4" rx=".7" fill="#1c1c1e" fill-opacity=".4"/>
  </svg>
</div>`;

const HUELLE_CSS = `
.appbar{padding-top:calc(8px + 59px)!important}
.backbar{padding-top:calc(16px + 59px)!important}
.tabbar{padding-bottom:calc(8px + 34px)!important}
.app-body{padding-bottom:calc(104px + 34px)!important}
`;

// ---------- Chrome fernsteuern ----------

const warte = (ms) => new Promise((r) => setTimeout(r, ms));

async function starteChrome() {
  const profil = join(HIER, ".chrome-profil");
  rmSync(profil, { recursive: true, force: true });
  const p = spawn(CHROME, [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profil}`,
    "--hide-scrollbars",
    "--no-first-run",
    "about:blank",
  ]);
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const liste = await r.json();
      const seite = liste.find((t) => t.type === "page");
      if (seite) return { prozess: p, ws: seite.webSocketDebuggerUrl, profil };
    } catch {}
    await warte(200);
  }
  throw new Error("Chrome startet nicht");
}

function cdp(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const offen = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && offen.has(m.id)) {
      const { ok, fehler } = offen.get(m.id);
      offen.delete(m.id);
      m.error ? fehler(new Error(JSON.stringify(m.error))) : ok(m.result);
    }
  };
  const bereit = new Promise((r) => (ws.onopen = r));
  const senden = async (method, params = {}) => {
    await bereit;
    return new Promise((ok, fehler) => {
      offen.set(++id, { ok, fehler });
      ws.send(JSON.stringify({ id, method, params }));
    });
  };
  return { senden, schliessen: () => ws.close() };
}

async function auswerten(c, ausdruck) {
  const r = await c.senden("Runtime.evaluate", { expression: ausdruck, awaitPromise: true, returnByValue: true });
  return r.result?.value;
}

async function aufnehmen(c, hoehe, mitHuelle, ziel, scroll) {
  await c.senden("Emulation.setDeviceMetricsOverride", { width: 440, height: hoehe, deviceScaleFactor: 3, mobile: true });
  await warte(400);
  if (mitHuelle) {
    await auswerten(
      c,
      `(()=>{const s=document.createElement('style');s.id='__h';s.textContent=${JSON.stringify(HUELLE_CSS)};document.head.appendChild(s);
        document.body.insertAdjacentHTML('beforeend',${JSON.stringify(STATUSLEISTE)});})()`,
    );
  }
  await auswerten(
    c,
    scroll
      ? `(()=>{const e=document.querySelector(${JSON.stringify(scroll)});window.scrollTo(0,e?e.getBoundingClientRect().top+scrollY-${mitHuelle ? 150 : 90}:0)})()`
      : "window.scrollTo(0,0)",
  );
  await warte(700);
  const bild = await c.senden("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, Buffer.from(bild.data, "base64"));
  if (mitHuelle) await auswerten(c, "document.getElementById('__h')?.remove();document.getElementById('__sb')?.remove()");
  console.log("  " + ziel.replace(REPO + "/", ""));
}

const { prozess, ws, profil } = await starteChrome();
const c = cdp(ws);
try {
  await c.senden("Page.enable");
  await c.senden("Runtime.enable");
  await c.senden("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: "light" }] });
  for (const lang of ["de", "en", "es"]) {
    console.log(`\n${lang}`);
    await c.senden("Page.navigate", { url: BASIS + "/" });
    await warte(1500);
    const daten = demoDaten(lang);
    await auswerten(c, `localStorage.clear(); for (const [k,v] of Object.entries(${JSON.stringify(daten)})) localStorage.setItem(k,v); 1`);
    for (const s of SCREENS) {
      await c.senden("Page.navigate", { url: BASIS + s.pfad });
      await warte(2200);
      const name = s.name[lang] + ".png";
      await aufnehmen(c, 956, true, join(HIER, `${lang}-raw`, name), s.scroll);
      const play = lang === "de" ? "screenshots" : `screenshots-${lang}`;
      await aufnehmen(c, 880, false, join(REPO, "play-assets", play, s.name[lang] + ".png"), s.scroll);
    }
  }
} finally {
  c.schliessen();
  prozess.kill();
  await warte(300);
  rmSync(profil, { recursive: true, force: true });
}
