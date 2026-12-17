import Link from "next/link";
import { lang } from "next/root-params";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";

export default async function NotFound() {
  const value = await lang();
  const locale = isLocale(value) ? value : "ar";
  const dict = getDictionary(locale);
  return (
    <section className="container-page grid min-h-[50vh] place-content-center gap-4 py-20 text-center">
      <p className="text-6xl font-extrabold text-gold">404</p>
      <h1 className="section-title">{dict.notFound.title}</h1>
      <p className="text-muted">{dict.notFound.text}</p>
      <div>
        <Link href={`/${locale}`} className="btn btn-primary">{dict.notFound.home}</Link>
      </div>
    </section>
  );
}
