// Veri modeli — local-first, ileride şifreleme katmanı bu tiplerin üstüne gelecek.

export interface Emotion {
  name: string;
  /** 0-100 — kayıt anındaki şiddet */
  before: number;
  /** 0-100 — çalışma sonrası şiddet (opsiyonel) */
  after?: number;
}

export interface AutomaticThought {
  id: string;
  text: string;
  /** 0-100 — bu düşünceye ne kadar inanıyordun */
  beliefBefore: number;
  /** bilişsel çarpıtma id'leri (distortions.ts) */
  distortions: string[];
  rationalResponse: string;
  /** 0-100 — rasyonel cevaptan sonra inanç */
  beliefAfter?: number;
  /**
   * Dikey ok zinciri (Burns): "Bu doğru olsaydı, senin için ne anlama gelirdi?"
   * sorusuyla katman katman inilen cevaplar. Son eleman = çekirdek inanç.
   */
  deepDive?: string[];
}

export interface MoodLog {
  id: string;
  createdAt: number;
  /** Tetikleyen olay / durum */
  event: string;
  emotions: Emotion[];
  thoughts: AutomaticThought[];
  /** Düşük enerji günü modu — kısaltılmış kayıt kabul edilir */
  lowEnergy: boolean;
}

export interface Distortion {
  id: string;
  name: string;
  short: string;
  example: string;
}

/**
 * Erteleme-karşıtı çizelge (Burns): büyük görev küçük adımlara bölünür,
 * her adımın beklenen zorluğu ve tatmini (0-100) ÖNCEDEN yazılır, adım
 * yapıldıktan sonra gerçek değerler girilir. TIC-TOC: seni durduran düşünce
 * (task-interfering) ile göreve dönük cevap (task-oriented) yan yana konur.
 */
export interface TaskStep {
  id: string;
  text: string;
  /** 0-100 — beklenen zorluk */
  predictedDifficulty: number;
  /** 0-100 — beklenen tatmin */
  predictedSatisfaction: number;
  actualDifficulty?: number;
  actualSatisfaction?: number;
  doneAt?: number;
}

export interface TaskPlan {
  id: string;
  createdAt: number;
  task: string;
  /** TIC — seni durduran, göreve engel olan düşünce (opsiyonel) */
  blockingThought?: string;
  /** TOC — göreve dönük, işi yapmaya yardımcı cevap (opsiyonel) */
  taskOrientedResponse?: string;
  steps: TaskStep[];
}

/**
 * Alışkanlık döngüsü (Atomic Habits + nüks önleme).
 * type "build" = kazanılacak, "break" = bırakılacak (bağımlılık).
 * STREAK YOK — kanıt modeli: toplam oy + direnme oranı (bkz. METHODS.md).
 */
export interface HabitEvent {
  id: string;
  at: number;
  /** build: done · break: resisted (dürtüye direndim) | lapse (oldu) */
  kind: "done" | "resisted" | "lapse";
  /** lapse için: tetikleyici (utanç değil, veri) */
  trigger?: string;
}

export interface Habit {
  id: string;
  createdAt: number;
  type: "build" | "break";
  name: string;
  /** Kimlik cümlesi: "Ben ... biriyim" — her eylem bu kişiye bir oy */
  identity?: string;
  /** build: habit stacking çıpası · break: bilinen tetikleyici */
  cue?: string;
  /** build: 2 dakikalık ilk adım · break: ikame tepki */
  plan?: string;
  log: HabitEvent[];
}

/**
 * Fayda-Maliyet Analizi (Burns): bir inanç, kural ya da alışkanlığın
 * avantajları ve bedelleri yan yana; sonunda terazi (0=avantaj ağır,
 * 100=bedel ağır). Çekirdek inançlara ve Döngü'ye bağlanır.
 */
export interface CBA {
  id: string;
  createdAt: number;
  /** Masaya yatırılan şey: inanç, kural, alışkanlık */
  subject: string;
  pros: string[];
  cons: string[];
  /** 0-100: 0 = avantajlar ağır basıyor, 100 = bedeller ağır basıyor */
  weight: number;
}

/**
 * Sessiz Başarı — dünyanın görmediği ama kişi için devasa olan mikro zafer.
 * Çoğu otomatik türetilir (sonuçlanan deney, biten adım); bu tip elle
 * eklenenleri tutar.
 */
export interface Victory {
  id: string;
  createdAt: number;
  text: string;
}

/**
 * Periyodik ruh hali ölçümü (PHQ-9 — Burns'ün BDC'sinin kamu malı muadili).
 * Amaç teşhis değil: iki haftalık fotoğraf + zaman içinde trend.
 */
export interface CheckIn {
  id: string;
  createdAt: number;
  scale: "phq9";
  /** 9 cevap, her biri 0-3 */
  answers: number[];
  total: number;
}

/**
 * Beklenen vs Gerçek deneyi (Burns'ün Pleasure-Predicting tekniğinin genelleştirilmişi).
 * Akış: kaygı/kaçınma anında tahmin yazılır → olay yaşanır → sonuç kaydedilir →
 * beynin kehaneti ile gerçek yan yana konur. Kanıt birikir.
 */
export interface Experiment {
  id: string;
  createdAt: number;
  /**
   * severity (varsayılan): "ne kadar kötü geçecek?" — kaygı/kaçınma testi.
   * pleasure: "ne kadar keyif alacaksın?" — Burns'ün orijinal Pleasure
   * Predicting Sheet'i; anhedoni ("zevk almayacağım") kehanetini test eder.
   */
  mode?: "severity" | "pleasure";
  /** Ne yapacaksın / neyle yüzleşeceksin */
  plan: string;
  /** Beynin senaryosu — tam olarak ne olacağını söylüyor? */
  prediction: string;
  /** 0-100 — beklenen kötülük/zorluk */
  predictedSeverity: number;
  /** Sonuçlandırıldıysa: gerçekte ne oldu */
  outcome?: string;
  /** 0-100 — gerçekte ne kadar kötüydü */
  actualSeverity?: number;
  resolvedAt?: number;
}
