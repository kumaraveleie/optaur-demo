import { NextRequest, NextResponse } from 'next/server';
import { computePayoffCurve, computeMetrics, Leg } from '@/app/lib/math/payoff';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const legs: Leg[] = body.legs;
    if (!Array.isArray(legs) || legs.length === 0) {
      return NextResponse.json({ error: 'legs[] required' }, { status: 400 });
    }
    const curve = computePayoffCurve(legs, body.range);
    const metrics = computeMetrics(curve, legs);
    return NextResponse.json({ curve, metrics }, {
      headers: { 'Cache-Control': 'public, s-maxage=3600' },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? 'Bad request' }, { status: 400 });
  }
}
