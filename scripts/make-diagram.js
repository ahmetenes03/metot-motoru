// Renders the system architecture diagram used in the README and the course
// report: docs/screenshots/mimari.png  (node scripts/make-diagram.js)
const { Resvg } = require("@resvg/resvg-js");
const fs = require("fs");

const W = 1600;
const H = 1180;
const C = {
  bg: "#ffffff",
  ink: "#1d2733",
  sub: "#5b6573",
  line: "#c9d2dc",
  sage: "#4f8578",
  sageBg: "#e8f2ef",
  clay: "#b0614f",
  clayBg: "#f7ece8",
  amber: "#b8862c",
  amberBg: "#fbf3e2",
  blueBg: "#eaf0f8",
  blue: "#3d6aa8",
  greyBg: "#f2f4f7",
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
function box(x, y, w, h, fill, stroke, title, lines = [], opts = {}) {
  const t = opts.titleSize ?? 26;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  s += `<text x="${x + 24}" y="${y + 40}" font-size="${t}" font-weight="700" fill="${C.ink}">${esc(title)}</text>`;
  lines.forEach((l, i) => {
    s += `<text x="${x + 24}" y="${y + 76 + i * 30}" font-size="20" fill="${C.sub}">${esc(l)}</text>`;
  });
  return s;
}
function chip(x, y, w, label, fill, stroke) {
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="44" rx="22" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>` +
    `<text x="${x + w / 2}" y="${y + 29}" font-size="19" font-weight="600" fill="${C.ink}" text-anchor="middle">${esc(label)}</text>`
  );
}
function arrow(x1, y1, x2, y2, label) {
  let s = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.sub}" stroke-width="2.5" marker-end="url(#a)"/>`;
  if (label)
    s += `<text x="${x1 + 14}" y="${(y1 + y2) / 2 + 6}" font-size="18" fill="${C.sub}">${esc(label)}</text>`;
  return s;
}

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Arial">
<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${C.sub}"/></marker></defs>
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<text x="60" y="64" font-size="34" font-weight="700" fill="${C.ink}">Metot Motoru — Sistem Mimarisi</text>
<text x="60" y="100" font-size="21" fill="${C.sub}">Local-first: hesap dahil tüm veri cihazda; sunucu ve ağ çağrısı yok</text>`;

// 1. Presentation
svg += box(60, 130, 1480, 250, C.sageBg, C.sage, "Sunum Katmanı", ["React Navigation: RootStack (Onboarding · Kayıt/Giriş · Ana sekmeler · Profil) + 6 alt sekme"]);
const screens = ["Kayıt", "Deney", "Görev", "Döngü", "Arşiv", "İlerleme"];
screens.forEach((s, i) => (svg += chip(84 + i * 150, 230, 136, s, "#ffffff", C.sage)));
svg += `<text x="84" y="314" font-size="18" fill="${C.sub}">Ekranlar (src/screens)</text>`;
const modals = ["Düğüm Çözücü", "Dikey Ok", "Fayda-Maliyet", "PHQ-9", "Kartlar", "Giriş·Profil"];
const mw = [170, 120, 160, 100, 110, 150];
let mx = 1000 - 0;
mx = 1000;
// modals laid out in two rows on the right
const rows = [modals.slice(0, 3), modals.slice(3)];
const ws = [mw.slice(0, 3), mw.slice(3)];
rows.forEach((r, ri) => {
  let x = 1000;
  r.forEach((m, mi) => {
    svg += chip(x, 200 + ri * 58, ws[ri][mi], m, "#ffffff", C.sage);
    x += ws[ri][mi] + 12;
  });
});
svg += `<text x="1000" y="336" font-size="18" fill="${C.sub}">Modallar ve hesap ekranları</text>`;
svg += `<text x="84" y="356" font-size="18" fill="${C.sub}">Ortak bileşenler: ui.tsx — Button, Card, Slider, Ring, Pill, EmptyState (NativeWind + Reanimated)</text>`;

svg += arrow(800, 380, 800, 430, "useStore() · useSession() · useLang()");

// 2. State
svg += box(60, 435, 720, 170, C.blueBg, C.blue, "Durum Katmanı (React Context)", [
  "StoreProvider — 7 veri listesi + CRUD",
  "SessionProvider — hesap + oturum (auth akışı)",
  "Her yazmadan sonra depodan yeniden yükler",
]);
svg += box(820, 435, 720, 170, C.blueBg, C.blue, "Dil Katmanı (i18n)", [
  "LangProvider + useLang() / getCurrentLang()",
  "Her dosyada STR = { tr, en } tablosu",
  "trUpper(): Türkçe i → İ büyük harf kuralı",
]);
svg += arrow(420, 605, 420, 655, "");

// 3. Services
svg += box(60, 660, 1480, 200, C.amberBg, C.amber, "Servis Katmanı (src/lib)");
const svc = [
  ["storage.ts", "AsyncStorage CRUD"],
  ["backup.ts", "yedek + doğrulama"],
  ["notifications.ts", "yerel hatırlatmalar"],
  ["auth.ts", "hesap · parola özeti"],
  ["demo.ts", "sunum verisi"],
  ["haptics.ts", "dokunuş geri bildirimi"],
];
svc.forEach(([n, d], i) => {
  const x = 84 + i * 240;
  svg += `<rect x="${x}" y="720" width="224" height="110" rx="14" fill="#ffffff" stroke="${C.amber}" stroke-width="1.5"/>`;
  svg += `<text x="${x + 16}" y="760" font-size="21" font-weight="700" fill="${C.ink}">${esc(n)}</text>`;
  svg += `<text x="${x + 16}" y="794" font-size="18" fill="${C.sub}">${esc(d)}</text>`;
});
svg += arrow(420, 860, 420, 910, "");
svg += arrow(1160, 860, 1160, 910, "");

// 4. Data / platform
svg += box(60, 915, 720, 200, C.greyBg, C.sub, "Veri — Cihaz İçi", [
  "AsyncStorage, sürümlü anahtarlar: metot.*.v1",
  "moodLogs · experiments · checkins · tasks",
  "habits · cbas · victories · account · session",
  "Dışa çıkış yalnız kullanıcının başlattığı JSON yedek",
]);
svg += box(820, 915, 720, 200, C.clayBg, C.clay, "Platform", [
  "Expo SDK 54 · React Native 0.81 · TypeScript",
  "Hedefler: Android · iOS · Web (react-native-web)",
  "Derleme: Expo Go (geliştirme), EAS Build (APK)",
  "Yerel API: bildirim, dosya, paylaşım, haptik",
]);

svg += `</svg>`;

const png = new Resvg(svg, { fitTo: { mode: "width", value: W }, font: { loadSystemFonts: true, defaultFontFamily: "Arial" } })
  .render()
  .asPng();
fs.mkdirSync("docs/screenshots", { recursive: true });
fs.writeFileSync("docs/screenshots/mimari.png", png);
console.log("docs/screenshots/mimari.png", png.length, "bytes");
