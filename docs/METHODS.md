# Metotlar — Bilimsel Temel ve Uygulama Eşlemesi

> Her modül, kanıta dayalı bir terapötik tekniğin sadık dijitalleştirmesi olmak
> zorundadır. Tekniği "basitleştirmek" serbest; **bozmak yasak.** Yeni modül
> eklerken bu belgeye kaynağını ve eşlemesini yaz.

## Kaynak 1: David Burns — "İyi Hissetmek" (Feeling Good, 1980)

### Araç: Burns Depresyon Ölçeği (BDC) → **Ruh Hali Ölçümü modülü — PHQ-9 ikamesiyle** (`src/components/CheckInModal.tsx`)

Kitap ölçümle başlar: "ölçmediğini iyileştiremezsin." Burns okuyucuya önce
BDC'yi uygulatır ve düzenli tekrarlatır — ilerleme hissi değil, ilerleme
**verisi** ister. Uygulamadaki karşılığı İlerleme sekmesinin tepesindeki
ölçüm kartıdır.

**Neden BDC değil PHQ-9:** BDC telif korumalıdır; uygulamaya (hele mağaza
hedefi varken) birebir koymak telif ihlali olur. PHQ-9 (Kroenke ve ark., 2001)
**kamu malıdır**, dünyada en yaygın kullanılan depresyon ölçümüdür ve Türkçe
geçerlik çalışması vardır. İşlev birebir aynıdır: son 2 haftanın yükünü
sayıya döker, trend izlenir.

| Özellik | Uygulamadaki hali |
|---|---|
| 9 madde, 0-3 sıklık | Adım adım akış: ekranda tek soru, seçince otomatik ilerler (~9 dokunuş) |
| Toplam 0-27 | Sonuç ekranı: büyük sayı + bant (minimal/hafif/orta/orta-şiddetli/şiddetli) |
| Yorum | Teşhis dili YOK: "iki haftalık fotoğraf; değerli olan trend" |
| 9. madde (kendine zarar) | >0 işaretlenirse sakin güvenlik kartı: uzmana/yakına danış + acilde 112 |
| Trend | İlerleme kartında son 8 ölçümün mini bar grafiği + "X gün önce ölçüldü" |
| Ritim | 7 günden eskiyse nazik hatırlatma ("haftalık ritim en sağlıklısı") |

**Sınır:** Uygulama teşhis koymaz, sonuç metinleri bunu her ekranda söyler.
Yüksek bantlarda uzmana yönlendirme metni vardır ama alarm/panik dili yoktur.

Bilişsel Davranışçı Terapi'nin (BDT/CBT) en yaygın öz-yardım uyarlaması.
Çekirdek iddia: duyguları olaylar değil, olaylara dair **otomatik düşünceler**
üretir; düşünceler sistematik hatalar (bilişsel çarpıtmalar) içerir; çarpıtmayı
yakalayıp rasyonel cevap üretmek duyguyu ölçülebilir biçimde değiştirir.

### Araç: Üçlü Sütun / Günlük Ruh Hali Kaydı → **Kayıt modülü** (`src/screens/NewEntry.tsx`)

| Burns'ün adımı | Uygulamadaki karşılığı | Sadakat notu |
|---|---|---|
| Üzücü olayı yaz | "01 — Olay" alanı | birebir |
| Duyguları adlandır + %0-100 puanla | "02 — Duygu" çipleri + şiddet kaydırıcısı | birebir; duygu listesi Burns'ün tablosundaki kümelerden derlendi |
| Otomatik düşünceyi yaz + inanç % | "03 — Düşünce" + inanç kaydırıcısı | birebir |
| Çarpıtmayı tespit et (10 tip) | Örnekli çarpıtma kartları | 10 çarpıtma birebir; kuru liste yerine örnekli kart (friction kararı) |
| Rasyonel cevap yaz | "Rasyonel cevap" alanı; "bir arkadaşın söyleseydi?" yönlendirmesi Burns'ün double-standard tekniği | birebir |
| İnancı ve duyguyu yeniden puanla | "Şimdi ne kadar inanıyorsun?" kaydırıcısı + "04 — Yeniden puanla" bölümü (rasyonel cevap yazılınca beliriyor; her duygu için önce değeri gösterilir, sonrası sage kaydırıcıyla girilir) | birebir — sadakat açığı 2026-07-12'de kapatıldı |

Arşiv duygu rozetlerinde önce→sonra gösterilir; İlerleme "ort. duygu
yatışması"nı raporlar.

