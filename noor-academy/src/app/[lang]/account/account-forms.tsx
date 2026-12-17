"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFormAction } from "@/lib/use-form-action";
import { addChild, removeChild, updateProfile } from "./actions";
import { Field, FormAlert, controlProps } from "@/components/form-field";
import type { Dictionary } from "@/dictionaries";
import { localeNames, locales, type Locale } from "@/lib/i18n";

export function ProfileForm({
  locale,
  t,
  profile,
}: {
  locale: Locale;
  t: Dictionary;
  profile: { fullName: string; phone: string | null; timezone: string; locale: Locale };
}) {
  const { state, pending, onSubmit } = useFormAction(updateProfile);
  const e = state.fieldErrors ?? {};
  const zones = useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return [profile.timezone];
    }
  }, [profile.timezone]);

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <FormAlert error={state.error} message={state.message} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="full_name" label={t.auth.fullName} error={e.full_name}>
          <input className="input" {...controlProps("full_name", e.full_name)} defaultValue={profile.fullName} maxLength={120} autoComplete="name" />
        </Field>
        <Field id="phone" label={t.account.phone} error={e.phone}>
          <input className="input" type="tel" dir="ltr" {...controlProps("phone", e.phone)} defaultValue={profile.phone ?? ""} autoComplete="tel" />
        </Field>
        <Field id="timezone" label={t.booking.timezone} error={e.timezone}>
          <select className="input" dir="ltr" {...controlProps("timezone", e.timezone)} defaultValue={profile.timezone}>
            {!zones.includes(profile.timezone) && <option value={profile.timezone}>{profile.timezone}</option>}
            {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
          </select>
        </Field>
        <Field id="locale" label={t.account.preferredLanguage}>
          <select className="input" {...controlProps("locale")} defaultValue={profile.locale}>
            {locales.map((l) => <option key={l} value={l}>{localeNames[l]}</option>)}
          </select>
        </Field>
      </div>
      <button type="submit" className="btn btn-primary justify-self-start" disabled={pending}>{t.account.save}</button>
    </form>
  );
}

export function AddChildForm({ locale, t }: { locale: Locale; t: Dictionary }) {
  const { state, pending, onSubmit } = useFormAction(addChild);
  const e = state.fieldErrors ?? {};
  const formRef = useRef<HTMLFormElement>(null);
  // Clear the inputs after a successful add; keep them when there is an error.
  useEffect(() => {
    if (state.message) formRef.current?.reset();
  }, [state]);
  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid gap-4 rounded-xl bg-ivory p-4" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <FormAlert error={state.error} />
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem_auto] sm:items-end">
        <Field id="child_name" label={t.booking.childName} error={e.child_name}>
          <input className="input" {...controlProps("child_name", e.child_name)} maxLength={60} autoComplete="off" />
        </Field>
        <Field id="child_birth_year" label={t.booking.childBirthYear} error={e.child_birth_year}>
          <input className="input" type="number" inputMode="numeric" dir="ltr" {...controlProps("child_birth_year", e.child_birth_year)} />
        </Field>
        <button type="submit" className="btn btn-secondary" disabled={pending}>{t.account.addChild}</button>
      </div>
      <p className="hint">{t.booking.childPrivacy}</p>
    </form>
  );
}

export function RemoveChildButton({ childId, label, confirmText }: { childId: string; label: string; confirmText: string }) {
  return (
    <form
      action={removeChild}
      onSubmit={(ev) => {
        if (!window.confirm(confirmText)) ev.preventDefault();
      }}
    >
      <input type="hidden" name="child_id" value={childId} />
      <button type="submit" className="btn btn-sm text-danger hover:bg-[#f9e7e3]">{label}</button>
    </form>
  );
}
