import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDictionary, type Dictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";

export const metadata = { robots: { index: false } };

export default async function BookingSuccessPage({ params, searchParams }: PageProps<"/[lang]/book/success">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <section className="pattern-stars-light">
      <div className="container-page grid min-h-[60vh] place-items-center py-16">
        <div className="card reveal grid max-w-xl gap-5 p-8 text-center md:p-12">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#e5f1ea] text-success" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <h1 className="section-title">{dict.booking.successTitle}</h1>
          <p className="text-muted">{dict.booking.successText}</p>
          <Suspense fallback={null}>
            <ConfirmNotice dict={dict} searchParams={searchParams} />
          </Suspense>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href={`/${lang}/account`} className="btn btn-primary">{dict.booking.successAccount}</Link>
            <Link href={`/${lang}`} className="btn btn-secondary">{dict.booking.successHome}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

async function ConfirmNotice({ dict, searchParams }: { dict: Dictionary; searchParams: PageProps<"/[lang]/book/success">["searchParams"] }) {
  const sp = await searchParams;
  if (sp.confirm !== "1") return null;
  return <p className="alert alert-info">{dict.booking.successConfirmEmail}</p>;
}
