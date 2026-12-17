import type { MetadataRoute } from "next";
import { getCourses } from "@/lib/data/catalog";
import { publicEnv } from "@/lib/env";
import { locales } from "@/lib/i18n";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicEnv.siteUrl();
  const courses = await getCourses();
  const paths = ["", "/courses", "/book", ...courses.map((c) => `/courses/${c.slug}`)];
  return paths.map((path) => ({
    url: `${base}/ar${path}`,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`])) },
  }));
}
