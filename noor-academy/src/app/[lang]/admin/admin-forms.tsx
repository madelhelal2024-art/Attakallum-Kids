"use client";

import { useFormAction } from "@/lib/use-form-action";
import { changeUserRole, updateBooking } from "./actions";
import type { Dictionary } from "@/dictionaries";
import type { Locale } from "@/lib/i18n";

const STATUSES = ["pending", "confirmed", "completed", "cancelled", "no_show"] as const;
const ROLES = ["student", "parent", "teacher", "academic_admin", "system_admin"] as const;

export function BookingAdminForm({
  locale,
  dict,
  booking,
  teachers,
}: {
  locale: Locale;
  dict: Dictionary;
  booking: { id: string; status: string; teacher_id: string | null; meeting_url: string | null };
  teachers: { id: string; full_name: string; email: string }[];
}) {
  const { state, pending, onSubmit } = useFormAction(updateBooking);
  const t = dict.admin;
  return (
    <form onSubmit={onSubmit} className="grid gap-2 sm:grid-cols-[9rem_11rem_1fr_auto] sm:items-end">
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="booking_id" value={booking.id} />
      <label className="grid gap-1 text-xs font-bold text-muted">
        {t.status}
        <select name="status" defaultValue={booking.status} className="input min-h-10 py-1.5 text-sm">
          {STATUSES.map((s) => <option key={s} value={s}>{dict.status[s]}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-bold text-muted">
        {t.teacher}
        <select name="teacher_id" defaultValue={booking.teacher_id ?? ""} className="input min-h-10 py-1.5 text-sm">
          <option value="">{t.unassigned}</option>
          {teachers.map((tc) => <option key={tc.id} value={tc.id}>{tc.full_name || tc.email}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-xs font-bold text-muted">
        {t.meetingUrl}
        <input
          name="meeting_url"
          type="url"
          dir="ltr"
          defaultValue={booking.meeting_url ?? ""}
          placeholder="https://"
          className="input min-h-10 py-1.5 text-sm"
          aria-invalid={state.fieldErrors?.meeting_url ? true : undefined}
        />
      </label>
      <button type="submit" className="btn btn-secondary btn-sm h-10" disabled={pending}>{t.update}</button>
      {(state.error || state.message) && (
        <p role="status" className={`text-sm font-bold sm:col-span-4 ${state.error ? "text-danger" : "text-success"}`}>
          {state.error ?? state.message}
        </p>
      )}
    </form>
  );
}

export function RoleForm({ locale, dict, userId, role }: { locale: Locale; dict: Dictionary; userId: string; role: string }) {
  const { state, pending, onSubmit } = useFormAction(changeUserRole);
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="user_id" value={userId} />
      <select name="role" defaultValue={role} aria-label={dict.admin.role} className="input min-h-9 w-auto py-1 text-sm">
        {ROLES.map((r) => <option key={r} value={r}>{dict.roles[r]}</option>)}
      </select>
      <button type="submit" className="btn btn-secondary btn-sm" disabled={pending}>{dict.admin.changeRole}</button>
      {(state.error || state.message) && (
        <span role="status" className={`text-xs font-bold ${state.error ? "text-danger" : "text-success"}`}>{state.error ?? state.message}</span>
      )}
    </form>
  );
}
