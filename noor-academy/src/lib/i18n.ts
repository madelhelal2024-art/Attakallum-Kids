export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";

export const isLocale = (value: string | undefined | null): value is Locale =>
  !!value && (locales as readonly string[]).includes(value);

export const localeDir = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");

/** Native language names, shown in the language switcher. */
export const localeNames: Record<Locale, string> = { ar: "العربية", en: "English" };

/** BCP 47 tags for Intl formatting (Latin digits in Arabic for readability of times/prices). */
export const intlLocale: Record<Locale, string> = { ar: "ar-EG-u-nu-latn", en: "en-GB" };

/** Swap the locale segment of a pathname, keeping the rest of the path. */
export function switchLocalePath(pathname: string, target: Locale): string {
  const parts = pathname.split("/");
  if (isLocale(parts[1])) {
    parts[1] = target;
    return parts.join("/") || `/${target}`;
  }
  return `/${target}${pathname === "/" ? "" : pathname}`;
}

/** Only allow same-site relative redirects (prevents open redirects via ?next=). */
export function safeNextPath(next: unknown, locale: Locale): string {
  if (typeof next === "string" && next.startsWith(`/${locale}`) && !next.startsWith("//")) {
    return next;
  }
  return `/${locale}/account`;
}
