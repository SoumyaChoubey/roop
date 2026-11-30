# Pre-launch product brief: AI Style Analysis for Indian Stylists (working name TBD)

Prepared by: Product lead (Alex) | Status: Draft v0.1 for founder review | Date: 30 Nov 2026

---

## 1. Problem statement and positioning

**Problem.** Independent image consultants and personal stylists in India sell high-touch services, typically ₹5,000–12,000 for a personal shopping session and ₹15,000–25,000 for a full day, per a Bangalore listings site ([Happiffie](https://www.happiffie.com/bengaluru/fashion-stylist-clothing-accessories)). Much of the work between sessions is manual: analysing face, colouring and body; writing up recommendations; translating them into what to buy across Western and Indian wear; and hunting for links that match. The tools they have were built for Western wardrobes and for consumers: colour-analysis apps like [Style DNA](https://apps.apple.com/us/app/-/id1358319821) and dozens of App Store clones. None of them understands a saree blouse back, an angrakha kurta or a Nehru jacket. Myntra's AI tools ([My Stylist, Maya](https://news.microsoft.com/source/asia/features/indias-myntra-innovates-with-generative-ai-to-help-shoppers-put-the-right-look-together/)) recommend outfits from purchase history, not from the shopper's face, colouring or body. Clients forget the advice, cannot act on it remotely, and stylists cannot scale past a handful of clients a week.

**Positioning.** For Indian stylists and image consultants, this is an analysis-and-report co-pilot. It turns a client's photos and measurements into a first-draft style profile that the stylist checks and edits, then into a branded report that covers Indian and Western wear and links to products the client can buy. The stylist stays the expert. The tool takes on the drafting, the write-up and the product sourcing.

**One-line pitch:** "Photo in, client-ready style report out: face, colouring and body, translated into kurtas, blouses, jeans and products, in your brand, in minutes."

---

## 2. Personas and jobs-to-be-done

### (a) Priya, independent image consultant, Bengaluru (primary)
- Mid-30s. Holds a certification from London Image Institute India, IICI or similar ([LII India](https://londonimageinstitute.com/india/), [IICI's AICI-approved colour course](https://www.theceo.in/press-release/iici-hosts-indias-first-aici-ceu-approved-offline-colour-analysis-course)). Works alone or with one assistant and sees 6–15 clients a month: working women, brides, corporate executives, some men.
- Sells packages: colour analysis, body and style analysis, wardrobe audit, personal shopping, and corporate workshops. Corporate packages with a wardrobe audit run ₹20,000–60,000 over six months ([Happiffie](https://www.happiffie.com/bengaluru/fashion-stylist-clothing-accessories)). Typical Chennai wardrobe audits are ₹8,000–15,000 for 3–4 hours ([Happiffie Chennai](https://www.happiffie.com/chennai/personal-styling-wardrobe-management)). Many consultants publish no prices and quote only after a "needs analysis" call ([Image Consulting Institute directory](https://www.imageconsultinginstitute.com/image-consultants/mumbai/)).

**Her workflow, and where it hurts.** This is reconstructed from curricula and practitioner sources. I found no published time-and-motion data, so the pain ratings are hypotheses for interviews to confirm.

| Step | What happens today | Pain (hypothesis) |
|---|---|---|
| Lead and needs call | Instagram or WhatsApp enquiry, then a 20–30 minute call | Low-value calls with people who don't convert |
| Client intake | Questionnaire (Google Form or PDF) on lifestyle, job, budget, style goals and dislikes, plus photos ([intake pattern](https://clickup.com/p/small-business/how-to-get-clients-for-personal-stylist)) | Moderate. Re-keying data, chasing missing photos |
| Colour analysis | In-person draping with fabric drapes in daylight. Covers depth, undertone, contrast and chroma, then season or sub-season ([LII curriculum](https://londonimageinstitute.com/?p=10534)) | Remote clients can't be draped. Lighting varies. Making the palette card is manual |
| Face and body analysis | Tape-measure bust, waist, high hip, hip and shoulders. Front and side photos. Face shape by eye or tracing | Moderate. Calculation and categorising is quick, but documenting it is slow |
| Style personality | Discussion plus mood boards | Low |
| Wardrobe audit | 3–4 hours at the client's home: keep, alter or donate, photograph outfits, build a gap list ([audit workflow](https://app.studyraid.com/en/read/83923/3898978/wardrobe-audit-workflows)) | High. Photographing, cataloguing and writing the gap list afterwards |
| Personal shopping | In-store, or online link curation | High. Hunting for "A-line kurta, V-neck, mid-calf, jewel tones, under ₹2,500" across Myntra, Ajio, Amazon and boutiques |
| Lookbook / report | Canva, PowerPoint or PDF with palette, silhouettes, do's and don'ts, links | **Highest.** Several hours per client, and the most repeated work |
| Follow-ups | WhatsApp: "Does this suit me?" with a photo | Unbilled time leak |
| Billing | UPI, bank transfer, GST invoices, often in spreadsheets | Low priority for v1, since tools already exist |

**Her jobs-to-be-done:**
1. "When I take on a new client, I want a fast, defensible first read of their face, colouring and body, so I can spend the session on judgement instead of measuring."
2. "After the session, I want a beautiful report in my brand without spending an evening in Canva."
3. "When a client asks what to buy, I want links that match my brief, ideally earning me a commission."
4. "When clients are outside my city, I want to offer a credible remote service."

### (b) Neha, consumer, Pune (secondary)
- 28, software engineer, shops on Myntra and Ajio. Wears kurtis to work and Western wear at weekends. Has a cousin's wedding coming up.
- **Her jobs-to-be-done:**
  - "Tell me what suits me in plain words, so I stop buying things that look good on the model and bad on me."
  - "Give me the exact words to search for."
  - "Help me pick a blouse design for this saree."
- She is price-sensitive, impatient (completion has to happen inside 3 minutes) and very sensitive to how her body is described.

---

## 3. What stylists need vs. what consumers need

| Dimension | Stylist | Consumer | Overlap |
|---|---|---|---|
| Analysis output | Raw measurements, ratios, confidence levels, and the ability to **override** results | One clear answer, explained kindly | Same analysis engine |
| Accuracy tolerance | Higher, because a human checks every result | Low, because a wrong answer reaches the user unfiltered | |
| Colour | A hypothesis to verify with physical draping. Also a digital drape preview for remote clients | A palette and a "wear / avoid" list | Same palettes |
| Knowledge depth | Full taxonomy, with the rationale behind each rule so she can teach it | "What to look for" phrases | Same rules |
| Report | White-labelled, editable, multi-client, versioned | A personal shareable card | Same templates |
| Products | Curated by her, in her links, with budget filters | Auto-recommended | Same catalogue index |
| Data | Client records, consent on the client's behalf, export | Own photos only | |
| Monetisation | Paid tool that saves hours. Affiliate upside | Free or low-cost, affiliate-funded | |

**Implication.** Build one engine and two shells. Launch the stylist shell first, because a human in the loop absorbs the accuracy gaps in section 4.

---

## 4. Feasibility matrix

| Capability | Verdict | Reasoning |
|---|---|---|
| **Face landmarks and proportions** | Feasible now | Off-the-shelf landmark models (e.g. MediaPipe Face Mesh) reliably measure face length/width, jaw, cheekbone and forehead ratios from a frontal selfie. |
| **Face-shape category** (oval, round, square, heart, oblong, diamond) | Feasible with caveats | The categories are subjective. One study found classifications conflicting across 21 websites, and reported accuracies of 85–98% come from small datasets, one of only 500 images ([Inception v3 study](https://arxiv.org/pdf/1911.07916); [HF FaceShape model](https://huggingface.co/fatyidha/FaceShape)). Hair over the forehead, beards, head tilt and wide-angle distortion from a front camera at arm's length all shift the width ratios. **Ship it as: top two shapes plus confidence plus the measured ratios, with stylist override.** Never present one label as fact. |
| **Earrings, haircuts, frames, necklines by face shape** | Feasible now | This is a rules engine on top of the shape. The rules are well established in image-consulting curricula. |
| **Skin depth** (light to deep) | Feasible with caveats | Possible with guided capture. Phone cameras underexpose darker skin relative to lighter skin under the same light, and performance varies by device ([Imatest](https://www.imatest.com/?p=67689)). Calibrate with an in-frame white or grey reference (a sheet of A4 paper) and evaluate on the [Monk Skin Tone scale](https://store.google.com/intl/en/ideas/articles/inclusive-photography-real-tone/) rather than Fitzpatrick. |
| **Undertone** (warm, cool, neutral, olive) | **Not reliably feasible** from an uncontrolled phone photo | Auto white balance, tube lights, yellow LEDs and beauty filters overwhelm the undertone signal. Studies get good smartphone colorimetry only under tightly controlled lighting ([PMC review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10247498)). Olive undertones, which are common in Indian skin, are routinely misread ([colour-analysis critique](https://www.cbc.ca/radio/personal-colour-analysis-is-making-a-comeback-and-it-s-getting-more-inclusive-1.6825655)). **Ship it as a hypothesis** combining the photo, a short quiz (jewellery preference, how you tan, how white vs. off-white looks on you) and a stylist-confirmed result. |
| **Seasonal colour analysis** | Feasible with caveats | Practitioners argue it needs comparative draping, and apps miss value contrast ([practitioner view](https://donnacameron.squarespace.com/blog/2023/ai-vs-personal-style-consultants)). Classic seasonal systems have historically pushed darker skin into Autumn or Winter. Use a 12- or 16-season system that the Indian consultants on our panel have validated. Offer a **digital drape preview** (colour bands under the face) as a remote aid, not a verdict. |
| **Makeup shades and metals** | Feasible with caveats | Metals and lip/blush families follow from undertone and contrast. Foundation shade-matching from photos is a separate, hard problem, so it is out of scope for v1. |
| **Body shape from one clothed photo** | **Not reliably feasible** | Loose kurtas, sarees and dupattas hide waist and hip. Peer-reviewed validation studies require form-fitting clothing ([Cambridge study](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/49AFA085C23914A64D2B89CBBD8C8BD8/S0007114523000090a.pdf/evaluation-of-automated-anthropometrics-produced-by-smartphone-based-machine-learning-a-comparison-with-traditional-anthropometric-assessments.pdf)). Vendor claims like 3DLOOK's "96–97% accuracy from clothed photos" are self-reported ([3DLOOK](https://3dlook.ai/?p=44386)), and a systematic review found no clear consensus on validity ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11480043/)). |
| **Body shape from tape measurements, with photos as support** | Feasible now | Standard ratio rules (bust/waist/hip/shoulder) are deterministic. Front and side photos in fitted clothing plus height let us estimate proportions such as torso-to-leg ratio and shoulder slope. **Ship it measurements-first.** |
| **Male body types and Indian menswear** | Feasible with caveats | Same mechanics (trapezoid, triangle, inverted triangle, rectangle, oval). The menswear rules (kurta length, Nehru jacket fit, sherwani) are thinner in the literature and have to be authored. |
| **Celebrity lookalikes by face matching** | **Not reliably feasible, and legally high-risk** | On accuracy: face-recognition embeddings measure identity similarity, not "face shape" similarity, so results feel random. On legal: the Delhi High Court has issued broad interim orders protecting celebrities' name, image and likeness, explicitly against AI and face-morphing uses, including [Anil Kapoor (2023)](https://www.barandbench.com/news/delhi-high-court-order-to-prevent-misuse-image-voice-dialogue-anil-kapoor-misuse-ai), [Aishwarya Rai Bachchan (Sep 2025)](https://www.barandbench.com/news/litigation/delhi-high-court-grants-relief-to-aishwarya-rai-says-breach-of-personality-rights-undermines-celebritys-dignity) and [Abhishek Bachchan (Sep 2025)](https://www.livelaw.in/amp/high-court/delhi-high-court/delhi-high-court-protects-actor-abhishek-bachchans-personality-rights-303629). Building a face index of celebrities and showing their photos in a paid product invites both personality-rights claims and copyright claims from photographers and agencies. |
| **Celebrity "style references"** (editorial, text-only) | Feasible with caveats, after legal review | For example: "Pear-shaped Indian women often reference how [actor] wears A-line anarkalis." No images, no face matching, no implied endorsement. Needs counsel sign-off. v2 at the earliest. |
| **Products from crawled e-commerce catalogues** | **Not feasible as a strategy** | Practically every Indian marketplace's terms prohibit automated access. Ignoring robots.txt is used as evidence that permission was refused ([LawRato](https://lawrato.com/indian-kanoon/civil-law/is-web-scraping-legal-in-india-what-a-business-can-and-cannot-collect-3192)). It also breaks affiliate terms, which kills the revenue line. |
| **Products via affiliate programmes** | Feasible with caveats | **Amazon:** PA-API 5 is being retired in favour of the [Creators API](https://affiliate-program.amazon.com/creatorsapi/docs/en-us/paapiv5-deprecation), so build on that from day one. **Flipkart:** has an [affiliate API](https://affiliate.flipkart.com/api-docs/af_overview.html), but direct registration has been intermittently paused, and networks route around it ([Cuelinks](https://www.cuelinks.com/campaigns/flipkart-affiliate-program)). **Myntra, Ajio, Tata CLiQ:** reachable via networks like [Cuelinks](https://www.cuelinks.com/campaigns/flipkart) and [EarnKaro](https://earnkaro.com/blog/earn-money-by-becoming-a-flipkart-affiliate). **Nykaa:** has its own programme at a flat 8% ([Nykaa Affiliate](https://affiliate.nykaa.com/commission.html)). The caveat is that networks give links and some offer feeds, not rich attribute data, so we must tag products ourselves using vision-language models on product images and titles. |
| **"What to look for" when nothing matches** | Feasible now | Generated from the taxonomy as search phrases ("straight-cut kurta, mid-calf, V-neck, 3/4 sleeves, solid jewel tone"), which also work as Myntra or Ajio search strings. |
| **Occupation and occasion context** | Feasible now | An LLM maps free text ("I am a school teacher in Chennai") to dress-code constraints (modesty, comfort, climate, budget, formality), which then filter the rules. Low risk. |
| **Indian wear coverage** | Feasible with caveats | The garment vocabulary exists, but no public body-type ruleset does (section 5). This is our moat and our biggest content cost. |

### Privacy and law (cuts across every row)
- India's [DPDP Act 2023](https://lw.com/en/insights/2023/12/Indias-Digital-Personal-Data-Protection-Act-2023-vs-the-GDPR-A-Comparison) has **no separate "sensitive" or biometric category**. Face photos are ordinary personal data, but processing rests almost entirely on explicit, specific consent.
- The [DPDP Rules 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf), notified 13–14 Nov 2025, phase in over 18 months, so core consent, notice and security obligations bite around May 2027 ([Chambers](https://chambers.com/articles/s-r-data-india-s-digital-personal-data-protection-regime-takes-effect)). We should comply from day one, not wait.
- Penalties run up to ₹250 crore for failing to maintain security safeguards and up to ₹200 crore for breaches of children's-data obligations ([LiveLaw](https://www.livelaw.in/amp/top-stories/digital-personal-data-protection-rules-2025-notified-309928)).
- **Anyone under 18 requires verifiable parental consent.** Pre-wedding teens and college students are an obvious user group, so v1 should be 18+ only.
- In stylist mode, the stylist is arguably the Data Fiduciary for her client and we are her Data Processor. That needs a data processing agreement in our terms and a client-consent capture step inside the product.

---

## 5. Where the Indian-wear knowledge comes from

**Short answer: no public, structured body-type-to-Indian-garment taxonomy exists.** What exists is fragmented:

| Source | What it gives us | Limitation |
|---|---|---|
| [IndoFashion dataset](https://indofashion.github.io) (Rajput & Aneja, CVPR-W 2021): 106K images, 15 classes (saree, women's kurta, lehenga, blouse, dupatta, men's kurta, Nehru jacket, sherwani, palazzo, etc.) ([docs](https://indofashion.readthedocs.io/en/latest/tutorials/info.html)) | A garment-type classifier baseline (88% accuracy) | Category level only, with no silhouette, neckline or sleeve attributes. Images were scraped from e-commerce, so check licensing before commercial use. Access is by request form. |
| [Fashion Product Images dataset](https://huggingface.co/datasets/ashraq/fashion-product-images-small) (Myntra-sourced, about 44K items) | articleType (141 values), colour, season, usage | Too coarse for silhouettes. Old (about 2019). |
| Myntra and Ajio product pages | The best live attribute vocabulary: Myntra kurta pages list attributes such as shape, neck, sleeve length, length, hemline and slit | We **mirror their vocabulary** so our search phrases match their filters. We don't copy their data. |
| *Saris of India: Tradition and Beyond*, Rta Kapur Chishti (Roli Books): 108 documented drapes ([Wikipedia](https://en.wikipedia.org/wiki/Rta_Kapur_Chishti), [Deccan Herald](https://www.deccanherald.com/features/ways-sari-2178227)) | The authoritative drape taxonomy (Nivi, Bengali, Gujarati seedha pallu, nauvari, Coorgi, madisaru and more) | Ethnographic, with no body-type guidance |
| Image consultancy curricula: [LII India](https://londonimageinstitute.com/?p=10534), IICI, [Pearl Academy](https://www.pearlacademy.com/programs/certificate-courses/fashion/personal-styling-image-consulting), Upskillist ([Careers360](https://www.careers360.com/courses-certifications/upskillist-image-consultancy-training-course)) | Colour draping, face shape and body analysis methods | Western-garment centric. I found no public syllabus with a named Indian-wear module. |
| Brand and stylist blogs, e.g. [Lakshita](https://lakshita.com/blogs/the-lk-journal/how-to-choose-the-perfect-kurtas-for-every-body-type), [Aramya on pear shapes](https://aramya.in/blogs/everyday-ethnic-by-aramya/kurtis-for-pear-shaped-body), [NDTV Shopping on straight vs. A-line](https://www.ndtvshopping.com/fashion/straight-vs-a-line-kurtas-what-actually-flatters-your-body-type-10451404), [Saroj Jain](https://blog.sarojjain.com/posts/choose-style-ethnic-wear-body-type-guide/) | Plenty of rules of thumb | **They contradict each other.** For example, A-line is "ideal" for apple shapes in one guide and "too much volume" in another. Written to sell. |

**Recommendation: build our own taxonomy, and treat it as a product.**
1. **Faceted garment ontology, v0.1.**
   - Women: kurta/kurti silhouettes (straight, A-line, anarkali, angrakha, kalidar, kaftan, high-low, asymmetric, flared, shirt-style); lengths (short, hip, knee, mid-calf, ankle); necklines (round, V, sweetheart, boat, square, mandarin, keyhole, high); sleeves; slits.
   - Women's bottoms: churidar, salwar, Patiala, palazzo, sharara, gharara, cigarette, dhoti.
   - Saree: drape style, fabric weight and fall (chiffon, georgette, organza, crepe vs. cotton, Kanjeevaram, tissue), border width, pallu treatment.
   - Saree blouse: neckline, sleeve length, back design (deep U, keyhole, dori/tie-up, potli buttons, sheer yoke), length (cropped, regular, longline), and padding/cut.
   - Lehenga: A-line, mermaid, flared, panelled.
   - Men: kurta (straight, pathani, short, angrakha), Nehru jacket, bandhgala, sherwani lengths, bottoms.
2. **Rules as triples:** (profile attribute) × (garment attribute value) → {recommend, neutral, avoid} + one-line rationale + confidence + author.
3. **Authoring:** pay 3–5 certified Indian consultants to write and cross-review the rules. Measure inter-rater agreement, and ship only rules with strong agreement. Show the "neutral" rules too, so users see there is room for choice.
4. **Version and learn:** the rate at which stylists override each rule is our ground-truth signal for improving the taxonomy.
5. **Product tagging:** a vision-language model maps every affiliate product into the same ontology, with human QA on a sample.

---

## 6. Scope

### v1 MVP: stylist-first, mobile web, about 10–12 weeks after discovery

**Promise:** photo in → understand face, colouring and body → know what to look for → see some products.

**In scope**
- Stylist account, client records, and client-consent capture (DPDP notice; English first, Hindi next).
- Guided capture:
  - Selfie in daylight with A4 paper in frame, hair off the face, no filters.
  - Front and side photos in fitted clothing (optional).
  - Height and tape measurements (guided video).
  - Short undertone quiz.
- **Face:** ratios, top-2 shapes with confidence, and rules for earrings, glasses, haircuts and necklines, including saree blouse necklines.
- **Colour:** skin depth on the Monk scale, an undertone hypothesis, contrast level, a suggested season (12-season), a digital drape preview, and recommended clothing colours and metals. **The stylist must confirm or override before the client sees anything.**
- **Body:** shape from measurements (female 5 types; male 4–5), plus proportions from photos where provided.
- **"What to look for"** in Western wear (tops, jeans cuts, trousers, dresses) and Indian wear for women (kurta/kurti, bottoms, saree drape and blouse cuts) and men (kurta, Nehru jacket).
- **Context:** occupation/occasion presets (office/corporate, teacher, doctor/clinician, wedding guest, festive, casual) plus free text, climate, and budget band.
- **Products:** 6–12 picks per category from affiliate sources (Amazon Creators API; Myntra, Ajio and Nykaa Fashion via a network). Each pick shows why it matches. If nothing matches, show a search phrase instead.
- **Branded report:** web link plus PDF, carrying the stylist's logo and edits.
- **Retention:** photos auto-deleted at 30 days by default. Derived measurements are kept. No face embeddings are stored.

**Out of scope for v1** (each with a reason)
- Celebrity anything: legal risk, and it isn't core to the promise.
- Scraping: illegal under the platforms' terms and incompatible with affiliate revenue.
- Virtual try-on and hair simulation: cost, and they don't prove the core value.
- Foundation shade matching: hard, and a separate category.
- Body shape from a single clothed photo: not reliable (section 4).
- Lehenga and sherwani deep rules: the taxonomy is too thin yet.
- Wardrobe digitisation and audit tooling: the biggest v2 opportunity, but heavy.
- Billing and CRM: commoditised.
- Native apps.
- Under-18 users: DPDP parental consent.
- Open consumer self-serve: accuracy risk without a human in the loop.

### v2 (months 4–9)
- Consumer "lite" report: auto-generated, with softer claims and confidence shown. Funnel option: "Have a certified stylist review this for ₹X."
- Wardrobe audit mode: photograph garments, auto-tag them into the ontology, generate the gap list, generate outfits.
- Lookbook builder with drag-and-drop products and the stylist's own affiliate IDs.
- WhatsApp follow-up assistant: the client sends a photo of a garment and gets "suits your profile?" against her approved profile, with the stylist in copy.
- Lehenga, sherwani and bridal modules. Hindi plus one regional language (Tamil or Marathi).
- Editorial celebrity style references (text-only, after legal sign-off).
- Corporate workshop mode: batch reports for teams.

### v3 (months 10–18)
- Stylist marketplace: consumers book verified stylists, and we take a booking fee.
- Brand and boutique partnerships: local boutique and tailor catalogues, plus a "send this blouse spec to my tailor" output (measurements plus a design sheet). This is very India-specific and defensible.
- Makeup shade matching with a calibrated capture.
- Seasonal wardrobe refresh subscriptions.
- An API for retailers who want profile-matched filters.

---

## 7. Business model

### Stylist tool
All prices are hypotheses to test in discovery.

| Option | Shape | Notes |
|---|---|---|
| SaaS seats | Solo ₹1,499/month (15 client reports); Studio ₹3,999/month (50 reports, 3 seats, white-label) | Anchors well against a ₹10,000+ session fee. Recommended as the core model. |
| Per-client report | ₹299–499 per report, pay as you go | Lowers the barrier for part-time consultants. Good for trial and conversion. |
| White-labelled reports | Included in Studio. Custom domain as an add-on | Stylists are selling their brand, so this matters. |
| Affiliate revenue share | Stylist uses her own Cuelinks/EarnKaro/Nykaa IDs, or ours with a 50–70% share passed to her | Commission ceilings are modest: Flipkart up to about 12% by category ([EarnKaro](https://earnkaro.com/blog/earn-money-by-becoming-a-flipkart-affiliate)), Nykaa 8%, and networks take a cut. Cookie windows are short (Flipkart via networks has been cited at 30 minutes). Treat this as a retention perk, not the primary revenue line. |
| Training partnerships | Bundle seats with LII, IICI or Pearl Academy certification cohorts | A distribution channel into new consultants. |

### Consumer
- Freemium: face and colour basics are free. A full report (body plus Indian wear plus occasion) is a one-time ₹199–399 payment.
- Affiliate revenue on product clicks. This is the main consumer monetisation, but low per user.
- Stylist review upsell (₹999–1,999, split with the stylist). This bridges the two businesses.

---

## 8. v1 success metrics and top 5 risks

### Success metrics (first 90 days after a closed beta with 30–50 stylists)

| Goal | Metric | Target (hypothesis) |
|---|---|---|
| Saves stylist time | Median time to produce a client report vs. the stylist's self-reported baseline (measured in discovery) | 50% reduction |
| Analysis trusted | Stylist override rate: face shape / colour season / body shape | Under 30% / under 40% / under 15% |
| Habit | Reports per active stylist per month | 6 or more |
| Retention | Paid stylists active in month 3 | 60% or more |
| Clients act on it | Report opened by the client; product click-through | 80% opened; 25% CTR |
| Monetisation | Beta-to-paid conversion | 30% or more |
| **Guardrail: fairness** | Override-rate gap between Monk bands 1–4, 5–7 and 8–10 | Under 10 percentage points |
| **Guardrail: trust** | Complaints about body or skin language; deletion requests honoured within SLA | Near zero; 100% |

### Top 5 risks

1. **False confidence in shaky analysis** (undertone, face shape). *Mitigation:* show confidence and the measured ratios, make stylist confirmation mandatory in v1, use calibrated capture (paper reference, daylight prompts, filter detection), and present the season as a "starting point." Track override rates per feature, and kill or downgrade any feature that stays above threshold.

2. **Bias across Indian skin tones, and colourism.** Phone pipelines underexpose darker skin ([Imatest](https://www.imatest.com/?p=67689)), and seasonal systems have historically boxed deeper skin into one or two seasons. *Mitigation:*
   - Build a consented Indian evaluation set balanced across all 10 Monk bands, regions and genders, and report accuracy per band before launch.
   - Never use the words "fair," "dusky" or "brightening."
   - Hard-block skin-lightening products from recommendations.
   - Have palettes for deep skin designed by consultants who specialise in it.

3. **Body-image harm.** *Mitigation:*
   - Use neutral, proportion-based language ("balance," "highlight," "elongate"), never "flaws," "hide" or "slimming."
   - Don't show weight or BMI.
   - Body analysis is opt-in, with a "skip body" path.
   - Adults only.
   - Review all copy with a psychologist or body-image advisor.
   - Offer every type several "recommend" options so no shape gets a list of don'ts.

4. **Photo privacy and DPDP non-compliance.** *Mitigation:*
   - Explicit, purpose-specific consent; the client consents even in stylist mode.
   - Auto-delete photos at 30 days by default.
   - Extract landmarks on-device where possible; never store face embeddings.
   - Encrypt at rest; host in India.
   - Data processing agreement with stylists.
   - Breach-response runbook.
   - 18+ gate.
   - Design to the full DPDP Rules now, not their mid-2027 deadline ([PIB](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf)).

5. **Dependency on catalogues and affiliates, and legal exposure around celebrities.** Amazon's API is mid-migration, Flipkart's direct programme is intermittent, and networks provide links without attributes. *Mitigation:*
   - Never scrape.
   - Run multiple sources through an abstraction layer.
   - Our own attribute tagging is the moat.
   - "What to look for" phrases mean the product never dead-ends when a feed breaks.
   - Celebrity features stay out until counsel clears an editorial-only design.

**Watch-list risk: stylists see us as a replacement.** *Mitigation:* position the product as "your analyst and report-writer," keep their brand on every output, and let the v2 consumer product route users to stylists rather than past them. Competitors are coming: Stylz (a March 2026 press release claims face, skin and body scans) and [StyleMatch](https://www.producthunt.com/p/stylematch-2), which does skin-tone matching across Indian marketplaces. Our differentiator has to be the stylist workflow plus the Indian-wear taxonomy, not the AI analysis itself.

---

## Recommended next step (owner: PM; next 3 weeks)
- Run 10 interviews with stylists across Bengaluru, Mumbai, Delhi and one tier-2 city, measuring actual hours per report and per shopping brief.
- Run 8 consumer interviews.
- Do a 2-week technical spike: undertone and face shape on 200 consented Indian faces across Monk bands, compared against judgements from 3 consultants.

Decision gate: go to build if stylists report 3 or more hours of post-session work per client, and the spike shows stylist-agreement of 70% or more on skin depth and face shape (top 2). I'm at about 65% confidence that the stylist-first wedge is right. The open question is whether Indian consultants will pay monthly or prefer per-report pricing, and the interviews will settle that.

---

### Sources
- DPDP: [PIB DPDP Rules 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf), [Chambers](https://chambers.com/articles/s-r-data-india-s-digital-personal-data-protection-regime-takes-effect), [Latham DPDP vs GDPR](https://lw.com/en/insights/2023/12/Indias-Digital-Personal-Data-Protection-Act-2023-vs-the-GDPR-A-Comparison), [LiveLaw on children and penalties](https://www.livelaw.in/amp/top-stories/digital-personal-data-protection-rules-2025-notified-309928)
- Personality rights: [Bar & Bench, Anil Kapoor](https://www.barandbench.com/news/delhi-high-court-order-to-prevent-misuse-image-voice-dialogue-anil-kapoor-misuse-ai), [Bar & Bench, Aishwarya Rai](https://www.barandbench.com/news/litigation/delhi-high-court-grants-relief-to-aishwarya-rai-says-breach-of-personality-rights-undermines-celebritys-dignity), [LiveLaw, Abhishek Bachchan](https://www.livelaw.in/amp/high-court/delhi-high-court/delhi-high-court-protects-actor-abhishek-bachchans-personality-rights-303629)
- Affiliate and catalogue: [Amazon Creators API deprecation notice](https://affiliate-program.amazon.com/creatorsapi/docs/en-us/paapiv5-deprecation), [Flipkart Affiliate API](https://affiliate.flipkart.com/api-docs/af_overview.html), [Cuelinks Flipkart](https://www.cuelinks.com/campaigns/flipkart-affiliate-program), [EarnKaro](https://earnkaro.com/blog/earn-money-by-becoming-a-flipkart-affiliate), [Nykaa Affiliate](https://affiliate.nykaa.com/commission.html), [LawRato on scraping](https://lawrato.com/indian-kanoon/civil-law/is-web-scraping-legal-in-india-what-a-business-can-and-cannot-collect-3192)
- Computer vision accuracy: [Face shape, Inception v3](https://arxiv.org/pdf/1911.07916), [HF FaceShape](https://huggingface.co/fatyidha/FaceShape), [Imatest on skin tones](https://www.imatest.com/?p=67689), [Monk scale / Real Tone](https://store.google.com/intl/en/ideas/articles/inclusive-photography-real-tone/), [PMC skin tone measurement review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10247498), [3DLOOK](https://3dlook.ai/?p=44386), [Cambridge anthropometrics](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/49AFA085C23914A64D2B89CBBD8C8BD8/S0007114523000090a.pdf/evaluation-of-automated-anthropometrics-produced-by-smartphone-based-machine-learning-a-comparison-with-traditional-anthropometric-assessments.pdf), [PMC systematic review](https://pmc.ncbi.nlm.nih.gov/articles/PMC11480043/)
- Indian wear knowledge: [IndoFashion](https://indofashion.github.io), [IndoFashion docs](https://indofashion.readthedocs.io/en/latest/tutorials/info.html), [Fashion Product Images (HF mirror)](https://huggingface.co/datasets/ashraq/fashion-product-images-small), [Rta Kapur Chishti](https://en.wikipedia.org/wiki/Rta_Kapur_Chishti), [Deccan Herald on 108 drapes](https://www.deccanherald.com/features/ways-sari-2178227), [Lakshita](https://lakshita.com/blogs/the-lk-journal/how-to-choose-the-perfect-kurtas-for-every-body-type), [Aramya](https://aramya.in/blogs/everyday-ethnic-by-aramya/kurtis-for-pear-shaped-body), [NDTV Shopping](https://www.ndtvshopping.com/fashion/straight-vs-a-line-kurtas-what-actually-flatters-your-body-type-10451404)
- Market and workflow: [Happiffie Bengaluru](https://www.happiffie.com/bengaluru/fashion-stylist-clothing-accessories), [Happiffie Chennai](https://www.happiffie.com/chennai/personal-styling-wardrobe-management), [Image Consulting Institute](https://www.imageconsultinginstitute.com/image-consultants/mumbai/), [LII India courses](https://londonimageinstitute.com/?p=10534), [IICI colour course](https://www.theceo.in/press-release/iici-hosts-indias-first-aici-ceu-approved-offline-colour-analysis-course), [Careers360 / Upskillist](https://www.careers360.com/courses-certifications/upskillist-image-consultancy-training-course), [Wardrobe audit workflow](https://app.studyraid.com/en/read/83923/3898978/wardrobe-audit-workflows), [ClickUp stylist intake](https://clickup.com/p/small-business/how-to-get-clients-for-personal-stylist), [Practitioner on AI colour analysis](https://donnacameron.squarespace.com/blog/2023/ai-vs-personal-style-consultants), [CBC on inclusive colour analysis](https://www.cbc.ca/radio/personal-colour-analysis-is-making-a-comeback-and-it-s-getting-more-inclusive-1.6825655)
- Competitors: [Style DNA](https://apps.apple.com/us/app/-/id1358319821), [Microsoft on Myntra AI](https://news.microsoft.com/source/asia/features/indias-myntra-innovates-with-generative-ai-to-help-shoppers-put-the-right-look-together/), [StyleMatch](https://www.producthunt.com/p/stylematch-2)

**How sure each part is:**
- Stylist prices come from third-party listing estimates, not rate cards.
- The workflow pain ratings are my hypotheses; I found no published time data.
- Affiliate commission figures vary by source and should be checked on each programme's portal.
- Amazon's PA-API retirement date is given variously as Jan, Apr or May 2026, so check Associates Central.
- I could not open Myntra's own terms of use. The scraping conclusion rests on general Indian legal commentary.
- Stylz is cited from a press-release summary I did not verify.
- None of this is legal advice. The DPDP and personality-rights positions need sign-off from Indian counsel before launch.
