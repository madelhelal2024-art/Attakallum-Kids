import Link from "next/link";
import { Logo } from "./logo";
import { fmt, type Dictionary } from "@/dictionaries";
import type { Locale } from "@/lib/i18n";

export function SiteFooter({ locale, dict, year }: { locale: Locale; dict: Dictionary; year: number }) {
  return (
    <footer className="pattern-stars mt-auto bg-navy text-ivory">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid content-start gap-4">
          <Logo locale={locale} name={dict.meta.siteName} tone="light" />
          <p className="max-w-sm text-ivory/80">{dict.footer.tagline}</p>
        </div>
        <nav aria-label={dict.footer.explore} className="grid content-start gap-2">
          <h2 className="mb-1 font-bold text-gold">{dict.footer.explore}</h2>
          <Link className="text-ivory/85 hover:text-white" href={`/${locale}/courses`}>{dict.nav.courses}</Link>
          <Link className="text-ivory/85 hover:text-white" href={`/${locale}#plans`}>{dict.nav.plans}</Link>
          <Link className="text-ivory/85 hover:text-white" href={`/${locale}/book`}>{dict.nav.book}</Link>
        </nav>
        <nav aria-label={dict.footer.account} className="grid content-start gap-2">
          <h2 className="mb-1 font-bold text-gold">{dict.footer.account}</h2>
          <Link className="text-ivory/85 hover:text-white" href={`/${locale}/login`}>{dict.nav.login}</Link>
          <Link className="text-ivory/85 hover:text-white" href={`/${locale}/signup`}>{dict.nav.signup}</Link>
          <Link className="text-ivory/85 hover:text-white" href={`/${locale}/account`}>{dict.nav.account}</Link>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-5 text-sm text-ivory/70">{fmt(dict.footer.rights, { year })}</p>
      </div>
    </footer>
  );
}
