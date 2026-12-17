import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fmt, getDictionary, type Dictionary } from "@/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ACADEMY_TIMEZONE, formatDateTime } from "@/lib/time";
import { AddChildForm, ProfileForm, RemoveChildButton } from "./account-forms";

export const metadata = { robots: { index: false } };

export default async function AccountPage({ params }: PageProps<"/[lang]/account">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <section className="pattern-stars-light min-h-[70vh]">
      <div className="container-page py-12 md:py-16">
        <Suspense fallback={<AccountSkeleton />}>
          <AccountContent locale={lang} dict={dict} />
        </Suspense>
      </div>
    </section>
  );
}

const statusTone: Record<string, string> = {
  pending: "bg-gold-tint text-navy",
  confirmed: "bg-[#e5f1ea] text-success",
  completed: "bg-ivory-deep text-navy",
  cancelled: "bg-[#f9e7e3] text-danger",
  no_show: "bg-[#f9e7e3] text-danger",
};

async function AccountContent({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const user = await requireUser(locale, `/${locale}/account`);
  const supabase = await createClient();

  const [{ data: bookings }, { data: children }] = await Promise.all([
    supabase
      .from("trial_bookings")
      .select("id, preferred_start, student_timezone, status, meeting_url, course:courses(title_ar, title_en), child:children(first_name)")
      .eq("booked_by", user.id)
      .order("preferred_start", { ascending: false }),
    user.role === "parent"
      ? supabase.from("children").select("id, first_name, birth_year").order("created_at")
      : Promise.resolve({ data: [] as { id: string; first_name: string; birth_year: number | null }[] }),
  ]);

  return (
    <div className="grid gap-8">
      <header className="reveal flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="chip mb-3">{dict.roles[user.role]}</p>
          <h1 className="text-[clamp(1.8rem,1.3rem+2vw,2.6rem)] font-extrabold text-navy">
            {fmt(dict.account.welcome, { name: user.fullName || user.email })}
          </h1>
          <p className="mt-1 text-muted" dir="ltr">{user.email}</p>
        </div>
        {(user.role === "parent" || user.role === "student") && (
          <Link href={`/${locale}/book`} className="btn btn-primary">{dict.account.bookNew}</Link>
        )}
      </header>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid content-start gap-8">
          <section aria-labelledby="bookings-title" className="card p-6 md:p-8">
            <h2 id="bookings-title" className="mb-5 text-xl font-extrabold text-navy">{dict.account.bookings}</h2>
            {bookings && bookings.length > 0 ? (
              <ul className="grid gap-4">
                {bookings.map((b) => {
                  const course = b.course;
                  const title = course ? (locale === "ar" ? course.title_ar : course.title_en) : "";
                  return (
                    <li key={b.id} className="grid gap-2 rounded-xl border border-sand/70 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-navy">{title}</strong>
                        <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${statusTone[b.status]}`}>{dict.status[b.status]}</span>
                      </div>
                      <p className="text-sm">
                        <span className="text-muted">{dict.account.learner}: </span>
                        {b.child?.first_name ?? dict.account.yourself}
                      </p>
                      <p className="text-sm">
                        {formatDateTime(b.preferred_start, locale, user.timezone)}{" "}
                        <span className="text-muted">({dict.account.yourTime})</span>
                      </p>
                      <p className="text-xs text-muted">
                        {formatDateTime(b.preferred_start, locale, ACADEMY_TIMEZONE)} — {dict.account.cairoTime}
                      </p>
                      {b.status === "confirmed" && b.meeting_url && (
                        <a href={b.meeting_url} target="_blank" rel="noopener noreferrer" className="link w-fit text-sm">
                          {dict.account.joinLesson}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-muted">{dict.account.bookingsEmpty}</p>
            )}
          </section>

          {user.role === "parent" && (
            <section aria-labelledby="children-title" className="card p-6 md:p-8">
              <h2 id="children-title" className="mb-5 text-xl font-extrabold text-navy">{dict.account.children}</h2>
              {children && children.length > 0 ? (
                <ul className="mb-5 grid gap-2">
                  {children.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-sand/70 px-4 py-2">
                      <span>
                        <strong className="text-navy">{c.first_name}</strong>
                        {c.birth_year && <span className="ms-2 text-sm text-muted">{c.birth_year}</span>}
                      </span>
                      <RemoveChildButton childId={c.id} label={dict.account.remove} confirmText={dict.account.removeConfirm} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mb-5 text-muted">{dict.account.childrenEmpty}</p>
              )}
              <AddChildForm locale={locale} t={dict} />
            </section>
          )}
        </div>

        <div className="grid content-start gap-8">
          <section aria-labelledby="profile-title" className="card p-6 md:p-8">
            <h2 id="profile-title" className="mb-5 text-xl font-extrabold text-navy">{dict.account.profile}</h2>
            <ProfileForm
              locale={locale}
              t={dict}
              profile={{ fullName: user.fullName, phone: user.phone, timezone: user.timezone, locale: user.locale }}
            />
          </section>
          <section className="pattern-stars rounded-[var(--radius-card)] bg-navy p-6 text-ivory md:p-8">
            <h2 className="text-lg font-extrabold text-gold">{dict.account.comingSoonTitle}</h2>
            <p className="mt-2 text-sm text-ivory/85">{dict.account.comingSoonText}</p>
          </section>
        </div>
      </div>
    </div>
  );
}

function AccountSkeleton() {
  return (
    <div className="grid animate-pulse gap-8" aria-hidden="true">
      <div className="h-12 w-72 rounded-xl bg-sand/70" />
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="h-72 rounded-[var(--radius-card)] bg-white/70" />
        <div className="h-72 rounded-[var(--radius-card)] bg-white/70" />
      </div>
    </div>
  );
}
