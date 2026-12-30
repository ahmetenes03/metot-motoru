# Vizyon — Metot Motoru ("Zihinsel İşletim Sistemi")

> Bu belge projenin anayasasıdır. Her tasarım ve ürün kararı buradaki ilkelerle
> test edilir. Çelişen özellik, ne kadar parlak olursa olsun eklenmez.

## Ne DEĞİLİZ

Toksik pozitiflik pompalayan, içi boş motivasyon sözleri veren ya da kullanıcıyı
pasif bir içerik tüketicisine çeviren "iyi hisset" uygulamalarına karşı radikal
bir panzehiriz. Şov yok, konfeti yok, "Harikasın! 🎉" yok.

## Ne'YİZ

Bilimsel temeli olan (BDT, ACT, ERP) psikolojik çalışma metotlarını, kullanıcının
kendi üzerinde sistemli çalışmasını sağlayan **sürdürülebilir, ölçülebilir ve
esnek bir dijital enstrümana** dönüştüren bir davranışsal değişim motoru.

Kaliteli kaynakların (İyi Hissetmek, Atomik Alışkanlıklar vb.) pratik araçlarını
kağıt-kalem üşendiriciliğinden kurtarıp dijital iskelete oturturuz. Kullanıcıyı
pasifçe kaydırmaya değil; aktif yazmaya, kayıt tutmaya, yüzleşmeye ve terlemeye
davet ederiz.

## Çekirdek İlkeler

### 1. %100 Mahremiyet (Local-First)
En mahrem korkular, utançlar ve analizler **hiçbir bulut sunucusuna gitmez**;
tamamen kullanıcının cihazında saklanır. Bu, veri güvensizliğinin yarattığı
bilişsel direnci (friction) kırmanın ön şartıdır. (v0.17) Giriş için bir hesap
vardır ama o da cihazda durur: sunucu, e-posta, şifre sıfırlama servisi yok —
hesap bir kilit, bir kimlik değil.

### 2. Düşük Enerji Günü (Hedef Küçültme)
Mükemmeliyetçilik felcini kırmak için: kullanıcı "bugün enerjim sıfır" dediğinde
sistem suçlu hissettirmez; formları %10'a indirger. "Yarım yaptım" bir başarı
metriğidir. Bu mod bir istisna değil, birinci sınıf vatandaştır.

### 3. Beklenen vs Gerçek (Kanıt Makinesi) — EN AYIRT EDİCİ ÖZELLİK
Kaygı anında yazılan felaket senaryoları, olay gerçekleştikten sonraki gerçek
sonuçla analitik karşılaştırılır. Beyne kendi illüzyonlarının kanıtlı yalanları
gösterilir. Zamanla kişiye özel bir "kehanet payı" metriği oluşur.

### 4. Sessiz Başarılar
Dünyanın görmediği ama birey için devasa olan mikro zaferler (o toplantıda söz
almak, o telefona cevap vermek) kayda geçer. (Henüz ayrı modül değil; Deney
modülünün kanıt arşivi bu işlevin ilk hali.)

## Durum-Bazlı Giriş: "Düğüm Çözücü" (2026-07-12 — kurucunun kendi tarifinden)

Kurucunun birebir tarifi: beyin "yanıyor", aynı anda çok şey dönüyor, plan
kurmak yapmaktan kolay, her şey birbirine karışıyor — ve tam o anda araç
SEÇMEK bile imkânsız bir karar. Uygulama araç-bazlı (Kayıt/Deney/Görev) ama
kriz anı araç bilmez.

**Çözüm — sıfır kararlı kapı:** "Kafan mı karıştı?" → tek akış:
1. **Dök:** her şeyi alt alta, düzensiz, cümlesiz yaz (beyin boşaltma).
2. **Ayrıştır:** uygulama her parçayı tek tek sorar — duygu mu, düşünce mü,
   yapılacak iş mi, felaket senaryosu mu? Parça başına TEK dokunuş.
3. **Yerleştir:** duygular+düşünceler → Kayıt, işler → Görev adımları,
   senaryolar → Deney tahmini. Kafada 0 parça kalır; her şey yerinde.
4. İsterse en ağır düşünceyle hemen çalışır, istemezse "bugünlük yeter".

Bu, "kapıdaki friction" sorusunun UYGULAMA İÇİ cevabıdır (dış tetik/bildirim
sorusu hâlâ açık). İleride opt-in AI'ın ilk görevi de bu ayrıştırmayı
önermek olacak (kullanıcı onaylar) — manuel yol her zaman kalır.

Backlog (aynı tariften): Görev'de "plan tuzağı" uyarısı (plan yapmak yapmanın
yerine geçtiğinde), "tek küçük adım" kuralı, sessiz başarılar galerisi.

## İki Friction Ayrımı (kritik ürün içgörüsü)

- **İçerideki friction**: uygulama açıldıktan sonraki zorluk → UX ile çözülür
  (şablonlar, kartlar, hazır seçenekler, akıllı varsayılanlar).
