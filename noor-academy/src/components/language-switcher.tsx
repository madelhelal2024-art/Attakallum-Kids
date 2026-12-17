"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeNames, switchLocalePath, type Locale } from "@/lib/i18n";

/** Links to the same page in the other language (W1: switching keeps the current page). */
export function LanguageSwitcher({ locale, label, className = "" }: { locale: Locale; label: string; className?: string }) {
  const pathname = usePathname();
  const target: Locale = locale === "ar" ? "en" : "ar";

  return (
    <Link
      href={switchLocalePath(pathname, target)}
      hrefLang={target}
      lang={target}
      aria-label={`${label}: ${localeNames[target]}`}
      className={`btn btn-sm text-navy hover:bg-ivory-deep ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9M12 3C9.5 5.7 8.2 8.7 8.2 12s1.3 6.3 3.8 9" />
      </svg>
      {localeNames[target]}
    </Link>
  );
}
