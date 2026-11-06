#!/usr/bin/env node
// Bildschirm-Aufnahmen der App für Prüfungen (Barrierefreiheit, Design-Vergleich).
//
//   node scripts/bildschirme.mjs <ausgabeordner> <de|en|es> <light|dark> "pfad:name|js|js" ...
//
// Umgebungsvariablen:
//   BASIS=http://localhost:5173  Adresse des laufenden Dev-Servers
//   OHNE_DATEN=1                 keine Demo-Daten (Landingpage)
//   KURZ=4000                    maximale Höhe der Aufnahme in CSS-Pixeln
//   SCHRIFT=200                  Schriftgröße der Seite in Prozent (wie „Größerer Text“)
//   BREITE=390                   Breite des Bildschirms in CSS-Pixeln
//   PRUEFEN=1                    meldet abgeschnittenen oder zu breiten Text je Bildschirm
//   AXE=1                        prüft jeden Bildschirm mit axe-core (WCAG 2.2 A/AA), nur im Test-Browser
//   CSP=1                        meldet Verletzungen der Content-Security-Policy (nicht mit AXE, das lädt von cdnjs)
//
// Demo-Daten: dieselbe „Lena“ wie store-screenshots/aufnahme.mjs.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

const BASIS = process.env.BASIS ?? "http://localhost:5173";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9335;
const BREITE = Number(process.env.BREITE ?? 390);
const KURZ = Number(process.env.KURZ ?? 4000);
const SCHRIFT = Number(process.env.SCHRIFT ?? 100);
const [aus, lang = "de", theme = "light", ...ziele] = process.argv.slice(2);
if (!aus || !ziele.length) {
  console.error("Aufruf: node scripts/bildschirme.mjs <ordner> <lang> <theme> \"pfad:name|js\" ...");
  process.exit(1);
}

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

// Findet Text, der aus seinem Element ragt (abgeschnitten) oder über den Bildschirmrand hinausgeht.
const PRUEF_JS = `(() => {
  const out = [];
  const W = document.documentElement.clientWidth;
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const name = el.tagName.toLowerCase() + (typeof el.className === "string" && el.className ? "." + el.className.split(" ")[0] : "");
    const text = (el.innerText || "").trim().replace(/\\s+/g, " ").slice(0, 40);
    if (!text) continue;
    const versteckt = [cs.overflow, cs.overflowX, cs.overflowY].includes("hidden") || cs.textOverflow === "ellipsis";
    if (versteckt && el.childElementCount < 4 && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2))
      out.push("abgeschnitten  " + name + "  " + JSON.stringify(text));
    if (r.right > W + 1 && el.childElementCount === 0 && !el.closest("[data-scrollt]"))
      out.push("zu breit       " + name + "  " + JSON.stringify(text) + " rechts " + Math.round(r.right));
  }
  if (document.documentElement.scrollWidth > W) {
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      const p = el.parentElement?.getBoundingClientRect();
      if (r.right > W + 0.5 && p && p.right <= W + 0.5 && !el.closest("[data-scrollt]"))
        out.push("Seite zu breit durch " + el.tagName.toLowerCase() + "." + String(el.className).split(" ")[0] + " (" + Math.round(r.width) + " px)");
    }
  }
  return [...new Set(out)].join("\\n") || "ok";
})()`;

// axe-core aus cdnjs nur in diesen Test-Browser laden; die App bindet nichts davon ein.
const AXE_JS = `(async () => {
  if (!window.axe) {
    await new Promise((ok, fehler) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js";
      s.onload = ok; s.onerror = fehler; document.head.appendChild(s);
    });
  }
  const r = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
  if (!r.violations.length) return "ok";
  return r.violations.map(v => v.impact + "  " + v.id + " (" + v.nodes.length + ")  " +
    v.nodes.slice(0, 3).map(n => n.target.join(" ") + (n.any[0]?.data?.contrastRatio ? " [" + n.any[0].data.contrastRatio + ":1 " + n.any[0].data.fgColor + " auf " + n.any[0].data.bgColor + "]" : "")).join(" | ")).join("\\n");
})()`;

