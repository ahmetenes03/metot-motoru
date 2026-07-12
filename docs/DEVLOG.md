# Geliştirme Günlüğü

> Her önemli oturumun sonunda buraya tarihli kayıt düş: ne yapıldı, hangi karar
> neden alındı, ne yarım kaldı. Gelecekteki oturumlar buradan devam eder.

## 2026-07-12 — v0.3: Burns sadakati tamam + yedekleme

**Yapılan:**
- **Duygu yeniden puanlama** ("04 — Yeniden puanla"): rasyonel cevap yazılınca
  beliriyor; her duygu önce değeriyle birlikte sage kaydırıcıda yeniden
  puanlanıyor. Burns'ün üçlü sütun tekniği artık %100 sadakatle eşleniyor
  (METHODS.md güncellendi). Arşiv rozetlerinde önce→sonra; İlerleme'de
  "ort. duygu yatışması".
- **Yedekleme** (`src/lib/backup.ts` + başlıktaki dişli → Veri modalı):
  JSON dışa aktarma (paylaşım sayfası; hedefi kullanıcı seçer — local-first
  ilkesi korunur) + id-bazlı birleştirmeli içe aktarma (mevcut kayıtlar asla
  ezilmez). Web'de indirme/fetch fallback'i. Yeni bağımlılıklar:
  expo-file-system (legacy API), expo-sharing, expo-document-picker.
- Store'a `refresh()` eklendi (içe aktarım sonrası yeniden yükleme).

**Neden şimdi:** kullanıcı gerçek veri girmeye başlıyor ve veri Expo Go'nun
deposunda — "verileri temizle" tek hamlede günlüğü silebilir. Yedek almadan
gerçek kullanım sorumsuzluk olurdu.

**Doğrulama notu:** Browser pane'in sentetik tıklaması RN-web Pressable'ları
tetiklemiyor (kod hatası DEĞİL — JS ile gerçek pointer olayları gönderilince
çalışıyor; telefonda sorun yok). Web doğrulaması JS-dispatch ile yapıldı.

**Yarım / sonraki:** uygulama ikonu+splash, aktivasyon stratejisi (hâlâ açık),
şifreleme, dikey ok tekniği.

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
