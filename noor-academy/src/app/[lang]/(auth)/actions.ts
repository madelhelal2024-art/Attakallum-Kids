"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { publicEnv } from "@/lib/env";
import { getDictionary } from "@/dictionaries";
import { isLocale, safeNextPath, type Locale } from "@/lib/i18n";
import { isValidTimeZone } from "@/lib/time";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  message?: string;
  values?: Record<string, string>;
};

const localeOf = (formData: FormData): Locale => {
  const value = formData.get("lang");
  return typeof value === "string" && isLocale(value) ? value : "ar";
};

/** Map Supabase auth errors to friendly, localised messages. */
export async function authErrorMessage(locale: Locale, code?: string, status?: number) {
  const f = getDictionary(locale).forms;
  if (code === "invalid_credentials") return f.invalidCredentials;
  if (code === "email_not_confirmed") return f.emailNotConfirmed;
  if (code === "user_already_exists" || code === "email_exists") return f.emailExists;
  if (code === "weak_password") return f.passwordTooShort;
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || status === 429) return f.rateLimited;
  return f.generic;
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const locale = localeOf(formData);
  const f = getDictionary(locale).forms;
  const parsed = z
    .object({ email: z.email(), password: z.string().min(1) })
    .safeParse({ email: formData.get("email"), password: formData.get("password") });
  const email = String(formData.get("email") ?? "");
  if (!parsed.success) return { error: f.invalidCredentials, values: { email } };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: await authErrorMessage(locale, error.code, error.status), values: { email } };

  redirect(safeNextPath(formData.get("next"), locale));
}

export async function signup(_: FormState, formData: FormData): Promise<FormState> {
  const locale = localeOf(formData);
  const f = getDictionary(locale).forms;
  const values = {
    full_name: String(formData.get("full_name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    account_type: String(formData.get("account_type") ?? "parent"),
  };
  const fieldErrors: Record<string, string> = {};
  if (!values.full_name || values.full_name.length > 120) fieldErrors.full_name = f.required;
  if (!z.email().safeParse(values.email).success) fieldErrors.email = f.invalidEmail;
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) fieldErrors.password = f.passwordTooShort;
  if (Object.keys(fieldErrors).length) return { error: f.fixErrors, fieldErrors, values };

  const tzRaw = String(formData.get("timezone") ?? "");
  const timezone = isValidTimeZone(tzRaw) ? tzRaw : "Africa/Cairo";

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password,
    options: {
      emailRedirectTo: `${publicEnv.siteUrl()}/${locale}/auth/confirm?next=/${locale}/account`,
      data: {
        full_name: values.full_name,
        account_type: values.account_type === "student" ? "student" : "parent",
        locale,
        timezone,
      },
    },
  });
  if (error) return { error: await authErrorMessage(locale, error.code, error.status), values };
  // An existing, confirmed email returns a user with no identities (no account enumeration).
  if (data.user && data.user.identities?.length === 0) return { error: f.emailExists, values };

  if (data.session) redirect(safeNextPath(formData.get("next"), locale));
  redirect(`/${locale}/signup/check-email`);
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const locale = localeOf(formData);
  const dict = getDictionary(locale);
  const email = String(formData.get("email") ?? "").trim();
  if (!z.email().safeParse(email).success) return { fieldErrors: { email: dict.forms.invalidEmail }, values: { email } };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${publicEnv.siteUrl()}/${locale}/auth/confirm?next=/${locale}/reset-password`,
  });
  if (error && error.status === 429) return { error: dict.forms.rateLimited, values: { email } };
  // Same message whether or not the email exists.
  return { message: dict.auth.forgotSent };
}

export async function updatePassword(_: FormState, formData: FormData): Promise<FormState> {
  const locale = localeOf(formData);
  const dict = getDictionary(locale);
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { fieldErrors: { password: dict.forms.passwordTooShort } };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: await authErrorMessage(locale, error.code, error.status) };
  redirect(`/${locale}/account?updated=password`);
}

export async function logout(formData: FormData) {
  const locale = localeOf(formData);
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${locale}`);
}
