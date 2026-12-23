import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

const CORE_PATHS = ['/', '/blog', '/moments', '/projects', '/about', '/rss.xml'];

function handleRevalidate(request: Request) {
  const configuredSecret = process.env.REVALIDATE_SECRET?.trim();
  const { searchParams } = new URL(request.url);
  const querySecret = searchParams.get('secret') || '';
  const headerSecret = request.headers.get('x-revalidate-secret') || '';
  const provided = headerSecret || querySecret;

  if (!configuredSecret || provided !== configuredSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const paths = [...CORE_PATHS];
  const customPath = searchParams.get('path');
  if (customPath && customPath.startsWith('/') && !customPath.startsWith('//')) {
    if (!paths.includes(customPath)) {
      paths.push(customPath);
    }
  }

  for (const p of paths) {
    revalidatePath(p);
  }

  return NextResponse.json({
    revalidated: true,
    paths,
    timestamp: new Date().toISOString(),
  });
}

export async function GET(request: Request) {
  return handleRevalidate(request);
}

export async function POST(request: Request) {
  return handleRevalidate(request);
}
