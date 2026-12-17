import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isLocale, safeNextPath } from "@/lib/i18n";

/**
 * Landing point for links in auth emails (sign-up confirmation, password recovery).
 * Supports both the token-hash link (recommended for SSR, works across devices)
 * and the PKCE `code` link.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/[lang]/auth/confirm">) {
  const { lang } = await ctx.params;
  const locale = isLocale(lang) ? lang : "ar";
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"), locale);
  const supabase = await createClient();

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");

  let ok = false;
  if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  } else if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  }

  const destination = ok
    ? type === "recovery" ? `/${locale}/reset-password` : next
    : `/${locale}/login?error=confirm`;
  return NextResponse.redirect(new URL(destination, origin));
}
