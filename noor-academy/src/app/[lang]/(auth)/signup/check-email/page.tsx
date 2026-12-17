import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";
import { AuthShell } from "../../auth-shell";

export const metadata = { robots: { index: false } };

export default async function CheckEmailPage({ params }: PageProps<"/[lang]/signup/check-email">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <AuthShell title={dict.auth.checkEmailTitle} intro={dict.auth.checkEmailText}>
      <Link href={`/${lang}/login`} className="btn btn-primary">{dict.auth.submitLogin}</Link>
    </AuthShell>
  );
}
