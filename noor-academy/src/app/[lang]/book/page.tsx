import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fmt, getDictionary, type Dictionary } from "@/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n";
import { getCourses, getPlans } from "@/lib/data/catalog";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { localizedAlternates } from "@/lib/seo";
import { BookingForm } from "./booking-form";

export async function generateMetadata({ params }: PageProps<"/[lang]/book">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return { title: dict.meta.bookTitle, description: dict.meta.bookDescription, alternates: localizedAlternates(lang, "/book") };
}

export default async function BookPage({ params, searchParams }: PageProps<"/[lang]/book">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <section className="pattern-stars-light">
      <div className="container-page grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.6fr]">
        <div className="reveal grid content-start gap-4 lg:sticky lg:top-28 lg:h-fit">
          <span className="eyebrow">{dict.nav.book}</span>
          <h1 className="text-[clamp(2rem,1.4rem+2.4vw,3rem)] font-extrabold text-navy">{dict.booking.title}</h1>
          <p className="text-lg text-muted">{dict.booking.intro}</p>
          <ol className="mt-4 grid gap-3">
            {dict.home.steps.map((s, i) => (
              <li key={s.title} className="flex items-start gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-gold">{i + 1}</span>
                <span>
                  <strong className="block text-navy">{s.title}</strong>
                  <span className="text-sm text-muted">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="card p-6 md:p-8">
          <Suspense fallback={<FormSkeleton />}>
            <BookingLoader locale={lang} dict={dict} searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

async function BookingLoader({
  locale,
  dict,
  searchParams,
}: {
  locale: Locale;
  dict: Dictionary;
  searchParams: PageProps<"/[lang]/book">["searchParams"];
}) {
  const sp = await searchParams;
  const courseSlug = typeof sp.course === "string" ? sp.course : "";
  const planCode = typeof sp.plan === "string" ? sp.plan : "";
  const [user, courses, plans] = await Promise.all([getCurrentUser(), getCourses(), getPlans()]);

  if (user && user.role !== "parent" && user.role !== "student") {
    return <p className="alert alert-info">{dict.booking.staffCannotBook}</p>;
  }

  let children: { id: string; first_name: string }[] = [];
  if (user?.role === "parent") {
    const supabase = await createClient();
    const { data } = await supabase.from("children").select("id, first_name").order("created_at");
    children = data ?? [];
  }

  const next = `/${locale}/book${courseSlug ? `?course=${encodeURIComponent(courseSlug)}` : ""}`;

  return (
    <>
      {!user && (
        <p className="alert alert-info mb-6 flex flex-wrap items-center gap-2">
          {dict.booking.haveAccount}{" "}
          <Link className="link" href={`/${locale}/login?next=${encodeURIComponent(next)}`}>{dict.booking.loginInstead}</Link>
        </p>
      )}
      {user && (
        <p className="alert alert-success mb-6">{fmt(dict.booking.signedInAs, { name: user.fullName || user.email })}</p>
      )}
      <BookingForm
        locale={locale}
        t={dict.booking}
        user={user ? { role: user.role, timezone: user.timezone } : null}
        childList={children}
        courses={courses.map((c) => ({
          slug: c.slug,
          title: locale === "ar" ? c.title_ar : c.title_en,
          audience: c.audience,
        }))}
        groupLabels={{ kids: dict.courses.kids, adults: dict.courses.adults }}
        defaultCourse={courses.some((c) => c.slug === courseSlug) ? courseSlug : ""}
        plan={plans.some((p) => p.code === planCode) ? planCode : ""}
      />
    </>
  );
}

function FormSkeleton() {
  return (
    <div className="grid animate-pulse gap-5" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="grid gap-2">
          <div className="h-4 w-32 rounded bg-sand/70" />
          <div className="h-11 rounded-xl bg-ivory-deep" />
        </div>
      ))}
    </div>
  );
}
