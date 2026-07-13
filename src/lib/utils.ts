export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const TR_MONTHS = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

// Intl'e bağımlı kalmadan biçimlendir — bazı native motorlarda Intl eksik olabilir.
export function formatDate(ts: number): string {
  const d = new Date(ts);
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return `${d.getDate()} ${TR_MONTHS[d.getMonth()]} ${hh}:${mm}`;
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
