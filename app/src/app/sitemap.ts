import type { MetadataRoute } from "next";
import { SAMPLE_CONTRACTS } from "@/lib/engine/fixtures";

const BASE = "https://spectrescan.onrender.com";

const STATIC_PAGES = [
  "",
  "/explorer",
  "/registry",
  "/learn",
  "/how-it-works",
  "/api-docs",
  "/wallet",
  "/watchlist",
  "/bulk",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...STATIC_PAGES.map((path) => ({
      url: `${BASE}${path || "/"}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...SAMPLE_CONTRACTS.map((sample) => ({
      url: `${BASE}/scan/${sample.address}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
