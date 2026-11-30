# ML research report: selfie + full-body styling app (India first)

Research date: 30 Nov 2026. Where I couldn't confirm a licence or a number, I say so in the text. Treat every licence below as something to re-check with counsel before launch.

## 0. Summary of v1 picks

| Task | v1 pick | Where it runs | Licence for commercial use |
|---|---|---|---|
| Face landmarks | MediaPipe Face Landmarker (478 pts incl. iris, plus a head-pose matrix) | Browser (WASM/WebGL) | Code is Apache-2.0; check each model card |
| Face shape | Rule-based scores from landmark ratios, top-2 shown, user can override | Browser | Yours |
| Skin, hair and face masks | MediaPipe Image Segmenter, multiclass selfie model (hair / body-skin / face-skin / clothes / accessories) | Browser | As above |
| Skin tone and undertone | Measured in CIELAB: L*, ITA and hue angle h*, mapped to the Monk scale; guided capture plus a white-paper reference; a "virtual drape" step to confirm | Browser | Monk scale is CC BY 4.0 |
| Body shape | User-entered height and measurements or sizes, cross-checked against pose and silhouette widths. Optional server step: SAM 3D Body + MHR | Browser; optional GPU server | SAM License (allows commercial use, with restrictions) + MHR is Apache-2.0 |
| Reasoning layer | Claude Sonnet 5.5 (`claude-sonnet-5-5`) over structured CV output; Haiku 5.5 for QC and catalogue tagging | Server API | API terms |
| Celebrity lookalike | No face matching. A curated list of style icons tagged with attributes, matched on those tags | Server | Your own curation |
| Fashion embeddings | Marqo-FashionSigLIP, later fine-tuned on Indian catalogue data | GPU batch for catalogue; browser or server for queries | Apache-2.0 |
| Catalogue attributes | Parse retailer fields first, then zero-shot SigLIP for coarse classes, then Haiku 5.5 via the Batch API for fine attributes, then distil into small attribute heads | Offline batch | Yours |
| Matching | Rules engine, then hybrid retrieval (metadata filters + vectors), then a scoring formula, then an optional LLM rerank with explanations | Server | Yours |

---

## 1. Face detection, landmarks and face-shape classification

