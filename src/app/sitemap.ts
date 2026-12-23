import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { getPosts } from '@/lib/content/repository';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url.replace(/\/$/, '');
  const { posts } = await getPosts();

  const staticRoutes: MetadataRoute.Sitemap = ['', '/blog', '/moments', '/projects', '/about'].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: route === '/moments' ? 'daily' : 'weekly',
      priority: route === '' ? 1 : 0.8,
    })
  );

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...postRoutes];
}
