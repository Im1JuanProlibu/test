import type { MetadataRoute } from 'next';
import { projects } from '@/data/projects';
import { siteConfig } from '@/config/site';
import { absoluteUrl } from '@/lib/utils';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const pages: Array<[string, number]> = [
    ['/', 1],
    ['/proyectos', 0.9],
    ['/servicios', 0.9],
    ['/nosotros', 0.7],
    ['/contacto', 0.8],
    ['/privacidad', 0.2],
  ];
  return [
    ...pages.map(([path, priority]) => ({
      url: absoluteUrl(siteConfig.url, path),
      lastModified,
      priority,
    })),
    ...projects.map((p) => ({
      url: absoluteUrl(siteConfig.url, `/proyectos/${p.slug}`),
      lastModified,
      priority: p.demo ? 0.4 : 0.7,
    })),
  ];
}
