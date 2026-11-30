# Apify scrapers: what we picked and why

*Checked 30 Nov 2026 against Apify Store stats (public API: `/v2/acts/<id>`). Re-check before scaling up: community actors change.*

## How we judged credibility

1. **Who maintains it.** Apify's own actors (`apify/…`) and its long-running Amazon team (`junglee/…`) are the most reliable. Community actors are fine if the other signals hold.
2. **Success rate over the last 30 days** (succeeded ÷ total public runs). Below about 90% is a warning sign.
3. **Usage:** total users and monthly active users.
4. **Freshness:** last modified. Retail sites change their pages often, so an actor untouched for 6+ months is likely broken.
5. **Reviews**, when there are any.
6. **Output fit:** does it return the fields our rules need (for Myntra: the specifications block with Shape, Neck, Sleeve Length and Length)?
7. **A tiny test run** (`npm run apify:validate`, about $0.05) before any real spend.

## Picks

| Use | Actor | Maintainer | 30-day success | Users (monthly) | Updated | Notes |
|---|---|---|---|---|---|---|
| Myntra with specs | `khadinakbar/myntra-product-scraper` | Community | 89% (263/295) | 101 (27) | 18 days ago | The only one that returns `specifications` (`enrichDetails: true`), about $0.005 per product. **Least proven: validate first.** |
| Myntra backup | `shahidirfan/Myntra-Product-Scraper` | Community | 100% (3,597/3,598) | 159 (22) | 29 days ago | 5.0★ (3). Listing fields only, with no specs, so it needs our own tagging. |
| Ajio | `thirdwatch/ajio-scraper` | Community | 100% (114) | 37 (6) | 9 days ago | Uses residential proxies by default. |
| Amazon India | `junglee/Amazon-crawler` | Apify (junglee) | 100% (~979k runs) | 34,443 (3,176) | today | 58 reviews. Works with amazon.in search URLs. |
| Styling-guide articles | `apify/website-content-crawler` | Apify | 97% | 182,581 (11,788) | 3 days ago | 235 reviews. Cheerio mode is cheapest. |
| Instagram brand discovery | `apify/instagram-profile-scraper` | Apify | 99% | 311,402 (47,136) | today | 175 reviews. Discovery only, see `instagram-small-brands.md`. |

## Validation run (30 Nov 2026, query "women a-line kurta", 3 items each, total ≈ $0.03)

| Scraper | Result | Cost | What came back |
|---|---|---|---|
| Myntra (`khadinakbar`) | ✅ 3/3 | $0.015 ($0.005 each) | Every core field, plus **Shape, Neck, Sleeve Length, Length, Hemline, Fabrics, Slit Detail** in Myntra's own words, which is exactly our rule vocabulary. Also a **"Body Shape ID"** field (e.g. `424`, `443,333,324,424`): Myntra's own body-shape tagging. Worth decoding later. Image URLs are templates; the normaliser fills in 540×720. |
| Amazon (`junglee`) | ✅ 3/3 | $0.015 ($0.005 each) | Every core field, plus **Neck Style, Style Name (e.g. A-Line), Fit Type**, Pattern, Occasion. |
| Ajio (`thirdwatch`) | ❌ 0 items | ~$0 | Run "succeeded" but returned nothing, most likely blocked by Ajio. **Dropped for now.** Retry `123webdata/ajio-scraper` later, or reach Ajio through an affiliate network instead. |

## Pinterest (added 30 Nov 2026)

| Scraper | Maintainer | 30-day success | Users (monthly) | Updated | Price | Verdict |
|---|---|---|---|---|---|---|
| `epctex/pinterest-scraper` | epctex (established) | 100% (~30k runs) | 4,422 (583) | today | $0.0015/pin (search) | **Picked.** Test returned 10 pins in 9 s with titles, links, 5 image sizes and dominant colour |
| `afanasenko/pinterest-scraper` | Community | 100% (6.7k runs) | 430 (121) | 4 days | tiered | Backup |
| `devcake/pinterest-search-scraper` | Community | 99% | 504 (133) | 13 days | tiered | Backup |

See `ideas-and-inspiration.md` for how it's used and the legal caveats.

## More catalogue sources (shortlist, not yet run)

| Source | Scraper | 30-day success | Users (monthly) | Updated | Why add it |
|---|---|---|---|---|---|
| **Indian D2C labels on Shopify** | `trovevault/shopify-products-scraper` | 99% | 984 (149) | 4 days ago, 8 reviews | One scraper covers any Shopify store: homegrown ethnic and handloom labels, and the small Instagram brands that run Shopify. **Best next source.** |
| Flipkart | `shahidirfan/Flipkart-Product-Scraper` | 98% | 381 (36) | 29 days, 5★ (5) | Budget range, tier-2 shoppers |
| Zara (India) | `karamelo/zara-scraper` | 99% | 329 (20) | 30 days | Western trend pieces |
| Meesho | `axlymxp/meesho-search-category-scraper` | 100% (93 runs) | 79 (7) | 22 days | Lowest prices; smaller track record |
| Ajio (retry) | `123webdata/ajio-scraper` | 100% (21 runs) | 10 (4) | 21 days | Thin evidence; validate with 3 items first |
| Nykaa Fashion, Tata CLiQ, H&M | — | — | — | — | No credible scraper found (stale or ≤ 1 user). Use affiliate feeds instead |

Rough cost to add each at starter size (41 searches × 15 products): ≈ $2–3 per source.

## Rejected

| Actor | Why |
|---|---|
| `codingfrontend/myntra-product-search-scraper` | 26% success rate (107/411) |
| `codingfrontend/ajio-products-search-scraper` | 73% success rate |
| `easyapi/myntra-product-scraper` | Last updated 210 days ago; 2 monthly users |
| `getascraper/lenskart-scraper`, `niches/lenskart-scraper` | 1–2 users; too little evidence. Eyewear advice uses search links for now. |
| Nykaa scrapers | Built for Nykaa beauty, not Nykaa Fashion |

## Legal note

Retailers' terms generally prohibit scraping. This data is for **prototyping and building our attribute model**. Before real users click "buy", route product links through affiliate programmes (Cuelinks or EarnKaro for Myntra and Ajio, Amazon Associates). See `research/01-product-plan.md` §4.