### Araç: Pleasure-Predicting Sheet + Davranışsal Deney → **Deney modülü** (`src/screens/Experiments.tsx`)

Burns'ün tekniği: aktivite öncesi beklenen tatmini % olarak yaz, sonra gerçek
tatmini kaydet — beynin "zevk alamayacağım / berbat geçecek" kehanetinin
sistematik hatası kanıtlanır. BDT literatüründeki genel adı **davranışsal
deney** (behavioral experiment); kaçınma ve felaketleştirmeye karşı en güçlü
tekniklerden biri.

| Adım | Uygulamadaki karşılığı |
|---|---|
| Plan: ne yapılacak | "Ne yapacaksın / neyle yüzleşeceksin?" |
| Tahmin: ne olacak (somut senaryo) | "Beynin senaryosu ne?" |
| Beklenen kötülük %'si | "Ne kadar kötü geçecek?" kaydırıcısı (clay renk = tehdit) |
| Olay sonrası: ne oldu | "Gerçekte ne oldu?" (yorumsuz, olgusal) |
| Gerçek kötülük %'si | "Gerçekte ne kadar kötüydü?" (sage renk = kanıt) |
| Karşılaştırma | Kanıt arşivi kartı: iki bar yan yana + "kehanet %X şişirmiş" rozeti |
| Birikimli içgörü | İlerleme: ortalama kehanet payı ("senaryoların gerçeğin ort. X puan üstünde") |

**Tasarım kararı:** Burns tatmin (pleasure) sorar, biz kötülük/zorluk soruyoruz —
çünkü hedef kullanım senaryomuz kaygı/kaçınma (sosyal fobi, erteleme). Tatmin
versiyonu ileride "aktivite planlama" modülüyle gelebilir.

**Kanıt bütünlüğü kuralı (v0.16):** "Gerçek" kaydırıcıları TAHMİNDEN başlar
(deneyde gerçek kötülük = tahmin; görev adımında gerçek zorluk/tatmin = tahmin).
Önceden sabit 30 ve ±20 ile başlıyordu: kullanıcı kaydırıcıya dokunmadan
kaydettiğinde uygulama "kehanet şişirmiş / daha kolaydı" diye var olmayan bir
kanıt üretiyordu. Dokunulmamış kaydırıcı = "beklendiği gibi" — sahte iyileşme yok.
Aynı ilke Kayıt'ta: rasyonel cevap yazılıp inanç kaydırıcısına dokunulmazsa
`beliefAfter = beliefBefore` (değişmedi) yazılır; eskiden boş kalıyor ve ortalama
inanç düşüşü yalnız kaydırıcıyı oynatanlardan hesaplandığı için yukarı çarpıyordu.

### Araç: Erteleme-karşıtı çizelge + TIC-TOC → **Görev/Erteleme modülü** (`src/screens/Tasks.tsx`)

Burns'ün erteleme bölümünün iki ana aracı tek modülde:

1. **TIC-TOC** (Task-Interfering vs Task-Oriented Cognitions): erteleten düşünce
   ("çok karmaşık, nereden başlayacağımı bilmiyorum") ile göreve dönük cevap
   ("tamamını değil, sadece ilk klasörü açmam yeterli") yan yana yazılır.
2. **Anti-Procrastination Sheet**: görev küçük adımlara bölünür; her adımın
   **beklenen zorluğu ve tatmini** (0-100) ÖNCEDEN yazılır; adım yapılınca
   **gerçek** değerler girilir.

| Burns adımı | Uygulamadaki karşılığı |
|---|---|
| Görevi seç | "Neyi erteliyorsun?" |
| TIC-TOC (opsiyonel) | "Seni durduran düşünce" + "Göreve dönük cevap" |
| Küçük adımlara böl | Adım listesi ("olabildiğince küçük" yönlendirmesi) |
| Beklenen zorluk + tatmin | Her adımda clay (zorluk) + amber (tatmin) kaydırıcı |
| Gerçek zorluk + tatmin | Adım kutucuğu işaretlenince sonuçlandırma formu (sage) |
| İçgörü | "%X daha kolaydı" rozeti + İlerleme'de "korktuğundan %X kolay, %Y daha tatmin edici" |

**Sadakat notu:** Burns tatmin/zorluk tahminini erteleme bağlamında kullanır;
biz birebir koruduk. "Başlayamam / anlamsız" kehanetini adım-bazlı kanıtla
çürütmek, Beklenen vs Gerçek motorunun görev alanına taşınmış hâlidir.

