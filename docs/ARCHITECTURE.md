# Mimari

## Stack

| Katman | Seçim | Neden |
|---|---|---|
| Çatı | Expo SDK 54 + React Native 0.81 | Kullanıcı kararı: saf RN, iki platform, ileride mağaza. **SDK 54'e sabitlendi** çünkü kullanıcının Expo Go sürümü 54 (bkz. "SDK yükseltme" aşağıda) |
| Dil | JavaScript (ES2022+, JSX) — veri modeli `src/types.js` içinde JSDoc `@typedef` ile belgeli | Ders şartı: 2026-12-30'da TypeScript'ten çevrildi; davranış aynı |
| Stil | NativeWind 4 (Tailwind sözdizimi) | Hız + web bilgisinin transferi |
| Depolama | AsyncStorage (`src/lib/storage.js`) | v0 için yeterli; şifreleme/secure-store yol haritasında |
| State | React Context (`src/lib/store.jsx`, `src/lib/session.jsx`) | Ölçek gerektirmedikçe kütüphane yok |
| Navigasyon | React Navigation 7: native-stack + bottom-tabs (`src/navigation/AppNavigator.jsx`) | v0.17'de elle `useState` sekme geçişinin yerine; ders kriteri + standart auth-flow deseni |
| Hesap | Cihazda duran tek hesap (`src/lib/auth.js`): expo-crypto (tuzlu, 1000 tur SHA-256), expo-local-authentication (isteğe bağlı biyometri) | Login gereği; sunucu/e-posta yok, local-first ilkesi korunur |
| İkon | lucide-react-native + react-native-svg | |
| Font | Inter (@expo-google-fonts) | 400/500/600/700 statik ağırlıklar |
| Build | EAS (proje: @aes42/metot-motoru, id dd2d4814) | dev-client + preview APK profilleri hazır |

## Dizin Yapısı

```
App.jsx                 # açılış: font, dil, hesap/oturum okuma → AppNavigator
src/navigation/
  AppNavigator.jsx      # RootStack (Onboarding | Register | Login | Main+Profile), alt sekmeler, başlık, sekme çubuğu
src/
  types.js              # TÜM veri modeli (MoodLog, Experiment, ...)
  theme/tokens.js       # renk+font token'ları (tailwind.config.js ile ELLE senkron!)
  data/distortions.js   # Burns'ün 10 çarpıtması
  lib/
    storage.js          # AsyncStorage CRUD (anahtarlar: metot.*.v1)
    store.jsx           # StoreProvider + useStore() (+refresh: içe aktarım sonrası)
    utils.js            # uid, formatDate (Intl KULLANMA — aşağıya bak), cx
    haptics.js          # dokunuş geri bildirimi (web'de no-op)
    notifications.js    # local hatırlatmalar (haftalık ölçüm + deney; web'de no-op)
    auth.js             # cihaz hesabı: register/login/çıkış, parola özeti, 5 hatalı denemede 30 sn kilit, biyometri
    session.jsx         # SessionProvider + useSession() (navigator bunu dinler)
    backup.js           # JSON dışa/içe aktarma (paylaşım sayfası; buluta otomatik gönderim YOK)
    demo.js             # sunum için demo verisi (id'ler "demo-" önekli; yalnız onlar silinir)
    confirm.js          # confirmDestructive(): native Alert + web window.confirm
  i18n.jsx              # tr/en dil katmanı: LangProvider + useLang + getCurrentLang
  components/
    ui.jsx              # Button, Card, SectionHeader, Field, TextArea, Slider, Pill, EmptyState
    DistortionPicker.jsx
  screens/
    NewEntry.jsx        # Günlük Ruh Hali Kaydı
    Experiments.jsx     # Beklenen vs Gerçek
    History.jsx         # Arşiv
    Progress.jsx        # İstatistikler
scripts/
  make-icons.js         # ikon/splash üretimi (SVG→PNG)
  screenshots.mjs       # docs/screenshots/*.png — headless Edge + DevTools protokolü
docs/                   # BU klasör — her karar buraya
  screenshots/          # README ve ders raporu ekran görüntüleri
```

## Veri Modeli

Tek kaynak: `src/types.js`. Depolama anahtarları versiyonlu (`metot.moodLogs.v1`,
`metot.experiments.v1`, `metot.checkins.v1`, `metot.tasks.v1`,
`metot.victories.v1`, `metot.habits.v1`, `metot.cbas.v1`, `metot.reminders.v1`,
`metot.lang.v1`) — şema değişirse yeni anahtar +
migrasyon yaz, eskiyi sessizce bozma.

## Kritik Teknik Kararlar ve Tuzaklar

1. **SDK 54 sabitleme:** Kullanıcının Expo Go'su 54.x. SDK yükseltmeden önce
   telefondaki Expo Go sürümünü doğrula, yoksa "incompatible" döngüsüne girilir.
   (2026-07-12'de 57→56→54 düşürüldü; SDK 57 Expo Go'su henüz mağazadaydı değildi.)
2. **`Intl` kullanma:** `formatDate` elle yazıldı — Hermes'te Intl güvenilmez.
3. **tokens.js ↔ tailwind.config.js elle senkron:** tailwind config CJS olduğu
   için TS'ten import edemiyor. Renk değişikliği = iki dosya.
4. **Slider dış bağımlılık değil:** PanResponder ile özel yazıldı (ui.jsx).
   5'lik adımlara yuvarlar, adım başına hafif haptik verir.
