import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";
import { AuthShell } from "../auth-shell";
import { ForgotPasswordForm } from "../auth-forms";

export const metadata = { robots: { index: false } };

export default async function ForgotPasswordPage({ params }: PageProps<"/[lang]/forgot-password">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <AuthShell title={dict.auth.forgotTitle} intro={dict.auth.forgotIntro}>
      <ForgotPasswordForm locale={lang} t={dict.auth} />
    </AuthShell>
  );
}
