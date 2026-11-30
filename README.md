# Roop

*Working name.* A selfie and a full-body photo go in. Out comes your face shape, colouring (skin depth, undertone, contrast, palette) and body shape, with what to look for in Western and Indian wear, and real products to match.

Photos are analysed **in the browser** with MediaPipe and never uploaded. The server only ever sees the derived profile (for example "oval face, medium warm colouring, pear shape").

## Run it

```bash
npm install
npm run setup             # downloads the on-device face/body models (~60 MB)
cp .env.example .env      # add APIFY_TOKEN, and optionally ANTHROPIC_API_KEY
npm run dev               # web on :5173, API on :8787
```

Open the "Network" URL Vite prints to try it on your phone (same Wi-Fi). Photos are taken with the phone's own camera app, so plain HTTP is fine.

## How it works

| Part | Where | What |
|---|---|---|
| Face shape | `src/lib/face.ts` | 478 landmarks → widths, length, jaw angle → scores for 6 shapes (top 2 shown, user can override) |
| Skin & colour | `src/lib/skin.ts`, `src/lib/palettes.ts` | White-paper colour correction → CIELAB → Monk scale, hue-angle undertone + quiz → 9-palette India grid → virtual drape |
| Body shape | `src/lib/body.ts` | Measurements first; photo cross-check with pose + silhouette widths |
| Rules | `src/rules/*.ts` | Face → glasses, earrings, hair, necklines. Body → tops, jeans, dresses, kurtas, salwar, sarees, blouses, lehengas, menswear. Context → work, climate, occasion |
| Stylist note | `server/index.ts` | Claude Opus 5.5 writes a warm summary from the profile JSON (optional) |
| Products | `server/products.ts`, `scripts/apify.ts` | Apify scrapes normalised to one schema, scored by cut, palette (ΔE2000) and budget |

```bash
npm test                  # engine tests (colour maths, white balance, body shapes, rules, product scoring)
npm run typecheck
npm run apify:validate    # ~$0.05: 3 products from each scraper + a field-coverage report
npm run apify:catalog     # dry run with cost estimate; add -- --yes to run
npm run apify:guides -- --yes
```

## Docs

- `docs/2026-11-30-roop-v1-design.md`: the v1 design
- `docs/research/`: product plan, models and papers, competitors
- `docs/apify-scrapers.md`: which scrapers and why
- `docs/instagram-small-brands.md`: matching people to small Instagram labels

All thresholds (face shape, undertone, body shape) and palettes are first drafts, to be calibrated with Indian stylists. See the research reports for the evaluation plan.

## Review modes

- `http://localhost:5173/#demo` opens the results for a sample profile (oval face, medium-warm colouring, pear shape) without any photos. Useful for design reviews and showing stylists.
- `http://localhost:5173/#demo:body` opens the body-shape picker.
- `http://localhost:5173/#gallery` shows every illustration, and every rule tip next to the drawing it maps to. Tips without a drawing are highlighted, so new rules can't slip through without one.

Illustrations live in `src/art/`. They're SVG drawn from proportions (`people.tsx`, `garments.tsx`, `accessories.tsx`), coloured with the person's skin tone, best palette colours and best metal. `artFor()` in `src/art/index.tsx` maps each tip's wording to its drawings.

## Hosting

**Online demo (GitHub Pages):** `https://soumyachoubey.github.io/roop/` (try `#demo` for a sample profile).
Every push to `main` rebuilds it through `.github/workflows/pages.yml`. The demo is fully static: face, colour and body analysis run on the visitor's phone; product matching runs in the browser on the bundled catalogue; idea boards come from saved Pinterest searches. **No API keys are used or exposed**, so visitors never spend your Apify or Anthropic credit. Live Pinterest search and the Claude stylist note need the server (below).

**Full app with live features (Render):** `render.yaml` deploys the server and site together. Keys (`APIFY_TOKEN`, `ANTHROPIC_API_KEY`) go in Render's dashboard, never in the repo. Per-visitor rate limits and daily caps (`IDEAS_DAILY_LIMIT`, `WRITEUP_DAILY_LIMIT`) bound the spend.

To refresh what the static demo shows, re-run `npm run apify:catalog -- --sources=myntra,amazon --yes` (and open some Ideas boards locally to cache more looks), then commit `data/` and push.
