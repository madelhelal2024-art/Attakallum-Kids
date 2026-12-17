import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/ar/account", "/en/account", "/ar/admin", "/en/admin"] },
    sitemap: `${publicEnv.siteUrl()}/sitemap.xml`,
  };
}
