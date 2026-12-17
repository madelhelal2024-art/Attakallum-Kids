import Link from "next/link";
import { fmt, type Dictionary } from "@/dictionaries";
import type { Course } from "@/lib/data/catalog";
import type { Locale } from "@/lib/i18n";
import { formatUsd } from "@/lib/time";

export function courseText(course: Course, locale: Locale) {
  return locale === "ar"
    ? { title: course.title_ar, summary: course.summary_ar, description: course.description_ar, level: course.level_ar }
    : { title: course.title_en, summary: course.summary_en, description: course.description_en, level: course.level_en };
}

export function ageLabel(course: Course, dict: Dictionary) {
  return course.age_min && course.age_max
    ? fmt(dict.courses.ages, { min: course.age_min, max: course.age_max })
    : dict.courses.allAges;
}

export function CourseCard({ course, locale, dict }: { course: Course; locale: Locale; dict: Dictionary }) {
  const t = courseText(course, locale);
  const isKids = course.audience === "kids";
  return (
    <article className="card card-hover group relative flex flex-col overflow-hidden">
      <div className={`h-2 ${isKids ? "bg-copper" : "bg-navy"}`} aria-hidden="true" />
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex flex-wrap gap-2">
          <span className="chip">{ageLabel(course, dict)}</span>
          <span className="chip bg-ivory-deep">{t.level}</span>
        </div>
        <h3 className="text-xl font-extrabold text-navy">
          <Link href={`/${locale}/courses/${course.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {t.title}
          </Link>
        </h3>
        <p className="flex-1 text-muted">{t.summary}</p>
        <div className="flex items-center justify-between gap-3 border-t border-sand/70 pt-4 text-sm">
          <span className="text-muted">{fmt(dict.courses.weeks, { n: course.duration_weeks })}</span>
          <span className="font-bold text-copper-strong">
            {fmt(dict.courses.priceFrom, { price: formatUsd(Number(course.price_from_usd), locale) })}
          </span>
        </div>
      </div>
      <span
        aria-hidden="true"
        className="absolute end-5 top-7 grid h-9 w-9 place-items-center rounded-full bg-ivory text-navy transition-all duration-300 group-hover:bg-copper-strong group-hover:text-white rtl:-scale-x-100"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </span>
    </article>
  );
}