const warte = (ms) => new Promise((r) => setTimeout(r, ms));

async function starteChrome() {
  const profil = mkdtempSync(join(tmpdir(), "rhythmus-bildschirme-"));
  const p = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profil}`, "--hide-scrollbars", "--no-first-run", "about:blank"]);
  for (let i = 0; i < 50; i++) {
    try {
      const liste = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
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

// Ohne laufenden Server prüft man sonst Chromes Fehlerseite (die z. B. den Zoom sperrt).
try {
  const r = await fetch(BASIS + "/");
  if (!r.ok) throw new Error(String(r.status));
} catch (e) {
  console.error(`ABBRUCH: ${BASIS} ist nicht erreichbar (${e.message}). Dev-Server starten.`);
  process.exit(1);
}

const { prozess, ws, profil } = await starteChrome();
const c = cdp(ws);
try {
  await c.senden("Page.enable");
  await c.senden("Runtime.enable");
  // CSP=1: sammelt jede Verletzung der Content-Security-Policy (z. B. gegen den
  // CSP-Testserver mit den Headern aus public/_headers).
  if (process.env.CSP)
    await c.senden("Page.addScriptToEvaluateOnNewDocument", {
      source: `window.__csp=[];document.addEventListener("securitypolicyviolation",e=>window.__csp.push(e.violatedDirective+" "+(e.blockedURI||"inline")+" "+(e.sourceFile||"")+":"+e.lineNumber))`,
    });
  await c.senden("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-motion", value: "reduce" },
      { name: "prefers-color-scheme", value: theme },
    ],
  });
  await c.senden("Emulation.setDeviceMetricsOverride", { width: BREITE, height: 844, deviceScaleFactor: 2, mobile: true });
  await c.senden("Page.navigate", { url: BASIS + "/" });
  await warte(1500);
  const daten = process.env.OHNE_DATEN ? {} : demoDaten(lang);
  daten["rhythmus-theme"] = theme;
  await auswerten(c, `localStorage.clear(); for (const [k,v] of Object.entries(${JSON.stringify(daten)})) localStorage.setItem(k,v); 1`);
  const schrift = SCHRIFT === 100 ? "" : `(()=>{const s=document.createElement('style');s.textContent='html{font-size:${SCHRIFT}% !important}';document.head.appendChild(s)})()`;
  for (const z of ziele) {
    const [teil, ...jsTeile] = z.split("|");
    const [pfad, name] = teil.split(":");
    await c.senden("Page.navigate", { url: BASIS + pfad });
    await warte(1800);
    if (schrift) await auswerten(c, schrift);
    for (const js of jsTeile) {
      await auswerten(c, js);
      await warte(700);
    }
    await warte(300);
    if (process.env.AXE) {
      const befund = await auswerten(c, AXE_JS);
      console.log(`--- ${name ?? pfad}\n${befund}`);
    }
    if (process.env.CSP) console.log(`--- ${name ?? pfad} CSP: ${(await auswerten(c, "JSON.stringify(window.__csp)"))}`);
    if (process.env.PRUEFEN) {
      const befund = await auswerten(c, PRUEF_JS);
      console.log(`--- ${name ?? pfad}\n${befund}`);
    }
    const hoch = await auswerten(c, "Math.max(document.documentElement.scrollHeight, 844)");
    await c.senden("Emulation.setDeviceMetricsOverride", { width: BREITE, height: Math.min(hoch, KURZ), deviceScaleFactor: 2, mobile: true });
    await warte(500);
    const bild = await c.senden("Page.captureScreenshot", { format: "png" });
    await c.senden("Emulation.setDeviceMetricsOverride", { width: BREITE, height: 844, deviceScaleFactor: 2, mobile: true });
    const ziel = join(aus, (name ?? pfad.replace(/[^a-z0-9]+/gi, "_")) + ".png");
    mkdirSync(dirname(ziel), { recursive: true });
    writeFileSync(ziel, Buffer.from(bild.data, "base64"));
    console.log(ziel, hoch);
  }
} finally {
  c.schliessen();
  prozess.kill();
  await warte(300);
  rmSync(profil, { recursive: true, force: true });
}
