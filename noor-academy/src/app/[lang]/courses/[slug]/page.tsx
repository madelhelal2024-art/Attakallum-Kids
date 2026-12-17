import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fmt, getDictionary } from "@/dictionaries";
import { isLocale, locales } from "@/lib/i18n";
import { getCourse, getCourses } from "@/lib/data/catalog";
import { ageLabel, courseText } from "@/components/course-card";
import { localizedAlternates } from "@/lib/seo";
import { publicEnv } from "@/lib/env";
import { formatUsd } from "@/lib/time";

export async function generateStaticParams() {
  const courses = await getCourses();
  return courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/courses/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const course = await getCourse(slug);
  if (!course) return {};
  const t = courseText(course, lang);
  return {
    title: t.title,
    description: t.summary,
    alternates: localizedAlternates(lang, `/courses/${slug}`),
    openGraph: { title: t.title, description: t.summary },
  };
}

export default async function CoursePage({ params }: PageProps<"/[lang]/courses/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const course = await getCourse(slug);
  if (!course) notFound();
  const dict = getDictionary(lang);
  const t = courseText(course, lang);
  const price = formatUsd(Number(course.price_from_usd), lang);

  const facts = [
    { label: dict.courses.audience, value: `${course.audience === "kids" ? dict.courses.audienceKids : dict.courses.audienceAdults} · ${ageLabel(course, dict)}` },
    { label: dict.courses.level, value: t.level },
    { label: dict.courses.duration, value: fmt(dict.courses.weeks, { n: course.duration_weeks }) },
    { label: dict.courses.sessions, value: fmt(dict.courses.sessionsValue, { n: course.sessions_per_week, m: course.session_minutes }) },
    { label: dict.courses.price, value: fmt(dict.courses.priceFrom, { price }) },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: t.title,
    description: t.summary,
    inLanguage: "ar",
    url: `${publicEnv.siteUrl()}/${lang}/courses/${course.slug}`,
    provider: { "@type": "EducationalOrganization", name: dict.meta.siteName, sameAs: publicEnv.siteUrl() },
    offers: { "@type": "Offer", price: Number(course.price_from_usd), priceCurrency: "USD", category: "Subscription" },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "online" },
    availableLanguage: locales,
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className={`pattern-stars text-ivory ${course.audience === "kids" ? "bg-copper-strong" : "bg-navy"}`}>
        <div className="container-page reveal grid gap-5 py-14 md:py-20">
          <Link href={`/${lang}/courses`} className="inline-flex w-fit items-center gap-2 text-sm font-bold text-ivory/85 hover:text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4 ltr:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            {dict.courses.back}
          </Link>
          <h1 className="max-w-3xl text-[clamp(2rem,1.4rem+2.4vw,3.2rem)] font-extrabold text-white">{t.title}</h1>
          <p className="max-w-2xl text-lg text-ivory/90">{t.summary}</p>
          <div>
            <Link href={`/${lang}/book?course=${course.slug}`} className="btn btn-on-dark">{dict.courses.bookCta}</Link>
          </div>
        </div>
      </header>

      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_22rem]">
        <section aria-labelledby="about-title" className="grid content-start gap-4">
          <h2 id="about-title" className="section-title">{dict.courses.about}</h2>
          <p className="text-lg leading-loose text-ink/90">{t.description}</p>
        </section>
        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="mb-4 text-lg font-extrabold text-navy">{dict.courses.details}</h2>
          <dl className="grid gap-4">
            {facts.map((f) => (
              <div key={f.label} className="grid gap-0.5 border-b border-sand/60 pb-3 last:border-0 last:pb-0">
                <dt className="text-sm text-muted">{f.label}</dt>
                <dd className="font-bold text-navy">{f.value}</dd>
              </div>
            ))}
          </dl>
          <Link href={`/${lang}/book?course=${course.slug}`} className="btn btn-primary mt-6 w-full">{dict.courses.bookCta}</Link>
        </aside>
      </div>
    </article>
  );
}
