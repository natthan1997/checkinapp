"use client";

import { useSyncExternalStore } from "react";
import { isLocale, LANG_COOKIE_NAME, type Locale } from "@/lib/i18n";

const LOCALE_EVENT = "checkin:locale";

function getDefaultLocale(): Locale {
  const lang = (typeof navigator !== "undefined" ? navigator.language : "")?.toLowerCase();
  if (lang.includes("th")) return "th";
  if (lang.includes("ko")) return "ko";
  if (lang.includes("zh")) return "zh";
  if (lang.includes("ja")) return "ja";
  return "en";
}

export function getStoredLocale(): Locale {
  if (typeof window === "undefined") return "th";
  const v = window.localStorage.getItem(LANG_COOKIE_NAME);
  if (isLocale(v)) return v;
  return getDefaultLocale();
}

export function setStoredLocale(locale: Locale) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LANG_COOKIE_NAME, locale);
  window.dispatchEvent(new Event(LOCALE_EVENT));
}

function subscribe(callback: () => void) {
  function onStorage(e: StorageEvent) {
    if (e.key === LANG_COOKIE_NAME) callback();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(LOCALE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LOCALE_EVENT, callback);
  };
}

export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getStoredLocale, () => "th");
}
