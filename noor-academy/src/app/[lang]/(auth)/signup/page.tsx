import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";
import { AuthShell } from "../auth-shell";
import { SignupForm } from "../auth-forms";

export async function generateMetadata({ params }: PageProps<"/[lang]/signup">) {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDictionary(lang).auth.signupTitle } : {};
}

export default async function SignupPage({ params }: PageProps<"/[lang]/signup">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <AuthShell title={dict.auth.signupTitle} intro={dict.auth.signupIntro}>
      <Suspense>
        <SignupForm locale={lang} t={dict.auth} />
      </Suspense>
    </AuthShell>
  );
}
