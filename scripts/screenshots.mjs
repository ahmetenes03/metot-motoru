// Captures phone-sized screenshots of every tab (with demo data) for the
// README and the course report. Requires the web dev server to be running:
//   npx expo start --web --port 8091
//   node scripts/screenshots.mjs [baseUrl]
// Uses the locally installed Microsoft Edge through the DevTools protocol;
// no extra npm dependency. Output: docs/screenshots/*.png
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.argv[2] ?? "http://localhost:8091";
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const OUT = "docs/screenshots";
const W = 390;
const H = 844;
const SHOTS = [
  { name: "01-kayit", tab: "new" },
  { name: "02-deney", tab: "experiments" },
  { name: "03-gorev", tab: "tasks" },
  { name: "04-dongu", tab: "habits" },
  { name: "05-arsiv", tab: "history" },
  { name: "06-ilerleme", tab: "progress" },
  { name: "07-ilerleme-alt", tab: "progress", scroll: 900 },
  // Profile: pushed on the stack by the header avatar
  { name: "08-profil", tab: "new", click: '[aria-label="Profil ve ayarlar"]' },
  // Login: drop the session flag, reload -> auth stack shows the login screen
  { name: "00-giris", tab: "new", js: "localStorage.removeItem('metot.session.v1')", reload: true },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const port = 9333;
const profile = mkdtempSync(join(tmpdir(), "metot-shots-"));
const edge = spawn(EDGE, [
  "--headless=new",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  "--no-first-run",
  "--hide-scrollbars",
  "about:blank",
]);

async function target() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error("Edge did not start");
}

const ws = new WebSocket(await target());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m.result ?? m);
    pending.delete(m.id);
  }
});
const send = (method, params = {}) =>
  new Promise((r) => {
    const id = ++seq;
    pending.set(id, r);
    ws.send(JSON.stringify({ id, method, params }));
  });

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: W,
  height: H,
  deviceScaleFactor: 2,
  mobile: true,
});

let first = true;
for (const s of SHOTS) {
  const url = `${BASE}/?${first ? "demo=1&" : ""}tab=${s.tab}`;
  first = false;
  await send("Page.navigate", { url });
  await sleep(4500);
  if (s.js) {
    await send("Runtime.evaluate", { expression: s.js });
  }
  if (s.reload) {
    await send("Page.reload");
    await sleep(4500);
  }
  if (s.click) {
    await send("Runtime.evaluate", { expression: `document.querySelector('${s.click}')?.click()` });
    await sleep(1500);
  }
  if (s.scroll) {
    // Scroll the main RN-web ScrollView (the tallest scrollable element).
    await send("Runtime.evaluate", {
      expression: `(() => { const els=[...document.querySelectorAll('div')].filter(d=>d.scrollHeight>d.clientHeight+20 && getComputedStyle(d).overflowY!=='visible'); els.sort((a,b)=>b.clientHeight-a.clientHeight); if (els[0]) els[0].scrollTop=${s.scroll}; })()`,
    });
    await sleep(600);
  }
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, `${s.name}.png`), Buffer.from(data, "base64"));
  console.log("saved", s.name);
}

ws.close();
edge.kill();
