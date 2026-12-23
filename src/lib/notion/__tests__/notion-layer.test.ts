import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Client } from '@notionhq/client';
import { clearDataSourceIdCache, resolveDataSourceId } from '@/lib/notion/client';
import {
  mapPageToPostSummary,
  mapPageToMoment,
  mapPageToProject,
} from '@/lib/notion/mappers';
import {
  getDataSourceMode,
  getPosts,
  getMoments,
  getProjects,
} from '@/lib/content/repository';

describe('resolveDataSourceId', () => {
  beforeEach(() => {
    clearDataSourceIdCache();
  });

  it('resolves database_id to first data_source id and caches result', async () => {
    const retrieve = vi.fn().mockResolvedValue({
      data_sources: [{ id: 'ds-11111111-1111-1111-1111-111111111111' }],
    });
    const fakeClient = { databases: { retrieve } } as unknown as Client;

    const first = await resolveDataSourceId(
      fakeClient,
      '11111111222233334444555566667777'
    );
    const second = await resolveDataSourceId(
      fakeClient,
      '11111111222233334444555566667777'
    );

    expect(first).toBe('ds-11111111-1111-1111-1111-111111111111');
    expect(second).toBe(first);
    expect(retrieve).toHaveBeenCalledTimes(1);
  });

  it('falls back to given id when databases.retrieve returns 404', async () => {
    const retrieve = vi.fn().mockRejectedValue({ status: 404, code: 'object_not_found' });
    const fakeClient = { databases: { retrieve } } as unknown as Client;

    const resolved = await resolveDataSourceId(
      fakeClient,
      'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee'
    );
    expect(resolved).toBe('aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee');
  });
});

describe('notion mappers', () => {
  it('maps post cover file to proxy URL, external directly, and falls back missing slug', () => {
    const pageId = '12345678-90ab-cdef-1234-567890abcdef';
    const post = mapPageToPostSummary({
      id: pageId,
      created_time: '2026-12-20T00:00:00Z',
      cover: { type: 'file', file: { url: 'https://s3.amazonaws.com/temp?X-Amz-Expires=3600' } },
      properties: {
        Title: { title: [{ plain_text: '测试文章' }] },
      },
    });

    expect(post.title).toBe('测试文章');
    expect(post.slug).toBe('1234567890abcdef1234567890abcdef');
    expect(post.cover).toBe(`/api/notion-image?type=cover&id=${pageId}`);
    expect(post.tags).toEqual([]);

    const externalPost = mapPageToPostSummary({
      id: pageId,
      created_time: '2026-12-20T00:00:00Z',
      cover: { type: 'external', external: { url: 'https://example.com/pic.png' } },
      properties: {
        Title: { title: [{ plain_text: '外链文章' }] },
        Slug: { rich_text: [{ plain_text: 'External Post' }] },
      },
    });
    expect(externalPost.cover).toBe('https://example.com/pic.png');
    expect(externalPost.slug).toBe('external-post');
  });

  it('maps moment multiple images with indexed proxy URLs', () => {
    const pageId = '22222222-3333-4444-5555-666666666666';
    const moment = mapPageToMoment({
      id: pageId,
      created_time: '2026-12-22T00:00:00Z',
      properties: {
        Title: { title: [{ plain_text: '晚风' }] },
        Content: { rich_text: [{ plain_text: '散步拍了两张照片' }] },
        Tags: { multi_select: [{ name: '日常' }] },
        Images: {
          files: [
            { type: 'file', file: { url: 'https://s3.example.com/1.jpg' } },
            { type: 'file', file: { url: 'https://s3.example.com/2.jpg' } },
          ],
        },
      },
    });

    expect(moment.images).toEqual([
      `/api/notion-image?type=prop&id=${pageId}&prop=Images&index=0`,
      `/api/notion-image?type=prop&id=${pageId}&prop=Images&index=1`,
    ]);
  });

  it('maps project safely with missing optional fields', () => {
    const project = mapPageToProject({
      id: '33333333-4444-5555-6666-777777777777',
      properties: {
        Name: { title: [{ plain_text: 'Demo Tool' }] },
      },
    });
    expect(project.name).toBe('Demo Tool');
    expect(project.stage).toBe('Live');
    expect(project.techStack).toEqual([]);
    expect(project.featured).toBe(false);
    expect(project.demoUrl).toBeUndefined();
  });
});

describe('content repository mode fallback', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NOTION_TOKEN;
    delete process.env.NOTION_POSTS_DB_ID;
    delete process.env.NOTION_MOMENTS_DB_ID;
    delete process.env.NOTION_PROJECTS_DB_ID;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('returns mock data cleanly when env vars are unset', async () => {
    expect(getDataSourceMode()).toBe('mock');
    const posts = await getPosts();
    const moments = await getMoments();
    const projects = await getProjects();
    expect(posts.mode).toBe('mock');
    expect(posts.posts.length).toBe(3);
    expect(moments.moments.length).toBe(4);
    expect(projects.projects.length).toBe(4);
  });

  it('returns empty optional lists when only posts DB is configured', async () => {
    process.env.NOTION_TOKEN = 'secret_test';
    process.env.NOTION_POSTS_DB_ID = '11111111222233334444555566667777';
    expect(getDataSourceMode()).toBe('notion');
    const moments = await getMoments();
    const projects = await getProjects();
    expect(moments.mode).toBe('notion');
    expect(moments.moments).toEqual([]);
    expect(projects.projects).toEqual([]);
  });
});
