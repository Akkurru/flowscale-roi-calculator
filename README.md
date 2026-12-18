# FlowScale — Cost & ROI Calculator

An interactive calculator that estimates how much time value FlowScale workflow automation returns each month, the net ROI after software cost, and how quickly it pays for itself.

- **Live Demo:** [https://your-project.vercel.app](https://your-project.vercel.app) _(placeholder — replace after deploying to Vercel)_
- **GitHub:** [Akkurru/flowscale-roi-calculator](https://github.com/Akkurru/flowscale-roi-calculator)

## Key features

- Sliders for team size, average hourly cost and hours saved per employee per week
- Plan tiers (Starter / Growth / Enterprise) and a Monthly / Annual billing toggle (20% annual discount)
- KPI cards: estimated monthly savings, net monthly ROI, payback period
- Animated before/after cost comparison chart with tooltips and an accessible table fallback
- Shareable state: inputs are synced to the URL; **Copy Link** copies it with "Copied!" feedback
- Export a plain-text summary (`.txt`)
- Responsive dark UI, reduced-motion friendly

## Tech stack

Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · lucide-react

## Formula & assumptions

All math lives in `src/lib/roi.ts`.

```
hours saved / month = team size × hours saved per week × (52 / 12)
gross savings       = hours saved / month × hourly cost
software cost       = team size × seat price   (annual = list price × 0.8)
net gain            = gross savings − software cost
net ROI %           = net gain / software cost × 100
payback (days)      = billing-period payment / (gross savings / (365 / 12))
```

- 52 work weeks per year; annual billing is shown as a monthly equivalent.
- Payback is the time for savings to cover one billing-period payment (one month, or 12 months upfront on annual). If savings don't exceed cost, there is no payback.
- Seat prices: Starter $19, Growth $39, Enterprise $69 per seat per month (monthly billing).
- These are estimates, not guarantees.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npx tsc --noEmit
npm run build && npm start
```

Optionally set `NEXT_PUBLIC_SITE_URL` (e.g. your Vercel URL) so Open Graph image URLs resolve to your domain.

## URL parameters

`?team=35&rate=45&hours=5&plan=growth&billing=monthly` — invalid values are clamped to the slider limits.
