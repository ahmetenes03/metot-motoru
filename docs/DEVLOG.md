# Geliştirme Günlüğü

> Her önemli oturumun sonunda buraya tarihli kayıt düş: ne yapıldı, hangi karar
> neden alındı, ne yarım kaldı. Gelecekteki oturumlar buradan devam eder.

## 2026-12-30 — TypeScript → JavaScript

Bağlam: hoca projenin JavaScript olmasını istedi. Kullanıcı: "başka hiçbir şeyi
değiştirmeden js yap".

- 37 dosya `.ts`→`.js`, `.tsx`→`.jsx`. Tipler ts-blank-space ile işaretlenip
  SİLİNDİ (boşlukla doldurulmadı); Prettier gibi biçimlendirici kullanılmadı, yani
  satırlar, yorumlar ve düzen aynı kaldı. Yalnız tip sözdizimi gitti: `: T`,
  `<T>`, `as const`, `interface`/`type` bildirimleri, `import type`.
- `src/types.ts` (yalnız interface) → `src/types.js`: aynı alanlar ve açıklamalar
  JSDoc `@typedef` olarak; çalışma zamanında boş modül.
- Eşdeğerlik kanıtı: her TS aslı ve JS çıktısı `ts.transpileModule` ile basılıp
  boşluksuz karşılaştırıldı; tek fark TS'in kullanılmayan `Alert`/`Platform`
  importlarını derlemede atması (JS'te yazıldığı gibi duruyor, etkisiz).
- Silindi: `tsconfig.json`, `nativewind-env.d.ts`, `typescript` ve `@types/react`
  devDependency. `package.json` main → `index.js`; tailwind `content` → js/jsx.
- Doğrulama: `npx expo export -p web -p android` hatasız (2917 / 3279 modül);
  web'de kayıt (parola uyuşmazlığı uyarısı), hesap oluşturma (depoda düz parola
  yok, 64 haneli özet), demo verisi, çıkış, yanlış parola ("4 deneme hakkın
  kaldı"), doğru parolayla giriş; ekran görüntüsü betiği 9 ekranın hepsini aldı,
  görüntüler öncekiyle aynı.
- `tsc --noEmit` adımı belgelerden çıktı; yerine paketleme kontrolü.

## 2026-12-30 — v0.17: Hesap (cihazda), React Navigation, premium sadelik

Bağlam: hocanın değerlendirme tablosu (10 kriter) — "Login giriş kısmı" (10 p)
yoktu, "Ekranlar ve Navigation" elle yapılmıştı. Kullanıcı kararı: hesap
cihazda dursun, cihaz depolaması veri kaynağı sayılsın (ağ API'si yok),
navigasyon kütüphanesini ben seçeyim. Bugün sunulacak.

- **Hesap:** `lib/auth.ts` + `lib/session.tsx` + `screens/AuthScreen.tsx`
  (kayıt/giriş), `screens/ProfileScreen.tsx` (ad düzenleme, parola değiştir,
  biyometri, çıkış, hesabı sil). Ayrıntı ARCHITECTURE.md "Hesap ve Navigasyon".
- **Navigasyon:** React Navigation 7 (native-stack + bottom-tabs,
  react-native-screens). `App.tsx` yalnız açılış; ağaç `navigation/AppNavigator.tsx`.
  Profil stack'e itilir (geri tuşu), ayarlar modalı profilden açılır.
- **Tasarım:** DESIGN.md "Premium Sadelik (v0.17)".
- Onboarding mahremiyet metni "hesap yok" → "hesabın bile cihazda".
- Doğrulama: `tsc` temiz; web'de kayıt (eşleşmeyen parola hatası), çıkış,
  yanlış parola ("4 deneme hakkın kaldı"), doğru parolayla giriş, profil
  ekranı elle gezildi; depoda parolanın düz metni yok, 64 haneli özet var.
  Ekran görüntüleri yenilendi (+00-giris, 08-profil).
- **Doğrulanmadı:** biyometri (yalnız native), telefonda navigasyon geçişleri —
  yeni APK ile denenmeli.

## 2026-12-18 — v0.16: Ders sunumu cilası — hata avı, demo verisi, tasarım

Bağlam: proje "Mobil Uygulama Geliştirme" dersi (AKÜ Bilgisayar Müh.) projesi
olarak sunulacak. Hedef: hataları kapat, sunuma hazır hale getir, rapor + public
GitHub reposu.

**Hata düzeltmeleri** (taze bağlamlı inceleme ajanının bulguları, önem sırasıyla):
1. Slider native'de başparmağa dokununca başa zıplıyordu (locationX başparmağa
   göre) → çocuklara `pointerEvents="none"`, ScrollView sürüklemeyi çalamaz.
2. Sonuç kaydırıcılarının varsayılanları sahte kanıt üretiyordu (deney 30,
   görev ±20) → tahminden başlıyor (METHODS.md "Kanıt bütünlüğü kuralı").
3. Dokunulmayan yeniden puanlama kaydedilmiyordu → kayıtta after = before.
4. Düğüm Çözücü "done" ekranında X/geri tuşu tüm ayrıştırmayı siliyordu →
   kapatmak "bugünlük yeter" gibi kaydeder; dispatch try/finally.
5. Bekleyen düşünce seçilince kaynaktan hemen siliniyordu (kaydetmeden çıkınca
   kayıp) → kaynaktan silme kayıt BAŞARILI olduktan sonra.
6. Yedek mesajları tek dilliydi; Döngü/CBA/zafer sayılmıyordu; bozuk yedek
   uygulamayı her açılışta çökertebiliyordu → MSG tablosu, sayımlar, kayıt bazlı
   şekil doğrulaması, `readList` Array.isArray.
7. Web'de silme onaysızdı, CBA hiç onay sormuyordu; deney silerken hatırlatma
   onaydan önce iptal ediliyordu → `confirmDestructive()` (lib/confirm.ts).
8. Haftalık hatırlatmaya çift dokunuş iki bildirim planlıyordu → busy guard.
9. "bugün ölçüldü" 24 saatlik blokla hesaplanıyordu → takvim günü.
10. Çekirdek inanç "masaya yatır" mevcut CBA'yı açmıyor, kopyasını açıyordu.
11. EN'de yüzde "%60" ve kırık cümle ("as expected than feared") → `pct()`.
12. Başa çıkma kartları indeksi sınır dışı kalabiliyordu; yakalanmamış
    promise'ler; kaydet butonunda çift basma; temizlenmeyen setTimeout.

**Yeni:** Ayarlar'da "Demo verisini yükle / kaldır" (`lib/demo.ts`) — üç
haftalık gerçekçi senaryo, tüm modüller dolu; id'ler `demo-` önekli, yalnız
onlar silinir. Web'de `?demo=1&tab=...` sunum kancası + `scripts/screenshots.mjs`.

**Tasarım:** başlık iki katmana ayrıldı (uzun başlık çakışması), emoji ikonlar →
lucide, pasif buton düz yüzey, sabit çubuğa gradyan, filigran sakinleşti,
Ayarlar modalı kaydırılabilir (demo bölümüyle ekrana sığmıyordu). DESIGN.md
"Sunum Cilası".

**Doğrulama:** tsc temiz. Web'de: demo yükle → 6 sekme dolu (ekran görüntüleri
docs/screenshots); kayıt akışı dokunmadan kaydet → after 60/60, inanç 70/70;
web silme onayı iptal → kayıt duruyor, onay → silindi.

