import type { Distortion } from "../types";
import type { Lang } from "../i18n";

// David Burns — "İyi Hissetmek" / Feeling Good, 10 bilişsel çarpıtma.
// EN adlar kitaptaki kanonik terimlerdir. id'ler dil-bağımsız (depoda id durur).

const DISTORTIONS_TR: Distortion[] = [
  {
    id: "all-or-nothing",
    name: "Ya Hep Ya Hiç",
    short: "Her şeyi siyah-beyaz görmek; ortası yok.",
    example: "“Mükemmel olmadıysa tamamen başarısızım.”",
  },
  {
    id: "overgeneralization",
    name: "Aşırı Genelleme",
    short: "Tek bir olayı sonsuz bir örüntü sanmak.",
    example: "“Bu da olmadı, hiçbir zaman beceremeyeceğim.”",
  },
  {
    id: "mental-filter",
    name: "Zihinsel Filtre",
    short: "Tek bir olumsuza takılıp gerisini karartmak.",
    example: "“10 iltifat vardı ama o tek eleştiri aklımdan çıkmıyor.”",
  },
  {
    id: "discount-positive",
    name: "Olumluyu Geçersiz Kılma",
    short: "İyi şeyleri “sayılmaz” diye ıskartaya çıkarmak.",
    example: "“Başardım ama şanstı, önemli değil.”",
  },
  {
    id: "jump-to-conclusions",
    name: "Sonuca Atlama",
    short: "Kanıt yokken zihin okumak veya felaket kehaneti.",
    example: "“Yazıma cevap vermedi, kesin bana kızgın.”",
  },
  {
    id: "magnify-minimize",
    name: "Büyütme / Küçültme",
    short: "Hataları dev, başarıları minik yapmak.",
    example: "“Bu hata rezalet; başarılarım ise sıradan.”",
  },
  {
    id: "emotional-reasoning",
    name: "Duygusal Muhakeme",
    short: "“Böyle hissediyorsam gerçektir” demek.",
    example: "“Berbat hissediyorum, demek ki gerçekten berbatım.”",
  },
  {
    id: "should-statements",
    name: "-meli / -malı Cümleleri",
    short: "Katı kurallarla kendini ezmek.",
    example: "“Bunu çoktan halletmiş olmalıydım.”",
  },
  {
    id: "labeling",
    name: "Etiketleme",
    short: "Hataya değil, kendine yafta yapıştırmak.",
    example: "“Hata yaptım” yerine “Ben bir aptalım.”",
  },
  {
    id: "personalization",
    name: "Kişiselleştirme",
    short: "Senlik olmayan şeyin sorumluluğunu üstlenmek.",
    example: "“Toplantı kötü geçti, hepsi benim yüzümden.”",
  },
];

const DISTORTIONS_EN: Distortion[] = [
  {
    id: "all-or-nothing",
    name: "All-or-Nothing Thinking",
    short: "Seeing everything in black and white; no middle ground.",
    example: "“If it isn't perfect, I'm a total failure.”",
  },
  {
    id: "overgeneralization",
    name: "Overgeneralization",
    short: "Treating a single event as a never-ending pattern.",
    example: "“This failed too — I'll never get anything right.”",
  },
  {
    id: "mental-filter",
    name: "Mental Filter",
    short: "Dwelling on one negative until everything else goes dark.",
    example: "“Ten compliments, but that one criticism is all I can think about.”",
  },
  {
    id: "discount-positive",
    name: "Discounting the Positive",
    short: "Writing off good things as if they don't count.",
    example: "“I pulled it off, but that was just luck.”",
  },
  {
    id: "jump-to-conclusions",
    name: "Jumping to Conclusions",
    short: "Mind-reading or fortune-telling without evidence.",
    example: "“They didn't reply — they must be angry with me.”",
  },
  {
    id: "magnify-minimize",
    name: "Magnification / Minimization",
    short: "Blowing up mistakes, shrinking achievements.",
    example: "“This mistake is a disaster; my wins are nothing special.”",
  },
  {
    id: "emotional-reasoning",
    name: "Emotional Reasoning",
    short: "“I feel it, therefore it must be true.”",
    example: "“I feel worthless, so I must actually be worthless.”",
  },
  {
    id: "should-statements",
    name: "Should Statements",
    short: "Crushing yourself with rigid rules.",
    example: "“I should have dealt with this long ago.”",
  },
  {
    id: "labeling",
    name: "Labeling",
    short: "Branding yourself instead of naming the mistake.",
    example: "Instead of “I made a mistake” — “I'm an idiot.”",
  },
  {
    id: "personalization",
    name: "Personalization",
    short: "Taking blame for things that aren't yours to carry.",
    example: "“The meeting went badly — it's all my fault.”",
  },
];

export function getDistortions(lang: Lang): Distortion[] {
  return lang === "tr" ? DISTORTIONS_TR : DISTORTIONS_EN;
}

export function getDistortionMap(lang: Lang): Record<string, Distortion> {
  return Object.fromEntries(getDistortions(lang).map((d) => [d.id, d]));
}
