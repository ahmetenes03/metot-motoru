# Metot Motoru

Bilimsel temelli (BDT/ACT/ERP) psikolojik çalışma metotlarını, kişinin kendi
üzerinde sistemli çalışmasını sağlayan **local-first, ölçülebilir bir dijital
enstrümana** dönüştüren mobil uygulama. "İyi hisset" uygulamalarına panzehir:
motivasyon sözü yok, veri ve yüzleşme var.

**Veri asla cihazdan çıkmaz.** Bulut yok, hesap yok, takip yok.

## Modüller

- **Kayıt** — Günlük Ruh Hali Kaydı (Burns'ün üçlü sütun tekniği): olay → duygu →
  otomatik düşünce → çarpıtma tespiti → rasyonel cevap → inanç yeniden puanlama
- **Deney** — Beklenen vs Gerçek: felaket senaryosunu mühürle, olay sonrası
  gerçekle karşılaştır; beynin "kehanet payı" kanıta dönüşür
- **Arşiv** — tüm kayıtların kanıt arşivi
- **İlerleme** — inanç düşüşü, çarpıtma frekansı, kehanet payı istatistikleri

## Geliştirme

```bash
npm install
npm start              # Expo Go ile telefonda (QR)
npx expo start --web   # tarayıcıda hızlı önizleme
npx tsc --noEmit       # tip kontrolü
```

Stack: Expo SDK 54 · React Native · TypeScript · NativeWind · AsyncStorage.

## Dokümantasyon (docs/)

| Belge | İçerik |
|---|---|
| [VISION.md](docs/VISION.md) | Manifesto, ilkeler, yol haritası — projenin anayasası |
| [METHODS.md](docs/METHODS.md) | Terapötik tekniklerin uygulamaya sadakat eşlemesi |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Stack, veri modeli, kritik kararlar ve tuzaklar |
| [DESIGN.md](docs/DESIGN.md) | Tasarım sistemi: renk semantiği, tipografi, üslup |
| [DEVLOG.md](docs/DEVLOG.md) | Tarihli geliştirme günlüğü |

Katkı kuralı: **dokümansız iş bitmiş sayılmaz.** Ayrıntı: [CLAUDE.md](CLAUDE.md).
