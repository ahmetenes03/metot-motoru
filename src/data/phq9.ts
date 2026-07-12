// PHQ-9 (Patient Health Questionnaire-9) — kamu malı, Kroenke ve ark. 2001.
// Burns'ün kitaptaki BDC'sinin işlevsel muadili (BDC telif korumalı — bkz. docs/METHODS.md).
// Soru kökü: "Son 2 hafta içinde, aşağıdaki sorunlar sizi ne sıklıkla rahatsız etti?"

export const PHQ9_ITEMS: string[] = [
  "Bir şeyler yapmaya karşı ilgi ya da zevk duymamak",
  "Kendini üzgün, çökkün ya da umutsuz hissetmek",
  "Uykuya dalmakta güçlük, sık sık uyanmak ya da aşırı uyumak",
  "Kendini yorgun ya da enerjisiz hissetmek",
  "İştahsızlık ya da aşırı yemek",
  "Kendinle ilgili kötü hissetmek — başarısız olduğunu ya da kendini veya aileni hayal kırıklığına uğrattığını düşünmek",
  "Bir şeylere odaklanmakta güçlük (okumak, televizyon izlemek gibi)",
  "Başkalarının fark edebileceği kadar yavaş hareket etmek ya da konuşmak — veya tam tersi, yerinde duramayacak kadar huzursuz olmak",
  "Ölmüş olmanın daha iyi olacağını ya da kendine bir şekilde zarar vermeyi düşünmek",
];

export const PHQ9_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: "Hiç" },
  { value: 1, label: "Birkaç gün" },
  { value: 2, label: "Günlerin yarısından fazlası" },
  { value: 3, label: "Neredeyse her gün" },
];

export interface Phq9Band {
  min: number;
  max: number;
  label: string;
  note: string;
}

// Bantlar standart PHQ-9 eşikleri. Dil bilinçli olarak teşhis DEĞİL ölçüm dili.
export const PHQ9_BANDS: Phq9Band[] = [
  {
    min: 0,
    max: 4,
    label: "minimal",
    note: "Bu iki haftanın yükü düşük görünüyor.",
  },
  {
    min: 5,
    max: 9,
    label: "hafif",
    note: "Hafif bir yük var. Kayıt tutmaya devam — trend tek ölçümden değerlidir.",
  },
  {
    min: 10,
    max: 14,
    label: "orta",
    note: "Belirgin bir yük var. Araçları düzenli kullanmak ve trendi izlemek önemli.",
  },
  {
    min: 15,
    max: 19,
    label: "orta-şiddetli",
    note: "Yük ağır. Bu araç yardımcıdır ama yerine geçmez — bir uzmanla konuşmayı ciddi düşün.",
  },
  {
    min: 20,
    max: 27,
    label: "şiddetli",
    note: "Yük çok ağır. Bunu tek başına taşımak zorunda değilsin — bir uzmana başvurmanı öneririm.",
  },
];

export function phq9Band(total: number): Phq9Band {
  return (
    PHQ9_BANDS.find((b) => total >= b.min && total <= b.max) ?? PHQ9_BANDS[0]
  );
}
