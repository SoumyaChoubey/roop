# Matching people to small Instagram clothing brands

## Why they matter

India has thousands of Instagram-first labels: block-print kurta sets, handloom sarees, custom saree-blouse makers, plus-size and modest-wear labels, regional crafts (Ajrakh, Chanderi, Ikat, Kalamkari). They have what marketplaces don't:

- **Made to measure.** Many stitch to order, so fit is solved at the source.
- **Customisation.** Neckline, sleeve and length on request. Exactly what our analysis outputs.
- **Uniqueness.** Clients of stylists specifically don't want what everyone else bought on Myntra.

**The key insight: Roop's output is a spec, not just a filter.** A marketplace can only sell you a fixed SKU that happens to match. A small brand can make the thing that suits you: "Blouse: boat neck front, deep U back, elbow sleeves, 34" bust, in rust or peacock." So matching small brands is two problems:

1. **Product match:** do any of their existing pieces suit this person? (Same scoring as the marketplace catalogue.)
2. **Capability match:** can this brand make what suits this person? (Cuts, customisation, sizes, fabrics, colours, price, delivery.)

The second one is the moat. No marketplace does it.

## Getting their data, from cheapest to best

### 1. Discovery: build a lead list (Apify, no consent needed for public business info)
- **Apify `instagram-hashtag-scraper` / `instagram-profile-scraper`** (both Apify-maintained; the profile scraper has 311k users and 99% success).
- Seed hashtags: `#kurtaset #handblockprint #customblouse #sareeblouse #blousedesign #handloomsaree #smallbusinessindia #homegrownbrand #plussizeindia #ajrakh #chanderi #mulcotton`.
- Keep accounts that look like real labels: a business account, "DM to order" or a shop link in bio (Shopify, Dukaan, Instamojo, WhatsApp catalogue), regular posting, and tagged customer photos.
- **Use this only for outreach.** Don't show their photos in Roop without permission. That's both copyright and against Meta's terms. Their public business contact details are personal data under DPDP if they belong to a sole proprietor, so store only what outreach needs.

### 2. Onboarding: the brand opts in (2 minutes)
Offer several ways in, because most small brands have no tech:
- **Has a Shopify/WooCommerce store:** paste the store URL; we import its public product feed (`/products.json` on Shopify).
- **Instagram only:** connect through the **official Instagram API with Instagram Login**. Business and creator accounts authorise access to their own posts, so no scraping is needed.
- **WhatsApp Business catalogue:** import through Meta Commerce Manager.
- **Nothing at all:** upload 10–20 photos with price and sizes in a simple form.

Then **Claude vision tags every product** with the same vocabulary as our rules: garment, silhouette, neckline, sleeve, length, fabric, colours (as Lab values), price from the caption, occasion. The brand reviews and fixes the tags on one screen. Their corrections become training data.

### 3. Brand profile: what the brand can do (the part that drives capability matching)

| Field | Example |
|---|---|
| Garments they make | Kurta sets, saree blouses, lehengas |
| Cuts they make | A-line, anarkali, angrakha, straight |
| Custom options | Neck front/back, sleeve, length, lining, padding |
| Made to measure? | Yes, from customer measurements |
| Size range | XS–5XL |
| Fabrics and crafts | Mul cotton, Chanderi, Ajrakh, Banarasi |
| Colour range | Computed from their posts (dominant Lab colours) |
| Price band, lead time | ₹1,800–4,500; 7–10 days to stitch |
| Ships to, returns, COD | Pan-India; exchange only; COD yes |
| Aesthetic tags | Minimal, festive, boho, modest, handloom |

## Matching: how a person gets "3 small labels that make what suits you"

```
person profile (face, colouring, body, size, occasion, climate, budget, style)
        │
        ▼
rules engine → target spec per category (e.g. kurta: A-line | anarkali, calf length, V or sweetheart neck, mul or linen, mustard/teal/rust)
        │
        ├─► product match: score each brand's tagged pieces (cut + palette ΔE + budget + size in stock)
        └─► capability match: score each brand on
              makes the target cut? ......................... 30%
              can customise the details she needs? ......... 20%
              has her size (or makes to measure)? ........... 20%  ← hard filter if neither
              share of their colours in her palette ......... 15%
              price band vs budget ........................... 10%
              fabrics right for her climate, lead time ok .... 5%
        │
        ▼
brand fit = max(best product score, capability score) + trust signals (ratings, stylist endorsements, response time)
```

**The killer action is "Send my spec on WhatsApp".** One tap opens the brand's WhatsApp with a pre-filled message: her measurements plus the cut spec ("A-line kurta, calf length, V-neck, ¾ sleeves, mustard or teal, bust 36 / waist 30 / hip 40"), and a Roop referral code. The brand gets a customer who already knows exactly what fits. That means fewer alterations, fewer returns, and faster sales.

## What each side gets

- **Brands:** qualified leads with sizes and cut already worked out, a free tagged catalogue, and demand insights ("38% of people who viewed you are pear-shaped with deep-warm colouring; your rust A-lines convert best").
- **Stylists** (our primary customer): a searchable rolodex of small labels by capability ("who makes custom boat-neck blouses in plus sizes in Pune?"), and lookbooks that mix marketplace and small-label pieces. **Stylists are also the supply channel:** each one already knows 10–30 brands they trust, and can invite them.
- **Consumers:** unique pieces that are made to suit them.

## Business model

- Free listing for brands. Revenue starts when we send them orders.
- **5–10% referral commission**, tracked with a unique code per lead (orders close in DMs, so a code is the simplest tracking).
- Paid tier: featured placement, demand insights, a hosted catalogue page.
- Later: payments and order tracking inside Roop, replacing the DM back-and-forth.

## Hard problems, and how to handle them

| Problem | Mitigation |
|---|---|
| Drops sell out fast; stock goes stale | Favour made-to-order brands; weekly re-sync; brand confirms availability in one tap |
| "DM for price" | Ask brands for price bands at onboarding |
| Inconsistent photos (flat-lays, reels, collages) | Tag confidence scores; the brand confirms; low-confidence items hidden |
| Quality varies widely | Verification (account age, tagged customer photos, response time), post-purchase ratings from Roop users, stylist endorsements, removal after repeated complaints |
| Legal: Meta terms, copyright, DPDP | Consent-based onboarding; scraping only for a private outreach list; DPA for brand data |

## Cold start

1. **One category, one region:** saree blouses plus kurta sets, around Bengaluru or Pune.
2. **50 brands, onboarded by hand,** half of them introduced by 5–10 stylists in the beta.
3. **Measure:** spec messages sent, then replies, then orders (via referral codes), then returns and alterations compared with marketplace orders.
4. **Build next:** the brand onboarding form, the Claude-vision tagging screen, the `brands` table, and the WhatsApp spec link. The scoring code in `server/products.ts` already does the product half.