- **Kapıdaki friction**: uygulamayı açma kararı → UX ile ÇÖZÜLMEZ. Rutin
  çıpası / tetikleyici stratejisi gerektirir. **HÂLÂ AÇIK SORU** — bildirim mi,
  rutin bağlama mı? Karar verilmedi.

## Ürünleşme (2026-07-12 kararı)

Bu uygulama bir ürün olabilir ve hedef **"wellness" kategorisidir** — tıbbi
cihaz/dijital terapötik DEĞİL. Bunun pratik anlamı:

- **İddia dili kuralları (yasak liste):** "tedavi eder", "iyileştirir", "teşhis",
  "terapi yerine geçer" ifadeleri uygulama içinde ve pazarlamada ASLA kullanılmaz.
  Serbest dil: "bilimsel temelli öz-yardım aracı", "BDT ilkelerine dayalı",
  "günlük/kayıt/ölçüm aracı".
- **Ölçüm sonuçları asla teşhis gibi sunulmaz** ("iki haftalık fotoğraf" dili).
  Yüksek bantlarda uzmana yönlendirme var, panik dili yok.
- **Telif hijyeni:** teknikler serbest, kitap metni kopyalanmaz, telifli ölçekler
  (BDC) kullanılmaz (PHQ-9 kamu malı), "Feeling Good" markası pazarlamada geçmez.
- **Satış farkları:** radikal mahremiyet ("hesap yok, sunucu yok, verin çıkmaz"),
  anti-toksik-pozitiflik tonu, Türkçe BDT boşluğu, Beklenen vs Gerçek motoru.
- **Model eğilimi:** tek seferlik ücret / abonesiz. Local-first = sıfır sunucu
  maliyeti bunu mümkün kılıyor. Abonelik baskısı ürün ruhuna aykırı.
- **v1.0 öncesi gerekenler:** onboarding/feragat ekranı ("terapi değildir" +
  mahremiyet vaadi), uygulama ikonu, gizlilik politikası sayfası, mağaza
  görselleri.

## Yol Haritası (kaba)

0. ✅ Onboarding + feragat ekranı (wellness çerçevesi, mahremiyet vaadi) — v0.7
1. ✅ Günlük Ruh Hali Kaydı (Burns üçlü sütun) — v0.1
2. ✅ Beklenen vs Gerçek deney modülü — v0.2
2b. ✅ Ruh Hali Ölçümü (PHQ-9, kitabın "önce ölç" ilkesi) — v0.4
3. ⬜ Şifreleme + güvenli depolama
4. ⬜ Yedekleme / dışa aktarma (local-first'ün Aşil topuğu)
5. ⬜ Aktivasyon stratejisi (bildirim / rutin çıpası)
6. ✅ İyi Hissetmek derinleştirme: dikey ok, erteleme çizelgesi, CBA, başa
   çıkma kartları, keyif testi, deney şablonları — v0.15 (kalan: eleştiri günlüğü)
7. ✅ Alışkanlık/bağımlılık modülü (Döngü: kur+kır, streak'siz) — v0.14
8. ⬜ Mağaza yayını (EAS altyapısı hazır)

## AI Entegrasyonu (araştırma yönü — henüz karar değil)

Kullanıcı sordu: sistem ileride kişiselleştirilip bir AI'a bağlanabilir mi?
Cevap: teknik olarak evet, ama **manifestonun kalbiyle (veri cihazdan çıkmaz)
doğrudan çarpışıyor** — bu yüzden dikkatli tasarlanmalı, çekirdeğe zorla
sokulmamalı.

**AI'ın gerçekten katabileceği değer:**
- Uyarlanabilir Sokratik sorgu (dikey ok'un sabit sorusu yerine bağlama göre
  soru üreten bir sürüm)
- Otomatik çarpıtma önerisi ("bu düşünce 'sonuca atlama'ya benziyor, katılıyor
  musun?")
- Kayıtlar arası örüntü yüzeye çıkarma ("son 5 çekirdek inancın hep 'değersizim'
  etrafında")
- Kişiye özel, nazik prompt/özet

**Karar (2026-07-12):** Bulut AI yapılacak, **açık rıza (opt-in) modeliyle** —
kullanıcı özelliği bilinçli olarak kabul ederek açar. Varsayılan KAPALI; local-first
akış AI olmadan tam çalışır. Rıza ekranı ne gönderildiğini net söyler.

**Kırmızı çizgiler:**
- **Mahremiyet:** bulut AI = veriyi sunucuya göndermek. **Varsayılan asla açık
  olamaz**; her zaman opt-in. Rıza anında hangi verinin gittiği şeffaf yazılır.
  Cihaz-üstü model olgunlaşırsa ona kaydırılır. AI opsiyonel bir "mercek",
  çekirdek değil.
- **Konumlandırma:** AI terapi/tavsiye veren bir sohbet botuna dönüşmemeli —
  bu wellness sınırını aşar (bkz. Ürünleşme). AI yalnızca kullanıcının kendi
  verisini ona geri yansıtan bir araç olmalı, otorite değil.
- **Halüsinasyon riski:** hassas bağlamda uydurma çıktı zararlı olabilir; her
  AI çıktısı "öneri, kesin değil" çerçevesinde sunulmalı.
