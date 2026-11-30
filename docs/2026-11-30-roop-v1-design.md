# Roop v1: design

*Working name. 30 Nov 2026. Based on the three research reports in `docs/research/`.*

## Intent

Someone takes a selfie and (optionally) a full-body photo. Roop tells them, in plain and kind words:

1. **What they're working with:** face shape, skin depth, undertone, contrast and body shape.
2. **What suits them:** earrings, glasses, haircuts, necklines, colours and metals, and garment silhouettes for Western wear and Indian wear (kurtas, bottoms, sarees, blouse cuts, lehengas, men's kurtas and Nehru jackets).
3. **What to search for:** exact phrases like "A-line kurta, V-neck, mid-calf, ¾ sleeves, teal". These come with links to Myntra, Ajio and Amazon search, and to real products once the Apify catalogue is loaded.

Who it's for: v1 is the consumer flow the founder wants to feel end to end. The longer-term customer is the Indian stylist or image consultant. So every result is shown with its evidence (ratios, confidence) and can be overridden. That is the hook for the stylist mode in v2.

## Goals, non-goals, anti-goals

- **Goals:** a complete photo-to-advice flow on a phone browser; consistent results (the same photo gives the same answer); covers Indian and Western wear; photos never leave the device.
- **Non-goals for v1:** stylist accounts, client records, branded PDF, virtual try-on, celebrity face matching, payments.
- **Anti-goals:** body-shaming language ("flaws", "hide", "slimming"); colourism ("fair", "brightening"); one-label verdicts presented as fact; uploading photos to a server.

## Approaches considered

| Approach | Trade-off | Picked? |
|---|---|---|
| **A. Measure on the device, rules for advice, Claude for the write-up** | A few days to build. Consistent, private, about 1¢ per analysis | **Yes**, founder's go-ahead 30 Nov |
| B. Send the photos to Claude and let it do everything | About a day to build. Results change between runs; skin-tone bias; stylists can't defend it | No (demo only) |
| C. Stylist console first (clients, overrides, report) | The right business wedge, but it needs the analysis engine to exist first | Next, built on A |

## How it works

**In the browser** (React + MediaPipe; models served from `/public/models`):

- **Face:** Face Landmarker (478 points). Head-pose gate; face width and length, forehead, cheekbone and jaw widths, jaw angle. Scores for six shapes, showing the top two plus the person's own choice.
- **Skin:** Multiclass segmenter (face skin, hair, background). White reference is the brightest neutral background patch, ideally an A4 sheet held in frame. Then von Kries correction, CIELAB on cheek and forehead patches, L\*, hue angle h\*, chroma, nearest Monk Skin Tone (ΔE2000), hair-to-skin contrast.
- **Undertone:** photo hue angle combined with a four-question quiz (veins, jewellery, sun, white vs cream). The photo gets less weight when there was no white reference.
- **Palette:** a depth × undertone grid (9 palettes) with contrast as a modifier. Virtual drape: the face shown against candidate colours, and the person picks.
- **Body:** measurements first (bust, waist, hip, shoulder, height; cm or inches). Photo cross-check with Pose Landmarker plus its segmentation mask (shoulder, waist and hip widths). Loose-clothing flag. Women: hourglass, pear, apple, rectangle, inverted triangle. Men: trapezoid, triangle, inverted triangle, rectangle, oval. The body step can be skipped.

**Rules** (`src/rules/*.ts`): a versioned table. Each rule gives a profile attribute, then recommend, try or avoid, a reason, and search phrases. Context (occupation, occasion, climate, budget, wear preference) filters and re-orders.

**Server** (`server/`, Express):

- `POST /api/write-up`: profile JSON plus rule picks go to Claude, which returns a warm, structured write-up. Optional; without `ANTHROPIC_API_KEY` the app uses rule text.
- `GET /api/products`: scores products from `data/products/*.json` (Apify scrapes) against the rules and palette.

**Data from Apify** (`scripts/`): Myntra, Ajio and Amazon India product scrapers, the Website Content Crawler for styling guides, and a Shopify-store scraper for D2C brands. Products are normalised to one schema with Myntra's specification labels (Shape, Neck, Sleeve Length, Length, …).

## Left to the builder (my calls)

- Thresholds for face shape, undertone and body shape are starting heuristics, marked in code for stylist calibration.
- Palette colours are a first draft, to be reviewed by Indian consultants.
- 18+ gate and consent notice on the first screen; no photo storage at all in v1.
