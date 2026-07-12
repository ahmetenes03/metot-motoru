# Tasarım Sistemi

> Hedef his: **sakin, ciddi, premium enstrüman.** Bir meditasyon uygulaması
> değil; bir cerrah masası da değil. Gece geç saatte, zor bir anda açılan ve
> güven veren bir defter. Referans estetik: koyu editoryal (Linear, Things,
> Bear'ın koyu teması).

## Renk

Kaynak: `src/theme/tokens.ts` (+ elle senkron `tailwind.config.js`).

| Token | Değer | Anlam |
|---|---|---|
| ink-950…600 | #07090d → #29323f | zemin katmanları; yükseklik = açıklık |
| line | #1e2632 | tüm çizgiler/kenarlıklar; tek kalınlık, düşük kontrast |
| fog-50…600 | #f2f5f8 → #66707e | metin hiyerarşisi; saf beyaz YOK |
| sage-300…600 | yeşil aile | marka; **kanıt, ilerleme, rasyonel taraf** |
| clay | #c06f5e | **duygu şiddeti, tehdit senaryosu, silme** — asla "hata kırmızısı" tonu değil, toprak tonu |
| amber | #d9a94e | düşük enerji modu — uyarı değil, şefkat |

**Semantik kural:** Beklenen/felaket tarafı hep clay, gerçek/kanıt tarafı hep
sage. Bu ikilik uygulamanın görsel omurgasıdır (Deney karşılaştırma kartı,
kaydırıcı renkleri).

## Tipografi

Inter (Google Fonts, statik ağırlıklar). NativeWind sınıfları:
`font-inter` (400) · `font-inter-medium` (500) · `font-inter-semibold` (600) ·
`font-inter-bold` (700).

- Ekran başlığı: 22px bold, tight tracking
- Bölüm başlığı (SectionHeader): 13px semibold, UPPERCASE, geniş tracking,
  fog-500 + numaralı varyant ("01" sage renkte) — editoryal ritim
- Gövde: 15px regular, `leading-relaxed`
- Yardımcı: 11-13px, fog-500/600
- Sayılar: her zaman `fontVariant: ["tabular-nums"]`

## Bileşen Kuralları (`src/components/ui.tsx`)

- **Card:** rounded-3xl, border-line, bg-ink-850, p-5. Gölge YOK — koyu temada
  yükseklik katman rengiyle verilir.
- **Button:** 52px yükseklik (dokunma hedefi), rounded-2xl. primary=sage dolgu
  (metin ink-950), subtle=ink-800+border, ghost=şeffaf. Her basış hafif haptik.
- **Slider:** özel PanResponder; 5'lik adım, adımda haptik tick; 44px dokunma
  alanı; değer her zaman sağda tabular.
- **Pill:** tone varyantları (neutral/sage/clay/amber) — rozet dili.
- **TextArea:** bg-ink-900 (kart içinde bir katman koyu), rounded-2xl,
  seçim rengi sage.

## Hareket ve Dokunuş

- Haptik: seçimlerde `selectionAsync`, mod değişiminde medium impact,
  kayıtta `notificationAsync(Success)` (`src/lib/haptics.ts`, web'de no-op).
- Animasyon: v0.2'de bilinçli olarak minimal. Sonraki cila turu: reanimated ile
  kart giriş animasyonları (FadeInDown, stagger), kaydet onayında scale-in.

## Ses ve Üslup (UX yazımı)

- Ünlem işareti YASAK. Emoji sadece düşük enerji göstergesinde (🌙/⚡).
- Placeholder'lar her zaman gerçekçi örnek cümle taşır ("Örn: Mesajıma cevap
  gelmedi.") — boş form korkusunu kırar.
- Buton etiketleri eylem + ağırlık taşır: "Tahmini mühürle", "Kanıtı kaydet" —
  törensel dil, oyunlaştırma değil.
- İstatistik metinleri veriye işaret eder: "senin verinle", "kehanet payı".

## Bilinen Eksikler / Sonraki Cila Turu

- Uygulama ikonu ve splash hâlâ Expo varsayılanı → marka ikonu üretilecek.
- Kayıt akışında duygu yeniden puanlama (Burns sadakati) → METHODS.md'ye bak.
- Klavye açıkken sabit kaydet çubuğu davranışı gerçek cihazda test edilmeli.
- Boş durum illüstrasyonları (şimdilik sade metin — bilinçli).
