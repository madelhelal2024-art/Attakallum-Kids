"use server";

import { after } from "next/server";
import { refresh } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { getDictionary } from "@/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n";
import { ACADEMY_TIMEZONE, formatDateTime } from "@/lib/time";
import { sendEmail } from "@/lib/email/send";
import { lessonConfirmedEmail } from "@/lib/email/templates";
import type { Database } from "@/lib/supabase/database.types";
import type { FormState } from "../(auth)/actions";

type Status = Database["public"]["Enums"]["booking_status"];
type Role = Database["public"]["Enums"]["app_role"];
const STATUSES: Status[] = ["pending", "confirmed", "completed", "cancelled", "no_show"];
const ROLES: Role[] = ["student", "parent", "teacher", "academic_admin", "system_admin"];

const localeOf = (fd: FormData): Locale => {
  const v = String(fd.get("lang") ?? "");
  return isLocale(v) ? v : "ar";
};

export async function updateBooking(_: FormState, formData: FormData): Promise<FormState> {
  const locale = localeOf(formData);
  const dict = getDictionary(locale);
  const user = await getCurrentUser();
  if (!user || !isStaff(user.role)) return { error: dict.forms.generic };

  const id = String(formData.get("booking_id") ?? "");
  const status = String(formData.get("status") ?? "") as Status;
  const teacherId = String(formData.get("teacher_id") ?? "");
  const meetingUrl = String(formData.get("meeting_url") ?? "").trim();

  if (!z.uuid().safeParse(id).success || !STATUSES.includes(status)) return { error: dict.forms.generic };
  if (teacherId && !z.uuid().safeParse(teacherId).success) return { error: dict.forms.generic };
  if (meetingUrl && !/^https:\/\/\S+$/.test(meetingUrl)) {
    return { error: dict.forms.invalidUrl, fieldErrors: { meeting_url: dict.forms.invalidUrl } };
  }

  const supabase = await createClient();
  const { data: before } = await supabase.from("trial_bookings").select("status, meeting_url").eq("id", id).single();

  // RLS: only staff can update bookings.
  const { data: booking, error } = await supabase
    .from("trial_bookings")
    .update({ status, teacher_id: teacherId || null, meeting_url: meetingUrl || null })
    .eq("id", id)
    .select("preferred_start, meeting_url, status, course:courses(title_ar, title_en), child:children(first_name), booker:profiles!trial_bookings_booked_by_fkey(email, full_name, locale, timezone)")
    .single();
  if (error || !booking) {
    console.error("[admin] booking update failed", error);
    return { error: dict.forms.generic };
  }

  // Journey 1, step 4: tell the family once the lesson is confirmed with a link.
  const becameConfirmed =
    booking.status === "confirmed" &&
    !!booking.meeting_url &&
    (before?.status !== "confirmed" || before?.meeting_url !== booking.meeting_url);
  if (becameConfirmed && booking.booker?.email) {
    const b = booking.booker;
    const bl: Locale = b.locale === "en" ? "en" : "ar";
    after(() =>
      sendEmail(
        lessonConfirmedEmail(
          {
            locale: bl,
            recipientName: b.full_name,
            courseTitle: (bl === "ar" ? booking.course?.title_ar : booking.course?.title_en) ?? "",
            learnerName: booking.child?.first_name ?? b.full_name,
            localTime: formatDateTime(booking.preferred_start, bl, b.timezone),
            cairoTime: formatDateTime(booking.preferred_start, bl, ACADEMY_TIMEZONE),
            meetingUrl: booking.meeting_url!,
          },
          b.email,
        ),
      ),
    );
  }

  refresh();
  return { message: dict.account.saved };
}

export async function changeUserRole(_: FormState, formData: FormData): Promise<FormState> {
  const locale = localeOf(formData);
  const dict = getDictionary(locale);
  const target = String(formData.get("user_id") ?? "");
  const role = String(formData.get("role") ?? "") as Role;
  if (!z.uuid().safeParse(target).success || !ROLES.includes(role)) return { error: dict.forms.generic };

  const supabase = await createClient();
  // The RPC itself enforces "system admin only" and "not yourself".
  const { error } = await supabase.rpc("set_user_role", { target_user: target, new_role: role });
  if (error) return { error: dict.forms.generic };
  refresh();
  return { message: dict.account.saved };
}
