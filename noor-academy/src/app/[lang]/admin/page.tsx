import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDictionary, type Dictionary } from "@/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n";
import { STAFF_ROLES, requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ACADEMY_TIMEZONE, formatDateTime } from "@/lib/time";
import { BookingAdminForm, RoleForm } from "./admin-forms";

export const metadata = { robots: { index: false } };

export default async function AdminPage({ params }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <section className="min-h-[70vh] bg-ivory">
      <div className="container-page py-12">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-[var(--radius-card)] bg-white/70" />}>
          <AdminContent locale={lang} dict={dict} />
        </Suspense>
      </div>
    </section>
  );
}

async function AdminContent({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const me = await requireUser(locale, `/${locale}/admin`, STAFF_ROLES);
  const supabase = await createClient();

  const [{ data: bookings }, { data: teachers }, { data: users }] = await Promise.all([
    supabase
      .from("trial_bookings")
      .select(
        "id, status, preferred_start, student_timezone, teacher_id, meeting_url, requested_plan, notes, created_at, course:courses(title_ar, title_en), child:children(first_name, birth_year), booker:profiles!trial_bookings_booked_by_fkey(full_name, email, phone)",
      )
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("profiles").select("id, full_name, email").eq("role", "teacher").order("full_name"),
    me.role === "system_admin"
      ? supabase.from("profiles").select("id, full_name, email, role").order("created_at", { ascending: false }).limit(200)
      : Promise.resolve({ data: null }),
  ]);

  const t = dict.admin;
  return (
    <div className="grid gap-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[clamp(1.8rem,1.3rem+2vw,2.4rem)] font-extrabold text-navy">{t.title}</h1>
        <span className="chip">{dict.roles[me.role]}</span>
      </header>

      <section aria-labelledby="admin-bookings" className="grid gap-4">
        <h2 id="admin-bookings" className="text-xl font-extrabold text-navy">{t.bookings}</h2>
        {bookings && bookings.length > 0 ? (
          <ul className="grid gap-4">
            {bookings.map((b) => (
              <li key={b.id} className="card grid gap-4 p-5">
                <div className="grid gap-3 text-sm sm:grid-cols-4">
                  <div>
                    <p className="text-xs font-bold text-muted">{t.learner}</p>
                    <p className="font-bold text-navy">
                      {b.child ? `${b.child.first_name}${b.child.birth_year ? ` (${b.child.birth_year})` : ""}` : b.booker?.full_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted">{t.contact}</p>
                    <p dir="ltr" className="break-all text-start">{b.booker?.email}</p>
                    {b.booker?.phone && <p dir="ltr" className="text-start">{b.booker.phone}</p>}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted">{t.course}</p>
                    <p>{locale === "ar" ? b.course?.title_ar : b.course?.title_en}</p>
                    {b.requested_plan && <p className="chip mt-1">{b.requested_plan}</p>}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted">{t.when}</p>
                    <p>{formatDateTime(b.preferred_start, locale, ACADEMY_TIMEZONE)}</p>
                    <p className="text-xs text-muted" dir="ltr">{b.student_timezone}</p>
                  </div>
                </div>
                {b.notes && <p className="rounded-lg bg-ivory px-3 py-2 text-sm">{b.notes}</p>}
                <BookingAdminForm locale={locale} dict={dict} booking={b} teachers={teachers ?? []} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">{t.bookingsEmpty}</p>
        )}
      </section>

      {users && (
        <section aria-labelledby="admin-users" className="grid gap-4">
          <h2 id="admin-users" className="text-xl font-extrabold text-navy">{t.users}</h2>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[40rem] text-sm">
              <thead className="bg-ivory-deep text-start">
                <tr>
                  <th scope="col" className="px-4 py-3 text-start">{t.name}</th>
                  <th scope="col" className="px-4 py-3 text-start">{dict.auth.email}</th>
                  <th scope="col" className="px-4 py-3 text-start">{t.role}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-sand/60">
                    <td className="px-4 py-3 font-bold text-navy">{u.full_name || "—"} {u.id === me.id && <span className="text-muted">{t.you}</span>}</td>
                    <td className="px-4 py-3" dir="ltr">{u.email}</td>
                    <td className="px-4 py-3">
                      {u.id === me.id ? dict.roles[u.role] : <RoleForm locale={locale} dict={dict} userId={u.id} role={u.role} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
