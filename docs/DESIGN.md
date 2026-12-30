# Tasarım Sistemi

> Hedef his: **sakin, ciddi, premium enstrüman.** Bir meditasyon uygulaması
> değil; bir cerrah masası da değil. Gece geç saatte, zor bir anda açılan ve
> güven veren bir defter. Referans estetik: koyu editoryal (Linear, Things,
> Bear'ın koyu teması).

## Renk

Kaynak: `src/theme/tokens.js` (+ elle senkron `tailwind.config.js`).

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

## Tasarım v3 İmza Katmanı (v0.12)

- **Display yüzü:** Space Grotesk (500/700) — ekran başlıkları, büyük sayılar
  (Stat, Ring, PHQ toplam), onboarding başlıkları. Gövde her zaman Inter.
  İki yüzden fazlası YASAK.
- **Zemin:** düz renk değil — dikey gradyan (#111823→#0b0f14→#07090d) +
  sağ üstte %5 opasiteli dev marka filigranı. İçerik kartları bu zeminin
  ÜSTÜNDE yüzer (tab bar bg-ink-850/90 yarı saydam).
- **Başlıkta tarih satırı:** "22 Temmuz Salı" — mikro, tracking-widest, fog-600.
- **Aktif sekme:** sage hap (bg-sage-500/15 + text-sage-300) — nötr gri değil,
  marka rengi.

## Sunum Cilası (v0.16)

- **Başlık iki katman:** üst satır meta (tarih solda; "cihazında kalır" hapı +
  ayarlar sağda), altında tam genişlik ekran başlığı (26px display,
  `numberOfLines={1}` + `adjustsFontSizeToFit`). Eskiden başlık ve hap aynı
  satırdaydı; "Beklenen vs Gerçek", "Alışkanlık Döngüsü" hapın altına giriyordu.
- **İkon dili tek:** kart ikonları lucide çizgi ikon (Brain, Zap/Moon, Scale,
  Layers), strokeWidth 1.8. Emoji ikon kaldırıldı — renkli emoji çizgi ikon
  setiyle çatışıyordu.
- **Pasif birincil buton:** %40 opak gradyan DEĞİL, düz ink-800 yüzey + fog-600
  metin. Saydamlık, sabit çubukların altındaki içeriği butonun içinden
  gösteriyordu.
- **Sabit kaydet çubuğu:** düz ink-950 zemin + üstünde 28px şeffaftan zemine
  gradyan; içerik çubuğa çarpmaz, altında kaybolur.
- **Filigran:** %3.5 opaklık, başlığın arkasına çekildi (kartların arkasına
  taşmıyor).
- **Yüzde biçimi dile göre:** TR "%60", EN "60%" — `pct()` (utils). Slider dahil
  her yüzde bu yardımcıdan geçer.

## Türkçe Tipografi Kuralları (v0.11 — pazarlıksız)

- **CSS `uppercase` YASAK**: textTransform Türkçe locale bilmez, i→I yapar
  ("TAHMINLER"). Dinamik başlıkta `trUpper()` (utils: i→İ, ı→I), literalde
  metni doğru Türkçe büyük harfle elle yaz.
- Büyük harf sadece küçük etiketlerde (SectionHeader, kart üstü rozet
  başlıkları); gövde metni her zaman cümle düzeninde.
- UI metinlerinde büyük/küçük harf tutarlılığı: buton ve başlıklar cümle
  düzeni ("Tahmini mühürle"), SCREAMING yalnızca 10-13px tracking-widest
  etiketlerde.

## Bileşen Kuralları (`src/components/ui.jsx`)

- **PressableScale (v0.9):** tüm butonların temeli — basışta 0.965'e yaylanır
  (spring: damping 22, stiffness 380). Mikro-etkileşim + haptik birlikte "premium
  dokunuş"un çekirdeği. Yeni dokunulabilir yüzeylerde Pressable yerine bunu kullan.
- **Card:** rounded-3xl, border-line, bg-ink-850, p-5 + **ışık kenarı**: üst iç
  kenarda 1px fog-100/10 çizgi ("üstten vuran ışık"). Gölge YOK — koyu temada
  yükseklik katman rengi + ışık kenarıyla verilir.
- **Button:** 52px, rounded-2xl. primary=**sage dikey gradyan** (#6fb3a2→#4f8578,
  metin ink-950), subtle=ink-800+border, ghost=şeffaf. Basış = yay + haptik.
- **Slider:** özel PanResponder; 5'lik adım, adımda haptik tick; 44px dokunma
  alanı; dolgu **yatay gradyan** (accent koyudan açığa), başparmakta iç nokta;
  değer her zaman sağda tabular.
- **Ring:** dairesel gösterge (SVG) — PHQ skoru gibi "X / maks" değerler için.
  Yuvarlak uç, ink-700 ray üstünde accent yay.
- **Tab bar (v0.9):** yüzen hap — kenarlıklı ink-850 kapsül içinde, aktif sekme
  ink-700 hap zeminli. Kenardan kenara düz bar YOK.
- **Pill:** tone varyantları (neutral/sage/clay/amber) — rozet dili.
- **TextArea:** bg-ink-900 (kart içinde bir katman koyu), rounded-2xl,
  seçim rengi sage.

## Marka İşareti ve İkon Ailesi

**Konsept:** "M" (Metot) harfinin sağ bacağı eksik bırakılır; onu kehribar bir
**kanıt noktası** tamamlar. Hikâye: *yöntemi kanıt tamamlar* — uygulamanın tüm
felsefesi tek görselde. Sage gradyan (4a7d72→8fc4b6) + amber nokta, koyu radyal
zemin (#141b24→#07090d), zarif ince halka.

- Üretim: `scripts/make-icons.js` (`node scripts/make-icons.js`) — @resvg/resvg-js
  ile SVG→PNG. Üretilenler: icon, android adaptive (fore/back/monochrome),
  splash-icon, favicon.
- **Geometri iki yerde:** `scripts/make-icons.js` + `src/components/BrandMark.jsx`
  (header'daki canlı SVG) — değiştirirsen ikisini de güncelle.
- Android 13+ temalı ikon monochrome varyantla destekleniyor.
- Splash: koyu zemin (#0b0f14) + contain işaret — açılışta uygulamanın zeminiyle
  kesintisiz birleşir.
- **Launcher ikonu Expo Go'da görünmez** — gerçek ikon dev-build/preview APK'da
  ve mağaza sürümünde görünür. Splash Expo Go'da da görünür.

## Boş Durum İllüstrasyonu

Kesikli çember (belirsizlik) içinde yükselen sage çizgi + amber kanıt noktası —
"kanıt burada birikecek". `ui.jsx EmptyState` içinde inline SVG; ayrı asset yok.

## Hareket ve Dokunuş

- Haptik: seçimlerde `selectionAsync`, mod değişiminde medium impact,
  kayıtta `notificationAsync(Success)` (`src/lib/haptics.js`, web'de no-op).
- Animasyon (v0.8, `src/lib/motion.js`): kartlar `FadeInDown` 280ms + 45ms
  stagger (maks 8 kart — uzun listede bekletme yok); onay anları `ZoomIn.springify`.
  **Web'de bilinçli kapalı** (reanimated giriş animasyonları web'de kararsız;
  helper Platform kontrolüyle undefined döner). Kural: hareket kısa, yumuşak,
  gösterişsiz — asla dikkat çekmek için değil, hiyerarşi hissettirmek için.

## Ses ve Üslup (UX yazımı)

- Ünlem işareti YASAK. Emoji ikon olarak kullanılmaz (v0.16); düşük enerji
  göstergesi de lucide Moon/Zap.
- Placeholder'lar her zaman gerçekçi örnek cümle taşır ("Örn: Mesajıma cevap
  gelmedi.") — boş form korkusunu kırar.
- Buton etiketleri eylem + ağırlık taşır: "Tahmini mühürle", "Kanıtı kaydet" —
  törensel dil, oyunlaştırma değil.
- İstatistik metinleri veriye işaret eder: "senin verinle", "kehanet payı".

## Premium Sadelik (v0.17)

- **Başlık:** tek blok — üstte küçük meta satırı ("30 Aralık Çarşamba · Merhaba,
  Ahmet"), altında 28px display başlık + alt satır; sağda baş harfli avatar
  (profil). "cihazında kalır" hapı ve ayarlar dişlisi kalktı → profile taşındı.
  Filigran ve tam ekran gradyan kalktı; yalnız başlığın arkasında %10 sage
  ışıması.
- **Sekme çubuğu:** yüzen hap yerine düz zemin + üst saç çizgisi; etkin sekme
  ikonun üstünde 20×2 sage çizgi, etiket fog-50. Daha az kutu, daha çok boşluk.
- **Giriş/kayıt:** ortada marka karosu (76px, 24 yarıçap), Space Grotesk ad,
  form alanlarında ikon + odakta sage kenar, hata kutusu clay %10. Alt satır
  güven cümlesi: "Veriler bu cihazda kalır".
- **Profil:** büyük avatar, üç sayaç kutusu, satır listesi (ikon karosu +
  başlık + chevron). Yıkıcı eylem en altta, metin düğmesi, clay.

## Bilinen Eksikler / Sonraki Cila Turu

- Klavye açıkken sabit kaydet çubuğu: iOS'ta KeyboardAvoidingView (v0.16);
  Android (SDK 54 edge-to-edge) gerçek cihazda test edilmeli.
- Boş durum illüstrasyonları (şimdilik sade metin — bilinçli).
