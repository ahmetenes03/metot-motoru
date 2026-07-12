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
 * Beklenen vs Gerçek deneyi (Burns'ün Pleasure-Predicting tekniğinin genelleştirilmişi).
 * Akış: kaygı/kaçınma anında tahmin yazılır → olay yaşanır → sonuç kaydedilir →
 * beynin kehaneti ile gerçek yan yana konur. Kanıt birikir.
 */
export interface Experiment {
  id: string;
  createdAt: number;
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