### 10 Bilişsel Çarpıtma (`src/data/distortions.ts`)

Burns'ün orijinal listesi birebir korunur: ya hep ya hiç, aşırı genelleme,
zihinsel filtre, olumluyu geçersiz kılma, sonuca atlama, büyütme/küçültme,
duygusal muhakeme, -meli/-malı, etiketleme, kişiselleştirme. Türkçe adlandırma
kitabın çevirisiyle uyumlu; her birine günlük hayattan tek örnek eklendi.

### Araç: Dikey Ok / Downward Arrow → **"Derine in"** (`src/components/DeepDiveModal.tsx`)

Burns'ün çekirdek inanç keşif tekniği: otomatik düşünceyi çürütmeden önce
"Bu doğru olsaydı, senin için ne anlama gelirdi? Neden bu kadar üzücü olurdu?"
sorusu tekrarlanır; her cevap bir kat daha iner. Zincirin sonunda genelde
"ben ...yım" / "insanlar ...meli" kalıbında bir **çekirdek inanç** çıkar.

| Adım | Uygulamadaki karşılığı |
|---|---|
| Soru döngüsü | Modal: aynı soru, her cevap zincire eklenir ve yeni öznedir |
| Durma kararı kullanıcının | "Bir kat daha in" vs "Çekirdeğe ulaştım — kaydet" |
| Çekirdek inanç | Zincirin son halkası; düşünce kartında sage renkte gösterilir |
| Arşiv | Kayıtta zincir girintili "↓" listesi, son halka "çekirdek" etiketli |
| Yönlendirme | "2-4 katman yeter", "ilk aklına geleni yaz — mantıklı olması gerekmiyor" |

**Sadakat notu:** Burns tekniği çoğunlukla -meli cümleleri ve mükemmeliyetçilik
bölümlerinde kullanır; biz genel araç yaptık (her düşünceye uygulanabilir).
Teknik bozulmadı, kapsamı genişledi. Çekirdek inançların zaman içindeki
tekrarını İlerleme'de kümeleyip göstermek → yol haritasında.

### Katman: Düğüm Çözücü → **sıfır kararlı giriş** (`src/components/KnotModal.tsx`)

Bu bir terapötik teknik değil, **orkestrasyon katmanı**: kriz anında araç seçme
kararını ortadan kaldırır. Dayandığı ilkeler: bilişsel boşaltma (cognitive
offloading — çalışma belleğini kağıda devretmek) ve dışsallaştırma; ayrıştırma
adımı ise parçaları kanıta dayalı araçlara yönlendirir (duygu/düşünce → üçlü
sütun kaydı, iş → erteleme çizelgesi adımı, senaryo → davranışsal deney).

Kurallar:
- Döküm kaydı `lowEnergy: true` işaretlenir — döküm anı tanım gereği düşük
  kapasite anıdır, suçlama dili tetiklenmez.
- "Şimdi çalış" seçilirse o düşünce otomatik kayda YAZILMAZ (çift kayıt önlenir);
  form önden doldurulur.
- İleride opt-in AI ayrıştırmayı önerebilir; manuel yol her zaman kalır.

### Araç: Fayda-Maliyet Analizi → **CBA** (`src/components/CBAModal.tsx`)

