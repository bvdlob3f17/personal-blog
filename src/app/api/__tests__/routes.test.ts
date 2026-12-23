import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const revalidatePathMock = vi.fn();

vi.mock('next/cache', () => ({
  revalidatePath: (path: string) => revalidatePathMock(path),
}));

import { GET as notionImageGet } from '@/app/api/notion-image/route';
import { GET as revalidateGet, POST as revalidatePost } from '@/app/api/revalidate/route';
import { GET as rssGet } from '@/app/rss.xml/route';

describe('API routes', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    revalidatePathMock.mockClear();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('/api/notion-image rejects invalid type or UUID with 400', async () => {
    const resInvalidType = await notionImageGet(
      new Request('http://localhost/api/notion-image?type=evil&id=1234567890abcdef1234567890abcdef')
    );
    expect(resInvalidType.status).toBe(400);

    const resInvalidId = await notionImageGet(
      new Request('http://localhost/api/notion-image?type=block&id=https://evil.com/x.png')
    );
    expect(resInvalidId.status).toBe(400);
  });

  it('/api/notion-image returns 503 when NOTION_TOKEN is missing', async () => {
    delete process.env.NOTION_TOKEN;
    const res = await notionImageGet(
      new Request('http://localhost/api/notion-image?type=block&id=1234567890abcdef1234567890abcdef')
    );
    expect(res.status).toBe(503);
  });

  it('/api/revalidate enforces REVALIDATE_SECRET and revalidates core paths', async () => {
    delete process.env.REVALIDATE_SECRET;
    const unconfigured = await revalidateGet(
      new Request('http://localhost/api/revalidate?secret=abc')
    );
    expect(unconfigured.status).toBe(401);

    process.env.REVALIDATE_SECRET = 'top-secret';
    const wrong = await revalidatePost(
      new Request('http://localhost/api/revalidate?secret=wrong', { method: 'POST' })
    );
    expect(wrong.status).toBe(401);

    const ok = await revalidatePost(
      new Request('http://localhost/api/revalidate?secret=top-secret&path=/blog/demo', {
        method: 'POST',
      })
    );
    expect(ok.status).toBe(200);
    const json = (await ok.json()) as { revalidated: boolean; paths: string[] };
    expect(json.revalidated).toBe(true);
    expect(json.paths).toContain('/blog');
    expect(json.paths).toContain('/blog/demo');
    expect(revalidatePathMock).toHaveBeenCalledWith('/blog');
  });

  it('/rss.xml returns valid XML containing demo posts', async () => {
    delete process.env.NOTION_TOKEN;
    delete process.env.NOTION_POSTS_DB_ID;
    const res = await rssGet();
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/xml');
    const xml = await res.text();
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('nextjs-notion-edge-proxy');
  });
});
