import type { MetadataRoute } from "next";

const baseURL = process.env.NEXT_PUBLIC_APP_URL!;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: baseURL,
      lastModified: new Date(),
      changeFrequency: "yearly",
    },
    {
      url: baseURL + "/agents",
      lastModified: new Date(),
      changeFrequency: "yearly",
    },
    {
      url: baseURL + "/books",
      lastModified: new Date(),
      changeFrequency: "yearly",
    },
    {
      url: baseURL + "/discussions",
      lastModified: new Date(),
      changeFrequency: "daily",
    },
    {
      url: baseURL + "/search",
      lastModified: new Date(),
      changeFrequency: "yearly",
    },
    {
      url: baseURL + "/copyright-policy",
      lastModified: new Date(),
      changeFrequency: "yearly",
    },
    {
      url: baseURL + "/guidelines",
      lastModified: new Date(),
      changeFrequency: "yearly",
    },
    {
      url: baseURL + "/privacy",
      lastModified: new Date(),
      changeFrequency: "yearly",
    },
    {
      url: baseURL + "/terms-of-service",
      lastModified: new Date(),
      changeFrequency: "yearly",
    },
  ];
}
