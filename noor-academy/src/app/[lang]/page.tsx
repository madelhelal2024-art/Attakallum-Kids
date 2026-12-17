import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";
import { getCourses } from "@/lib/data/catalog";
import { CourseCard } from "@/components/course-card";
import { PlansSection } from "@/components/plans-section";
import { HeroArt } from "@/components/hero-art";

const icons = [
  <path key="a" d="M4 6h11a3 3 0 0 1 3 3v9H7a3 3 0 0 1-3-3zM18 10l3-2v8l-3-2" />,
  <path key="b" d="M4 19V9l8-5 8 5v10M9 19v-6h6v6" />,
  <path key="c" d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />,
];

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const courses = await getCourses();
  const featured = [courses.find((c) => c.audience === "kids"), courses.find((c) => c.audience === "adults"), courses[1]]
    .filter((c, i, arr): c is NonNullable<typeof c> => !!c && arr.findIndex((x) => x?.id === c.id) === i)
    .slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="pattern-stars-light relative overflow-hidden">
        <div className="container-page grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div className="reveal grid gap-6">
            <span className="eyebrow">{dict.home.eyebrow}</span>
            <h1 className="text-[clamp(2.2rem,1.4rem+3.2vw,3.75rem)] font-extrabold text-navy">
              {dict.home.heroTitle} <span className="text-copper-strong">{dict.home.heroTitleAccent}</span>
            </h1>
            <p className="max-w-xl text-lg text-muted">{dict.home.heroText}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/${lang}/book`} className="btn btn-primary">{dict.home.ctaPrimary}</Link>
              <Link href={`/${lang}/courses`} className="btn btn-secondary">{dict.home.ctaSecondary}</Link>
            </div>
            <ul className="mt-4 grid gap-4 sm:grid-cols-3">
              {dict.home.highlights.map((h, i) => (
                <li key={h.title} className="grid content-start gap-2">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-copper-strong shadow-[var(--shadow-soft)]">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {icons[i]}
                    </svg>
                  </span>
                  <strong className="text-navy">{h.title}</strong>
                  <span className="text-sm text-muted">{h.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="reveal [animation-delay:150ms]">
            <HeroArt />
          </div>
        </div>
      </section>

      {/* Audiences */}
      <section aria-labelledby="aud-title" className="bg-white py-20">
        <div className="container-page">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 id="aud-title" className="section-title">{dict.home.audiencesTitle}</h2>
            <p className="mt-3 text-muted">{dict.home.audiencesText}</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { title: dict.home.kidsTitle, text: dict.home.kidsText, cta: dict.home.kidsCta, href: `/${lang}/courses#kids`, tone: "bg-copper-tint", accent: "text-copper-strong", glyph: "أ ب ت" },
              { title: dict.home.adultsTitle, text: dict.home.adultsText, cta: dict.home.adultsCta, href: `/${lang}/courses#adults`, tone: "bg-gold-tint", accent: "text-navy", glyph: "كَلِمَة" },
            ].map((a) => (
              <Link key={a.href} href={a.href} className={`card-hover group relative overflow-hidden rounded-[var(--radius-card)] p-8 md:p-10 ${a.tone}`}>
                <span aria-hidden="true" className={`pointer-events-none absolute -bottom-4 end-4 font-[family-name:var(--font-arabic)] text-7xl font-extrabold opacity-15 ${a.accent}`}>
                  {a.glyph}
                </span>
                <h3 className="text-2xl font-extrabold text-navy">{a.title}</h3>
                <p className="mt-3 max-w-md text-ink/80">{a.text}</p>
                <span className={`mt-6 inline-flex items-center gap-2 font-bold ${a.accent}`}>
                  {a.cta}
                  <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured courses */}
      <section aria-labelledby="featured-title" className="py-20">
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 id="featured-title" className="section-title">{dict.home.featuredTitle}</h2>
            <Link href={`/${lang}/courses`} className="link">{dict.home.featuredAll}</Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((c) => <CourseCard key={c.id} course={c} locale={lang} dict={dict} />)}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section aria-labelledby="steps-title" className="pattern-stars bg-navy py-20 text-ivory">
        <div className="container-page">
          <h2 id="steps-title" className="section-title mb-12 text-center !text-ivory">{dict.home.stepsTitle}</h2>
          <ol className="grid gap-6 md:grid-cols-4">
            {dict.home.steps.map((s, i) => (
              <li key={s.title} className="relative rounded-[var(--radius-card)] bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur-sm">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-gold text-lg font-extrabold text-navy">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-ivory/80">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <PlansSection locale={lang} dict={dict} />

      {/* Final CTA */}
      <section className="pb-20">
        <div className="container-page">
          <div className="pattern-stars relative overflow-hidden rounded-[2rem] bg-copper-strong px-8 py-14 text-center text-white md:px-16">
            <h2 className="text-[clamp(1.6rem,1.2rem+1.6vw,2.4rem)] font-extrabold">{dict.home.finalTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/90">{dict.home.finalText}</p>
            <Link href={`/${lang}/book`} className="btn btn-on-dark mt-8">{dict.home.ctaPrimary}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
