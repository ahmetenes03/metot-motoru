// Tasarım token'ları — TEK KAYNAK burası ve tailwind.config.js.
// DİKKAT: Bu değerler tailwind.config.js ile ELLE senkron tutulur
// (tailwind config Node/CJS olduğu için TS'ten import edemiyor).
// Bir rengi değiştirirsen İKİ dosyayı da güncelle. Bkz: docs/DESIGN.md

export const colors = {
  // Zemin katmanları (koyudan açığa)
  ink950: "#07090d",
  ink900: "#0b0f14",
  ink850: "#10151c",
  ink800: "#151b24",
  ink700: "#1d2430",
  ink600: "#29323f",
  line: "#1e2632",

  // Metin katmanları
  fog50: "#f2f5f8",
  fog100: "#e6ebf1",
  fog300: "#b6c0cd",
  fog500: "#87919f",
  fog600: "#66707e",

  // Marka: adaçayı — sükunet, kanıt, ilerleme
  sage300: "#8fc4b6",
  sage400: "#6fb3a2",
  sage500: "#5e9c8f",
  sage600: "#4a7d72",

  // Vurgular
  amber: "#d9a94e", // düşük enerji, uyarı-değil-şefkat
  clay: "#c06f5e", // duygu şiddeti, silme
} as const;

export const font = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  // Display yüzü — başlıklar ve büyük sayılar (marka karakteri)
  display: "SpaceGrotesk_700Bold",
  displayMedium: "SpaceGrotesk_500Medium",
} as const;
