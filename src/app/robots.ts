import type { MetadataRoute } from "next";
import { siteUrl } from "@/shared/config";

// Shared pages (/track, the sign in screens) stay crawlable so link previews work; they opt out of search by meta tag.
const privateAreas = [
  "/dashboard",
  "/orders",
  "/inspections",
  "/customers",
  "/vehicles",
  "/team",
  "/customer/orders",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: privateAreas },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