**Ders teslimi:** rapor hocanın şablonundan üretildi (`rapor/`, gitignore'da:
öğrenci bilgisi içeriyor). Mimari diyagram `scripts/make-diagram.js` →
docs/screenshots/mimari.png. README ekran görüntüleriyle yeniden yazıldı; repo
public GitHub'a açıldı (ahmetenes03/metot-motoru).

**Bilinçli ertelenen (inceleme bulguları):** store'da anahtar başına yazma
kuyruğu (hızlı çift dokunuşta yarış), arbitrary NativeWind değerleri
(min-h-[..]), birkaç glif Text'inde font sınıfı. Slider ve klavye düzeltmesi
TELEFONDA doğrulanmadı (web'de hata zaten görünmüyordu).

## 2026-07-22 — v0.15: Feeling Good derinleştirme paketi

Beş araç tek pakette (eşlemeler METHODS.md'de):
1. **CBA (Fayda-Maliyet)**: CBAModal — avantajlar/bedeller listeleri + terazi
   kaydırıcısı + yargı metni. Girişler: Döngü ⚖️ satırı + çekirdek inanç panosu.
   metot.cbas.v1, store+backup.
2. **Başa Çıkma Kartları**: arşivdeki rasyonel cevaplardan türetilen deste
   (en büyük inanç düşüşü önce); Arşiv tepesinde 🃏 giriş; display-font kart UI.
3. **Keyif Testi modu**: Experiment.mode="pleasure" — form mod anahtarı,
   etiketler/rozetler ters mantık, İlerleme kehanet payı keyfi hariç tutar.
4. **Deney şablonları**: 5 Burns klasiği tek dokunuşla formu doldurur.
5. **Çekirdek inanç panosu** (İlerleme): dikey ok sonuçları kümelenir (n×),
   "masaya yatır" CBA'yı konuyla açar; mevcut analizin terazisi görünür.

**Doğrulama:** web TR — mod anahtarı+şablonlar render; Keyif şablonu → mühür →
sonuç → "beklediğinden %10 daha keyifli" rozeti; kart destesi (kayıt →
🃏 · 1 → kart görünümü); CBA oluştur → listede 50/50 pill. Çekirdek panosu
tsc-doğrulandı (UI deseni birebir diğer bölümler). tsc temiz.

**Bilinçli eksik:** tam Eleştiri Günlüğü modülü — şablonla giriş yapıldı,
kişilerarası modül sonraki tur.

## 2026-07-22 — v0.14: Alışkanlık Döngüsü modülü (kur + kır, STREAK'SİZ)

Kurucunun ikinci büyük hedefi: alışkanlık kazanmak + bağımlılıklardan kurtulmak.
Bilimsel eşleme METHODS.md "Kaynak 2"de (Atomic Habits + dürtü sörfü + nüks
önleme). 6. sekme: Döngü/Loops (Repeat ikonu).

**Çekirdek tasarım kararları:**
- **STREAK YOK** — kayma anında birikimi sıfırlayan zincir sayacı utanç üretir
  (abstinence violation effect). Yerine: toplam oy, direnme oranı, 7 günlük
  aktivite noktaları (zincir değil, görünürlük).
- **Kimlik cümlesi** her yerde: kurulumda, kartta, dürtü anında ("her eylem
  bu kişiye bir oy").
- **Kur**: habit stacking çıpası + 2 dakikalık ilk adım; tek dokunuş "Bugün
  yaptım". **Kır**: bilinen tetikleyici + ikame tepki; "Dürtü anı" ekranı
  (dalga metni + kimlik + plan) → Direndim / Oldu.
- **Kayma = veri**: tek soru (tetikleyici, HALT-temelli çipler + serbest metin),
  utanç metni yok ("Kayma, nüks değildir"). Kartta TETİKLEYİCİ HARİTASI birikir.
- Direnilen her dürtü otomatik Sessiz Başarılar'a düşer ("direndin").

**Veri:** Habit/HabitEvent tipleri, metot.habits.v1, store+backup dahil.

**Düzeltmeler:** İlerleme boş-durum kontrolü habits'i saymıyordu (eklendi);
tetikleyici haritası etiketi toUpperCase ile Türkçe İ bozuyordu (literal
TETİKLEYİCİ HARİTASI yapıldı — v0.11 kuralı kendi kodumuza da işledi).

**Doğrulama:** web TR — Kır döngüsü kuruldu, Direndim → "Bir oy daha",
Oldu → tetikleyici (Gece) → "direnme oranı %50 · 2 dürtü" + harita "Gece · 1×",
İlerleme'de otomatik sessiz zafer. tsc temiz.

**Not:** 6 sekme doldu — 7. araç gelirse tab bar yerine "Araçlar" hub'ı şart.

## 2026-07-22 — v0.13: i18n — Türkçe + İngilizce

**Mimari** (`src/i18n.tsx`): hafif iki dilli katman — merkezi dev sözlük YOK;
her dosya kendi `STR = {tr:{...}, en:{...}}` tablosunu taşır, `useLang()` ile
seçer (çeviri kullanıldığı yerde durur, anahtar kayması riski düşük).
Varsayılan dil cihazdan (expo-localization); tercih `metot.lang.v1`de kalıcı.
Bileşen dışı kod (tarih formatlama, bildirim metinleri) `getCurrentLang()`
modül değişkenini okur — setLang render'dan ÖNCE senkron günceller.

**Dil değiştirici:** onboarding sağ üstte TR/EN + dişli modalında "Dil" satırı.
Anında, tüm uygulama tek karede döner.

**Klinik içerik:** PHQ-9 EN maddeleri ölçeğin ORİJİNAL kamu malı metni;
çarpıtmalar Burns'ün kanonik EN adları (All-or-Nothing Thinking vb.).
`getDistortions(lang)` / `getPhq9Items(lang)` / `phq9Band(total, lang)`.
EN kriz metni "yerel acil hattını ara" der (112 TR'ye özgü).

**Yerelleşen diğer katmanlar:** tarih (formatDate/formatDayLong dil duyarlı,
Intl'siz), localeUpper (TR İ kuralı EN'de devre dışı), duygu ön ayarları,
bildirim başlık/gövdeleri, tüm ekran/modal/buton metinleri.

**Not:** kayıtlı veri (duygu adları, "Zihin dökümü" event'i) yazıldığı dilde
kalır — veri çevrilmez, bu bilinçli (kullanıcının sözü kullanıcının sözüdür).
Sessiz Başarılar'daki döküm-senaryo eşleşmesi iki dilin plan metnini de tanır.

**Doğrulama:** web uçtan uca — onboarding EN, 5 sekme EN (kanonik çarpıtma
adları, EN tarih satırı), dişliden TR'ye anında dönüş. tsc temiz.

## 2026-07-22 — v0.12: Bekleyen düşünceler + Sessiz Başarılar + bildirimler + tasarım v3

**Bekleyen düşünceler** (`PendingThoughtsModal.tsx`): işlenmemiş düşünceler
(rasyonel cevapsız + çarpıtmasız + yeniden puansız) Kayıt'ta sayaçlı satır
olarak görünür; seçilen düşünce KAYNAĞINDAN ÇIKARILIP forma taşınır — kuyruk
gerçekten erir. Düğüm Çözücü'nün açık bıraktığı döngü kapandı.

**Sessiz Başarılar** (İlerleme; manifesto 4. sütunu): otomatik türetilen
(sonuçlanan deney "yüzleştin", biten adım "yaptın") + elle eklenen zaferler
(`Victory` tipi, metot.victories.v1, yedeklemeye dahil). Son 8 gösterilir.

**Bildirimler** (`src/lib/notifications.ts`, local — Expo Go'da çalışır):
(1) haftalık ölçüm hatırlatması Pazar 20:00 (dişli modalında opt-in toggle,
izin akışı orada); (2) deney mühürlenince +24s tek seferlik "tahminin
bekliyor" (sonuçlanınca/silinince iptal; Düğüm senaryoları dahil).
Web'de sessizce devre dışı. İzin istenmemişse deney hatırlatması sessiz kalır.

**Tasarım v3:** Space Grotesk display fontu (başlıklar/büyük sayılar; tailwind
font-display), dikey zemin gradyanı + %5 opasiteli dev marka filigranı,
başlıkta Türkçe tarih satırı (formatDayLong — Intl'siz), aktif sekme sage
hap (bg-sage-500/15 + sage-300 metin).

**Doğrulama:** web uçtan uca — kuyruk (dök→sınıfla→kuyruk 1→seç→form doldu→
kuyruk eridi), Sessiz Başarılar (manuel zafer "kendin ekledin" kaynağıyla
listede), tarih satırı + gradyanlar render. Bildirimler yalnızca native —
telefonda test edilecek.

## 2026-07-14 — v0.11: Türkçe tipografi + tab radius + "Nasıl çalışır?" rehberleri

Kullanıcı geri bildirimi üzerine düzeltme turu:
- **Türkçe büyük harf hatası kökten çözüldü**: CSS `uppercase` i→İ bilmiyordu
  ("BEKLEYEN TAHMINLER"). `trUpper()` util eklendi (i→İ, ı→I); SectionHeader
  ve tüm etiketler düzeltildi. Kural CLAUDE.md + DESIGN.md'ye yazıldı.
- **Seçili tab keskin köşe hatası**: `rounded-[26px]/[20px]` arbitrary
  değerleri NativeWind derlemiyordu → `style={{borderRadius}}` ile garanti.
  Kural: arbitrary NativeWind değeri kullanma.
- **HintCard** ("Nasıl çalışır?" katlanır rehber): Kayıt, Deney, Görev
  ekranlarının tepesinde — numaralı 3-4 adımda modülün nasıl kullanılacağı.
  Kullanıcının "kişi neyin ne olduğunu bilsin" talebinin karşılığı.
- Tüm ScrollView'larda kaydırma çubuğu gizlendi (akışkan görünüm).
- Doğrulama: web'de İ'li başlıklar ("BEKLEYEN TAHMİNLER", "BEYNİN SENARYOSU"),
  HintCard aç/kapa, tahmin oluşturma akışı ✓.

## 2026-07-13 — v0.10: Düğüm Çözücü (sıfır kararlı kriz girişi)

**Bağlam:** Kurucu kendi durumunu tarif etti (beyin "yanması", overthink,
plan-kurma tuzağı, kaçınma, her şeyin birbirine karışması) ve net ihtiyaç çıktı:
kriz anında araç SEÇMEK bile imkânsız — sıfır kararlı tek kapı gerek. VISION'a
"Durum-Bazlı Giriş" bölümü eklendi.

**Modül (`KnotModal.tsx` + Kayıt'ta 🧶 kapı):**
- Dök: tek textarea, "cümle kurma, düzeltme yok" — satır satır böler
- Ayrıştır: parça başına TEK dokunuş — Duygu / Düşünce / Yapılacak iş /
  Felaket senaryosu / at
- Yerleştir: duygu+düşünce → "Zihin dökümü" kaydı (lowEnergy:true), iş →
  Görev adımı, senaryo → Deney tahmini
- Sonuç: "Kafanda sıfır parça kaldı" + nereye gittiği listesi + "şimdi çalış"
  (formu önden doldurur; o düşünce çift kayıt olmasın diye otomatik kayda
  yazılmaz) / "bugünlük yeter"
- Dağıtım, kullanıcı seçimini yaptıktan SONRA yapılır (erken dispatch çift
  kayıt yaratıyordu — düzeltildi)

**Doğrulama:** web'de uçtan uca — 4 satır döküm → sınıflandırma → Görev'de adım,
Deney'de 2 tahmin, formda prefill doğrulandı.

**Backlog'a (VISION):** plan tuzağı uyarısı, tek küçük adım kuralı, sessiz
başarılar galerisi; AI ayrıştırma önerisi (opt-in) ilk AI adayı.

## 2026-07-12 — v0.9: Premium polish v2 (mikro-etkileşim + gradyan + yüzen tab bar)

- **PressableScale**: basışta yaylanan dokunuş (0.965, spring) — Button'ın yeni
  temeli; haptikle birleşik. Reanimated useAnimatedStyle (web'de de çalışır;
  sadece *entering* animasyonları web'de kapalıydı).
- **Gradyanlar** (expo-linear-gradient): primary buton sage dikey gradyan;
  slider dolgusu accent-bazlı yatay gradyan + başparmakta iç nokta.
- **Card ışık kenarı**: üst iç kenarda 1px fog-100/10 — "üstten vuran ışık".
- **Yüzen hap tab bar**: kenardan kenara bar yerine kapsül; aktif sekme hap zeminli.
- **Ring** bileşeni: PHQ ölçüm kartında skor artık dairesel göstergede (X/27).
- **Onboarding**: slayt değişiminde yumuşak giriş (native).
- Doğrulama: tsc temiz; web'de render + gradyan DOM kontrolü ✓. Animasyon hissi
  telefonda değerlendirilecek.

## 2026-07-12 — v0.8: Marka kimliği + hareket katmanı

**İkon ailesi:** "eksik M'yi kanıt noktası tamamlar" konsepti. `scripts/make-icons.js`
(@resvg/resvg-js) tek komutla 6 asset üretiyor: icon, android adaptive
fore/back/monochrome (Android 13+ temalı ikon dahil), splash-icon, favicon.
app.json: splash (koyu zemin + contain) + adaptiveIcon renkleri bağlandı.
Not: launcher ikonu Expo Go'da görünmez — dev-build/preview APK'da görünür.

**Hareket katmanı** (`src/lib/motion.ts`): kart girişleri FadeInDown 280ms +
45ms stagger (Arşiv/Deney/Görev), kaydet onayı ZoomIn spring. Web'de bilinçli
kapalı (Platform kontrolü) — reanimated giriş animasyonları web'de kararsız.

**Header/onboarding markası:** "▟" placeholder gitti; `BrandMark.tsx` (canlı SVG,
ikonla aynı geometri). Boş durumlara geometrik illüstrasyon (kesikli çember +
yükselen çizgi + kanıt noktası) — EmptyState'e gömülü.

**Doğrulama:** web'de render + no-crash doğrulandı (animasyonlar native-only
olduğu için görsel doğrulaması telefonda). tsc temiz.

## 2026-07-12 — v0.7: Onboarding + feragat ekranı; AI opt-in kararı

**AI kararı:** kullanıcı "bulut AI yapalım, kullanan kabul ederek kullanır"
dedi. VISION güncellendi: bulut AI OPT-IN modeliyle yapılacak, varsayılan kapalı,
rıza anında ne gönderildiği şeffaf. Local-first çekirdek AI olmadan tam çalışır.

**Onboarding (ilk açılış):** 4 slayt — (1) "bu bir iyi hisset uygulaması değil"
manifesto, (2) mahremiyet vaadi, (3) düşük enerji/kanıt felsefesi, (4) feragat
("terapi/tedavi yerine geçmez", 112). `metot.onboarded.v1` bayrağı; App yükleme
sırasında font + bayrak birlikte beklenir. Dişli modalına "Tanıtımı tekrar gör".
Ürünleşme kararının (wellness, "terapi değildir") ilk somut ürün karşılığı ve
mahremiyet vaadinin ilk-izlenim anı. Web'de uçtan uca doğrulandı (ilk açılış →
4 slayt → başla → uygulama; reload'da çıkmıyor; replay çalışıyor).

## 2026-07-12 — v0.6: Erteleme modülü + AI yönü notu

**Erteleme modülü** (5. sekme "Görev"): Burns'ün erteleme-karşıtı çizelgesi +
TIC-TOC. Görev → (opsiyonel) engelleyici düşünce/göreve dönük cevap → küçük
adımlar (her biri beklenen zorluk clay + tatmin amber) → adım işaretlenince
gerçek zorluk/tatmin (sage) → "%X daha kolaydı" rozeti. İlerleme'ye erteleme
istatistikleri (ort. beklenenden kolay/tatmin). Yeni tip TaskPlan/TaskStep,
`metot.tasks.v1`, store+backup genişletildi. Web'de uçtan uca doğrulandı.

**Navigasyon:** 4 → 5 sekme. İleride sekmeler kalabalıklaşırsa "Araçlar" hub'ı
düşünülebilir (şimdilik 5 sekme kabul edilebilir; not ARCHITECTURE'a düşülmeli).

**AI sorusu:** kullanıcı AI entegrasyonunu sordu. Karar değil ama yön VISION'a
yazıldı: mahremiyet kırmızı çizgisi (cihaz-üstü öncelik, bulut ancak açık
rıza+opsiyonel), AI "mercek" olur çekirdek olmaz, terapi botu olmaz.

## 2026-07-12 — v0.5: Ürünleşme kararı + Dikey Ok

**Ürünleşme:** kullanıcı "bu ürün olabilir mi?" diye sordu; karar VISION.md'ye
yazıldı: wellness konumlandırması (tıbbi cihaz DEĞİL), iddia dili yasak listesi,
tek seferlik ücret eğilimi, satış farkları (radikal mahremiyet, anti-toksik-
pozitiflik, Türkçe BDT boşluğu). Mevcut "teşhis değil" dili zaten uyumluydu.

**Dikey Ok modülü:**
- `AutomaticThought.deepDive?: string[]` (opsiyonel — eski kayıtlar bozulmaz)
- `DeepDiveModal`: soru döngüsü ("Bu doğru olsaydı ne anlama gelirdi?"),
  zincir görünümü, "bir kat daha in" / "çekirdeğe ulaştım" akışı
- Düşünce kartında "Derine in ⤵" girişi; zincir varsa çekirdek inanç sage
  renkte kartta görünür; Arşiv'de girintili ↓ zinciri
- Web'de uçtan uca doğrulandı (2 katmanlı zincir → kartta "çekirdek inanç ·
  2 katman")

**Not:** Metro'nun Windows watcher'ı bu oturumda İKİ kez dosya değişikliğini
kaçırdı — doğrulama öncesi web sunucusunu `-c` ile taze başlatmak artık
standart adım (CLAUDE.md doğrulama akışına uygun).

## 2026-07-12 — v0.4: Ruh Hali Ölçümü (kitabın 1. adımı geriye dolduruldu)

**Bağlam:** Kullanıcı "kitabın sırasıyla mı gidiyoruz?" diye sordu — haklı
tespit: Burns kitaba ölçekle başlar, biz üçlü sütunla başlamıştık. Ölçüm
modülü eklendi.

**Karar — BDC yerine PHQ-9:** BDC telif korumalı; PHQ-9 kamu malı, aynı işlev,
Türkçe geçerli. Gerekçe ve eşleme tablosu METHODS.md'de.

**Yapılan:**
- `CheckIn` tipi + `metot.checkins.v1` anahtarı + store genişletmesi
- `CheckInModal`: adım adım akış (tek soru/ekran, otomatik ilerleme, ilerleme
  noktaları, geri düğmesi) → sonuç ekranı (toplam + bant + teşhis-değil notu)
- 9. madde >0 ise güvenlik kartı (uzman/yakın + 112) — alarm dili yok
- İlerleme sekmesi tepesine ölçüm kartı: son skor + bant + son 8 ölçümün mini
  bar trendi + haftalık ritim hatırlatması; boş durumda "İlk ölçümü yap"
- Yedekleme formatına checkIns eklendi (v1 yedekler tolere edilir), Veri
  modalı sayaçları güncellendi
- Web'de uçtan uca doğrulandı (9 cevap → 9/27 hafif → güvenlik kartı → kayıt
  → kartta "bugün ölçüldü")

**Not (Windows/Metro):** dosya değişiklikleri bazen watcher'a düşmüyor —
doğrulama sunucusunu `-c` ile tazelemek gerekti.

**Yarım / sonraki:** ölçüm geçmişi ayrı liste görünümü (şimdilik sadece trend
barı), uygulama ikonu+splash, aktivasyon stratejisi, şifreleme.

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
