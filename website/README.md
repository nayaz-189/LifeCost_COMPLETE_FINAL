# LifeCost

LifeCost is an interactive ownership-cost decision tool. It estimates the real multi-year cost of owning a product instead of treating the sticker price as the full cost.

## Included in this build

- Premium editorial single-page experience with scroll-driven Motion animations
- Category presets for ACs, laptops, refrigerators, televisions, two-wheelers and cars
- Live total-cost-of-ownership calculator
- Category-aware electricity/fuel/running-cost inputs
- Maintenance, repairs, insurance, other costs and resale-value modeling
- Inflation-aware year-by-year ownership timeline
- Product A vs Product B comparison story
- Forecast range and confidence presentation with explicit estimate disclaimer
- Dynamic cost-breakdown visualization
- LifeCost AI-style explanation generated from current assumptions
- Save-scenario feature using browser localStorage
- Downloadable JSON decision report
- Methodology and About pages
- Responsive layout and reduced-motion accessibility support

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Validate

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Notes

Forecast outputs are scenario estimates, not guaranteed future prices. The current build is a self-contained hackathon/community-project demo and does not require a database or paid API. A production version can replace the transparent scenario forecast with trained historical-price models and live data sources while preserving the ownership-cost engine.
