import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { cacheLife } from "next/cache";
import "../globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { getDictionary } from "@/dictionaries";
import { isLocale, localeDir, locales } from "@/lib/i18n";
import { publicEnv } from "@/lib/env";
import { localizedAlternates } from "@/lib/seo";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    metadataBase: new URL(publicEnv.siteUrl()),
    title: { default: dict.meta.homeTitle, template: `%s | ${dict.meta.siteName}` },
    description: dict.meta.homeDescription,
    applicationName: dict.meta.siteName,
    alternates: localizedAlternates(lang, "/"),
    openGraph: {
      type: "website",
      siteName: dict.meta.siteName,
      locale: lang === "ar" ? "ar_EG" : "en_GB",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#2F3E4E",
  width: "device-width",
  initialScale: 1,
};

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <html lang={lang} dir={localeDir(lang)}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-navy px-4 py-2 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {dict.nav.skipToContent}
        </a>
        <SiteHeader locale={lang} dict={dict} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter locale={lang} dict={dict} year={await currentYear()} />
        <WhatsAppButton label={dict.footer.whatsapp} />
      </body>
    </html>
  );
}
