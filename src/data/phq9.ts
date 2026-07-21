import type { Lang } from "../i18n";

// PHQ-9 (Patient Health Questionnaire-9) — kamu malı, Kroenke ve ark. 2001.
// EN maddeler ölçeğin ORİJİNAL metnidir; TR yaygın çeviri.
// Soru kökü: "Son 2 hafta içinde, aşağıdaki sorunlar sizi ne sıklıkla rahatsız etti?"

const ITEMS_TR: string[] = [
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

const ITEMS_EN: string[] = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed, or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
  "Trouble concentrating on things, such as reading or watching television",
  "Moving or speaking so slowly that other people could have noticed — or the opposite, being so fidgety or restless that you have been moving around a lot more than usual",
  "Thoughts that you would be better off dead or of hurting yourself in some way",
];

const OPTIONS_TR = [
  { value: 0, label: "Hiç" },
  { value: 1, label: "Birkaç gün" },
  { value: 2, label: "Günlerin yarısından fazlası" },
  { value: 3, label: "Neredeyse her gün" },
];

const OPTIONS_EN = [
  { value: 0, label: "Not at all" },
  { value: 1, label: "Several days" },
  { value: 2, label: "More than half the days" },
  { value: 3, label: "Nearly every day" },
];

export interface Phq9Band {
  min: number;
  max: number;
  label: string;
  note: string;
}

// Bantlar standart PHQ-9 eşikleri. Dil bilinçli olarak teşhis DEĞİL ölçüm dili.
const BANDS_TR: Phq9Band[] = [
  { min: 0, max: 4, label: "minimal", note: "Bu iki haftanın yükü düşük görünüyor." },
  { min: 5, max: 9, label: "hafif", note: "Hafif bir yük var. Kayıt tutmaya devam — trend tek ölçümden değerlidir." },
  { min: 10, max: 14, label: "orta", note: "Belirgin bir yük var. Araçları düzenli kullanmak ve trendi izlemek önemli." },
  { min: 15, max: 19, label: "orta-şiddetli", note: "Yük ağır. Bu araç yardımcıdır ama yerine geçmez — bir uzmanla konuşmayı ciddi düşün." },
  { min: 20, max: 27, label: "şiddetli", note: "Yük çok ağır. Bunu tek başına taşımak zorunda değilsin — bir uzmana başvurmanı öneririm." },
];

const BANDS_EN: Phq9Band[] = [
  { min: 0, max: 4, label: "minimal", note: "The load of these two weeks looks light." },
  { min: 5, max: 9, label: "mild", note: "There's a mild load. Keep logging — the trend is worth more than any single score." },
  { min: 10, max: 14, label: "moderate", note: "There's a noticeable load. Using the tools regularly and watching the trend matters." },
  { min: 15, max: 19, label: "moderately severe", note: "The load is heavy. This tool helps, but it's no substitute — seriously consider talking to a professional." },
  { min: 20, max: 27, label: "severe", note: "The load is very heavy. You don't have to carry this alone — I'd urge you to reach out to a professional." },
];

export function getPhq9Items(lang: Lang): string[] {
  return lang === "tr" ? ITEMS_TR : ITEMS_EN;
}

export function getPhq9Options(lang: Lang) {
  return lang === "tr" ? OPTIONS_TR : OPTIONS_EN;
}

export function phq9Band(total: number, lang: Lang): Phq9Band {
  const bands = lang === "tr" ? BANDS_TR : BANDS_EN;
  return bands.find((b) => total >= b.min && total <= b.max) ?? bands[0];
}
