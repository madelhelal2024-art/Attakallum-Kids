"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth";
import { getCourses, getPlans } from "@/lib/data/catalog";
import { getDictionary } from "@/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n";
import { publicEnv } from "@/lib/env";
import { ACADEMY_TIMEZONE, formatDateTime, isValidTimeZone, zonedLocalToUtc } from "@/lib/time";
import { sendEmail } from "@/lib/email/send";
import { academyNewBookingEmail, bookingConfirmationEmail } from "@/lib/email/templates";
import { authErrorMessage, type FormState } from "../(auth)/actions";

const MIN_LEAD_MS = 2 * 60 * 60 * 1000; // at least 2 hours ahead
const MAX_LEAD_MS = 120 * 24 * 60 * 60 * 1000; // and within ~4 months

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function createTrialBooking(_: FormState, formData: FormData): Promise<FormState> {
  const langValue = str(formData, "lang");
  const locale: Locale = isLocale(langValue) ? langValue : "ar";
  const dict = getDictionary(locale);
  const f = dict.forms;

  // Honeypot: bots fill hidden fields. Pretend success, store nothing.
  if (str(formData, "website")) redirect(`/${locale}/book/success`);

  const values: Record<string, string> = {
    booking_for: str(formData, "booking_for"),
    full_name: str(formData, "full_name"),
    email: str(formData, "email"),
    child_id: str(formData, "child_id"),
    child_name: str(formData, "child_name"),
    child_birth_year: str(formData, "child_birth_year"),
    course: str(formData, "course"),
    plan: str(formData, "plan"),
    date: str(formData, "date"),
    time: str(formData, "time"),
    timezone: str(formData, "timezone"),
    notes: str(formData, "notes").slice(0, 1000),
  };
  const password = String(formData.get("password") ?? "");
  const fieldErrors: Record<string, string> = {};

  const user = await getCurrentUser();
  if (user && user.role !== "parent" && user.role !== "student") {
    return { error: dict.booking.staffCannotBook, values };
  }
  const bookingFor: "child" | "self" = user
    ? user.role === "parent" ? "child" : "self"
    : values.booking_for === "self" ? "self" : "child";

  // --- validate --------------------------------------------------------
  if (!user) {
    if (!values.full_name || values.full_name.length > 120) fieldErrors.full_name = f.required;
    if (!z.email().safeParse(values.email).success) fieldErrors.email = f.invalidEmail;
    if (password.length < 8) fieldErrors.password = f.passwordTooShort;
  }

  const thisYear = new Date().getUTCFullYear();
  let childId: string | null = null;
  let newChild: { first_name: string; birth_year: number | null } | null = null;
  if (bookingFor === "child") {
    if (values.child_id && values.child_id !== "new") {
      if (!z.uuid().safeParse(values.child_id).success) fieldErrors.child_id = f.invalidChild;
      else childId = values.child_id;
    } else {
      if (!values.child_name || values.child_name.length > 60) fieldErrors.child_name = f.required;
      const year = values.child_birth_year ? Number(values.child_birth_year) : null;
      if (year !== null && !(Number.isInteger(year) && year >= thisYear - 18 && year <= thisYear - 2)) {
        fieldErrors.child_birth_year = f.required;
      }
      newChild = { first_name: values.child_name, birth_year: year };
    }
  }

  const courses = await getCourses();
  const course = courses.find((c) => c.slug === values.course);
  if (!course) fieldErrors.course = f.invalidCourse;

  const plans = await getPlans();
  const plan = plans.find((p) => p.code === values.plan) ?? null;

  if (!isValidTimeZone(values.timezone)) fieldErrors.timezone = f.invalidTimezone;
  const start = zonedLocalToUtc(`${values.date}T${values.time}`, values.timezone);
  const now = Date.now();
  if (!start) fieldErrors.date = f.invalidDate;
  else if (start.getTime() < now + MIN_LEAD_MS) fieldErrors.date = f.tooSoon;
  else if (start.getTime() > now + MAX_LEAD_MS) fieldErrors.date = f.invalidDate;

  if (formData.get("consent") !== "on") fieldErrors.consent = f.consentRequired;

  if (Object.keys(fieldErrors).length || !course || !start) {
    return { error: f.fixErrors, fieldErrors, values };
  }

  // --- account (W4: the booking creates the unified account) -------------
  const supabase = await createClient();
  let bookerId = user?.id ?? "";
  let bookerEmail = user?.email ?? values.email;
  let bookerName = user?.fullName ?? values.full_name;
  let needsEmailConfirmation = false;

  if (!user) {
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password,
      options: {
        emailRedirectTo: `${publicEnv.siteUrl()}/${locale}/auth/confirm?next=/${locale}/account`,
        data: {
          full_name: values.full_name,
          account_type: bookingFor === "self" ? "student" : "parent",
          locale,
          timezone: values.timezone,
        },
      },
    });
    if (error) return { error: await authErrorMessage(locale, error.code, error.status), values };
    if (!data.user || data.user.identities?.length === 0) {
      return { error: f.emailExists, fieldErrors: { email: f.emailExists }, values };
    }
    bookerId = data.user.id;
    bookerEmail = data.user.email ?? values.email;
    bookerName = values.full_name;
    needsEmailConfirmation = !data.session;
  }

  // With a session, write as the user so RLS applies. A brand-new account that
  // still needs email confirmation has no session yet: write with the service
  // role, scoped to the id Supabase Auth just returned (all input validated above).
  const db = needsEmailConfirmation ? createAdminClient() : supabase;

  if (newChild) {
    const { data: child, error } = await db
      .from("children")
      .insert({ parent_id: bookerId, first_name: newChild.first_name, birth_year: newChild.birth_year })
      .select("id")
      .single();
    if (error || !child) {
      console.error("[booking] child insert failed", error);
      return { error: f.generic, values };
    }
    childId = child.id;
  }

  const { data: booking, error: bookingError } = await db
    .from("trial_bookings")
    .insert({
      booked_by: bookerId,
      child_id: childId,
      course_id: course.id,
      requested_plan: plan?.code ?? null,
      preferred_start: start.toISOString(),
      student_timezone: values.timezone,
      notes: values.notes || null,
    })
    .select("id")
    .single();
  if (bookingError || !booking) {
    console.error("[booking] insert failed", bookingError);
    return {
      error: bookingError?.code === "23503" ? f.invalidChild : f.generic,
      fieldErrors: bookingError?.code === "23503" ? { child_id: f.invalidChild } : undefined,
      values,
    };
  }

  // --- notifications (sent right after the response, well within a minute) --
  const courseTitle = locale === "ar" ? course.title_ar : course.title_en;
  let learnerName = bookerName;
  if (newChild) learnerName = newChild.first_name;
  else if (childId) {
    const { data: child } = await db.from("children").select("first_name").eq("id", childId).single();
    if (child) learnerName = child.first_name;
  }
  const siteUrl = publicEnv.siteUrl();
  after(async () => {
    const result = await sendEmail(
      bookingConfirmationEmail(
        {
          locale,
          recipientName: bookerName,
          courseTitle,
          learnerName,
          localTime: formatDateTime(start, locale, values.timezone),
          cairoTime: formatDateTime(start, locale, ACADEMY_TIMEZONE),
          accountUrl: `${siteUrl}/${locale}/account`,
          needsEmailConfirmation,
        },
        bookerEmail,
      ),
    );
    const notify = process.env.ACADEMY_NOTIFY_EMAIL;
    if (notify) {
      await sendEmail(
        academyNewBookingEmail(
          {
            courseTitle: course.title_ar,
            learnerName,
            bookerEmail,
            cairoTime: formatDateTime(start, "ar", ACADEMY_TIMEZONE),
            studentTimezone: values.timezone,
            adminUrl: `${siteUrl}/ar/admin`,
          },
          notify,
        ),
      );
    }
    if (result.delivered && process.env.SUPABASE_SECRET_KEY) {
      await createAdminClient()
        .from("trial_bookings")
        .update({ confirmation_email_sent_at: new Date().toISOString() })
        .eq("id", booking.id);
    }
  });

  redirect(`/${locale}/book/success${needsEmailConfirmation ? "?confirm=1" : ""}`);
}
