// Frame-fuer-Frame-Aufnahme einer Seite mit window.seek(frame).
// Ein Chrome-Start fuer alle Frames, gesteuert ueber das DevTools-Protokoll.
// Node 22 bringt WebSocket global mit -- deshalb ohne npm-Abhaengigkeit.
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const [pageFile, outDir, totalStr] = process.argv.slice(2);
const TOTAL = Number(totalStr);
const PORT = 9333;
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

mkdirSync(outDir, { recursive: true });

const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`,
  "--hide-scrollbars", "--force-device-scale-factor=1",
  "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--user-data-dir=/tmp/rhythmus-reel-chrome", "about:blank",
], { stdio: "ignore" });

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Der Debug-Port braucht einen Moment, bis er antwortet.
let target = null;
for (let i = 0; i < 60 && !target; i++) {
  await sleep(250);
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    target = list.find(t => t.type === "page");
  } catch { /* noch nicht da */ }
}
if (!target) { chrome.kill(); throw new Error("Chrome antwortet nicht auf dem Debug-Port"); }

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let seq = 0;
const warten = new Map();
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && warten.has(m.id)) {
    const { res, rej } = warten.get(m.id);
    warten.delete(m.id);
    m.error ? rej(new Error(m.error.message)) : res(m.result);
  }
};
const send = (method, params = {}) => new Promise((res, rej) => {
  const id = ++seq;
  warten.set(id, { res, rej });
  ws.send(JSON.stringify({ id, method, params }));
});

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride",
  { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });

await send("Page.navigate", { url: "file://" + pageFile });
await sleep(1200);

// Erst schiessen, wenn die eingebetteten Schriften wirklich stehen.
for (let i = 0; i < 40; i++) {
  const r = await send("Runtime.evaluate", { expression: "window.__bereit === true" });
  if (r.result.value === true) break;
  await sleep(150);
}

const t0 = Date.now();
for (let f = 0; f < TOTAL; f++) {
  await send("Runtime.evaluate", { expression: `window.seek(${f})` });
  const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  writeFileSync(join(outDir, String(f).padStart(5, "0") + ".png"),
    Buffer.from(shot.data, "base64"));
  if (f % 60 === 0 || f === TOTAL - 1) {
    const s = ((Date.now() - t0) / 1000).toFixed(0);
    process.stdout.write(`  Frame ${f + 1}/${TOTAL}  (${s}s)\n`);
  }
}

ws.close();
chrome.kill();
console.log(`  ${TOTAL} Frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
