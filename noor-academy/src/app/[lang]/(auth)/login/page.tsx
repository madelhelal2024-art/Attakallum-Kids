import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";
import { AuthShell } from "../auth-shell";
import { LoginForm } from "../auth-forms";

export async function generateMetadata({ params }: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDictionary(lang).auth.loginTitle, robots: { index: false } } : {};
}

export default async function LoginPage({ params }: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <AuthShell title={dict.auth.loginTitle} intro={dict.auth.loginIntro}>
      <Suspense>
        <LoginForm locale={lang} t={dict.auth} confirmFailed={dict.auth.confirmFailed} />
      </Suspense>
    </AuthShell>
  );
}
