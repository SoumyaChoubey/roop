# Ideas: Pinterest mood boards, style vibes and "Make it" specs

## Why

People's taste often runs ahead of the catalogue: someone wants a bold, embellished anarkali that no store stocks in their size and colour. The Ideas tab separates **what suits you** (cut, neckline, fabric and colours from the analysis) from **your taste** (the vibe), and turns the combination into:

1. **Mood boards** of real looks from Pinterest for each cut that suits you, in one of your best colours and your chosen vibe.
2. **A "Make it" spec** for each board, a plain-language brief for a tailor or a small brand, e.g. *"A-line, anarkali and flared kurtas · Neckline: V-neck or sweetheart · Fabric: crepe or rayon · Colours: haldi, rust, terracotta · Style: Bold & glam"*, with Copy and WhatsApp buttons. This links to the small-brand plan in `instagram-small-brands.md`.

## Vibes

Minimal, Classic, Bold & glam, Boho, Traditional, Indo-western. The vibe changes colour intensity, embellishment and drama. **The silhouette always stays the one that suits the person**, so bold choices look intentional rather than unflattering.

## How it works

- `src/rules/vibes.ts` builds one search per key garment group (kurtas, sarees, lehengas, blouses, bottoms; or dresses, tops and jeans; or menswear), using the first recommended cut, one of the person's best colours and the vibe word, e.g. `mustard a-line kurta statement look`.
- `server/ideas.ts` serves boards from the cache (`data/ideas/*.json`). On a miss it runs the Apify Pinterest scraper live. If the exact phrase finds nothing, it drops the colour and then the last word. Empty results are never cached.
- Pins are re-ranked by their dominant colour: close to the palette rises (marked with a dot), close to an "avoid" colour sinks, and near-white/grey backgrounds are ignored.
- Guardrails: `IDEAS_LIVE=0` turns live search off (cache only). `IDEAS_DAILY_LIMIT` (default 40 searches ≈ $0.60/day) caps spend.

## Scraper

`epctex/pinterest-scraper`: 4,422 users, 583 monthly, ~30k runs in 30 days at 100% success, updated 30 Nov 2026, 9 reviews. Search mode costs **$0.0015 per pin** (≈ $0.015 per 10-pin board). A first live load of a profile's 5 boards takes 30–90 s and costs ≈ $0.08; after that it's cached and free.

## Pre-building a library (recommended before real users)

Live search is slow on first load. Better to pre-fetch common combinations (key cuts × top colours × 6 vibes) once, about 300 boards ≈ $4.50, and refresh monthly. Then every profile loads instantly from cache.

## Legal and product caveats

- **Pinterest's terms prohibit scraping, and pin images belong to their owners.** We show thumbnails that link back to the pin. That's fine for a prototype and internal testing. **For launch, switch to the official Pinterest API** (needs app approval) or Pinterest's embed widgets, or license images from brands and stylists.
- Searches sometimes return infographics or off-topic pins. Next steps: filter out images with lots of text (Claude vision can label "outfit photo vs chart" cheaply in batch), and let users save or hide pins to learn their taste.
