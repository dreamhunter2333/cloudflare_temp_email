import type { Context } from "hono";
import type { LocaleMessages } from "./type";
import zh from "./zh";
import en from "./en";
import es from "./es";
import ptBR from "./pt-BR";
import ja from "./ja";
import de from "./de";
import ar from "./ar";
import fr from "./fr";
import ru from "./ru";
import it from "./it";
import vi from "./vi";
import zhHant from "./zh-Hant";

export const locales = {
    zh: { label: "简体中文", messages: zh },
    "zh-Hant": { label: "繁體中文", messages: zhHant },
    en: { label: "English", messages: en },
    es: { label: "Español", messages: es },
    "pt-BR": { label: "Português (Brasil)", messages: ptBR },
    ja: { label: "日本語", messages: ja },
    de: { label: "Deutsch", messages: de },
    ar: { label: "العربية", messages: ar },
    fr: { label: "Français", messages: fr },
    ru: { label: "Русский", messages: ru },
    it: { label: "Italiano", messages: it },
    vi: { label: "Tiếng Việt", messages: vi },
};

const codes = Object.keys(locales) as (keyof typeof locales)[];
export const resolveLocale = (value: string | null | undefined) => {
    const locale = value?.trim().toLowerCase();
    return codes.find(code => code.toLowerCase() === locale);
};

const getMessages = (locale: string | null | undefined): LocaleMessages =>
    locales[resolveLocale(locale) ?? "en"].messages;

export default {
    getMessages,
    getMessagesbyContext: (c: Context<HonoCustomType>): LocaleMessages =>
        getMessages(c?.get?.("lang") || c.env?.DEFAULT_LANG),
};
