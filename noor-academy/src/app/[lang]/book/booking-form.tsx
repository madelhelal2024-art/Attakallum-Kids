"use client";

import { useMemo, useState } from "react";
import { useFormAction } from "@/lib/use-form-action";
import { createTrialBooking } from "./actions";
import { Field, FormAlert, controlProps } from "@/components/form-field";
import type { Dictionary } from "@/dictionaries";
import { intlLocale, type Locale } from "@/lib/i18n";
import { ACADEMY_TIMEZONE, zonedLocalToUtc } from "@/lib/time";
import { detectTimeZone, todayIso, useBrowserValue } from "@/lib/use-browser-value";

type Props = {
  locale: Locale;
  t: Dictionary["booking"];
  user: { role: string; timezone: string } | null;
  childList: { id: string; first_name: string }[];
  courses: { slug: string; title: string; audience: "kids" | "adults" }[];
  groupLabels: { kids: string; adults: string };
  defaultCourse: string;
  plan: string;
};

function allTimeZones(): string[] {
  try {
    return Intl.supportedValuesOf("timeZone");
  } catch {
    return [ACADEMY_TIMEZONE, "UTC"];
  }
}

export function BookingForm({ locale, t, user, childList, courses, groupLabels, defaultCourse, plan }: Props) {
  const { state, pending, onSubmit } = useFormAction(createTrialBooking);
  const v = state.values ?? {};
  const e = state.fieldErrors ?? {};

  const [bookingFor, setBookingFor] = useState<"child" | "self">(
    user ? (user.role === "parent" ? "child" : "self") : v.booking_for === "self" ? "self" : "child",
  );
  const [childChoice, setChildChoice] = useState(v.child_id || childList[0]?.id || "new");
  // Guests default to the browser's time zone; members keep their profile setting.
  const detectedTz = useBrowserValue(detectTimeZone, "");
  const [chosenTz, setTimezone] = useState(v.timezone || user?.timezone || "");
  const timezone = chosenTz || detectedTz || ACADEMY_TIMEZONE;
  const [date, setDate] = useState(v.date ?? "");
  const [time, setTime] = useState(v.time ?? "");
  const minDate = useBrowserValue(todayIso, "");

  const zones = useMemo(() => allTimeZones(), []);
  const cairo = useMemo(() => {
    if (!date || !time) return "";
    const utc = zonedLocalToUtc(`${date}T${time}`, timezone);
    if (!utc) return "";
    return new Intl.DateTimeFormat(intlLocale[locale], {
      timeZone: ACADEMY_TIMEZONE,
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "numeric",
      minute: "2-digit",
    }).format(utc);
  }, [date, time, timezone, locale]);

  const showNewChild = bookingFor === "child" && (childList.length === 0 || childChoice === "new");

  return (
    <form onSubmit={onSubmit} className="grid gap-8" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="plan" value={plan} />
      {/* Honeypot for bots: hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <FormAlert error={state.error} />

      {!user && (
        <fieldset className="grid gap-5">
          <legend className="mb-1 text-lg font-extrabold text-navy">{t.stepAccount}</legend>
          <p className="hint -mt-3">{t.stepAccountHint}</p>
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t.accountType}>
            {(["child", "self"] as const).map((opt) => (
              <label key={opt} className="choice">
                <input
                  type="radio"
                  name="booking_for"
                  value={opt}
                  checked={bookingFor === opt}
                  onChange={() => setBookingFor(opt)}
                />
                <span className="font-bold text-navy">{opt === "child" ? t.forChild : t.forMe}</span>
              </label>
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="full_name" label={t.fullName} error={e.full_name} className="sm:col-span-2">
              <input className="input" {...controlProps("full_name", e.full_name)} defaultValue={v.full_name} autoComplete="name" required maxLength={120} />
            </Field>
            <Field id="email" label={t.email} error={e.email}>
              <input className="input" type="email" dir="ltr" {...controlProps("email", e.email)} defaultValue={v.email} autoComplete="email" required />
            </Field>
            <Field id="password" label={t.password} hint={t.passwordHint} error={e.password}>
              <input className="input" type="password" dir="ltr" {...controlProps("password", e.password, t.passwordHint)} autoComplete="new-password" minLength={8} required />
            </Field>
          </div>
        </fieldset>
      )}

      {bookingFor === "child" && (
        <fieldset className="grid gap-5">
          <legend className="mb-1 text-lg font-extrabold text-navy">{t.stepLearner}</legend>
          {childList.length > 0 && (
            <Field id="child_id" label={t.child} error={e.child_id}>
              <select className="input" {...controlProps("child_id", e.child_id)} value={childChoice} onChange={(ev) => setChildChoice(ev.target.value)}>
                {childList.map((c) => <option key={c.id} value={c.id}>{c.first_name}</option>)}
                <option value="new">{t.newChild}</option>
              </select>
            </Field>
          )}
          {showNewChild && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="child_name" label={t.childName} error={e.child_name}>
                <input className="input" {...controlProps("child_name", e.child_name)} defaultValue={v.child_name} maxLength={60} required autoComplete="off" />
              </Field>
              <Field id="child_birth_year" label={t.childBirthYear} error={e.child_birth_year}>
                <input className="input" type="number" inputMode="numeric" dir="ltr" {...controlProps("child_birth_year", e.child_birth_year)} defaultValue={v.child_birth_year} min={2005} max={2030} />
              </Field>
              <p className="hint sm:col-span-2">{t.childPrivacy}</p>
            </div>
          )}
        </fieldset>
      )}

      <fieldset className="grid gap-5">
        <legend className="mb-1 text-lg font-extrabold text-navy">{t.stepSession}</legend>
        <Field id="course" label={t.course} error={e.course}>
          <select className="input" {...controlProps("course", e.course)} defaultValue={v.course || defaultCourse} required>
            <option value="" disabled>{t.chooseCourse}</option>
            {(["kids", "adults"] as const).map((aud) => (
              <optgroup key={aud} label={groupLabels[aud]}>
                {courses.filter((c) => c.audience === aud).map((c) => (
                  <option key={c.slug} value={c.slug}>{c.title}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="date" label={t.date} error={e.date}>
            <input className="input" type="date" dir="ltr" {...controlProps("date", e.date)} value={date} min={minDate || undefined} onChange={(ev) => setDate(ev.target.value)} required />
          </Field>
          <Field id="time" label={t.time}>
            <input className="input" type="time" dir="ltr" {...controlProps("time")} value={time} step={900} onChange={(ev) => setTime(ev.target.value)} required />
          </Field>
          <Field id="timezone" label={t.timezone} error={e.timezone} className="sm:col-span-2">
            <select className="input" dir="ltr" {...controlProps("timezone", e.timezone)} value={timezone} onChange={(ev) => setTimezone(ev.target.value)}>
              {!zones.includes(timezone) && <option value={timezone}>{timezone}</option>}
              {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
            </select>
          </Field>
        </div>
        <p className="hint min-h-[1.5em]" aria-live="polite">
          {cairo && t.cairoEquivalent.replace("{time}", cairo)}
        </p>
        <Field id="notes" label={t.notes}>
          <textarea className="input min-h-24" {...controlProps("notes")} defaultValue={v.notes} maxLength={1000} placeholder={t.notesPlaceholder} />
        </Field>
      </fieldset>

      <div className="grid gap-2">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consent" className="mt-1.5 h-4 w-4 accent-[var(--color-copper-strong)]" aria-invalid={e.consent ? true : undefined} aria-describedby={e.consent ? "consent-error" : undefined} />
          <span className="text-sm">{t.consent}</span>
        </label>
        {e.consent && <p id="consent-error" className="field-error" role="alert">{e.consent}</p>}
      </div>

      <button type="submit" className="btn btn-primary w-full sm:w-auto sm:justify-self-start" disabled={pending}>
        {pending ? t.submitting : t.submit}
      </button>
      <p className="sr-only" aria-live="polite">{pending ? t.submitting : ""}</p>
    </form>
  );
}
