"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { getDictionary } from "@/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n";
import { isValidTimeZone } from "@/lib/time";
import type { FormState } from "../(auth)/actions";

const localeOf = (fd: FormData): Locale => {
  const v = String(fd.get("lang") ?? "");
  return isLocale(v) ? v : "ar";
};

export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const locale = localeOf(formData);
  const dict = getDictionary(locale);
  const user = await getCurrentUser();
  if (!user) return { error: dict.forms.generic };

  const full_name = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const timezone = String(formData.get("timezone") ?? "");
  const preferred = String(formData.get("locale") ?? "");
  const fieldErrors: Record<string, string> = {};
  if (!full_name || full_name.length > 120) fieldErrors.full_name = dict.forms.required;
  if (phone && !/^\+?[\d\s()-]{6,32}$/.test(phone)) fieldErrors.phone = dict.forms.generic;
  if (!isValidTimeZone(timezone)) fieldErrors.timezone = dict.forms.invalidTimezone;
  if (Object.keys(fieldErrors).length) return { error: dict.forms.fixErrors, fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name, phone: phone || null, timezone, locale: isLocale(preferred) ? preferred : locale })
    .eq("id", user.id);
  if (error) return { error: dict.forms.generic };
  refresh();
  return { message: dict.account.saved };
}

export async function addChild(_: FormState, formData: FormData): Promise<FormState> {
  const locale = localeOf(formData);
  const dict = getDictionary(locale);
  const user = await getCurrentUser();
  if (!user || user.role !== "parent") return { error: dict.forms.generic };

  const first_name = String(formData.get("child_name") ?? "").trim();
  const yearRaw = String(formData.get("child_birth_year") ?? "").trim();
  const year = yearRaw ? Number(yearRaw) : null;
  const thisYear = new Date().getUTCFullYear();
  const fieldErrors: Record<string, string> = {};
  if (!first_name || first_name.length > 60) fieldErrors.child_name = dict.forms.required;
  if (year !== null && !(Number.isInteger(year) && year >= thisYear - 18 && year <= thisYear - 2)) {
    fieldErrors.child_birth_year = dict.forms.required;
  }
  if (Object.keys(fieldErrors).length) return { error: dict.forms.fixErrors, fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase.from("children").insert({ parent_id: user.id, first_name, birth_year: year });
  if (error) return { error: dict.forms.generic };
  refresh();
  return { message: dict.account.saved };
}

export async function removeChild(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "parent") return;
  const id = String(formData.get("child_id") ?? "");
  const supabase = await createClient();
  // RLS limits the delete to this parent's own children.
  await supabase.from("children").delete().eq("id", id);
  refresh();
}
