import type { MetadataRoute } from "next";
import { allowIndexing } from "@/lib/indexing";
import { getPublishedSlugs } from "@/lib/public/vehicles";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!allowIndexing) {
    return [];
  }

  const vehicles = await getPublishedSlugs();

  return [
    {
      url: absoluteUrl("/"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/cars"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...vehicles.map((vehicle) => ({
      url: absoluteUrl(`/cars/${vehicle.slug}`),
      lastModified: new Date(vehicle.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
