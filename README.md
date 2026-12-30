# Metot Motoru

**Bilişsel Davranışçı Terapi Metotları ve Şablonları Uygulaması**

Bilimsel temelli BDT araçlarını (Burns'ün üçlü sütun kaydı, davranışsal deney,
erteleme çizelgesi, dikey ok, fayda-maliyet analizi) ve alışkanlık değişimi
yöntemlerini cihaz içinde çalışan, ölçülebilir bir mobil uygulamaya dönüştürür.
Motivasyon sözü yok; kullanıcının kendi verisinden biriken kanıt var.

**Veri asla cihazdan çıkmaz.** Hesap da cihazda durur: sunucu yok, e-posta yok, takip yok.

> Afyon Kocatepe Üniversitesi, Bilgisayar Mühendisliği, *Mobil Uygulama
> Geliştirme* dersi projesi (2026). Bir öz-yardım aracıdır; terapi, teşhis ya
> da tedavi yerine geçmez.

<p>
  <img src="docs/screenshots/00-giris.png" width="200" alt="Giriş" />
  <img src="docs/screenshots/01-kayit.png" width="200" alt="Günlük Kayıt" />
  <img src="docs/screenshots/02-deney.png" width="200" alt="Beklenen vs Gerçek" />
  <img src="docs/screenshots/04-dongu.png" width="200" alt="Alışkanlık Döngüsü" />
  <img src="docs/screenshots/06-ilerleme.png" width="200" alt="İlerleme" />
</p>

## Modüller

| Sekme | Yöntem | Ne yapar |
|---|---|---|
| **Kayıt** | Burns — Günlük Ruh Hali Kaydı | olay → duygu → otomatik düşünce → 10 bilişsel çarpıtma → rasyonel cevap → inanç ve duyguları yeniden puanlama |
| **Deney** | Davranışsal deney, Pleasure Predicting | felaket senaryosunu önceden mühürle, olaydan sonra gerçekle karşılaştır; kişisel "kehanet payı" |
| **Görev** | Erteleme karşıtı çizelge, TIC-TOC | görevi adımlara böl, beklenen ve gerçek zorluk/tatmini karşılaştır |
| **Döngü** | Atomik Alışkanlıklar, dürtü sörfü, nüks önleme | alışkanlık kur ya da kır; seri (streak) sayacı yok, oy ve direnme oranı var |
| **Arşiv** | — | kanıt arşivi ve kendi rasyonel cevaplarından başa çıkma kartları |
| **İlerleme** | PHQ-9 | ruh hali ölçümü, inanç düşüşü, kehanet payı, çekirdek inançlar, sessiz başarılar |

**Hesap:** cihazda duran kullanıcı hesabı: kayıt, giriş, çıkış, parola
değiştirme, isteğe bağlı parmak izi / yüz ile giriş. Parola saklanmaz; tuzlu,
1000 turlu SHA-256 özeti tutulur. Navigasyon React Navigation ile yapılır
(native-stack: giriş akışı ve profil, bottom-tabs: 6 sekme).

Yardımcı araçlar: **Düğüm Çözücü** (kriz anında "her şeyi dök, ayırmayı uygulama
yapsın"), **Dikey Ok**, **Fayda-Maliyet Analizi**, **düşük enerji modu**,
Türkçe/İngilizce arayüz, JSON yedekleme.

Yöntemlerin bilimsel kaynakları ve uygulamaya nasıl eşlendiği:
[docs/METHODS.md](docs/METHODS.md).

## Çalıştırma

```bash
npm install
npm start                       # Expo Go ile telefonda (QR kodu okut)
npx expo start --tunnel         # telefon farklı ağdaysa / güvenlik duvarı varsa
npx expo start --web            # tarayıcıda
npx tsc --noEmit                # tip kontrolü
```

Expo Go'nun **SDK 54** sürümü gerekir.

**Demo verisi:** sağ üstteki avatar → Profil → *Veri ve ayarlar* → *Demo verisini yükle*. Bütün
modüller üç haftalık örnek bir senaryoyla dolar. *Demo verisini kaldır* yalnız
demo kayıtlarını siler, kendi kayıtlarınız yerinde kalır. Web'de
`http://localhost:8081/?demo=1` adresi demo hesabıyla (kullanıcı `demo`,
parola `demo1234`) ve demo verisiyle açılır.

**Ekran görüntüleri ve diyagram:**

```bash
npx expo start --web --port 8091    # ayrı bir terminalde
node scripts/screenshots.mjs        # docs/screenshots/*.png (Microsoft Edge gerekir)
node scripts/make-diagram.js        # docs/screenshots/mimari.png
```

## Teknoloji

Expo SDK 54 · React Native 0.81 · React 19 · React Navigation 7 · TypeScript · NativeWind 4
(Tailwind CSS) · AsyncStorage · React Context · Reanimated 4 ·
react-native-svg · lucide-react-native · expo-crypto · expo-local-authentication ·
expo-notifications · EAS Build

![Sistem mimarisi](docs/screenshots/mimari.png)

## Dokümantasyon

| Belge | İçerik |
|---|---|
| [VISION.md](docs/VISION.md) | Manifesto, ilkeler, yol haritası |
| [METHODS.md](docs/METHODS.md) | Terapötik tekniklerin kaynakları ve uygulamaya eşlenmesi |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Stack, veri modeli, teknik kararlar ve tuzaklar |
| [DESIGN.md](docs/DESIGN.md) | Tasarım sistemi: renk anlamları, tipografi, üslup |
| [DEVLOG.md](docs/DEVLOG.md) | Tarihli geliştirme günlüğü |

## Kaynaklar (seçme)

- Burns, D. D. (1980). *Feeling Good: The New Mood Therapy.*
- Beck, A. T. ve ark. (1979). *Cognitive Therapy of Depression.*
- Kroenke, K., Spitzer, R. L., Williams, J. B. W. (2001). The PHQ-9. *J Gen Intern Med*, 16(9).
- Bennett-Levy, J. ve ark. (2004). *Oxford Guide to Behavioural Experiments in Cognitive Therapy.*
- Clear, J. (2018). *Atomic Habits.*
- Marlatt, G. A., Gordon, J. R. (1985). *Relapse Prevention.*
