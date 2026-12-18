import { getCurrentLang, type Lang } from "../i18n";

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const TR_MONTHS = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
];
const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const TR_DAYS = [
  "Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi",
];
const EN_DAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

// Intl KULLANMA (Hermes) — elle, dil duyarlı biçimlendirme.
export function formatDate(ts: number): string {
  const d = new Date(ts);
  const months = getCurrentLang() === "tr" ? TR_MONTHS : EN_MONTHS;
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return getCurrentLang() === "tr"
    ? `${d.getDate()} ${months[d.getMonth()]} ${hh}:${mm}`
    : `${months[d.getMonth()]} ${d.getDate()}, ${hh}:${mm}`;
}

/** tr: "14 Temmuz Salı" · en: "Tuesday, July 14" */
export function formatDayLong(ts: number): string {
  const d = new Date(ts);
  if (getCurrentLang() === "tr") {
    return `${d.getDate()} ${TR_MONTHS[d.getMonth()]} ${TR_DAYS[d.getDay()]}`;
  }
  return `${EN_DAYS[d.getDay()]}, ${EN_MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Türkçe-doğru büyük harf: i→İ, ı→I. CSS `uppercase` (textTransform) Türkçe
 * bilmez ("tahminler"→"TAHMINLER" yapar) — başlıklarda BUNU kullan, class değil.
 */
export function trUpper(s: string): string {
  return s.replace(/i/g, "İ").replace(/ı/g, "I").toUpperCase();
}

/** Dil duyarlı büyük harf — SectionHeader vb. için */
export function localeUpper(s: string, lang: Lang): string {
  return lang === "tr" ? trUpper(s) : s.toUpperCase();
}

/** Locale-aware percent: Turkish writes the sign first ("%60"), English after ("60%"). */
export function pct(n: number | string | undefined, lang: Lang): string {
  return lang === "tr" ? `%${n ?? ""}` : `${n ?? ""}%`;
}
