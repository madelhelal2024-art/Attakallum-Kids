import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";
import type { Locale } from "@/lib/i18n";

export type AppRole = Database["public"]["Enums"]["app_role"];

export type CurrentUser = {
  id: string;
  email: string;
  role: AppRole;
  fullName: string;
  phone: string | null;
  locale: Locale;
  timezone: string;
};

export const STAFF_ROLES: readonly AppRole[] = ["academic_admin", "system_admin"];
export const isStaff = (role: AppRole) => STAFF_ROLES.includes(role);

/**
 * Data Access Layer: the verified current user with their profile, or null.
 * `getClaims()` verifies the JWT, so the identity can be trusted.
 * Deduplicated per request with React `cache`.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, full_name, phone, locale, timezone")
    .eq("id", data.claims.sub)
    .single();
  if (!profile) return null;

  return {
    id: profile.id,
    email: (data.claims.email as string | undefined) ?? "",
    role: profile.role,
    fullName: profile.full_name,
    phone: profile.phone,
    locale: profile.locale === "en" ? "en" : "ar",
    timezone: profile.timezone,
  };
});

/** Require a signed-in user (optionally with one of `roles`), else redirect. */
export async function requireUser(locale: Locale, nextPath: string, roles?: readonly AppRole[]) {
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(nextPath)}`);
  if (roles && !roles.includes(user.role)) redirect(`/${locale}/account`);
  return user;
}
