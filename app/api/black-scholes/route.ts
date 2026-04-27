import { NextRequest, NextResponse } from 'next/server';
import { bsPrice, intrinsicValue, BSInputs } from '@/app/lib/math/black-scholes';
import { greeks } from '@/app/lib/math/greeks';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const inputs: BSInputs = {
      type: body.type,
      S: Number(body.spot ?? body.S),
      K: Number(body.strike ?? body.K),
      T: Number(body.years_to_expiry ?? body.T ?? (body.days_to_expiry ?? 0) / 365),
      r: Number(body.interest_rate ?? body.r),
      sigma: Number(body.volatility ?? body.sigma),
      q: Number(body.dividend_yield ?? body.q ?? 0),
    };

    if (!['call', 'put'].includes(inputs.type) || !isFinite(inputs.S) || !isFinite(inputs.K) ||
        !isFinite(inputs.T) || inputs.T < 0 || !isFinite(inputs.sigma) || inputs.sigma <= 0) {
      return NextResponse.json({ error: 'Invalid inputs' }, { status: 400 });
    }

    const price = bsPrice(inputs);
    const intrinsic = intrinsicValue({ type: inputs.type, S: inputs.S, K: inputs.K });
    const time_value = Math.max(0, price - intrinsic);
    const g = greeks(inputs);

    return NextResponse.json({
      price: Number(price.toFixed(4)),
      intrinsic: Number(intrinsic.toFixed(4)),
      time_value: Number(time_value.toFixed(4)),
      greeks: {
        delta: Number(g.delta.toFixed(4)),
        gamma: Number(g.gamma.toFixed(6)),
        theta: Number(g.theta.toFixed(4)),
        vega: Number(g.vega.toFixed(4)),
        rho: Number(g.rho.toFixed(4)),
      },
    }, { headers: { 'Cache-Control': 'public, s-maxage=86400, immutable' } });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? 'Bad request' }, { status: 400 });
  }
}
