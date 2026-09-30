import { format } from "date-fns";
import { de, enUS, es } from "date-fns/locale";
import { t } from "./i18n";
import { tageBis, type Spanne } from "./prognose";
import type { Language } from "./types";

const LOC = { de, en: enUS, es };

/** "6.–9. Okt." · "30. Sep. – 3. Okt." · "6–9 Oct" · "6–9 oct." */
export function spanneDatum(sp: Spanne, lang: Language): string {
  const locale = LOC[lang];
  const gleicherMonat = sp.frueh.getMonth() === sp.spaet.getMonth();
  if (lang === "en") {
    return gleicherMonat
      ? `${format(sp.frueh, "d", { locale })}–${format(sp.spaet, "d MMM", { locale })}`
      : `${format(sp.frueh, "d MMM", { locale })} – ${format(sp.spaet, "d MMM", { locale })}`;
  }
  if (lang === "es") {
    return gleicherMonat
      ? `${format(sp.frueh, "d", { locale })}–${format(sp.spaet, "d MMM", { locale })}`
      : `${format(sp.frueh, "d MMM", { locale })} – ${format(sp.spaet, "d MMM", { locale })}`;
  }
  return gleicherMonat
    ? `${format(sp.frueh, "d.", { locale })}–${format(sp.spaet, "d. MMM", { locale })}`
    : `${format(sp.frueh, "d. MMM", { locale })} – ${format(sp.spaet, "d. MMM", { locale })}`;
}

/** "in 7–10 Tagen" · "ab heute möglich" · "in 3 Tagen" */
export function spanneRelativ(sp: Spanne, lang: Language, heute = new Date()): string {
  const a = tageBis(sp.frueh, heute);
  const b = tageBis(sp.spaet, heute);
  if (b < 0) return t("später als sonst", lang);
  if (a <= 0) return b === 0 ? t("heute möglich", lang) : lang === "en" ? `possible now, up to ${b} days` : lang === "es" ? `posible ya, hasta ${b} días` : `ab jetzt möglich, bis ${b} Tage`;
  if (a === b) return lang === "en" ? `in ${a} days` : lang === "es" ? `en ${a} días` : `in ${a} Tagen`;
  return lang === "en" ? `in ${a}–${b} days` : lang === "es" ? `en ${a}–${b} días` : `in ${a}–${b} Tagen`;
}
