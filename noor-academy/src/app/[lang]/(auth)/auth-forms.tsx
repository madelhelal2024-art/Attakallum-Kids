"use client";

import Link from "next/link";
import { useFormAction } from "@/lib/use-form-action";
import { useSearchParams } from "next/navigation";
import { login, requestPasswordReset, signup, updatePassword } from "./actions";
import { Field, FormAlert, controlProps } from "@/components/form-field";
import type { Dictionary } from "@/dictionaries";
import type { Locale } from "@/lib/i18n";
import { detectTimeZone, useBrowserValue } from "@/lib/use-browser-value";

type Base = { locale: Locale; t: Dictionary["auth"] };

function useNext() {
  return useSearchParams().get("next") ?? "";
}

export function LoginForm({ locale, t, confirmFailed }: Base & { confirmFailed: string }) {
  const { state, pending, onSubmit } = useFormAction(login);
  const sp = useSearchParams();
  const next = sp.get("next") ?? "";
  const failed = sp.get("error") === "confirm";
  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="next" value={next} />
      <FormAlert error={state.error ?? (failed ? confirmFailed : undefined)} />
      <Field id="email" label={t.email}>
        <input className="input" type="email" dir="ltr" {...controlProps("email")} defaultValue={state.values?.email} autoComplete="email" required />
      </Field>
      <Field id="password" label={t.password}>
        <input className="input" type="password" dir="ltr" {...controlProps("password")} autoComplete="current-password" required />
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? t.submitting : t.submitLogin}</button>
        <Link href={`/${locale}/forgot-password`} className="link text-sm">{t.forgot}</Link>
      </div>
      <p className="text-sm text-muted">
        {t.noAccount}{" "}
        <Link className="link" href={`/${locale}/signup${next ? `?next=${encodeURIComponent(next)}` : ""}`}>{t.submitSignup}</Link>
      </p>
    </form>
  );
}

export function SignupForm({ locale, t }: Base) {
  const { state, pending, onSubmit } = useFormAction(signup);
  const next = useNext();
  const v = state.values ?? {};
  const e = state.fieldErrors ?? {};
  const tz = useBrowserValue(detectTimeZone, "");

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="timezone" value={tz} />
      <FormAlert error={state.error} />
      <fieldset className="grid gap-3">
        <legend className="label mb-2">{t.accountType}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["parent", "student"] as const).map((type) => (
            <label key={type} className="choice">
              <input type="radio" name="account_type" value={type} defaultChecked={(v.account_type || "parent") === type} />
              <span>
                <span className="block font-bold text-navy">{t[type]}</span>
                <span className="hint">{type === "parent" ? t.parentHint : t.studentHint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="full_name" label={t.fullName} error={e.full_name}>
        <input className="input" {...controlProps("full_name", e.full_name)} defaultValue={v.full_name} autoComplete="name" maxLength={120} required />
      </Field>
      <Field id="email" label={t.email} error={e.email}>
        <input className="input" type="email" dir="ltr" {...controlProps("email", e.email)} defaultValue={v.email} autoComplete="email" required />
      </Field>
      <Field id="password" label={t.password} hint={t.passwordHint} error={e.password}>
        <input className="input" type="password" dir="ltr" {...controlProps("password", e.password, t.passwordHint)} autoComplete="new-password" minLength={8} required />
      </Field>
      <button type="submit" className="btn btn-primary justify-self-start" disabled={pending}>{pending ? t.submitting : t.submitSignup}</button>
      <p className="text-sm text-muted">
        {t.haveAccount}{" "}
        <Link className="link" href={`/${locale}/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}>{t.submitLogin}</Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm({ locale, t }: Base) {
  const { state, pending, onSubmit } = useFormAction(requestPasswordReset);
  const e = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <FormAlert error={state.error} message={state.message} />
      <Field id="email" label={t.email} error={e.email}>
        <input className="input" type="email" dir="ltr" {...controlProps("email", e.email)} defaultValue={state.values?.email} autoComplete="email" required />
      </Field>
      <button type="submit" className="btn btn-primary justify-self-start" disabled={pending}>{pending ? t.submitting : t.forgotSubmit}</button>
    </form>
  );
}

export function ResetPasswordForm({ locale, t }: Base) {
  const { state, pending, onSubmit } = useFormAction(updatePassword);
  const e = state.fieldErrors ?? {};
  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <FormAlert error={state.error} />
      <Field id="password" label={t.password} hint={t.passwordHint} error={e.password}>
        <input className="input" type="password" dir="ltr" {...controlProps("password", e.password, t.passwordHint)} autoComplete="new-password" minLength={8} required />
      </Field>
      <button type="submit" className="btn btn-primary justify-self-start" disabled={pending}>{pending ? t.submitting : t.resetSubmit}</button>
    </form>
  );
}
