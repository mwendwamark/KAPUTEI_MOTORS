import type { MetadataRoute } from "next";
import { allowIndexing } from "@/lib/indexing";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/auth", "/styleguide"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
