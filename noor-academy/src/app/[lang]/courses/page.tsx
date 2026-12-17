import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";
import { getCourses } from "@/lib/data/catalog";
import { CourseCard } from "@/components/course-card";
import { localizedAlternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/courses">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.meta.coursesTitle,
    description: dict.meta.coursesDescription,
    alternates: localizedAlternates(lang, "/courses"),
  };
}

export default async function CoursesPage({ params }: PageProps<"/[lang]/courses">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const courses = await getCourses();

  const groups = [
    { id: "kids", title: dict.courses.kids, items: courses.filter((c) => c.audience === "kids") },
    { id: "adults", title: dict.courses.adults, items: courses.filter((c) => c.audience === "adults") },
  ];

  return (
    <>
      <section className="pattern-stars-light border-b border-sand/60">
        <div className="container-page reveal grid gap-4 py-14 md:py-20">
          <h1 className="text-[clamp(2rem,1.4rem+2.4vw,3rem)] font-extrabold text-navy">{dict.courses.title}</h1>
          <p className="max-w-2xl text-lg text-muted">{dict.courses.intro}</p>
          <nav aria-label={dict.courses.title} className="flex flex-wrap gap-2 pt-2">
            {groups.map((g) => (
              <a key={g.id} href={`#${g.id}`} className="btn btn-secondary btn-sm">{g.title}</a>
            ))}
          </nav>
        </div>
      </section>
      {groups.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="scroll-mt-24 py-14">
          <div className="container-page">
            <h2 id={`${g.id}-title`} className="section-title mb-8">{g.title}</h2>
            {g.items.length ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {g.items.map((c) => <CourseCard key={c.id} course={c} locale={lang} dict={dict} />)}
              </div>
            ) : (
              <p className="alert alert-info">{dict.courses.empty}</p>
            )}
          </div>
        </section>
      ))}
    </>
  );
}