5. **Alert.alert web'de çalışmaz:** silme onayları `src/lib/confirm.js`
   `confirmDestructive()` üzerinden geçer (native Alert, web'de `window.confirm`).
   v0.16 öncesi web dalı onaysız siliyordu — yeni silme akışı bu yardımcıyı kullanır.
6. **Ev dizini git deposu tuzağı:** `C:\Users\ahmet` yanlışlıkla git reposu.
   Proje kendi deposuna sahip (iç içe repo önceliklidir). EAS bu yüzden ilk
   seferde tüm ev dizinini paketlemeye çalışıp patlamıştı.
7. **Doğrulama akışı:** Windows'ta emülatör yok. `npx expo start --web` ile
   tarayıcıda doğrula; telefonda tunnel (`--tunnel`) veya LAN. Ekran görüntüsü
   Browser pane'de takılıyor → read_page/get_page_text ile doğrula.
8. **babel.config.js özel** (NativeWind jsxImportSource) → `babel-preset-expo`
   açık devDependency olmak zorunda.
9. **expo-file-system SDK 54:** varsayılan import YENİ API; biz `expo-file-system/legacy`
   kullanıyoruz (`backup.js`). Yeni API'ye geçiş bilinçli ertelendi.
9b. **SDK değişiminde transitive native bağımlılıklara dikkat:** 57→54 düşüşünde
   `react-native-worklets` 0.8'de kalmıştı (reanimated "0.5-0.8" kabul ettiği için
   `expo install --fix` görmedi) → Expo Go'da "Runtime not ready". Çözüm:
   `npx expo install react-native-worklets` ile 0.5.1'e sabitleyip AÇIK bağımlılık
   yapmak. Native tarafı olan her transitive paket için aynı risk geçerli.
10. **Yedek dosya formatı:** `{app:"metot-motoru", version:1, exportedAt, moodLogs,
    experiments, checkIns, taskPlans, victories, habits, cbas}`. İçe aktarım id bazlı
    birleştirir — mevcut kayıtlar asla ezilmez. v0.16'dan beri her kayıt şekil
    doğrulamasından geçer (`backup.js` VALID); bozuk kayıt diske yazılmaz, sayılıp
    atlanır. `readList` de dizi olmayan JSON'u boş liste sayar.
11. **Kullanıcının ağı:** Wi-Fi "Public" profilde ve Node için Inbound BLOCK kuralları
    vardı → LAN bu yüzden çalışmıyordu. Kullanıcıya Allow + Private komutları verildi;
    LAN URL: exp://192.168.1.6:8081 (elle giriş çalışıyor; dev-server listesi o cihazda
    güvenilmez çıktı).

12. **Slider dokunma hedefi (v0.16):** iz üstündeki dolgu ve başparmak
    `pointerEvents="none"` — aksi halde native'de `locationX` başparmağa göre gelir
    ve değer başa zıplar (web'de görünmez, react-native-web currentTarget'a göre
    hesaplar). İlk dokunuş değeri aynı olsa da `onChange` çağırır.
13. **Web sunum kancası:** yalnız web'de `?demo=1` onboarding'i atlayıp demo verisi
    yükler, `?tab=<id>` sekme açar. `scripts/screenshots.mjs` bunu kullanır.
    Browser pane'in mobil emülasyonu ekran görüntüsünü kırpıyor; bu yüzden
    görüntüler betikle alınır.

## Hesap ve Navigasyon (v0.17)

- **Neden cihazda hesap:** ders "login" istiyor; VISION "veri cihazdan çıkmaz"
  diyor. İkisi birlikte: tek hesap, `metot.account.v1` anahtarında
  `{username, displayName, salt, hash, createdAt, biometric}`. Parola SAKLANMAZ:
  16 bayt rastgele tuz + 1000 tur SHA-256 özeti (expo-crypto; web'de SubtleCrypto).
  Not: bu PBKDF2/argon2 değildir — tehdit modeli "telefonu eline alan kişi";
  cihaz şifrelemesi asıl katman. Yol haritası: expo-secure-store + KDF.
- **Oturum:** `metot.session.v1 = "1"`; çıkış onu siler, hesap kalır.
  5 hatalı deneme → 30 sn kilit (`metot.loginAttempts.v1`).
- **Parolamı unuttum:** kurtarma yok (sunucu yok) → hesap + tüm `metot.*`
  kayıtları silinir (dil ve onboarding bayrağı kalır); yedekten geri yüklenebilir.
- **Kullanıcı adı ASCII** (`[a-zA-Z0-9._-]{3,20}`): Hermes'te Intl yok,
  yerel duyarlı küçük harfe çevirme güvenilmez.
- **Auth akışı = koşullu ekranlar:** RootStack ekranları oturum durumuna göre
  tanımlanır (React Navigation önerisi); çıkışta "geri" ile uygulamaya dönülemez.
- **StoreProvider hesap başına yeniden kurulur** (`key={username}`): giriş/
  sıfırlama sonrası veriler depodan yeniden okunur.
- **Sekmeler artık bağlı kalır** (bottom-tabs lazy mount): sekme değişince
  form durumu korunur. Başlık ve sekme çubuğu özel bileşen (`header`, `tabBar`).
- Web sunum kancası `?demo=1` artık demo hesabı da açar (kullanıcı `demo`,
  parola `demo1234`, görünen ad Ahmet) — yalnız web, yalnız ekran görüntüsü için.

## Geliştirme Komutları

```bash
npm start                  # Metro (Expo Go ile QR)
npx expo start --tunnel    # telefon farklı ağdaysa / firewall varsa
npx expo start --web       # tarayıcıda hızlı doğrulama
npx expo export -p web -p android --output-dir <geçici klasör>   # paket/sözdizimi kontrolü
node scripts/screenshots.mjs   # web sunucusu 8091'de açıkken ekran görüntüleri
eas build -p android --profile development   # dev-client APK (bir kere)
eas build -p android --profile preview       # paylaşılabilir APK
```
