import { useCallback, useEffect } from "react";
import type { ReactNode } from "react";
import i18next from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import { enUS } from "./en-US";
import { zhCN, type MessageKey } from "./messages";

export type Locale = "zh-CN" | "en-US";
export type MessageValues = Record<string, string | number>;
export type Translate = (key: MessageKey, values?: MessageValues) => string;

const localeStorageKey = "holdem-tutor:locale";
const sourceKeys = new Map<string, MessageKey>(
  Object.entries(zhCN).map(([key, value]) => [value, key as MessageKey]),
);

function initialLocale(): Locale {
  try {
    return localStorage.getItem(localeStorageKey) === "en-US" ? "en-US" : "zh-CN";
  } catch {
    return "zh-CN";
  }
}

void i18next.use(initReactI18next).init({
  resources: {
    "zh-CN": { translation: zhCN },
    "en-US": { translation: enUS },
  },
  lng: initialLocale(),
  fallbackLng: "zh-CN",
  supportedLngs: ["zh-CN", "en-US"],
  keySeparator: false,
  interpolation: { escapeValue: false },
  initAsync: false,
  react: { useSuspense: false },
});

export { i18next };

export function I18nProvider({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.resolvedLanguage === "en-US" ? "en-US" : "zh-CN";

  useEffect(() => {
    document.documentElement.lang = locale === "zh-CN" ? "zh-Hans" : "en";
    document.title = t("meta.title");
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t("meta.description"));
    try {
      localStorage.setItem(localeStorageKey, locale);
    } catch {
      // Language switching still works when storage is unavailable.
    }
  }, [locale, t]);

  return children;
}

export function useI18n() {
  const { t: translate, i18n } = useTranslation();
  const locale: Locale = i18n.resolvedLanguage === "en-US" ? "en-US" : "zh-CN";
  const t = useCallback<Translate>((key, values) => translate(key, values), [translate]);
  const localize = useCallback(
    (source: string) => {
      const key = sourceKeys.get(source);
      return key ? t(key) : source;
    },
    [t],
  );
  const toggleLocale = useCallback(() => {
    void i18n.changeLanguage(locale === "zh-CN" ? "en-US" : "zh-CN");
  }, [i18n, locale]);

  return { locale, t, localize, toggleLocale };
}

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { t, toggleLocale } = useI18n();
  return (
    <button
      type="button"
      className={`control-button language-switcher min-h-11 min-w-11 cursor-pointer rounded-[0.65rem] border border-transparent bg-transparent text-[#dce5ee] hover:border-[#2f4358] hover:bg-[#111a23] min-[760px]:px-[0.65rem] [&>span:first-child]:block [&>span:first-child]:text-[1rem] min-[760px]:[&>span:first-child]:inline min-[760px]:[&>span:first-child]:text-[1.15rem] [&>.control-label]:block [&>.control-label]:text-[0.62rem] [&>.control-label]:leading-none min-[760px]:[&>.control-label]:ml-[0.35rem] min-[760px]:[&>.control-label]:inline min-[760px]:[&>.control-label]:text-[0.75rem] ${className}`}
      aria-label={t("language.switchTo")}
      onClick={toggleLocale}
    >
      <span aria-hidden="true">文</span>
      <span className="control-label">{t("language.short")}</span>
    </button>
  );
}
