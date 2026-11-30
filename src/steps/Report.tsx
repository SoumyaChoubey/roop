// The printable style guide (Download PDF). Hidden on screen; shown only when printing.
// Everything is on one page (no tabs) so the PDF has the full guide; links stay clickable in the PDF.
import { BODY_LABEL } from '../lib/body';
import type { Profile, Recommendations } from '../lib/recommend';
import { searchPhrase, shopLinks } from '../lib/recommend';
import { FACE_LABEL } from '../rules/face';
import type { fabricAdvice } from '../rules/fabrics';
import type { AdviceGroup } from '../rules/types';
import { Art, BodyArt, FaceArt, artFor, type ArtTheme } from '../art';
import { FabricSwatch } from '../art/fabrics';
import type { ProductHit, WriteUp } from './Results';

type Props = {
  profile: Profile; recs: Recommendations; fabrics: ReturnType<typeof fabricAdvice>; theme: ArtTheme;
  note: WriteUp | null; products: Record<string, ProductHit[]> | null; specs: { title: string; spec: string }[];
};

const SECTION_TITLE = { face: 'Face: glasses, earrings, hair & necklines', western: 'Western wear', indian: 'Indian wear' } as const;
const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } };

export function StyleReport({ profile, recs, fabrics, theme, note, products, specs }: Props) {
  const styling = profile.about.styling;
  const best = profile.colour?.palette.best ?? [];
  const skin = profile.colour?.skinHex ?? '#c99a72';
  const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const sections = (['face', 'western', 'indian'] as const).map((sec) => ({ sec, groups: recs.groups.filter((g) => g.section === sec) })).filter((s) => s.groups.length);

  return (
    <div className="report" aria-hidden>
      <header className="rp-head">
        <div className="brand"><span className="brand-dot" />roop</div>
        <div className="rp-date">Your style guide · {date}</div>
      </header>
      <h1 className="rp-title">{note?.headline ?? 'Here\'s what suits you'}</h1>

      {/* Profile */}
      <section className="rp-profile">
        {profile.face && (
          <div className="rp-card">
            <div className="rp-art"><FaceArt shape={profile.face.shape} skin={skin} guides /></div>
            <div><div className="rp-eyebrow">Face shape</div><h3>{FACE_LABEL[profile.face.shape]}</h3><p>{recs.faceSummary}</p></div>
          </div>
        )}
        {profile.colour && (
          <div className="rp-card">
            <div><div className="rp-eyebrow">Colouring</div><h3>{profile.colour.palette.name}</h3>
              <p>Monk {profile.colour.monk}/10 · {profile.colour.undertone} undertone · {profile.colour.contrast} contrast</p>
              <div className="rp-swatches">{best.map((s) => <i key={s.hex} style={{ background: s.hex }} />)}</div>
              <p>Metals: {profile.colour.palette.metals.join(', ')}. Lips: {profile.colour.palette.lips}.</p>
            </div>
          </div>
        )}
        {profile.body && (
          <div className="rp-card">
            <div className="rp-art"><BodyArt shape={profile.body.shape} styling={styling} skin={skin} guides /></div>
            <div><div className="rp-eyebrow">Body shape</div><h3>{BODY_LABEL[profile.body.shape].replace(/ \(.*\)/, '')}</h3><p>{recs.bodySummary}</p></div>
          </div>
        )}
      </section>

      {note && (
        <section className="rp-block rp-note">
          <h2>Stylist note</h2>
          <p>{note.intro}</p>
          <ul>{note.highlights.map((h) => <li key={h.title}><b>{h.title}.</b> {h.detail}</li>)}</ul>
        </section>
      )}

      {/* Colours */}
      {profile.colour && (
        <section className="rp-block">
          <h2>Your colours</h2>
          <div className="rp-colour-row">
            <ColourSet title="Best" swatches={best} />
            <ColourSet title="Neutrals" swatches={profile.colour.palette.neutrals} />
            <ColourSet title="Wear less" swatches={profile.colour.palette.avoid} />
          </div>
          {recs.colourTips.slice(1, 2).map((t) => <p key={t} className="rp-muted">{t}</p>)}
        </section>
      )}

      {/* Fabrics */}
      <section className="rp-block">
        <h2>Fabrics & textures</h2>
        <div className="rp-grid">
          {fabrics.great.map((f, i) => (
            <div key={f.fabric.id} className="rp-tile">
              <div className="rp-tile-art"><FabricSwatch id={f.fabric.id} color={best[i % Math.max(1, best.length)]?.hex ?? theme.fill} /></div>
              <b>{f.fabric.name}</b><span>{f.why}</span><span className="rp-muted">Use for: {f.use}</span>
            </div>
          ))}
        </div>
        {fabrics.skip.length > 0 && <p className="rp-skip">Skip: {fabrics.skip.map((f) => `${f.fabric.name} (${f.why.toLowerCase()})`).join('; ')}</p>}
      </section>

      {/* Advice groups */}
      {sections.map(({ sec, groups }) => (
        <section key={sec} className="rp-section">
          <h2>{SECTION_TITLE[sec]}</h2>
          {groups.map((g) => <ReportGroup key={g.id} g={g} styling={styling} theme={theme} best={best.map((b) => b.hex)} colours={best.map((b) => b.name)} />)}
        </section>
      ))}

      {(recs.proportion.length > 0 || recs.context.length > 0) && (
        <section className="rp-block">
          <h2>For your proportions, work & weather</h2>
          <ul className="rp-list">{[...recs.proportion, ...recs.context].map((t) => <li key={t.label}><b>{t.label}</b>{t.why ? `: ${t.why}` : ''}</li>)}</ul>
        </section>
      )}

      {specs.length > 0 && (
        <section className="rp-block">
          <h2>Make it: briefs for a tailor or small label</h2>
          <ul className="rp-list">{specs.map((s) => <li key={s.title}><b>{s.title}</b>: {s.spec}</li>)}</ul>
        </section>
      )}

      {products && Object.values(products).some((p) => p.length) && (
        <section className="rp-section">
          <h2>Picks for you</h2>
          {recs.groups.filter((g) => g.category && products[g.category!]?.length).map((g) => (
            <div key={g.id} className="rp-block rp-products">
              <h3>{g.title}</h3>
              <ul>
                {products[g.category!].slice(0, 4).map((p) => (
                  <li key={`${p.source}-${p.id}`}>
                    {p.image && <img src={p.image} alt="" />}
                    <span><b>{p.brand}</b> {p.title}{p.price != null ? ` · ₹${p.price.toLocaleString('en-IN')}` : ''}<br /><a href={p.url}>{host(p.url)}</a></span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      <footer className="rp-foot">Made with Roop on {date}. These are starting points, not rules. A stylist can confirm your colours with a real fabric drape.</footer>
    </div>
  );
}

function ColourSet({ title, swatches }: { title: string; swatches: { name: string; hex: string }[] }) {
  return (
    <div>
      <div className="rp-eyebrow">{title}</div>
      <div className="rp-chips">{swatches.map((s) => <span key={s.hex}><i style={{ background: s.hex }} />{s.name}</span>)}</div>
    </div>
  );
}

function ReportGroup({ g, styling, theme, best, colours }: { g: AdviceGroup; styling: 'women' | 'men'; theme: ArtTheme; best: string[]; colours: string[] }) {
  return (
    <div className="rp-block">
      <h3>{g.title}</h3>
      <div className="rp-grid">
        {g.great.map((t, i) => {
          const arts = artFor(g.id, t, styling);
          const phrase = searchPhrase(t, styling, colours[i % Math.max(1, colours.length)]);
          return (
            <div key={t.label} className="rp-tile">
              {arts.length > 0 && <div className="rp-tile-art">{arts.slice(0, 3).map((a, j) => <Art key={j} spec={a} theme={{ ...theme, fill: best[(i + j) % Math.max(1, best.length)] ?? theme.fill }} />)}</div>}
              <b>{t.label}</b>{t.why && <span>{t.why}</span>}
              {phrase && <a href={shopLinks(phrase)[0].url}>Search: {phrase}</a>}
            </div>
          );
        })}
      </div>
      {g.skip.length > 0 && <p className="rp-skip">Skip: {g.skip.map((t) => t.label).join('; ')}</p>}
    </div>
  );
}