Burns'ün ikinci ana aracı: inanç/kural/alışkanlığın avantajları ve bedelleri
yan yana, sonda terazi (0-100). -meli kuralları ve mükemmeliyetçilik için
birincil teknik; bağımlılıkta motivasyon temeli ("dürüst ol — bir şey veriyor
ki sürüyor" yönlendirmesi kasıtlı: avantajı inkar eden analiz işe yaramaz).
Girişler: Döngü sekmesi (⚖️ satır) + İlerleme'deki çekirdek inanç panosu
("masaya yatır" → konu önden dolu). Veri: metot.cbas.v1, yedeklemede.

### Araç: Başa Çıkma Kartları → **CopingCards** (`src/components/CopingCards.tsx`)

Klasik BDT kart tekniği: kullanıcının KENDİ rasyonel cevapları kriz anında
okunacak desteye dönüşür. Yeni veri girişi yok — arşivden türetilir; en büyük
inanç düşüşü öne. Giriş: Arşiv tepesindeki 🃏 satır. İlke: kötü anda başkasının
sözü değil, kişinin kendi kanıtı işler.

### Araç: Keyif Testi (Pleasure Predicting — orijinal) → **Deney "pleasure" modu**

Deney artık iki modlu: Korku testi (kaçınma/felaketleştirme) + Keyif testi
(Burns'ün orijinali — anhedoni: "zevk almayacağım" kehanetini test eder;
beklenen keyif % → gerçek keyif %; rozet ters yönde çalışır: "beklediğinden
%n daha keyifli"). İlerleme'deki kehanet payı istatistiği keyif modunu HARİÇ
tutar (ayrı anlam taşır).

### Araç: Deney Şablonları (Burns'ün klasik reçeteleri)

Boş sayfa friction'ını kırar; tek dokunuş formu doldurur: Ortalama ol
(mükemmeliyetçilik), Hayır de (onay bağımlılığı), Hatanı söyle (utanç),
Eleştiriye soru sor (sözel savunmaya giriş), Keyif testi (anhedoni).
Not: tam "Eleştiri Günlüğü / silahsızlandırma" modülü henüz yok — şablon
seviyesinde giriş yapıldı; tam kişilerarası modül backlog'da.

## Kaynak 2: James Clear — "Atomik Alışkanlıklar" + dürtü yönetimi (BDT)

### Araç: Alışkanlık Döngüsü → **Döngü modülü** (`src/screens/Habits.tsx`)

İki mod: **Kur** (kazanılacak alışkanlık) ve **Kır** (bırakılacak
alışkanlık/bağımlılık). Bilimsel dayanaklar ve eşleme:

| İlke (kaynak) | Uygulamadaki karşılığı |
|---|---|
| Kimlik-temelli alışkanlık (Clear: "her eylem, olmak istediğin kişiye bir oy") | Kurulumda "Kim olmak istiyorsun?" cümlesi; kartta ve dürtü anında görünür; istatistik dili "oy" metaforu |
| İşaret → istek → tepki → ödül döngüsü (Clear) | Kur: "Neyin ardından?" (habit stacking çıpası). Kır: "Bilinen tetikleyicin?" + "Yerine ne yapacaksın?" (ikame tepki) |
| 2 dakika kuralı (Clear) | Kur formunda "İlk 2 dakikalık adım?" alanı + yönlendirme |
| Dürtü sörfü / urge surfing (BDT-bağımlılık; Marlatt) | Kır alışkanlığında "Dürtü anı" ekranı: "dürtü bir dalgadır — tepe yapar, kırılır, iner" + kimlik cümlesi + ikame plan + iki çıkış: Direndim / Oldu |
| Kayma (lapse) ≠ nüks; kayma veridir (nüks önleme modeli) | "Oldu" akışı TEK soru sorar: tetikleyici neydi? (HALT-temelli çipler). Utanç metni YOK; kartta tetikleyici frekansı birikir |

### Bilinçli sadakat kararları (BOZMA değil, koruma):

- **Streak/zincir YOK.** "X gün üst üste" sayacı, kayma anında tüm birikimi
  sıfırlayarak utanç üretir ve bırakmayı tetikler (abstinence violation effect).
  Yerine: **toplam oy** ("bu hafta 4 · toplam 23"), **direnme oranı**
  ("dürtülerin %71'ine direndin") ve 7 günlük nokta satırı (aktivite göstergesi,
  zincir değil).
- Direnilen her dürtü **Sessiz Başarılar**'a düşer — dünyanın görmediği zafer.
- Tetikleyici çipleri HALT genişletmesi: yalnızlık, stres, can sıkıntısı,
  yorgunluk, açlık, sosyal ortam, telefon/ekran, gece.

## Ses ve Üslup Kuralları (terapötik bütünlük)

- **Asla suçlama, asla yapay coşku.** "Harikasın!" yok; "Kayıt kayıttır" var.
- Kanıt dili: "bu senin verin", "beynin kehanet payı" — motivasyon değil, veri.
- Düşük enerji modunda dil daha da kısalır ve yumuşar.
- Uygulama teşhis koymaz, tedavi vaat etmez. Araçtır.

## Gelecek Kaynaklar

- **Burns — dikey ok (downward arrow):** otomatik düşünceden çekirdek inanca
  inme. Kayıt modülüne "derine in" aksiyonu olarak eklenebilir.
- **Burns — erteleme karşıtı çizelge:** görevi parçala, beklenen/gerçek zorluk +
  tatmin. Deney modülünün özel hali.
- **James Clear — Atomik Alışkanlıklar:** alışkanlık döngüsü (işaret-istek-tepki-ödül),
  habit stacking. Ayrı modül; v1'den sonra.
