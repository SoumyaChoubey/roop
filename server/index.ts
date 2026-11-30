// Roop API server. Photos never reach this server: it only receives the derived profile JSON.
import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import { loadProducts, matchProducts, type MatchRequest } from './products.ts';
import { getBoard, rankByPalette } from './ideas.ts';

const app = express();
app.set('trust proxy', 1); // behind Render/Vercel proxies, so req.ip is the visitor's IP
app.use(express.json({ limit: '200kb' }));

// ---- spending guards: every paid call (Claude, Apify) runs on the owner's keys ----
/** Per-visitor rate limit for an endpoint: `max` requests per `windowMin` minutes. */
function rateLimit(max: number, windowMin: number) {
  const hits = new Map<string, number[]>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const now = Date.now(), key = req.ip ?? 'unknown';
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMin * 60_000);
    if (recent.length >= max) { res.status(429).json({ error: 'Too many requests. Try again in a little while.' }); return; }
    recent.push(now);
    hits.set(key, recent);
    next();
  };
}
const WRITEUP_DAILY_LIMIT = Number(process.env.WRITEUP_DAILY_LIMIT ?? 100); // ≈ $3/day worst case
let writeUpDay = new Date().toDateString(), writeUpsToday = 0;

const hasKey = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
const client = hasKey ? new Anthropic() : null;

app.get('/api/status', (_req, res) => {
  res.json({ writeUp: hasKey, products: loadProducts().length });
});

const WRITE_UP_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['headline', 'intro', 'highlights', 'outfits', 'shopping_list'],
  properties: {
    headline: { type: 'string', description: 'One warm line, at most 12 words, naming their best feature or look.' },
    intro: { type: 'string', description: '2-3 sentences explaining what makes their look work, in plain words.' },
    highlights: {
      type: 'array',
      description: '3-4 key pieces of advice, most important first.',
      items: { type: 'object', additionalProperties: false, required: ['title', 'detail'], properties: { title: { type: 'string' }, detail: { type: 'string' } } },
    },
    outfits: {
      type: 'array',
      description: '3 complete outfit ideas for the occasions they named, mixing Indian and Western wear as they prefer.',
      items: { type: 'object', additionalProperties: false, required: ['occasion', 'outfit'], properties: { occasion: { type: 'string' }, outfit: { type: 'string' } } },
    },
    shopping_list: {
      type: 'array',
      description: '4-6 exact search phrases they can paste into Myntra or Ajio, e.g. "teal A-line kurta V-neck calf length".',
      items: { type: 'string' },
    },
  },
} as const;

const SYSTEM = `You are an experienced Indian personal stylist and image consultant writing a short, warm note for a client.
You receive their analysed profile (face shape, colouring, body shape, context) and the rule-based advice our system picked.
Write as a stylist would speak to a client in India: kind, specific and practical.

Rules:
- Treat the measured profile and the rule picks as the source of truth. Do not contradict them or invent new measurements.
- Use proportion language: "balance", "highlight", "elongate", "draw the eye". Never "flaws", "hide", "slimming", "fix" or comments on weight.
- Never use colourist language ("fair", "dusky", "brightening", "lighter skin"). Describe colouring by depth and undertone only.
- Respect their wear preference (Indian, Western or both), their work and occasions, climate and budget.
- Name Indian garments correctly (kurta, kurti, anarkali, angrakha, churidar, palazzo, sharara, saree blouse, Nehru jacket, bandhgala).
- If a confidence is "low", say gently that it's a starting point a stylist can confirm.
- Keep it short. Each highlight detail is 1-2 sentences.`;

app.post('/api/write-up', rateLimit(6, 60), async (req, res) => {
  if (!client) {
    res.status(503).json({ error: 'No ANTHROPIC_API_KEY set on the server. The rule-based advice still works.' });
    return;
  }
  if (new Date().toDateString() !== writeUpDay) { writeUpDay = new Date().toDateString(); writeUpsToday = 0; }
  if (++writeUpsToday > WRITEUP_DAILY_LIMIT) {
    res.status(429).json({ error: 'Daily stylist-note limit reached' });
    return;
  }
  try {
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema: WRITE_UP_SCHEMA } },
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: `Client profile and rule picks (JSON):\n${JSON.stringify(req.body)}` }],
    });
    if (response.stop_reason === 'refusal') {
      res.status(422).json({ error: 'The write-up could not be generated for this profile.' });
      return;
    }
    const text = response.content.find((b) => b.type === 'text');
    if (!text || text.type !== 'text') {
      res.status(502).json({ error: 'Empty response' });
      return;
    }
    res.json(JSON.parse(text.text));
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) res.status(401).json({ error: 'The Anthropic API key was rejected.' });
    else if (err instanceof Anthropic.RateLimitError) res.status(429).json({ error: 'Rate limited. Try again in a minute.' });
    else if (err instanceof Anthropic.APIError) res.status(502).json({ error: `Claude API error ${err.status}` });
    else res.status(500).json({ error: (err as Error).message });
  }
});

app.post('/api/products', (req, res) => {
  res.json(matchProducts(req.body as MatchRequest));
});

// Idea boards: Pinterest looks for the cuts that suit the person, in their chosen vibe.
app.post('/api/ideas', rateLimit(20, 60), async (req, res) => {
  const { boards = [], palette = [], avoid = [] } = req.body as { boards: { id: string; query: string }[]; palette: string[]; avoid?: string[] };
  const out: { id: string; query: string; pins: ReturnType<typeof rankByPalette>; source: string; error?: string }[] = [];
  const queue = boards.slice(0, 8);
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let b = queue.shift(); b; b = queue.shift()) {
      const r = await getBoard(b.query);
      out.push({ id: b.id, query: b.query, pins: rankByPalette(r.pins, palette, avoid), source: r.source, error: r.error });
    }
  }));
  res.json({ boards: boards.map((b) => out.find((o) => o.id === b.id)).filter(Boolean) });
});

// Production: serve the built app.
const dist = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => console.log(`Roop API on http://localhost:${port} (write-up: ${hasKey ? 'on' : 'off'}, products: ${loadProducts().length})`));
