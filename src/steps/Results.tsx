import { useEffect, useMemo, useState } from 'react';
import { BODY_LABEL, MEN_SHAPES, WOMEN_SHAPES, type BodyShape } from '../lib/body';
import { FACE_SHAPES, type FaceShape } from '../lib/face';
import { recommend, searchPhrase, shopLinks, type Profile } from '../lib/recommend';
import { BUDGET_RANGE } from '../rules/context';
import { FACE_LABEL } from '../rules/face';
import type { AdviceGroup, Tip } from '../rules/types';
import { Art, BodyArt, FaceArt, artFor, metalFor, type ArtTheme } from '../art';
import { FabricSwatch } from '../art/fabrics';
import { fabricAdvice } from '../rules/fabrics';
import { STATIC, getIdeas, getProducts, getStatus, getWriteUp } from '../lib/api';
import { BOARD_GROUPS, VIBES, boardQuery, type Vibe } from '../rules/vibes';
import { NECK_LABEL } from '../art';
import { readSession, useSessionState, writeSession } from '../lib/session';
import { StyleReport } from './Report';

type Tab = 'overview' | 'colours' | 'fabrics' | 'face' | 'western' | 'indian' | 'ideas' | 'shop';
export type WriteUp = { headline: string; intro: string; highlights: { title: string; detail: string }[]; outfits: { occasion: string; outfit: string }[]; shopping_list: string[] };
type IdeaBoard = { pins: { id: string; title: string; image: string; width: number; height: number; url: string; color: string | null; inPalette: boolean }[]; source: string; error?: string };
export type ProductHit = { id: string; source: string; title: string; brand: string; price: number | null; mrp: number | null; url: string; image: string | null; reasons: string[]; specs?: Record<string, string> };

const SOURCE_LABEL = { measurements: 'From your measurements', photo: 'From your photo', self: 'You picked this' } as const;

