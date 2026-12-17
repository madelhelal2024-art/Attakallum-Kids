import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "./logo";
import { LanguageSwitcher } from "./language-switcher";
import { GuestNav, UserNav } from "./user-nav";
import type { Dictionary } from "@/dictionaries";
import type { Locale } from "@/lib/i18n";

export function SiteHeader({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const links = [
    { href: `/${locale}/courses`, label: dict.nav.courses },
    { href: `/${locale}#plans`, label: dict.nav.plans },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-sand/70 bg-ivory/90 backdrop-blur supports-[backdrop-filter]:bg-ivory/75">
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <Logo locale={locale} name={dict.meta.siteName} />

        <nav aria-label={dict.nav.menu} className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="btn btn-sm text-navy hover:bg-ivory-deep">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-1 lg:flex">
          <LanguageSwitcher locale={locale} label={dict.nav.language} />
          <Suspense fallback={<GuestNav locale={locale} dict={dict} />}>
            <UserNav locale={locale} dict={dict} />
          </Suspense>
          <Link href={`/${locale}/book`} className="btn btn-primary btn-sm ms-1">
            {dict.nav.book}
          </Link>
        </div>

        {/* Mobile menu: native <details>, works without JavaScript */}
        <details className="group relative lg:hidden">
          <summary
            className="btn btn-sm list-none text-navy hover:bg-ivory-deep [&::-webkit-details-marker]:hidden"
            aria-label={dict.nav.menu}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path className="group-open:hidden" d="M4 7h16M4 12h16M4 17h16" />
              <path className="hidden group-open:block" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </summary>
          <div className="card absolute end-0 top-14 grid w-[min(20rem,calc(100vw-2.5rem))] gap-1 p-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="btn btn-sm justify-start text-navy hover:bg-ivory-deep">
                {l.label}
              </Link>
            ))}
            <div className="my-1 border-t border-sand" />
            <Suspense fallback={<GuestNav locale={locale} dict={dict} />}>
              <div className="grid gap-1 [&_div]:grid [&_div]:gap-1 [&_a]:justify-start [&_button]:w-full [&_button]:justify-start">
                <UserNav locale={locale} dict={dict} />
              </div>
            </Suspense>
            <LanguageSwitcher locale={locale} label={dict.nav.language} className="w-full justify-start" />
            <Link href={`/${locale}/book`} className="btn btn-primary mt-2">
              {dict.nav.book}
            </Link>
          </div>
        </details>
      </div>
    </header>
  );
}
