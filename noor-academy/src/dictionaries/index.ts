import type { Locale } from "@/lib/i18n";
import ar, { type Dictionary } from "./ar";
import en from "./en";

const dictionaries: Record<Locale, Dictionary> = { ar, en };

export type { Dictionary };
export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

/** Fill `{name}` placeholders in a dictionary string. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}