export function Results({ profile, onFace, onBody, onRestart }: {
  profile: Profile; onFace: (s: FaceShape) => void; onBody: (s: BodyShape) => void; onRestart: () => void;
}) {
  const recs = useMemo(() => recommend(profile), [profile]);
  // Come back to the same scroll position after visiting a shop (or a reload).
  useEffect(() => {
    const y = readSession<number>('scroll');
    const t = y ? window.setTimeout(() => window.scrollTo({ top: y }), 450) : 0;
    const save = () => writeSession('scroll', Math.round(window.scrollY));
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', save);
    window.addEventListener('scroll', save, { passive: true });
    return () => { window.clearTimeout(t); window.removeEventListener('pagehide', save); document.removeEventListener('visibilitychange', save); window.removeEventListener('scroll', save); };
  }, []);
  const fabrics = useMemo(() => fabricAdvice({
    styling: profile.about.styling, body: profile.body?.shape ?? null, depth: profile.colour?.depth ?? null, undertone: profile.colour?.undertone ?? null,
    contrast: profile.colour?.contrast ?? null, climate: profile.about.climate, occasions: profile.about.occasions,
  }), [profile]);
  const [tab, setTab] = useSessionState<Tab>('tab', 'overview');
  const [status, setStatus] = useState<{ writeUp: boolean; products: number } | null>(null);
  const [note, setNote] = useState<WriteUp | null>(null);
  const [noteState, setNoteState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [noteError, setNoteError] = useState<string>('');
  const [products, setProducts] = useState<Record<string, ProductHit[]> | null>(null);
  const [vibe, setVibe] = useSessionState<Vibe>('vibe', 'classic');
  const [ideas, setIdeas] = useState<Record<string, IdeaBoard>>({});
  const [ideasPending, setIdeasPending] = useState<Set<string>>(new Set());
  const styling = profile.about.styling;
  const best = useMemo(() => profile.colour?.palette.best ?? [], [profile.colour]);
  const skin = profile.colour?.skinHex ?? '#c99a72';
  const theme = useMemo<ArtTheme>(() => ({
    fill: best[0]?.hex ?? '#127a7a', metal: metalFor(profile.colour?.palette.metals), skin, faceShape: profile.face?.shape,
  }), [best, profile.colour, profile.face?.shape, skin]);

  useEffect(() => {
    getStatus().then(setStatus).catch(() => setStatus({ writeUp: false, products: 0 }));
  }, []);

  // Stylist note from Claude: sent only the derived profile, never photos.
  const payload = useMemo(() => ({
    about: profile.about,
    face: profile.face && { shape: profile.face.shape, alternative: profile.face.detected[1], confidence: profile.face.confidence, chosenByUser: profile.face.overridden },
    colour: profile.colour && { monk: profile.colour.monk, depth: profile.colour.depth, undertone: profile.colour.undertone, contrast: profile.colour.contrast, certainty: profile.colour.certainty, palette: profile.colour.palette.name, bestColours: profile.colour.palette.best.map((s) => s.name), metals: profile.colour.palette.metals },
    body: profile.body && { shape: profile.body.shape, source: profile.body.source, confidence: profile.body.confidence, height: profile.body.height, legs: profile.body.legs },
    advice: recs.groups.map((g) => ({ group: g.title, wear: g.great.map((t) => t.label), skip: g.skip.map((t) => t.label) })),
    context: recs.context.map((t) => t.label),
  }), [profile, recs]);

  useEffect(() => {
    if (!status?.writeUp) return;
    setNoteState('loading');
    const ctrl = new AbortController();
    getWriteUp(payload, ctrl.signal)
      .then((n: WriteUp) => { setNote(n); setNoteState('idle'); })
      .catch((e: Error) => { if (e.name !== 'AbortError') { setNoteError(e.message); setNoteState('error'); } });
    return () => ctrl.abort();
  }, [status?.writeUp, payload]);

  // Real products from the Apify catalogue.
  useEffect(() => {
    if (!status?.products || !profile.colour) return;
    const groups = recs.groups.filter((g) => g.category).map((g) => ({
      category: g.category!, targets: g.great.map((t) => t.match ?? {}).filter((m) => Object.keys(m).length), queries: g.great.map((t) => t.query).filter(Boolean),
    }));
    getProducts({ styling, budget: BUDGET_RANGE[profile.about.budget], palette: { best: best.map((s) => s.hex), avoid: profile.colour.palette.avoid.map((s) => s.hex), metals: profile.colour.palette.metals }, groups: groups as never })
      .then((d) => setProducts(d.byCategory as unknown as Record<string, ProductHit[]>)).catch(() => setProducts(null));
  }, [status?.products, recs, profile, styling, best]);

  // Idea boards: one per key garment group, searched in the chosen vibe, fetched only when the tab is open.
  const boards = useMemo(() => BOARD_GROUPS
    .map((id) => recs.groups.find((g) => g.id === id))
    .filter((g): g is AdviceGroup => Boolean(g && g.great.some((t) => t.query)))
    .slice(0, 5)
    .map((g, i) => {
      const tip = g.great.find((t) => t.query)!;
      const colour = best[i % Math.max(1, best.length)];
      const word = colour ? (colour.name.match(/\(([^)]+)\)/)?.[1] ?? colour.name).toLowerCase() : '';
      return { id: g.id, group: g, tip, colour, query: boardQuery(vibe, `${word} ${tip.query}`) };
    }), [recs, vibe, best]);
  useEffect(() => {
    if (tab !== 'ideas' || !boards.length) return;
    const missing = boards.filter((b) => !ideas[b.query] && !ideasPending.has(b.query));
    if (!missing.length) return;
    setIdeasPending((prev) => new Set([...prev, ...missing.map((b) => b.query)]));
    getIdeas({ boards: missing.map((b) => ({ id: b.query, query: b.query })), palette: best.map((s) => s.hex), avoid: profile.colour?.palette.avoid.map((s) => s.hex) ?? [] })
      .then((d: { boards: (IdeaBoard & { id: string })[] }) => setIdeas((prev) => ({ ...prev, ...Object.fromEntries(d.boards.map((b) => [b.id, b])) })))
      .catch(() => setIdeas((prev) => ({ ...prev, ...Object.fromEntries(missing.map((b) => [b.query, { pins: [], source: 'none', error: 'network' }])) })))
      .finally(() => setIdeasPending((prev) => { const n = new Set(prev); missing.forEach((b) => n.delete(b.query)); return n; }));
  }, [tab, boards, ideas, best, ideasPending, profile.colour]);
  const neckNames = useMemo(() => {
    const g = recs.groups.find((x) => x.id === 'necklines');
    return g ? [...new Set(g.great.flatMap((t) => artFor('necklines', t, styling)).map((a) => (a.k === 'garment' ? a.label ?? '' : '')).filter((x) => x.length > 0))].slice(0, 3) : [];
  }, [recs, styling]);
  void NECK_LABEL;

  const tabs: [Tab, string][] = [['overview', 'Overview'], ['colours', 'Colours'], ['fabrics', 'Fabrics'], ['face', 'Face']];
  if (recs.groups.some((g) => g.section === 'western')) tabs.push(['western', 'Western']);
  if (recs.groups.some((g) => g.section === 'indian')) tabs.push(['indian', 'Indian']);
  tabs.push(['ideas', 'Ideas'], ['shop', 'Shop']);
  const shapes = styling === 'women' ? WOMEN_SHAPES : MEN_SHAPES;

  const specs = boards.map((b) => ({
    title: `${b.group.title}, ${VIBES[vibe].label.toLowerCase()}`,
    spec: makeSpec(b.tip.label, b.id, neckNames, fabrics.great.slice(0, 2).map((f) => f.fabric.name), best.slice(0, 3).map((c) => c.name), VIBES[vibe].label),
  }));

  return (
    <>
    <div className="stack-lg screen-only">
      <div className="row" style={{ alignItems: 'flex-end', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <span className="eyebrow">Your style guide</span>
          <h1 style={{ marginTop: 4 }}>{note?.headline ?? 'Here\'s what suits you'}</h1>
        </div>
        <button className="btn small" onClick={downloadPdf}>⤓ Download PDF</button>
      </div>
      <p className="small muted" style={{ margin: '-12px 0 0' }}>Saved on this device for 24 hours, so you can visit shops and come back. Download the PDF to keep a copy.</p>

      {/* Profile: each result is a picture you can correct (the hook for stylist review). */}
      <div className="profile-grid">
        {profile.face && (
          <div className="card">
            <span className="eyebrow">Face shape</span>
            <div className="row" style={{ alignItems: 'center', gap: 12 }}>
              <span className="art-hero" style={{ width: 92, height: 110 }}><FaceArt shape={profile.face.shape} skin={skin} guides /></span>
              <div>
                <div className="stat-title">{FACE_LABEL[profile.face.shape]}</div>
                {profile.face.overridden
                  ? <div className="small muted">You chose this<br /><button className="btn link small" style={{ padding: 0 }} onClick={() => onFace(profile.face!.detected[0])}>← Back to ★ {FACE_LABEL[profile.face.detected[0]]}</button></div>
                  : <span className={`badge ${profile.face.confidence}`}>★ our pick · {profile.face.confidence} confidence</span>}
              </div>
            </div>
            <div className="mini-shapes" aria-label="Change face shape">
              {FACE_SHAPES.map((s) => <button key={s} title={`${FACE_LABEL[s]}${s === profile.face!.detected[0] ? ' (our pick)' : ''}`} className={`${s === profile.face!.shape ? 'on' : ''} ${s === profile.face!.detected[0] ? 'ours' : ''}`} onClick={() => onFace(s)}><FaceArt shape={s} skin={skin} /></button>)}
            </div>
            <div className="mini-legend"><span><i style={{ background: 'var(--saffron)', borderRadius: '50%' }} />our pick</span><span><i style={{ border: '1.5px solid var(--accent)', background: 'var(--accent-soft)' }} />showing</span></div>
          </div>
        )}
        {profile.colour && (
          <div className="card">
            <span className="eyebrow">Colouring</span>
            <div className="stat-title">{profile.colour.palette.name}</div>
            <div className="row small" style={{ marginBottom: 10 }}>
              <i style={{ width: 30, height: 30, borderRadius: 8, background: skin, border: '1px solid rgba(0,0,0,.1)', flex: 'none' }} />
              <span>Monk {profile.colour.monk}/10 · {profile.colour.undertone} undertone · {profile.colour.contrast} contrast</span>
            </div>
            <div className="mini-swatches">{best.slice(0, 8).map((s) => <i key={s.hex} title={s.name} style={{ background: s.hex }} />)}</div>
            <div className="row small muted" style={{ marginTop: 10 }}>
              <span className="dot" style={{ width: 14, height: 14, borderRadius: '50%', background: theme.metal?.fill, border: `2px solid ${theme.metal?.dark}`, display: 'inline-block' }} />
              {profile.colour.palette.metals.slice(0, 2).join(' · ')}
            </div>
          </div>
        )}
        {profile.body ? (
          <div className="card">
            <span className="eyebrow">Body shape</span>
            <div className="row" style={{ alignItems: 'center', gap: 12 }}>
              <span className="art-hero" style={{ width: 70, height: 116 }}><BodyArt shape={profile.body.shape} styling={styling} skin={skin} guides /></span>
              <div>
                <div className="stat-title">{BODY_LABEL[profile.body.shape].replace(/ \(.*\)/, '')}</div>
                <p className="small muted" style={{ margin: '0 0 6px' }}>{SOURCE_LABEL[profile.body.source]}{profile.body.height && profile.body.height !== 'average' ? ` · ${profile.body.height}` : ''}</p>
                {profile.body.overridden
                  ? <div className="small muted">You chose this<br /><button className="btn link small" style={{ padding: 0 }} onClick={() => onBody(profile.body!.detected)}>← Back to ★ {BODY_LABEL[profile.body.detected].replace(/ \(.*\)/, '')}</button></div>
                  : <span className={`badge ${profile.body.confidence}`}>★ {profile.body.source === 'self' ? 'your pick' : 'our pick'} · {profile.body.confidence} confidence</span>}
              </div>
            </div>
            <div className="mini-shapes" aria-label="Change body shape">
              {shapes.map((s) => <button key={s} title={`${BODY_LABEL[s]}${s === profile.body!.detected ? ' (★)' : ''}`} className={`${s === profile.body!.shape ? 'on' : ''} ${s === profile.body!.detected ? 'ours' : ''}`} onClick={() => onBody(s)}><BodyArt shape={s} styling={styling} skin={skin} /></button>)}
            </div>
            <div className="mini-legend"><span><i style={{ background: 'var(--saffron)', borderRadius: '50%' }} />{profile.body!.source === 'self' ? 'your pick' : 'our pick'}</span><span><i style={{ border: '1.5px solid var(--accent)', background: 'var(--accent-soft)' }} />showing</span></div>
          </div>
        ) : (
          <div className="card tint"><span className="eyebrow">Body shape</span><p className="small muted">Skipped. Add it any time for clothing advice.</p></div>
        )}
      </div>

      {noteState === 'loading' && (
        <div className="note stack"><span className="eyebrow">Your stylist note</span><div className="skeleton" style={{ width: '80%' }} /><div className="skeleton" /><div className="skeleton" style={{ width: '60%' }} /></div>
      )}
      {note && (
        <div className="note stack">
          <span className="eyebrow">Your stylist note</span>
          <p style={{ margin: 0 }}>{note.intro}</p>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {note.highlights.map((h) => <li key={h.title}><b style={{ color: '#fff' }}>{h.title}.</b> {h.detail}</li>)}
          </ul>
        </div>
      )}
      {noteState === 'error' && <div className="warn small">The stylist note couldn't be written ({noteError}). All the advice below still applies.</div>}

      <div className="tabs" role="tablist">
        {tabs.map(([k, label]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{label}</button>)}
      </div>

      {tab === 'overview' && (
        <div className="stack">
          {recs.faceSummary && profile.face && (
            <div className="card flat row" style={{ alignItems: 'center', gap: 14 }}>
              <span className="art-hero" style={{ width: 70, height: 86, flex: 'none' }}><FaceArt shape={profile.face.shape} skin={skin} /></span>
              <div><h3>{FACE_LABEL[profile.face.shape]} face</h3><p className="muted small" style={{ margin: '4px 0 0' }}>{recs.faceSummary}</p></div>
            </div>
          )}
          {recs.bodySummary && profile.body && (
            <div className="card flat row" style={{ alignItems: 'center', gap: 14 }}>
              <span className="art-hero" style={{ width: 56, height: 96, flex: 'none' }}><BodyArt shape={profile.body.shape} styling={styling} skin={skin} /></span>
              <div><h3>{BODY_LABEL[profile.body.shape].replace(/ \(.*\)/, '')}</h3><p className="muted small" style={{ margin: '4px 0 0' }}>{recs.bodySummary}</p></div>
            </div>
          )}
          <Highlights recs={recs.groups} styling={styling} theme={theme} best={best.map((s) => s.hex)} onMore={setTab} />
          {recs.proportion.length > 0 && <TipList title="Your proportions" tips={recs.proportion} />}
          {recs.context.length > 0 && <TipList title="For your work, weather and occasions" tips={recs.context} />}
          {note && note.outfits.length > 0 && (
            <div className="card flat stack">
              <h3>Outfit ideas</h3>
              {note.outfits.map((o) => <div key={o.occasion}><b>{o.occasion}</b><div className="muted">{o.outfit}</div></div>)}
            </div>
          )}
        </div>
      )}

      {tab === 'colours' && profile.colour && (
        <div className="stack">
          <div className="card flat stack">
            <h3>Your best colours</h3>
            <div className="swatches">{best.map((s) => <div key={s.hex} className="swatch" style={{ background: s.hex }}><span>{s.name}</span></div>)}</div>
            <h3 style={{ marginTop: 8 }}>Your neutrals</h3>
            <div className="swatches">{profile.colour.palette.neutrals.map((s) => <div key={s.hex} className="swatch" style={{ background: s.hex }}><span>{s.name}</span></div>)}</div>
            <h3 style={{ marginTop: 8 }}>Wear less often</h3>
            <div className="swatches">{profile.colour.palette.avoid.map((s) => <div key={s.hex} className="swatch" style={{ background: s.hex, opacity: 0.85 }}><span>{s.name}</span></div>)}</div>
          </div>
          {recs.colourTips.map((t) => <div key={t} className="card flat muted small">{t}</div>)}
        </div>
      )}

      {tab === 'fabrics' && (
        <div className="stack">
          <div className="card flat stack" style={{ gap: 10 }}>
            <h3>Fabrics and textures that suit you</h3>
            <p className="small muted" style={{ margin: 0 }}>Chosen for your shape, colouring, weather and occasions. Shown in your colours.</p>
            <div className="tile-grid">
              {fabrics.great.map((f, i) => {
                const colour = best[i % Math.max(1, best.length)];
                const phrase = `${colour?.name.toLowerCase().replace(/\s*\(.*\)/, '') ?? ''} ${f.fabric.name.toLowerCase()} ${f.use.split(',')[0].trim().replace(/s$/, '')}`.trim();
                return (
                  <div key={f.fabric.id} className="tile">
                    <div className="tile-art"><FabricSwatch id={f.fabric.id} color={colour?.hex ?? theme.fill} /></div>
                    <span className="tile-label">{f.fabric.name}{f.fabric.aka ? <span className="muted" style={{ fontWeight: 400 }}> · {f.fabric.aka}</span> : null}</span>
                    <span className="tile-why">{f.why}</span>
                    <span className="tile-why"><b>Use for:</b> {f.use}</span>
                    <span className="tile-shop">{shopLinks(phrase).slice(0, 2).map((l) => <a key={l.store} href={l.url} target="_blank" rel="noreferrer">{l.store} ›</a>)}</span>
                  </div>
                );
              })}
            </div>
            {fabrics.skip.length > 0 && (
              <>
                <span className="section-label">Skip</span>
                <div className="skip-row">
                  {fabrics.skip.map((f) => (
                    <div key={f.fabric.id} className="tile skip-tile" title={f.why}>
                      <div className="tile-art"><FabricSwatch id={f.fabric.id} color={theme.fill} /><span className="skip-badge">✕</span></div>
                      <span className="tile-label">{f.fabric.name}</span>
                      <span className="tile-why">{f.why}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {(tab === 'face' || tab === 'western' || tab === 'indian') && (
        <div className="stack">
          {recs.groups.filter((g) => g.section === tab).map((g) => <VisualGroup key={g.id} g={g} styling={styling} theme={theme} best={best.map((s) => ({ hex: s.hex, name: s.name }))} />)}
        </div>
      )}

      {tab === 'ideas' && (
        <div className="stack">
          <div className="card flat stack" style={{ gap: 10 }}>
            <h3>Your vibe</h3>
            <div className="chips">
              {(Object.keys(VIBES) as Vibe[]).map((v) => <button key={v} className={`chip ${vibe === v ? 'on' : ''}`} onClick={() => setVibe(v)}>{VIBES[v].label}</button>)}
            </div>
            <p className="small muted" style={{ margin: 0 }}>{VIBES[vibe].note}</p>
          </div>
          {boards.map((b) => {
            const data = ideas[b.query];
            const spec = makeSpec(b.tip.label, b.id, neckNames, fabrics.great.slice(0, 2).map((f) => f.fabric.name), best.slice(0, 3).map((c) => c.name), VIBES[vibe].label);
            return (
              <div key={b.query} className="card flat stack" style={{ gap: 10 }}>
                <div className="row" style={{ gap: 10 }}>
                  <span className="art-hero" style={{ width: 46, height: 56, flex: 'none' }}>{artFor(b.id, b.tip, styling)[0] && <Art spec={artFor(b.id, b.tip, styling)[0]} theme={theme} />}</span>
                  <div><h3>{b.group.title}, {VIBES[vibe].label.toLowerCase()}</h3><span className="small muted">{b.tip.label}{b.colour ? <> · in <i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: b.colour.hex, verticalAlign: -1 }} /> {b.colour.name.replace(/\s*\(.*\)/, '')}</> : null}</span></div>
                </div>
                {!data && ideasPending.has(b.query) && <div className="masonry">{[160, 220, 180, 200, 150, 210].map((h, i) => <div key={i} className="pin-skeleton" style={{ height: h }} />)}</div>}
                {data && !data.pins.length && <div className="warn small">No looks found for this one{data.error ? ` (${data.error})` : ''}. The spec below still works for a tailor.</div>}
                {data?.source === 'similar' && <div className="small muted">{STATIC ? 'Showing saved looks; live Pinterest search is off in the online demo.' : 'Showing similar saved looks; live Pinterest search is unavailable right now.'}</div>}
                {data && data.pins.length > 0 && (
                  <div className="masonry">
                    {data.pins.slice(0, 9).map((p) => (
                      <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="pin" title={p.title}>
                        <img src={p.image} alt={p.title || 'Outfit idea'} loading="lazy" style={{ aspectRatio: `${p.width} / ${p.height}` }} />
                        {p.inPalette && <span className="pin-dot" style={{ background: p.color ?? undefined }} title="In your colours" />}
                      </a>
                    ))}
                  </div>
                )}
                <div className="make-it">
                  <div className="row"><b className="small">Make it</b><span className="spacer" /><span className="small muted">for a tailor or small label</span></div>
                  <p className="small" style={{ margin: '4px 0 8px' }}>{spec}</p>
                  <div className="row" style={{ gap: 8 }}>
                    <button className="btn ghost small" onClick={() => navigator.clipboard?.writeText(spec)}>Copy</button>
                    <a className="btn ghost small" href={`https://wa.me/?text=${encodeURIComponent(`Hi! Can you make this for me?\n${spec}`)}`} target="_blank" rel="noreferrer">Send on WhatsApp</a>
                  </div>
                </div>
              </div>
            );
          })}
          <p className="small muted" style={{ margin: 0, textAlign: 'center' }}>Ideas from Pinterest. Tap any look to see it there.</p>
        </div>
      )}

      {tab === 'shop' && (
        <div className="stack">
          {!status?.products && <div className="card tint small">Product matching turns on once the catalogue is loaded. Until then, each search opens Myntra, Ajio or Amazon with the cut and colour that suit you.</div>}
          {note && note.shopping_list.length > 0 && (
            <div className="card flat">
              <h3>Your shopping list</h3>
              <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
                {note.shopping_list.map((q) => <li key={q}>{q}<div className="links">{shopLinks(q).map((l) => <a key={l.store} href={l.url} target="_blank" rel="noreferrer">{l.store}</a>)}</div></li>)}
              </ul>
            </div>
          )}
          {recs.groups.filter((g) => g.category).map((g) => {
            const hero = artFor(g.id, g.great[0], styling)[0];
            return (
              <div key={g.id} className="card flat stack">
                <div className="row">
                  {hero && <span className="art-hero" style={{ width: 44, height: 52, flex: 'none' }}><Art spec={hero} theme={theme} /></span>}
                  <h3>{g.title}</h3>
                </div>
                {products?.[g.category!]?.length ? (
                  <div className="products">
                    {products[g.category!].map((p) => (
                      <a key={`${p.source}-${p.id}`} className="product" href={p.url} target="_blank" rel="noreferrer">
                        <div className="img">{p.image && <img src={p.image} alt={p.title} loading="lazy" />}</div>
                        <div className="body">
                          <span className="brand-name">{p.brand}</span>
                          <span className="title">{p.title}</span>
                          {p.price != null && <span className="price">₹{p.price.toLocaleString('en-IN')}{p.mrp && p.mrp > p.price ? <s className="muted small" style={{ marginLeft: 6, fontWeight: 400 }}>₹{p.mrp.toLocaleString('en-IN')}</s> : null}</span>}
                          {p.reasons[0] && <span className="reason">{p.reasons[0]}</span>}
                          {fabricOf(p.specs) && <span className="small muted">{fabricOf(p.specs)}</span>}
                          <span className="small muted">{p.source === 'myntra' ? 'Myntra' : p.source === 'amazon' ? 'Amazon' : p.source}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : null}
                <div className="links">
                  {g.great.filter((t) => t.query).slice(0, 3).flatMap((t, i) => {
                    const phrase = searchPhrase(t, styling, best[i % Math.max(1, best.length)]?.name)!;
                    return [<span key={phrase} className="small" style={{ width: '100%' }}>{phrase}</span>, ...shopLinks(phrase).map((l) => <a key={phrase + l.store} href={l.url} target="_blank" rel="noreferrer">{l.store}</a>)];
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
        <button className="btn ghost" onClick={downloadPdf}>⤓ Download PDF</button>
        <button className="btn link" onClick={onRestart}>Start over</button>
      </div>
      <p className="small muted" style={{ textAlign: 'center', margin: 0 }}>Starting points, not rules. A stylist can confirm your colours with a real fabric drape.</p>
    </div>
    <StyleReport profile={profile} recs={recs} fabrics={fabrics} theme={theme} note={note} products={products} specs={specs} />
    </>
  );
}

/** Print the style guide; "Save as PDF" in the print dialog downloads it. The title becomes the file name. */
function downloadPdf() {
  const old = document.title;
  document.title = `Roop style guide ${new Date().toISOString().slice(0, 10)}`;
  const restore = () => { document.title = old; window.removeEventListener('afterprint', restore); };
  window.addEventListener('afterprint', restore);
  window.print();
}

/** A plain-language spec a tailor or small brand can make from: cut, neck, fabric, colours, vibe. */
function makeSpec(cut: string, groupId: string, necks: string[], fabrics: string[], colours: string[], vibe: string) {
  const neckable = ['kurtas', 'blouses', 'tops', 'dresses', 'lehengas'].includes(groupId);
  const parts = [cut.replace(/\.$/, '')];
  if (neckable && necks.length) parts.push(`Neckline: ${necks.join(' or ')}`);
  if (fabrics.length) parts.push(`Fabric: ${fabrics.join(' or ')}`);
  if (colours.length) parts.push(`Colours: ${colours.map((c) => c.replace(/\s*\(.*\)/, '')).join(', ')}`);
  parts.push(`Style: ${vibe}`);
  return parts.join(' · ');
}

const fabricOf = (specs?: Record<string, string>) => {
  if (!specs) return null;
  const k = Object.keys(specs).find((x) => /^(fabrics?|material|fabric type)$/i.test(x.trim()));
  return k ? [...new Set(specs[k].split(',').map((v) => v.trim()))].join(', ') : null;
};

/** One picture per tip: what to wear in your colours, and smaller greyed-out pictures of what to skip. */
function VisualGroup({ g, styling, theme, best }: { g: AdviceGroup; styling: 'women' | 'men'; theme: ArtTheme; best: { hex: string; name: string }[] }) {
  return (
    <div className="card flat stack" style={{ gap: 10 }}>
      <h3>{g.title}</h3>
      <div className="tile-grid">
        {g.great.flatMap((t, i) => {
          const colour = best[i % Math.max(1, best.length)];
          const phrase = searchPhrase(t, styling, colour?.name);
          const arts = artFor(g.id, t, styling);
          // Labelled options (e.g. necklines) get a tile each, so they're big enough to compare.
          if (arts.length > 1 && arts.every((a) => a.k === 'garment' && a.label)) {
            return arts.map((a, j) => (
              <div key={`${t.label}-${j}`} className="tile">
                <div className="tile-art"><Art spec={a} theme={{ ...theme, fill: best[(i + j) % Math.max(1, best.length)]?.hex ?? theme.fill }} /></div>
                <span className="tile-label">{a.k === 'garment' ? a.label : ''}</span>
                {j === 0 && t.why && <span className="tile-why">{t.why}</span>}
              </div>
            ));
          }
          return [
            <div key={t.label} className="tile">
              <TileArt groupId={g.id} tip={t} styling={styling} theme={{ ...theme, fill: colour?.hex ?? theme.fill }} />
              <span className="tile-label">{t.label}</span>
              {t.why && <span className="tile-why">{t.why}</span>}
              {phrase && <span className="tile-shop">{shopLinks(phrase).slice(0, 2).map((l) => <a key={l.store} href={l.url} target="_blank" rel="noreferrer">{l.store} ›</a>)}</span>}
            </div>,
          ];
        })}
      </div>
      {g.skip.length > 0 && (
        <>
          <span className="section-label">Skip</span>
          <div className="skip-row">
            {g.skip.map((t) => (
              <div key={t.label} className="tile skip-tile" title={t.why}>
                <TileArt groupId={g.id} tip={t} styling={styling} theme={theme} skip />
                <span className="tile-label">{t.label}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function TileArt({ groupId, tip, styling, theme, skip }: { groupId: string; tip: Tip; styling: 'women' | 'men'; theme: ArtTheme; skip?: boolean }) {
  const arts = artFor(groupId, tip, styling);
  const glasses = arts[0]?.k === 'glasses';
  return (
    <div className={`tile-art ${arts.length > 1 && !glasses ? 'multi' : ''} ${glasses ? 'wide' : ''}`} style={glasses ? { flexDirection: 'column' } : undefined}>
      {arts.length ? arts.map((a, i) => <Art key={i} spec={a} theme={theme} />) : <span className="muted small">✓</span>}
      {skip && <span className="skip-badge">✕</span>}
    </div>
  );
}

/** Overview: the first "wear" pick from each clothing group, as a quick visual summary. */
function Highlights({ recs, styling, theme, best, onMore }: { recs: AdviceGroup[]; styling: 'women' | 'men'; theme: ArtTheme; best: string[]; onMore: (t: Tab) => void }) {
  const picks = recs.filter((g) => g.great.length).slice(0, 9);
  if (!picks.length) return null;
  return (
    <div className="card flat stack" style={{ gap: 10 }}>
      <h3>At a glance</h3>
      <div className="tile-grid">
        {picks.map((g, i) => (
          <button key={g.id} className="tile" style={{ border: 0, background: 'none', padding: 0, textAlign: 'left', cursor: 'pointer' }} onClick={() => onMore(g.section)}>
            <TileArt groupId={g.id} tip={g.great[0]} styling={styling} theme={{ ...theme, fill: best[i % Math.max(1, best.length)] ?? theme.fill }} />
            <span className="eyebrow">{g.title}</span>
            <span className="tile-label">{g.great[0].label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function TipList({ title, tips }: { title: string; tips: Tip[] }) {
  return (
    <div className="card flat advice">
      <h3>{title}</h3>
      <ul>{tips.map((t) => <li key={t.label}><span className="mark great">✓</span><div><div>{t.label}</div>{t.why && <div className="why">{t.why}</div>}</div></li>)}</ul>
    </div>
  );
}
