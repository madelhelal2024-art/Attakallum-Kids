import type { Metadata } from "next";
import { locales, type Locale } from "@/lib/i18n";

/** Canonical + hreflang alternates for a path that exists in every locale (path without locale, e.g. "/courses"). */
export function localizedAlternates(locale: Locale, path: string): Metadata["alternates"] {
  const suffix = path === "/" ? "" : path;
  return {
    canonical: `/${locale}${suffix}`,
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, `/${l}${suffix}`])),
      "x-default": `/ar${suffix}`,
    },
  };
}
