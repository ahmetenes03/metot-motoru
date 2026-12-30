// Veri modeli — local-first, ileride şifreleme katmanı bu tiplerin üstüne gelecek.
// Tipler JSDoc olarak belgelenir; çalışma zamanında bu dosya boş bir modüldür.

/**
 * @typedef {Object} Emotion
 * @property {string} name
 * @property {number} before - 0-100 — kayıt anındaki şiddet
 * @property {number} [after] - 0-100 — çalışma sonrası şiddet (opsiyonel)
 */

/**
 * @typedef {Object} AutomaticThought
 * @property {string} id
 * @property {string} text
 * @property {number} beliefBefore - 0-100 — bu düşünceye ne kadar inanıyordun
 * @property {string[]} distortions - bilişsel çarpıtma id'leri (distortions.js)
 * @property {string} rationalResponse
 * @property {number} [beliefAfter] - 0-100 — rasyonel cevaptan sonra inanç
 * @property {string[]} [deepDive] - Dikey ok zinciri (Burns): "Bu doğru olsaydı, senin için ne anlama gelirdi?" sorusuyla katman katman inilen cevaplar. Son eleman = çekirdek inanç.
 */

/**
 * @typedef {Object} MoodLog
 * @property {string} id
 * @property {number} createdAt
 * @property {string} event - Tetikleyen olay / durum
 * @property {Emotion[]} emotions
 * @property {AutomaticThought[]} thoughts
 * @property {boolean} lowEnergy - Düşük enerji günü modu — kısaltılmış kayıt kabul edilir
 */

/**
 * @typedef {Object} Distortion
 * @property {string} id
 * @property {string} name
 * @property {string} short
 * @property {string} example
 */

/**
 * Erteleme-karşıtı çizelge (Burns): büyük görev küçük adımlara bölünür,
 * her adımın beklenen zorluğu ve tatmini (0-100) ÖNCEDEN yazılır, adım
 * yapıldıktan sonra gerçek değerler girilir. TIC-TOC: seni durduran düşünce
 * (task-interfering) ile göreve dönük cevap (task-oriented) yan yana konur.
 *
 * @typedef {Object} TaskStep
 * @property {string} id
 * @property {string} text
 * @property {number} predictedDifficulty - 0-100 — beklenen zorluk
 * @property {number} predictedSatisfaction - 0-100 — beklenen tatmin
 * @property {number} [actualDifficulty]
 * @property {number} [actualSatisfaction]
 * @property {number} [doneAt]
 */

/**
 * @typedef {Object} TaskPlan
 * @property {string} id
 * @property {number} createdAt
 * @property {string} task
 * @property {string} [blockingThought] - TIC — seni durduran, göreve engel olan düşünce (opsiyonel)
 * @property {string} [taskOrientedResponse] - TOC — göreve dönük, işi yapmaya yardımcı cevap (opsiyonel)
 * @property {TaskStep[]} steps
 */

/**
 * Alışkanlık döngüsü (Atomic Habits + nüks önleme).
 * type "build" = kazanılacak, "break" = bırakılacak (bağımlılık).
 * STREAK YOK — kanıt modeli: toplam oy + direnme oranı (bkz. METHODS.md).
 *
 * @typedef {Object} HabitEvent
 * @property {string} id
 * @property {number} at
 * @property {"done" | "resisted" | "lapse"} kind - build: done · break: resisted (dürtüye direndim) | lapse (oldu)
 * @property {string} [trigger] - lapse için: tetikleyici (utanç değil, veri)
 */

/**
 * @typedef {Object} Habit
 * @property {string} id
 * @property {number} createdAt
 * @property {"build" | "break"} type
 * @property {string} name
 * @property {string} [identity] - Kimlik cümlesi: "Ben ... biriyim" — her eylem bu kişiye bir oy
 * @property {string} [cue] - build: habit stacking çıpası · break: bilinen tetikleyici
 * @property {string} [plan] - build: 2 dakikalık ilk adım · break: ikame tepki
 * @property {HabitEvent[]} log
 */

/**
 * Fayda-Maliyet Analizi (Burns): bir inanç, kural ya da alışkanlığın
 * avantajları ve bedelleri yan yana; sonunda terazi (0=avantaj ağır,
 * 100=bedel ağır). Çekirdek inançlara ve Döngü'ye bağlanır.
 *
 * @typedef {Object} CBA
 * @property {string} id
 * @property {number} createdAt
 * @property {string} subject - Masaya yatırılan şey: inanç, kural, alışkanlık
 * @property {string[]} pros
 * @property {string[]} cons
 * @property {number} weight - 0-100: 0 = avantajlar ağır basıyor, 100 = bedeller ağır basıyor
 */

/**
 * Sessiz Başarı — dünyanın görmediği ama kişi için devasa olan mikro zafer.
 * Çoğu otomatik türetilir (sonuçlanan deney, biten adım); bu tip elle
 * eklenenleri tutar.
 *
 * @typedef {Object} Victory
 * @property {string} id
 * @property {number} createdAt
 * @property {string} text
 */

/**
 * Periyodik ruh hali ölçümü (PHQ-9 — Burns'ün BDC'sinin kamu malı muadili).
 * Amaç teşhis değil: iki haftalık fotoğraf + zaman içinde trend.
 *
 * @typedef {Object} CheckIn
 * @property {string} id
 * @property {number} createdAt
 * @property {"phq9"} scale
 * @property {number[]} answers - 9 cevap, her biri 0-3
 * @property {number} total
 */

/**
 * Beklenen vs Gerçek deneyi (Burns'ün Pleasure-Predicting tekniğinin genelleştirilmişi).
 * Akış: kaygı/kaçınma anında tahmin yazılır → olay yaşanır → sonuç kaydedilir →
 * beynin kehaneti ile gerçek yan yana konur. Kanıt birikir.
 *
 * @typedef {Object} Experiment
 * @property {string} id
 * @property {number} createdAt
 * @property {"severity" | "pleasure"} [mode] - severity (varsayılan): "ne kadar kötü geçecek?" — kaygı/kaçınma testi. pleasure: "ne kadar keyif alacaksın?" — Burns'ün orijinal Pleasure Predicting Sheet'i; anhedoni ("zevk almayacağım") kehanetini test eder.
 * @property {string} plan - Ne yapacaksın / neyle yüzleşeceksin
 * @property {string} prediction - Beynin senaryosu — tam olarak ne olacağını söylüyor?
 * @property {number} predictedSeverity - 0-100 — beklenen kötülük/zorluk
 * @property {string} [outcome] - Sonuçlandırıldıysa: gerçekte ne oldu
 * @property {number} [actualSeverity] - 0-100 — gerçekte ne kadar kötüydü
 * @property {number} [resolvedAt]
 */

export {};
