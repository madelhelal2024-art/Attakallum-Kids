import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";
import { requireUser } from "@/lib/auth";
import { AuthShell } from "../auth-shell";
import { ResetPasswordForm } from "../auth-forms";

export const metadata = { robots: { index: false } };

export default async function ResetPasswordPage({ params }: PageProps<"/[lang]/reset-password">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <AuthShell title={dict.auth.resetTitle} intro={dict.auth.passwordHint}>
      <Suspense>
        <RequireSession lang={lang} />
      </Suspense>
      <ResetPasswordForm locale={lang} t={dict.auth} />
    </AuthShell>
  );
}

/** The recovery link signs the user in; without a session there is nothing to reset. */
async function RequireSession({ lang }: { lang: "ar" | "en" }) {
  await requireUser(lang, `/${lang}/reset-password`);
  return null;
}
