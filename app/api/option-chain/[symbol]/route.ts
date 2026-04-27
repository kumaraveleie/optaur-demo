import { NextRequest, NextResponse } from 'next/server';
import { SYMBOLS, buildOptionChain } from '@/app/lib/data/nse-fetcher';
import { fetchLiveOptionChain } from '@/app/lib/data/nse-live';

// Node runtime — needed for NSE cookie-based session and outbound fetch with
// proper headers. Edge runtime cannot maintain cookie state cleanly.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { symbol: string } }
) {
  const symbol = (params.symbol || '').toUpperCase();
  const url = new URL(req.url);
  const days = parseInt(url.searchParams.get('days') || '14', 10);

  if (!SYMBOLS[symbol]) {
    return NextResponse.json(
      { error: `Unknown symbol: ${symbol}`, available: Object.keys(SYMBOLS) },
      { status: 400 }
    );
  }

  try {
    const chain = await fetchLiveOptionChain(symbol, days);
    return NextResponse.json(chain, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch (e: any) {
    const fallback = buildOptionChain(symbol, days, { source: 'COMPUTED_DEMO' });
    return NextResponse.json(
      { ...fallback, _warning: e?.message ?? 'live fetch failed' },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
