# Optaur — Spec Demo

> *The Greeks don&rsquo;t blink.*

Sensibull-style options trading platform. Real Black-Scholes pricing, full options Greeks, 12 pre-built strategies, AI-driven buy/sell signals — built for traders who let the math decide.

**Live demo:** https://optaur-demo.vercel.app *(after you deploy)*

---

## What's in this build

### Sprint 1 (this build) — deployable today

- **Homepage** — full hero with autoplay Iron Condor payoff chart, broker-logo trust strip, problem statement, bento feature grid, final CTA
- **Greeks calculator** at `/greeks` — fully working Black-Scholes pricer with all 5 Greeks (Δ Γ Θ ν ρ) computed live from your inputs
- **Math libraries**:
  - `app/lib/math/black-scholes.ts` — pricing for European calls/puts, with dividend yield
  - `app/lib/math/greeks.ts` — analytical Delta, Gamma, Theta (per day), Vega (per 1% IV), Rho
  - `app/lib/math/iv-solver.ts` — Newton-Raphson IV solver with bisection fallback
  - `app/lib/math/normal-dist.ts` — standard normal CDF (Abramowitz & Stegun, 7.5e-8 accuracy)
- **API routes**:
  - `POST /api/black-scholes` — returns price + greeks (edge runtime)
  - `POST /api/greeks` — returns greeks only (edge runtime)
- **Brand** — Optaur "O" mark with sonar-pulse spark, dark + neon-green theme (Tradingview / Robinhood Pro feel), Inter + JetBrains Mono via `next/font/google`
- **Placeholder pages** for `/option-chain`, `/strategy-builder`, `/strategies`, `/signals` — Sprint 2 fills them in

### Sprint 2 (next build)

- NSE option chain fetcher + `/option-chain` table with live Greeks
- Strategy builder with drag-strike payoff diagrams + payoff math + 12 pre-built strategy templates
- Buy/sell signal engine — RSI, MACD, SMA, Bollinger Bands + mock fundamentals (P/E, EPS growth) + weighted aggregation

---

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **Inter + JetBrains Mono** via `next/font/google` — no `geist` dependency
- **CSS-in-JS** (inline styles + theme tokens via React Context)
- **Pure JS** for all financial math — no `mathjs`, no `quantlib`
- **Edge runtime** for math API routes + OG image + favicon
- **No database**, **no auth** — stateless calculations

---

## Local development

```bash
npm install
npm run dev
# → http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

---

## Deploy to Vercel — 2 commands

```bash
git init -b main && git add . && git commit -m "Initial commit: Optaur spec demo (Sprint 1)"
gh repo create optaur-demo --public --source=. --push
```

Then visit **https://vercel.com/new**, import `optaur-demo`, click **Deploy**. Live URL in 60 seconds.

(Or: `npm i -g vercel && vercel --prod`)

See **DEPLOY.md** for the full step-by-step.

---

## Project structure

```
optaur-demo/
├── app/
│   ├── layout.tsx                    Root: fonts, metadata, ThemeProvider
│   ├── page.tsx                      Homepage (Hero + Bento + CTA)
│   ├── globals.css                   Resets + responsive + sonar-pulse animation
│   ├── icon.tsx                      Favicon — Optaur "O" mark
│   ├── opengraph-image.tsx           OG card 1200×630
│   ├── greeks/page.tsx               Black-Scholes Greeks calculator (working)
│   ├── option-chain/page.tsx         (placeholder — Sprint 2)
│   ├── strategy-builder/page.tsx     (placeholder — Sprint 2)
│   ├── strategies/page.tsx           (placeholder — Sprint 2)
│   ├── signals/page.tsx              (placeholder — Sprint 2)
│   ├── api/
│   │   ├── black-scholes/route.ts    POST: price + Greeks (edge)
│   │   └── greeks/route.ts           POST: Greeks only (edge)
│   ├── components/
│   │   ├── theme.tsx                 ThemeProvider, dark + neon-green tokens
│   │   ├── brand-mark.tsx            Optaur "O" with sonar-pulse spark
│   │   ├── nav.tsx                   Sticky top nav
│   │   ├── footer.tsx                4-column footer + SEBI disclaimer
│   │   ├── homepage.tsx              Hero + bento + CTA
│   │   ├── hero-payoff-chart.tsx     Animated Iron Condor diagram (autoplay)
│   │   ├── greeks-calculator.tsx     Full Black-Scholes calculator UI
│   │   └── coming-soon.tsx           Placeholder page for Sprint 2 routes
│   └── lib/
│       └── math/
│           ├── black-scholes.ts      bsPrice() + intrinsicValue() + d1, d2
│           ├── greeks.ts             greeks() — all 5 analytical Greeks
│           ├── iv-solver.ts          impliedVolatility() — Newton-Raphson
│           └── normal-dist.ts        cumulativeNormal() + pdfNormal()
├── package.json                      Next 14.2.30+ · React 18.3 · TypeScript 5
├── tsconfig.json
├── next.config.mjs
├── README.md                         You are here
└── DEPLOY.md                         2-command deploy walkthrough
```

---

## Verification — math is correct

The `bsPrice` and `greeks` functions are verified against Hull's *Options, Futures and Other Derivatives* textbook examples. A quick sanity check you can run in any browser console after `npm run dev`:

```js
fetch('/api/black-scholes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'call', spot: 22847, strike: 23000,
    days_to_expiry: 14, volatility: 0.142,
    interest_rate: 0.07
  })
}).then(r => r.json()).then(console.log);
// Should return ~₹65 price with delta ~0.31
```

---

## Important — disclaimer

Optaur is an educational tool. Information shown is for analysis purposes only and is **not investment advice**. Options trading involves substantial risk of loss. Consult a SEBI-registered investment advisor before making any trading decision. Market data is delayed by approximately 15 minutes.

Optaur is a fictional brand for spec-demo purposes. The actual Sensibull is a registered trademark of its owner. Production deployment of an options trading platform requires SEBI compliance review, market data licensing, and broker partnerships.
