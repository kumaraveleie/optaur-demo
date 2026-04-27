import { NextRequest, NextResponse } from 'next/server';
import { buildOptionChain, SYMBOLS } from '@/app/lib/data/nse-fetcher';

export const runtime = 'edge';

export async function GET(req: NextRequest, { params }: { params: { symbol: string } }) {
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
    const chain = buildOptionChain(symbol, days);
    return NextResponse.json(chain, {
      headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=300' },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? 'Internal error' }, { status: 500 });
  }
}
