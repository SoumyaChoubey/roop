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
