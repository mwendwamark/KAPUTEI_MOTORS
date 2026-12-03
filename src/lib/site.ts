const fallbackSiteUrl = "http://localhost:3000";

export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || fallbackSiteUrl,
);

export const siteOrigin = siteUrl.origin;

export function absoluteUrl(path = "/"): string {
  return new URL(path, siteUrl).toString();
}
