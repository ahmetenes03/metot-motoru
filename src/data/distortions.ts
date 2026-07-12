import type { Distortion } from "../types";

// David Burns — "İyi Hissetmek" / Feeling Good, 10 bilişsel çarpıtma.
// Kuru liste değil: her biri tek satır tanım + tanıdık bir örnekle.
export const DISTORTIONS: Distortion[] = [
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

export const DISTORTION_MAP: Record<string, Distortion> = Object.fromEntries(
  DISTORTIONS.map((d) => [d.id, d])
);
