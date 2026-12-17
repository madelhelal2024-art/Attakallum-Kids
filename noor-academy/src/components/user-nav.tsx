import Link from "next/link";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { logout } from "@/app/[lang]/(auth)/actions";
import type { Dictionary } from "@/dictionaries";
import type { Locale } from "@/lib/i18n";

export function GuestNav({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <Link href={`/${locale}/login`} className="btn btn-sm text-navy hover:bg-ivory-deep">
      {dict.nav.login}
    </Link>
  );
}

/** Reads the session, so it must be rendered inside <Suspense>. */
export async function UserNav({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const user = await getCurrentUser();
  if (!user) return <GuestNav locale={locale} dict={dict} />;

  return (
    <div className="flex items-center gap-1">
      {isStaff(user.role) && (
        <Link href={`/${locale}/admin`} className="btn btn-sm text-navy hover:bg-ivory-deep">
          {dict.nav.admin}
        </Link>
      )}
      <Link href={`/${locale}/account`} className="btn btn-sm text-navy hover:bg-ivory-deep">
        <span
          aria-hidden="true"
          className="grid h-7 w-7 place-items-center rounded-full bg-navy text-xs font-bold text-gold"
        >
          {(user.fullName || user.email).trim().charAt(0).toUpperCase()}
        </span>
        {dict.nav.account}
      </Link>
      <form action={logout}>
        <input type="hidden" name="lang" value={locale} />
        <button type="submit" className="btn btn-sm text-muted hover:bg-ivory-deep hover:text-navy">
          {dict.nav.logout}
        </button>
      </form>
    </div>
  );
}
