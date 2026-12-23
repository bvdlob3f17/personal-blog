import { NextResponse } from 'next/server';
import { getNotionClient } from '@/lib/notion/client';
import { extractRawImageUrl } from '@/lib/notion/mappers';
import { isValidNotionId, normalizeNotionId } from '@/lib/utils';

const ALLOWED_TYPES = new Set(['block', 'cover', 'prop']);

function isSafeHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || '';
  const id = searchParams.get('id') || '';
  const prop = searchParams.get('prop') || 'Images';
  const indexRaw = searchParams.get('index') || '0';
  const index = Number.parseInt(indexRaw, 10);

  if (!ALLOWED_TYPES.has(type) || !isValidNotionId(id)) {
    return NextResponse.json({ error: 'Invalid type or Notion ID' }, { status: 400 });
  }

  const client = getNotionClient();
  if (!client) {
    return NextResponse.json({ error: 'Notion token not configured' }, { status: 503 });
  }

  const safeId = normalizeNotionId(id);

  try {
    let targetUrl: string | undefined;

    if (type === 'block') {
      const block = (await client.blocks.retrieve({ block_id: safeId })) as Record<string, unknown>;
      if (block.type === 'image') {
        targetUrl = extractRawImageUrl(block.image);
      }
    } else if (type === 'cover') {
      const page = (await client.pages.retrieve({ page_id: safeId })) as Record<string, unknown>;
      targetUrl = extractRawImageUrl(page.cover);
    } else if (type === 'prop') {
      const page = (await client.pages.retrieve({ page_id: safeId })) as Record<string, unknown>;
      const properties = page.properties as Record<string, Record<string, unknown>> | undefined;
      const filesProp = properties?.[prop];
      if (filesProp && Array.isArray(filesProp.files)) {
        const safeIdx = Number.isFinite(index) && index >= 0 ? index : 0;
        targetUrl = extractRawImageUrl(filesProp.files[safeIdx]);
      }
    }

    if (!targetUrl || !isSafeHttpsUrl(targetUrl)) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }

    const upstream = await fetch(targetUrl, {
      cache: 'no-store',
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: 'Failed to fetch upstream image' }, { status: 502 });
    }

    const contentType = upstream.headers.get('content-type') || '';
    if (!contentType.toLowerCase().startsWith('image/')) {
      return NextResponse.json({ error: 'Unsupported media type' }, { status: 415 });
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('[/api/notion-image] Error:', err);
    return NextResponse.json({ error: 'Notion image proxy error' }, { status: 502 });
  }
}
