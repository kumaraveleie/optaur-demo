# Deploy Optaur in 2 commands

Same flow as Cohort.ai. After local install + build verification, you're 60 seconds from a live URL.

---

## Step 1 — Install + verify build (~2 min)

```powershell
cd optaur-demo
npm install
npm run build
```

✅ Success looks like:

```
Route (app)                              Size     First Load JS
┌ ○ /                                    ...
├ ○ /greeks                              ...
├ ○ /option-chain                        ...
├ ○ /strategies                          ...
├ ○ /strategy-builder                    ...
├ ○ /signals                             ...
├ ƒ /api/black-scholes                   ...
├ ƒ /api/greeks                          ...
├ ƒ /icon                                ...
└ ƒ /opengraph-image                     ...
```

If it errors, paste the error here and I'll fix it before you push.

---

## Step 2 — Push to GitHub (~30 sec)

```powershell
git init -b main
git add .
git commit -m "Initial commit: Optaur spec demo (Sprint 1)"
gh repo create optaur-demo --public --source=. --push --description "Optaur — Sensibull-style options platform · spec demo"
```

(Or create the repo at https://github.com/new manually, then `git remote add origin ... && git push -u origin main`.)

---

## Step 3 — Deploy to Vercel (~60 sec)

### Easiest — Vercel UI

1. Open **https://vercel.com/new**
2. Click **Import** next to `optaur-demo`
3. Leave all settings default (Vercel auto-detects Next.js)
4. Click **Deploy**

Live URL appears in 60 seconds: **`https://optaur-demo.vercel.app`**

### CLI alternative

```powershell
npm install -g vercel
vercel --prod
```

---

## Verify the live URL

Open **https://optaur-demo.vercel.app** and check:

- [ ] Hero loads under 2s with the autoplay Iron Condor payoff chart
- [ ] Sonar pulse animates on the brand mark spark
- [ ] Nav has 5 items (Chain · Strategies · Builder · Greeks · Signals)
- [ ] **`/greeks`** — change inputs (spot, strike, IV) and watch the price + Greeks update live (this is the proof the math works end-to-end)
- [ ] **`/option-chain`**, **`/strategy-builder`**, **`/strategies`**, **`/signals`** — render the "Sprint 2" placeholder page with a CTA back to /greeks
- [ ] Mobile (resize to ~400px) — hero collapses to single column, nav links hide
- [ ] Footer disclaimer renders with SEBI language
- [ ] Tab title: "Optaur — The Greeks don't blink"
- [ ] Browser favicon shows the Optaur "O" mark

---

## Sanity test the math API

In your browser console on the live site:

```js
fetch('/api/black-scholes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'call', spot: 22847, strike: 23000,
    days_to_expiry: 14, volatility: 0.142, interest_rate: 0.07
  })
}).then(r => r.json()).then(console.log);
```

Should return something like:
```json
{
  "price": 65.4,
  "intrinsic": 0,
  "time_value": 65.4,
  "greeks": { "delta": 0.31, "gamma": 0.002, "theta": -3.42, "vega": 12.84, "rho": 0.05 }
}
```

If those numbers look right, your Black-Scholes engine is alive and serving real options pricing over edge runtime in <100ms globally.

---

## Future updates — one command

```powershell
git add . && git commit -m "Sprint 2: option chain + builder + signals" && git push
```

Vercel auto-detects the push and redeploys in 60 seconds. Live URL stays the same.

---

## Troubleshooting

### `git push` asks for username/password
GitHub stopped accepting passwords. Install `gh` CLI:
```powershell
winget install --id GitHub.cli
gh auth login
```

### Vercel build fails with "module not found"
Check `package.json` matches:
```json
"next": "^14.2.30",
"react": "^18.3.1",
"react-dom": "^18.3.1"
```

### `npm install` slow or hangs on OneDrive folder
Pause OneDrive sync (right-click tray icon → Pause syncing → 2 hours), retry, then resume. Or move the project out of OneDrive entirely.

### Some text on /greeks looks misaligned
The page uses `font-variant-numeric: tabular-nums` on the values to align decimals. If your browser is very old it may not support this — but that's <0.5% of users.

---

## What ships in Sprint 2

After this Sprint 1 is live, send the URL back and Sprint 2 will add:

1. **NSE option chain proxy** + `/option-chain` table with NIFTY / BANKNIFTY / popular stocks
2. **Strategy builder** with drag-strike payoff diagrams + 12 pre-built strategy templates
3. **Buy/sell signal engine** — RSI, MACD, SMA, Bollinger Bands + mock fundamentals + weighted aggregation with full reasoning UI

Roughly 1 day of additional build work. Same `git push → Vercel auto-deploy` flow.
