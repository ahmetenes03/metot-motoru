# Geliştirme Günlüğü

> Her önemli oturumun sonunda buraya tarihli kayıt düş: ne yapıldı, hangi karar
> neden alındı, ne yarım kaldı. Gelecekteki oturumlar buradan devam eder.

## 2026-07-12 — v0.2: Tasarım sistemi + Beklenen vs Gerçek

**Yapılan:**
- Premium tasarım sistemi: Inter font ailesi, lucide ikonları, expo-haptics,
  rafine token seti (`src/theme/tokens.ts`), tüm UI bileşenleri yeniden
  (`ui.tsx`): 52px butonlar, editoryal SectionHeader ("01 — OLAY"), tone'lu
  Pill, haptikli Slider.
- **Beklenen vs Gerçek modülü** (`Experiments.tsx`): tahmin mühürle → olay
  sonrası sonuçlandır → kanıt arşivinde clay/sage karşılaştırma barları +
  "kehanet %X şişirmiş" rozeti. Veri: `Experiment` tipi, `metot.experiments.v1`.
- Navigasyon üst segmentten **ikonlu alt sekme çubuğuna** taşındı (4 sekme:
  Kayıt, Deney, Arşiv, İlerleme). Başlık artık sekmeye göre değişiyor.
- İlerleme ekranına deney istatistikleri: ort. kehanet payı + içgörü metni.
- Duygu listesi 12'ye çıktı (Panik, Umutsuzluk, Boşluk eklendi — Burns kümeleri).
- Store yeniden: `useMoodLogs` → `useStore` (logs + experiments tek context).
- Dokümantasyon disiplini kuruldu: VISION, METHODS, ARCHITECTURE, DESIGN,
  DEVLOG, README, CLAUDE.md.

**Kararlar:**
- Deney modülü "kötülük %" sorar (Burns "tatmin" sorar) — hedef senaryo
  kaygı/kaçınma olduğu için. Gerekçe METHODS.md'de.
- Animasyon bilinçli minimal tutuldu; önce gerçek cihaz UX geri bildirimi.

**Yarım / sonraki:**
- Duygu yeniden puanlama (Burns sadakat açığı)
- Uygulama ikonu + splash
- Şifreleme, yedekleme, aktivasyon stratejisi (VISION yol haritası)

## 2026-07-12 — v0.1: İlk çalışan sürüm

- Expo SDK 54 + NativeWind iskeleti (57→56→54 düşürüldü: kullanıcının Expo Go'su
  54.x; ayrıntı ARCHITECTURE.md "tuzaklar").
- Günlük Ruh Hali Kaydı: olay → duygu çipleri+şiddet → düşünce+inanç% →
  örnekli çarpıtma kartları → rasyonel cevap → inanç yeniden puanlama.
  Düşük enerji modu. Arşiv + İlerleme (inanç düşüşü, çarpıtma frekansı).
- Kullanıcının telefonunda (Android 16, Expo Go + tunnel) doğrulandı.
- Vite/PWA prototipi yazıldı, doğrulandı, RN pivotuyla bilinçli çöpe atıldı
  (types.ts + distortions.ts taşındı).
- EAS kuruldu (@aes42/metot-motoru), dev-client + preview profilleri hazır.
