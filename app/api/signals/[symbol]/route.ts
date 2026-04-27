import { NextRequest, NextResponse } from 'next/server';
import { generateSignal } from '@/app/lib/signals/signal-engine';
import { getFundamentals } from '@/app/lib/data/mock-fundamentals';
import { SYMBOLS } from '@/app/lib/data/nse-fetcher';

export const runtime = 'edge';

export async function GET(_req: NextRequest, { params }: { params: { symbol: string } }) {
  const symbol = (params.symbol || '').toUpperCase();
  const fundamentals = getFundamentals(symbol);
  const meta = SYMBOLS[symbol];

  if (!fundamentals) {
    return NextResponse.json(
      { error: `No fundamentals available for ${symbol}` },
      { status: 404 }
    );
  }
  if (!meta) {
    return NextResponse.json(
      { error: `No spot price available for ${symbol}` },
      { status: 404 }
    );
  }

  const report = generateSignal(symbol, meta.spot, fundamentals);
  return NextResponse.json({
    ...report,
    name: meta.name,
    sector: fundamentals.sector,
    disclaimer: 'Educational signals based on technical and fundamental indicators. Not investment advice. Consult a SEBI-registered investment advisor before making any trading decision.',
  }, {
    headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600' },
  });
}
