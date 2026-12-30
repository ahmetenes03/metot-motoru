# Metot Motoru — Çalışma Kuralları

## Dokümantasyon disiplini (kullanıcının açık talebi — pazarlıksız)

Her anlamlı değişiklikte, AYNI oturumda:
1. `docs/DEVLOG.md` → tarihli kayıt (ne, neden, ne yarım)
2. İlgili belgeyi güncelle: yeni modül → `docs/METHODS.md` (bilimsel kaynak +
   eşleme tablosu) · mimari/bağımlılık kararı → `docs/ARCHITECTURE.md` ·
   görsel/UX kuralı → `docs/DESIGN.md` · kapsam/ilke değişimi → `docs/VISION.md`
3. **Dokümansız iş bitmiş sayılmaz.**

## Ürün ilkeleri (docs/VISION.md'nin özü)

- Toksik pozitiflik yasak: ünlem yok, konfeti yok, "harikasın" yok. Kanıt dili.
- Local-first: veri cihazdan çıkmaz. Bulut entegrasyonu ÖNERME.
- Düşük enerji modu birinci sınıf vatandaş; her yeni akışta düşün.
- Terapötik teknik basitleştirilebilir ama BOZULMAZ → önce METHODS.md'ye yaz.

## Teknik sabitler

- **Proje JavaScript (`.js` / `.jsx`)** — ders şartı. TypeScript/`.ts` dosyası
  ekleme; veri modeli `src/types.js` içinde JSDoc `@typedef` olarak belgeli.
- **Expo SDK 54'te sabit** — kullanıcının Expo Go'su 54.x. Yükseltme ÖNCE
  telefondaki Expo Go sürümü doğrulanarak yapılır.
- `Intl` kullanma (Hermes). `src/lib/utils.js` formatDate elle yazıldı.
- Renk token'ları İKİ yerde: `src/theme/tokens.js` + `tailwind.config.js` —
  elle senkron, birini değiştirirsen ikisini de.
- `Alert.alert` web'de çalışmaz → `Platform.OS === "web"` dalı zorunlu.
- Metin bileşenlerinde font sınıfı zorunlu: `font-inter[-medium|-semibold|-bold]`;
  sayılarda `fontVariant: ["tabular-nums"]`.
- **CSS `uppercase` class'ı YASAK** — Türkçe i→İ dönüşümünü bozar ("TAHMINLER").
  Dinamik metin için `trUpper()` (utils), literal için metni doğru Türkçe büyük
  harfle yaz ("BEYNİN SENARYOSU").
- Arbitrary NativeWind değerleri (`rounded-[20px]` gibi) güvenilmez —
  standart token ya da `style={{borderRadius}}` kullan.
- Depolama anahtarları versiyonlu (`metot.*.v1`) — şema değişimi = yeni anahtar
  + migrasyon.
- **i18n:** her kullanıcı metni dosya-içi `STR = {tr, en}` tablosuna İKİ DİLDE
  eklenir (`useLang()`); bileşen dışı kod `getCurrentLang()`. Tek dilli metin
  commit'lenmez. Klinik içerik EN'de kanonik kaynak metni kullanır.

## Doğrulama akışı (Windows, emülatör yok)

1. `npx expo export -p web -p android --output-dir <scratch>` (proje JavaScript; tip
   kontrolü yok, paketleme sözdizimi/çözümleme hatasını yakalar)
2. `npx expo start --web --port <boş port>` → Browser pane'de uçtan uca gez
   (screenshot takılır; read_page/get_page_text kullan)
3. Telefon: `npx expo start --tunnel` (LAN firewall'a takılıyor). Tunnel
   "failed to start" derse birkaç dk sonra tekrar dene (ngrok geçici).
4. Commit mesajları Türkçe.

## EAS

Hesap `aes42`, proje `@aes42/metot-motoru` (id dd2d4814). `eas build -p android
--profile development` = dev-client APK; `--profile preview` = paylaşılabilir APK.
Kullanıcı hesap/parola işlemlerini kendi yapar.
