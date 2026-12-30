import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";

/**
 * İki dilli (tr/en) hafif i18n katmanı.
 * Desen: her dosya kendi STR tablosunu taşır ({tr:{...}, en:{...}}) ve
 * useLang() ile seçer — merkezi dev sözlük yok, çeviri kullanıldığı yerde durur.
 * Varsayılan: cihaz dili (tr ise tr, değilse en); dişli menüsünden değiştirilir.
 */

const KEY = "metot.lang.v1";

// Bileşen dışı erişim (tarih formatlama, bildirim metinleri)
let currentLang = "tr";
export function getCurrentLang() {
  return currentLang;
}

export async function loadStoredLang() {
  try {
    const v = await AsyncStorage.getItem(KEY);
    if (v === "tr" || v === "en") return v;
  } catch {}
  const device = getLocales()[0]?.languageCode;
  return device === "tr" ? "tr" : "en";
}

const Ctx = createContext({
  lang: "tr",
  setLang: () => {},
});

export function LangProvider({
  initial,
  children,
}) {
  const [lang, setLangState] = useState(() => {
    currentLang = initial; // formatDate vb. ilk render'da da doğru dili görsün
    return initial;
  });

  useEffect(() => {
    currentLang = lang;
  }, [lang]);

  function setLang(l) {
    currentLang = l; // render'dan ÖNCE — tarih satırı aynı karede değişsin
    setLangState(l);
    AsyncStorage.setItem(KEY, l).catch(() => {});
  }

  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx).lang;
}

export function useSetLang() {
  return useContext(Ctx).setLang;
}
