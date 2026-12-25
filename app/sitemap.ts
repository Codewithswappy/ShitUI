import fs from 'node:fs';
import path from 'node:path';
import { MetadataRoute } from 'next';
import { source } from '@/lib/source';

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://shitui.in';

function getFileMtime(relPath: string, fallback: Date): Date {
  try {
    return fs.statSync(path.join(process.cwd(), relPath)).mtime;
  } catch {
    return fallback;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fallbackDate = new Date('2026-12-25T00:00:00.000Z');
  const changelogDate = getFileMtime('data/changelog.json', fallbackDate);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: changelogDate,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/introduction`,
      lastModified: getFileMtime('content/docs/introduction.mdx', fallbackDate),
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/changelog`,
      lastModified: changelogDate,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/testimonials`,
      lastModified: getFileMtime('app/(pages)/testimonials/page.tsx', fallbackDate),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/sponsors`,
      lastModified: getFileMtime('app/(pages)/sponsors/page.tsx', fallbackDate),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: getFileMtime('app/(pages)/pricing/page.tsx', fallbackDate),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: getFileMtime('app/(pages)/terms/page.tsx', fallbackDate),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: getFileMtime('app/(pages)/privacy/page.tsx', fallbackDate),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
  ];

  const dynamicDocsRoutes: MetadataRoute.Sitemap = source
    .getPages()
    .filter((page) => page.url !== '/introduction' && page.url !== '/')
    .map((page) => {
      let priority = 0.8;
      if (page.url.includes('/components')) priority = 0.9;
      if (page.url.includes('/mcp')) priority = 0.9;
      if (page.url.includes('/installation')) priority = 0.85;

      const mdxPath = `content/docs/${page.slugs.join('/')}.mdx`;
      return {
        url: `${baseUrl}${page.url}`,
        lastModified: getFileMtime(mdxPath, changelogDate),
        changeFrequency: 'weekly',
        priority,
      };
    });

  return [...staticPages, ...dynamicDocsRoutes];
}
