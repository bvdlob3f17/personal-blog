import { NextResponse } from 'next/server';
import { getSearchIndex } from '@/lib/content/repository';

export async function GET() {
  const items = await getSearchIndex();
  return NextResponse.json(
    { items },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    }
  );
}
