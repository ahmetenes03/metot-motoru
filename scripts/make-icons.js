/**
 * Marka ikon ailesi üretici.
 * Konsept: "M" (Metot) harfinin sağ bacağı eksik bırakılır; onu kehribar bir
 * "kanıt noktası" tamamlar. Yöntemi kanıt tamamlar — uygulamanın tüm hikâyesi.
 *
 * Çalıştır: node scripts/make-icons.js
 * Üretilenler: assets/icon.png, android-icon-{foreground,background,monochrome}.png,
 *              splash-icon.png, favicon.png
 */
const fs = require("fs");
const path = require("path");
const { Resvg } = require("@resvg/resvg-js");

const ASSETS = path.join(__dirname, "..", "assets");

// Marka geometrisi (1024 tuval)
const MARK_PATH = "M 296 688 L 296 384 L 512 600 L 728 384 L 728 520";
const DOT = { cx: 728, cy: 688, r: 46 };

const DEFS = `
  <radialGradient id="bg" cx="50%" cy="40%" r="78%">
    <stop offset="0%" stop-color="#141b24"/>
    <stop offset="55%" stop-color="#0b0f14"/>
    <stop offset="100%" stop-color="#07090d"/>
  </radialGradient>
  <linearGradient id="mark" x1="0%" y1="100%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="#4a7d72"/>
    <stop offset="55%" stop-color="#5e9c8f"/>
    <stop offset="100%" stop-color="#8fc4b6"/>
  </linearGradient>
`;

function markGroup({ stroke = "url(#mark)", dotFill = "#d9a94e", scale = 1 } = {}) {
  const t =
    scale === 1
      ? ""
      : ` transform="translate(512 512) scale(${scale}) translate(-512 -512)"`;
  return `
  <g${t}>
    <path d="${MARK_PATH}" fill="none" stroke="${stroke}" stroke-width="88"
          stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${DOT.cx}" cy="${DOT.cy}" r="${DOT.r}" fill="${dotFill}"/>
  </g>`;
}

const wrap = (inner) =>
  `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg"><defs>${DEFS}</defs>${inner}</svg>`;

const VARIANTS = {
  // Ana ikon: koyu zemin + halka + işaret
  "icon.png": wrap(`
    <rect width="1024" height="1024" fill="url(#bg)"/>
    <circle cx="512" cy="512" r="356" fill="none" stroke="#1e2632" stroke-width="4"/>
    ${markGroup()}
  `),
  // Android adaptive: ön katman (şeffaf zemin, güvenli alan için %82 ölçek)
  "android-icon-foreground.png": wrap(markGroup({ scale: 0.82 })),
  // Android adaptive: arka katman
  "android-icon-background.png": wrap(`<rect width="1024" height="1024" fill="url(#bg)"/>`),
  // Android 13+ temalı ikon: tek renk beyaz, şeffaf zemin
  "android-icon-monochrome.png": wrap(
    markGroup({ stroke: "#ffffff", dotFill: "#ffffff", scale: 0.82 })
  ),
  // Splash: şeffaf zeminde işaret (arka plan rengi app.json'dan gelir)
  "splash-icon.png": wrap(markGroup({ scale: 0.7 })),
};

for (const [name, svg] of Object.entries(VARIANTS)) {
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1024 } })
    .render()
    .asPng();
  fs.writeFileSync(path.join(ASSETS, name), png);
  console.log(`✓ ${name} (${(png.length / 1024).toFixed(0)} KB)`);
}

// Favicon: ana ikonun 64px hali
const fav = new Resvg(VARIANTS["icon.png"], { fitTo: { mode: "width", value: 64 } })
  .render()
  .asPng();
fs.writeFileSync(path.join(ASSETS, "favicon.png"), fav);
console.log(`✓ favicon.png (${(fav.length / 1024).toFixed(1)} KB)`);