**Candidates**
- **MediaPipe Face Landmarker** ([guide](https://ai.google.dev/mediapipe/solutions/vision/face_landmarker), [web guide](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/web_js)). It outputs 478 3D landmarks, including 10 iris points, 52 blendshapes and a facial transformation matrix that gives yaw, pitch and roll. It runs in the browser through `@mediapipe/tasks-vision` in tens of milliseconds.
  - Licence: the framework is Apache-2.0. A search didn't surface a licence statement on the model card itself, so check it.
  - **My pick.**
- **InsightFace** (SCRFD detector, 2D-106 and 3D-68 landmarks, ArcFace). The code is MIT, but the [model zoo](https://github.com/deepinsight/insightface/blob/master/model_zoo/README.md) says all models are "non-commercial research purposes only". Commercial packs (buffalo_l, antelopev2) need a [paid licence](https://www.insightface.ai/en/solutions/face-recognition-licensing). Don't ship it without that.
- **dlib 68-point.** It's old, CPU-only and weaker on profile and low-light faces. As far as I remember, the bundled `shape_predictor_68` was trained on iBUG 300-W, whose terms exclude commercial use. I haven't re-verified that, so treat it as a risk.

**Face shape: rules versus a trained classifier**
- **Public data is weak.**
  - The well-known Kaggle face-shape set has 5 classes (heart, oblong, oval, round, square), about 5k images, mostly Western female celebrities, scraped. Its licence is unclear and its labels are noisy.
  - Models trained on it report about 85% on its own split ([HF example](https://huggingface.co/metadome/face_shape_classification)). IdentiFace ([arXiv 2401.01227](https://arxiv.org/abs/2401.01227)) reports 88% for 5 classes and 94% for 3 classes, but calls comparisons against fashion websites "very subjective".
  - An earlier Inception v3 paper is [arXiv 1911.07916](https://arxiv.org/abs/1911.07916).
  - The ceiling is how much humans agree, not the model. Stylists often disagree on oval versus oblong and heart versus oval.
- **Recommendation: deterministic rules.**
  - Compute the face's length-to-width ratio, plus forehead, cheekbone and jaw widths. Add jaw angle, chin taper and the ratio of jaw width to cheekbone width.
  - Normalise for head pose using the transformation matrix. Turn the measurements into soft scores per class.
  - Show the top 2 classes and let the user pick. The styling advice for adjacent shapes overlaps heavily, so a top-2 answer costs little.
  - Only train a classifier later, on your own consented data labelled by stylists.

**Failure modes to build gates for**
1. **Hairline.** MediaPipe has no hairline point; landmark 10 sits on the upper forehead, and fringes or hijabs hide the hairline. Use the hair mask to estimate it, or lower confidence for "forehead" classes.
2. **Selfie perspective.** Shooting at arm's length (about 30 cm) makes the central face look bigger and the jaw narrower. Ask users to hold the phone further away, or to use the rear camera on a timer.
3. **Head pose.** Reject photos with yaw or roll above about 8–10°.
4. **Beards** hide the jawline. Detect this, then lower confidence on jaw-based classes.
5. **Glasses** shift brow points slightly.

---

## 2. Skin tone, undertone and seasonal palette

**Scales**
- **Monk Skin Tone (MST)**, 10 levels, CC BY 4.0 ([skintone.google](https://skintone.google)). It is better than Fitzpatrick for darker skin, and Fitzpatrick is a dermatology scale for UV response, not appearance.
- **MST-E** ([arXiv 2305.09073](https://arxiv.org/abs/2305.09073)) is an evaluation set, but its TONL images may only be used for research or to train annotators, not to train models ([Google blog](https://research.google/blog/consensus-and-subjectivity-of-skin-tone-annotation-for-ml-fairness/)).
- **ITA** = atan((L*−50)/b*)·180/π. It is easy to compute but fragile. A 2025 preprint ([arXiv 2512.21988](https://arxiv.org/abs/2512.21988)) found ITA agreed poorly across devices (ICC ≈ 0.40–0.46, against 0.77 for a melanin index). It also found errors in b* hit dark skin hardest: about 1.7° per unit for light skin versus more than 4.5° per unit for Fitzpatrick type VI. This bias directly affects South Asian users.
- **Hue angle h*** = atan2(b*, a*), from Sony's "Beyond Skin Tone" ([ICCV 2023, arXiv 2309.05148](https://arxiv.org/abs/2309.05148)). It separates tone (L*) from a red-to-yellow hue axis. The supplement reports hue stays stable under relighting while L* shifts by up to about 6 points. **This is the best published basis for undertone.** Yellow-leaning hue means warm or olive; red-leaning means cool or pink.

**Pipeline (deterministic, in the browser)**
1. **Guided capture.** Indirect daylight facing a window, no makeup or filters, flash off, beauty mode off. Hold a plain white A4 sheet beside the face in one frame.
2. **Quality gates.** Check exposure (share of clipped pixels), colour cast (white-reference chromaticity), and the face's size in the frame.
3. **White balance.** Use von Kries / diagonal scaling from the white-paper patch.
   - Fallback when there's no reference: gray-world on non-skin background pixels, with confidence lowered. Plain gray-world fails because skin fills the frame.
   - Printed colour cards are unreliable because printers vary. A real X-Rite card is fine for internal ground-truth collection, not for consumers.
4. **Skin mask.** Take MediaPipe's face-skin class, then remove the eyes, brows and lips using landmark polygons. Drop pixels outside the 10th–90th percentile of L* to remove highlights and shadows. Sample the cheeks and forehead separately.
5. **Colour conversion.** sRGB → linear → XYZ (D65) → CIELAB. Report the median L*, a*, b*, ITA and h*. Map to the nearest MST orb in Lab using ΔE2000.
6. **Hair and eyes.** Get hair L* and chroma from the hair mask, and iris colour from iris landmarks 468–477. This gives you the "contrast" axis.

**Seasonal analysis**
- Little academic work exists. Relevant pieces:
  - "Colors Matter" ([arXiv 2505.14931](https://arxiv.org/abs/2505.14931)) classifies skin, hair, iris and vein-based undertone in Lab.
  - Deep Armocromia (Stacchio et al., an ECCV-workshop poster with a seasonal dataset, [poster](https://lorenzo-stacchio.github.io/Deep-Armocromia/static/pdfs/POSTER_ECCV_Armocromia.pdf)). I couldn't confirm its licence or an arXiv version.
  - A Leiden thesis on explainable seasonal classification ([PDF](https://theses.liacs.nl/pdf/2025-2026-DinhNNatascha.pdf)).
- No reliable open benchmark exists.
- **Recommendation:** model three continuous axes and derive the season from them, rather than classifying seasons directly:
  - value (depth): L*
  - temperature: h*, plus optional quiz answers (veins, gold versus silver)
  - chroma/contrast: skin chroma and the L* difference between hair and skin
- **India-specific caveat:** Western 12-season systems put most Indian users into "deep/warm autumn" or "deep winter". That makes the output feel generic. Build an India-tuned palette grid (depth × undertone × contrast, around 12–18 cells) with stylists, and treat the season name as an optional label.
- **Virtual drape.** Show the user's face crop on the device next to 2–3 candidate palettes and let them choose. Human analysts drape fabric for the same reason: the final call is perceptual. It also fixes many errors that come from lighting.

**Bias**
- Skin-tone bias in VLMs is documented. The GRAS benchmark ([arXiv 2508.18989](https://arxiv.org/abs/2508.18989)) and an EACL 2026 student paper on MST classification ([ACL](https://aclanthology.org/2026.eacl-srw.69)) both find it.
- So never let the VLM be the source of truth for skin tone.
- Test accuracy per MST bucket, weighting MST 4–9 heavily, and under each lighting condition.

---

## 3. Body shape from a photo

**Options**
- **2D pose.**
  - MediaPipe Pose Landmarker has 33 keypoints, runs in the browser, Apache-2.0.
  - RTMPose via [rtmlib](https://github.com/Tau-J/rtmlib) uses COCO-17 or Halpe-26 keypoints, Apache-2.0, and runs in the browser through ONNX Runtime Web ([arXiv 2303.07399](https://arxiv.org/abs/2303.07399)).
  - Keypoints are joint centres. The hip keypoints sit at the hip joints, which are much narrower than visible hip width. Use them to set measurement heights, not widths.
- **Parsing and segmentation.**
  - SCHP ([arXiv 1910.09777](https://arxiv.org/abs/1910.09777)): mirrors say MIT, but the LIP/ATR weights carry dataset terms I couldn't confirm. Some forks label them CC BY-NC-SA, so treat them as risky.
  - Sapiens v1 ([arXiv 2408.12569](https://arxiv.org/abs/2408.12569)) is CC BY-NC 4.0, so no commercial use.
  - Sapiens2 (Apr 2026, [arXiv 2604.21681](https://arxiv.org/abs/2604.21681)) ships under a custom "Sapiens2 License" that I couldn't read. Its 0.4B–5B models are server-only.
  - MediaPipe's multiclass and selfie segmenters are good enough for silhouette widths in the browser.
- **3D mesh recovery.**
  - The SMPL / SMPL-X model files are academic-only. Commercial use needs a [Meshcapade licence](https://meshcapade.com/assets/body-models) (from about €2k a year at the Micro tier). So HMR 2.0 / 4DHumans, CameraHMR and BEDLAM-trained regressors carry SMPL encumbrance even when their code is MIT. BEDLAM has its own [licence](https://bedlam.is.tue.mpg.de/license.html).
  - **SAM 3D Body** (Meta, [arXiv 2602.15989](https://arxiv.org/abs/2602.15989), CVPR 2026, [repo](https://github.com/facebookresearch/sam-3d-body)) outputs the **Momentum Human Rig (MHR)**, which is **Apache-2.0**. Its checkpoints are under the SAM License: a royalty-free grant with no commercial carve-out, but it bans military, ITAR and similar uses, and you must pass the licence on when you redistribute. **This is the cleanest commercially usable 3D option today.** It needs a GPU server (631M–840M parameters).
  - NAVER's **Anny** body model ([arXiv 2511.03589](https://arxiv.org/abs/2511.03589)) is Apache-2.0, but its SMPL-X-compatible topology is non-commercial. It's useful if you ever fit meshes yourself.
- **Measurements.** Amazon's **BodyM** ([registry](https://registry.opendata.aws/bodym/), [arXiv 2210.05667](https://arxiv.org/abs/2210.05667), 3DV 2022) has 2,505 subjects with front and side silhouettes, height, weight and 14 measurements. It is labelled CC BY-NC 4.0, though the link points to CC BY, so assume no commercial training. Its subjects wore tight clothing, and its silhouettes come from controlled capture.

**How reliable is a single clothed photo?** Poorly, for the measurements that matter.
- Shoulder width relative to height is fairly robust.
- Waist and bust under a kurta, anarkali, saree pallu or oversized shirt are close to guesswork.
- Mesh regressors fall back on a prior, the average body, when clothing hides the shape.
- Metric scale needs a known height ([arXiv 2601.01639](https://arxiv.org/abs/2601.01639) makes the same point). Height-normalised partial-view methods still err by about 2 inches ([arXiv 2404.09301](https://arxiv.org/abs/2404.09301)).
- I found no benchmark of VLMs estimating body measurements from clothed photos. Assume they are worse than the CV methods and inconsistent between calls.

**v1 approach**
1. **Ask for numbers.** Height (required), plus usual top and bottom sizes or tape measurements for bust, waist, hip and shoulder. Many Indian users know their blouse measurements from tailors, so ask for those.
2. **Photo cross-check.** Fitted clothing, front view, phone at waist height 2–3 m away. In the browser, combine pose and silhouette to measure widths at shoulder, bust, waist and high-hip/hip heights. Scale by height. Flag big disagreements with the user's numbers, and flag loose clothing: the clothes mask much wider than the expected body.
3. **Classify with FFIT-style thresholds** (Simmons, Istook & Devarajan 2004; see the [NCSU validation](https://repository.lib.ncsu.edu/items/35fb969e-9394-4307-8799-e42f957e76b8)). These are starting heuristics for stylists to tune, not validated cut-offs:
   - **hourglass:** bust ≈ hip (within ~5%) and waist ≤ 0.75 × bust
   - **pear:** hip > bust by more than 5%
   - **inverted triangle:** shoulder or bust > hip by more than 5%
   - **apple:** waist ≥ 0.9 × bust or waist ≥ hip
   - **rectangle:** otherwise
   - Add men's categories: trapezoid, triangle, inverted triangle, oval, rectangle.
4. **Optional, opt-in GPU step.** Run SAM 3D Body for users who upload a fitted-clothing photo. Use the MHR shape only as a third signal.

**Ethics.** Keep the language neutral: "balanced proportions", not "problem areas". Don't estimate weight. Let users skip the body step entirely.

---

## 4. VLMs as the reasoning layer

**Reading photos directly with a VLM, alone:**
- **Strengths:** it reads overall style, hair texture and length, beards and glasses, and how fitted the clothing is. It writes natural, context-aware advice.
- **Weaknesses:** colour judgement shifts with the photo's white balance, as it does for people. Numeric ratios are unreliable, and repeated calls give different answers. Skin-tone bias is documented (above). Body comments come back hedged.
- **Limits on lookalikes:** Claude won't identify real people from their faces. Anthropic's [Usage Policy](https://www.anthropic.com/legal/aup) also restricts facial recognition, so "which celebrity do I look like" can't sit on the VLM.

**Hybrid (recommended)**

These parts must be deterministic, versioned and testable:
- image quality gates
- landmarks, ratios and face-shape scores
- Lab measurements, Monk bucket and the palette axes
- body measurements and the body-shape class
- the rules that map a profile to attributes
- catalogue filters, colour ΔE and scoring

The VLM handles:
1. **QC calls** (Haiku 5.5): "Is the forehead covered? Is there a coloured light cast? Is the clothing loose? Is this a real photo of one adult?" Each answer is a boolean with a confidence score that feeds the gates.
2. **Explanations and advice** (Sonnet 5.5). Input is the structured profile JSON plus occasion, region, budget and modesty preferences. Output is advice JSON (haircuts, earrings, frames, necklines, colours, silhouettes, Indian-wear specifics) in a strict schema. Instruct it not to contradict the measured attributes.
3. **Query generation** for retrieval, and **reranking** the top roughly 30 products with one-line reasons.
4. **Catalogue tagging** offline (section 6).

**Models and API notes**
- Prices: Sonnet 5.5 $2 / $10 per million input/output tokens, Haiku 5.5 $0.10 / $0.50, Opus 5.5 $4 / $20.
- Use Opus 5.5 offline: drafting and reviewing the rule tables with stylists, building evals, judging answers.
- Forced `tool_choice` isn't supported on the 5.5 models. Use structured outputs (`output_config.format`).
- Opus 5.5's effort setting defaults to `medium`. Set `low` for latency-sensitive calls.
- Image tokens are about ⌈w/28⌉ × ⌈h/28⌉, with a long edge of 1568 px (about 1.5k tokens) at standard resolution ([vision docs](https://platform.claude.com/docs/en/build-with-claude/vision)).

**Gemini and GPT**
- Both are viable. Gemini Flash-class models are very cheap for images: Vertex lists 258 tokens per image and about $0.50 per million input tokens for 3 Flash. Pricing pages disagree and newer 3.x Flash models exist, so this is **unverified** ([pricing](https://ai.google.dev/gemini-api/docs/pricing)).
- OpenAI's GPT-5 mini ($0.25/M input) is marked deprecated, and GPT-5.4 mini is listed at $0.75/M ([pricing](https://developers.openai.com/api/docs/pricing)).
- Hide providers behind one interface. Then choose using your own eval set (about 300 consenting users labelled by stylists), not leaderboards.

---

## 5. Celebrity lookalike

**Face-embedding route (ArcFace / InsightFace, FaceNet) and its data problems**
- **MS-Celeb-1M**: Microsoft withdrew it in 2019 ([exposing.ai](https://exposing.ai/msceleb/)).
- **VGGFace2**: retracted after the Harvey/Laplace investigation, as cited in NeurIPS 2021 dataset-ethics work ([arXiv 2108.02922](https://arxiv.org/abs/2108.02922)).
- **MegaFace**: taken down.
- **CelebA** and **IMDB-WIKI**: non-commercial research only.
- Copies and derivatives still circulate. Using them doesn't make the use legitimate.
- InsightFace weights need a commercial licence.

**Other problems**
- Face matching is biometric processing under India's DPDP regime.
- Delhi High Court orders in 2025 protect celebrities' personality rights against unauthorised commercial use of their name or likeness, including AI uses (e.g. [Aishwarya Rai Bachchan, Sept 2025](https://www.barandbench.com/news/litigation/delhi-high-court-grants-relief-to-aishwarya-rai-says-breach-of-personality-rights-undermines-celebritys-dignity)). A "you look like X" feature that sells products next to X's photo is exposed to this.
- Matching on embeddings drifts toward ethnicity and skin tone, which can produce offensive results.

**Safer design: "style icons who share your…"**
- Build a curated list of about 150–300 public figures, Indian and global, across genders, MST levels, body types and heights.
- Tag each with face shape, colouring axes, body type, height band and signature styles. Stylists tag them from editorial sources; no face embeddings are involved.
- Match on tag overlap, e.g. "shares your oval face and deep-warm colouring".
- Show no celebrity photos you don't hold a licence for. Use illustrations or text with links to editorial pages.
- Never say "you look like".
- Have legal review the use of names, especially for product pages tied to an icon.

---

## 6. Fashion understanding and retrieval

**Embedding models**
- **Marqo-FashionSigLIP** ([HF](https://huggingface.co/Marqo/marqo-fashionSigLIP)):
  - Apache-2.0, ViT-B/16 SigLIP, 0.2B parameters, with Transformers.js support.
  - On Marqo's benchmark it beats FashionCLIP 2.0 on text-to-image retrieval (average recall 0.231 vs 0.163) ([repo](https://github.com/marqo-ai/marqo-FashionCLIP)).
  - Marqo claims "Marqo-FashionSigLIP 2" is about 78% better. Check its licence before adopting it.
  - **My pick.**
- **FashionCLIP 2.0** ([HF](https://huggingface.co/patrickjohncyh/fashion-clip)): MIT, trained on about 800k Farfetch products on white backgrounds. It is weak on Indian ethnic wear and on photos with models.
- **Plan:** fine-tune FashionSigLIP contrastively on title–image pairs from Indian catalogues (100k–500k pairs) after v1. Measure on an Indian retrieval test set first.

**Datasets (use them for the attribute vocabulary, evals and prototypes; check terms before training anything you ship)**
- **Fashionpedia**: annotations under CC BY 4.0 ([HF mirror](https://huggingface.co/datasets/detection-datasets/fashionpedia)). Its ontology has 294 attributes covering neckline, silhouette, sleeve, length and opening type, which makes it the best basis for your attribute vocabulary. Its images carry their own licences.
- **DeepFashion / DeepFashion2** ([repo](https://github.com/switchablenorms/DeepFashion2)): access is gated by a form. I believe both are non-commercial research only, but that is unverified for DF2.
- **iMaterialist** (Kaggle, [arXiv 1906.05750](https://arxiv.org/abs/1906.05750)): terms are competition or research use.
- **Polyvore Outfits** (Disjoint / Nondisjoint): the source for outfit compatibility. Its image URLs are dead, and I couldn't find a licence.
- **IndoFashion** ([site](https://indofashion.github.io), [arXiv 2104.02830](https://arxiv.org/abs/2104.02830)):
  - The venue is **CVPR 2021 Workshops (CVFAD)**, not ICCV.
  - 106,166 images in 15 classes (saree, kurta, lehenga, dhoti, sherwani, etc.), scraped from Google and Indian e-commerce. Access is by form, and I found no licence.
  - It has category labels only, no attributes. Use it for evaluation.
- **Meesho Visual Taxonomy** (CODS-COMAD 2024 challenge, [page](https://ikdd.acm.org/cods-comad/dec-2024/attribute-prediction.php)):
  - Attributes such as colour, pattern, sleeve length and neck for sarees, kurtis, women's tops and t-shirts, and men's t-shirts.
  - This is the closest thing to an Indian ethnic-wear attribute dataset. Assume competition-only terms.
  - One participant reports saree macro-F1 of 0.53 versus 0.89 for kurtis. Sarees are hard.
- **Kaggle "Fashion Product Images"** (Myntra-sourced, about 44k items): mirrors label it MIT, but the images are Myntra's. Use it only for prototypes.
- I found **no public Indian ethnic-wear dataset with neckline and silhouette labels.** You will build that yourself.

**Your attribute vocabulary.** Start from Fashionpedia and add Indian-wear fields:
- **Kurta:** length (short / hip / knee / calf), cut (straight / A-line / anarkali / angrakha / kaftan / peplum / flared / pathani), yoke, slit.
- **Saree blouse:** neck front and back (boat, sweetheart, U, V, high, halter, collar), sleeve (sleeveless / cap / elbow / ¾ / puff / bell), length (regular / crop / long).
- **Saree:** border width, fabric drape (stiff silk versus fluid georgette; this matters for body shape).
- **Bottoms:** salwar, churidar, palazzo, dhoti, sharara.
- **Lehenga:** flare (A-line / mermaid / circular).
- **Also:** dupatta, embellishment density.

**Tagging catalogues at scale (cheapest first)**
1. **Parse retailer fields.** Myntra, Flipkart and Ajio product pages often list "Neck: Mandarin Collar, Shape: A-Line" as structured data. It costs almost nothing and is mostly accurate. Prefer affiliate or product feeds over scraping, and get legal to check each site's terms.
2. **Zero-shot SigLIP** for category, colour family and pattern. It is cheap and fine for coarse classes, but unreliable for neckline or sleeve on photos with models.
3. **VLM labelling** with Haiku 5.5 through the Message Batches API (50% off), with a strict JSON schema that always allows "unknown".
   - Rough cost: about 1k image tokens + 1k cached prompt + 200 output tokens ≈ $0.0002–0.0003 per product, so roughly $100–250 per million products with batching.
   - Escalate low-confidence items to Sonnet 5.5 (about $0.004 each).
4. **Distil.** Train small linear or MLP attribute heads on frozen FashionSigLIP embeddings, using the VLM labels plus a human-checked gold set (about 2k items, labelled by stylists). New products then get tagged at embedding cost.
5. **Measure F1 per attribute and category.** Re-label any attribute below about 0.8.

---

## 7. Matching the user profile to products

```
Profile JSON (face_shape top-2 + scores, MST, L*/h*/contrast axes, palette id,
             body_shape + measurements, height, sizes, prefs: occasion, budget, modesty, region)
   │
   ▼
Rules engine (stylist-authored YAML, versioned, unit-tested)
   body_shape → {prefer: [A-line, wrap, empire, anarkali], avoid: [boxy, drop-waist]}
   face_shape → necklines, earring shapes, frame shapes, haircut tags
   palette    → swatch set in Lab (8–20 colours) + "avoid" set
   │  emits weighted attribute targets per category
   ▼
Candidate generation (per category, ~500)
   hard filters in SQL: gender, category, size in stock, price, occasion
   + vector search: SigLIP text embedding of LLM-written queries
     ("emerald A-line anarkali, V-neck, ¾ sleeve") ∪ attribute-match query
   │
   ▼
Scoring
   s = w1·rule_match(attributes) + w2·palette_score(min ΔE2000 of product's dominant
       Lab colours to palette) + w3·cosine(query, item) + w4·quality/popularity
   diversity via MMR (avoid 10 near-identical kurtas)
   │
   ▼
Optional LLM rerank (Sonnet 5.5) on the top ~30 with a one-line "why" per item
   │
   ▼
Log impressions, clicks, saves and returns → learning-to-rank later
```

**Notes**
- **Product dominant colour:** remove the background (or use the clothes mask on photos with models), then run k-means in Lab with k = 3. Weight clusters by area, and ignore skin-coloured clusters.
- **Keep the rules editable** without redeploying. Every recommendation should be traceable to the rule IDs that produced it, which is how you explain it and debug it.

---

## 8. v1 architecture, costs, latency and privacy

**In the browser** (Next.js plus `@mediapipe/tasks-vision` in a Web Worker)
- Face Landmarker, the multiclass Image Segmenter and Pose Landmarker. Model files are roughly 10–30 MB in total (I haven't measured), downloaded once and cached.
- Quality gates, white balance, Lab measurement, face-shape scoring, silhouette widths and the virtual-drape UI.
- The output is a profile JSON of about 2 KB. **No photo upload by default.**
- Latency: about 0.5–2 s on a mid-range Android phone after the models are cached. The first load adds the model download; it isn't measured, so test it on a 4G connection.

**On the server** (FastAPI, Postgres + pgvector, or Qdrant)
- **Advice:** Sonnet 5.5 gets the profile JSON plus a cached system prompt and rule summaries (about 5k input, 1.5k output tokens). Cost ≈ $0.025 per analysis; with only profile JSON (no photos), ≈ $0.01–0.02. Latency 3–8 s, streamed. Haiku 5.5 as a cheaper tier: about $0.001.
- **Optional VLM QC** on a downscaled face crop (opt-in): Haiku 5.5, about $0.0003.
- **Retrieval and scoring:** under about $0.0001 and 100–300 ms.
- **Optional SAM 3D Body** on serverless GPU (opt-in): compute ≈ $0.001–0.005 per image. Cold starts and idle time dominate at low volume. Adds about 5–15 s.
- **Total per analysis:** about **$0.01–0.04** on Sonnet 5.5, or under $0.005 on Haiku 5.5. End-to-end latency is about 5–12 s.

**Offline**
- Catalogue ingestion: feed parsing, image download, SigLIP embeddings (about 1M images in a few GPU-hours; rough estimate), batch VLM tagging, and training the attribute heads.

**Privacy and compliance (India)**
- The **DPDP Act 2023**, with Rules notified 13–14 Nov 2025, is phased in. Consent, notice and children's-data obligations take full effect around May 2027 ([summary](https://www.bdo.in/en-gb/news/2025/digital-personal-data-protection-rules-2025-%E2%80%94-check-provisions,-implementation-plan,-penalties)). Build to it now:
  - Explicit purpose-specific consent.
  - **Restrict to 18+.** Processing data of anyone under 18 needs verifiable parental consent.
  - Breach notification to the Data Protection Board within 72 hours.
- Process photos on the device and send only derived features.
- If a photo goes to a server (VLM QC or SAM 3D Body): get separate consent, crop and downscale, delete right after processing, and log the deletion. Check your Anthropic and Gemini retention terms; zero-data-retention needs an arrangement with the provider.
- Never infer or store ethnicity, religion or caste, even as a side effect. Don't train on user photos unless they opt in.

**Bias and quality gates before launch**
- Build an eval panel of about 300–500 consenting adults spread across MST 3–10 (weighted toward 4–9), genders, body sizes and lighting conditions.
- Collect ground truth: stylist face-shape labels from two raters (to measure their agreement), tape measurements, and a professional drape analysis.
- Report per-bucket accuracy: Monk ±1, how often undertone matches the professional, face-shape top-2 agreement, body-shape agreement.
- Set a release bar so no MST bucket is more than about 10 points worse than the best.

---

## Things I'm unsure about, to verify

- The MediaPipe model-card licences for the face, segmentation and pose models. The framework is Apache-2.0.
- The Sapiens2 licence text, and the Marqo-FashionSigLIP 2 licence.
- Licences for DeepFashion2, SCHP weights, Polyvore, IndoFashion and the Meesho challenge data.
- Gemini and OpenAI prices as of today; their pages conflict.
- Whether the "style icons" feature (names only, no photos) is safe under Indian personality-rights case law. This needs Indian IP counsel.
- The FFIT thresholds above are my simplification. Calibrate them on your own measured panel.
