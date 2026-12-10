"use client";
import { useRef, useState } from "react";
import { useWedding } from "./WeddingProvider";
import Photo from "./Photo";
import { IconChevron } from "./Icons";

// Bold every "Semi formal / Formal" (any case/spacing) so the attire stands out.
function highlightAttire(text: string) {
  return text.split(/(semi[\s-]?formal\s*\/\s*formal)/gi).map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="attire-hl">{part}</strong> : part
  );
}

/** The note under the colours: one line = one paragraph, several lines = a bulleted list; a line in CAPITALS heads it. */
function DressNote({ text }: { text: string }) {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return <p className="dress-note reveal d1">{highlightAttire(text)}</p>;
  const isHead = (l: string) => /[A-Z]/.test(l) && l === l.toUpperCase();
  const head = isHead(lines[0]) ? lines[0] : "";
  const items = head ? lines.slice(1) : lines;
  return (
    <div className="dress-rules reveal d1">
      {head && <h3 className="dress-rules-head">{head}</h3>}
      <ul>{items.map((l, i) => <li key={i}>{highlightAttire(l)}</li>)}</ul>
    </div>
  );
}

export default function DressCode() {
  const wedding = useWedding();
  const [open, setOpen] = useState<number | null>(null); // every group starts closed; tap one to open it
  const items = useRef<(HTMLDivElement | null)[]>([]);

  // Open a group and bring it into view, so its content shows just below the tapped title
  // (a group closing above it would otherwise pull the page up, or the content would open off-screen).
  const toggle = (i: number) => {
    const opening = open !== i;
    setOpen(opening ? i : null);
    if (!opening) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      const el = items.current[i];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const top = 84; // clear of the fixed top bar
      if (r.top < top || r.bottom > window.innerHeight - 16) {
        window.scrollTo({ top: window.scrollY + r.top - top, behavior: reduce ? "auto" : "smooth" });
      }
    }, reduce ? 0 : 580); // after the panel has finished opening (.acc-panel transition)
  };
  const dc = wedding.dressCode;
  const groups = dc.showGroups === false ? [] : dc.groups.filter((g) => !g.hidden);
  const showMotif = dc.showMotif !== false && wedding.motif.length > 0;

  return (
    <section id="dress-code" className="sec-cream">
      <div className="dress-hero">
        <div className="bg-photo"><Photo name="dresscode" alt="" /></div>
        <div className="shade" />
        <div className="inner reveal">
          <p className="eyebrow">Dress Code</p>
          <h2 className="title">What to <em>Wear</em></h2>
          <div className="rule" />
          {dc.subtitle && <p className="dress-sub">{dc.subtitle}</p>}
        </div>
      </div>
      <div className="section dress-body" style={{ paddingTop: 8 }}>
        {dc.showGuide !== false && dc.guideImage && (
          <figure className="dress-guide reveal d1">
            <img src={dc.guideImage} alt="Guest attire guide in the wedding colors" loading="lazy" decoding="async" />
            <figcaption>Attire Inspiration</figcaption>
          </figure>
        )}
        <div className="narrow">
          {dc.kind && <p className="dress-kind reveal">{dc.kind}</p>}
          {showMotif && (
            <div className="motif reveal d1">
              {wedding.motif.map((c, i) => (
                <div key={c.hex + c.name} className="motif-item" style={{ ["--i" as string]: i }}>
                  <span className="motif-dot" style={{ background: c.hex }} />
                  <span className="motif-name">{c.name}</span>
                </div>
              ))}
            </div>
          )}
          {dc.intro && <DressNote text={dc.intro} />}
          {groups.length > 0 && dc.layout === "cards" && (
            // "cards": every look shown at once, side by side (stacked on phones) — for a short list such as Gentlemen / Ladies
            <div className="looks">
              {groups.map((g, i) => (
                <article key={g.title + i} className={`look reveal d${Math.min(i + 1, 3)}`}>
                  {g.image && <img className="look-img" src={g.image} alt={`${g.title}: attire inspiration`} loading="lazy" decoding="async" />}
                  <h3 className="look-title">{g.title}</h3>
                  {[g.gentlemen, g.ladies].filter(Boolean).map((t, k) => <p key={k} className="look-text">{highlightAttire(t)}</p>)}
                  {g.colors.length > 0 && (
                    <span className="swatch-row look-swatches" aria-hidden>
                      {g.colors.map((c, k) => <span key={c + k} className="swatch" style={{ background: c, ["--k" as string]: k }} title={c} />)}
                    </span>
                  )}
                  {g.note && <p className="look-note">{g.note}</p>}
                </article>
              ))}
            </div>
          )}
          {groups.length > 0 && dc.layout !== "cards" && (
            <div className="acc reveal d1">
              {groups.map((g, i) => {
                const isOpen = open === i;
                return (
                  <div key={g.title + i} ref={(el) => { items.current[i] = el; }} className={`acc-item ${isOpen ? "open" : ""}`}>
                    <button className="acc-btn" onClick={() => toggle(i)} aria-expanded={isOpen}>
                      <span className="acc-title">{g.title}</span>
                      <span className="acc-icon" aria-hidden><IconChevron /></span>
                    </button>
                    <div className="acc-panel" role="region" aria-hidden={!isOpen}>
                      <div>
                        <div className="acc-content">
                          {g.image && (
                            <img className="acc-img" src={g.image} alt={`${g.title} attire`} loading="lazy" decoding="async" />
                          )}
                          {(g.gentlemen || g.ladies) && (
                            <div className="attire">
                              {g.gentlemen && <div className="attire-col"><h4>Gentlemen</h4><p>{highlightAttire(g.gentlemen)}</p></div>}
                              {g.gentlemen && g.ladies && <span className="attire-sep" aria-hidden />}
                              {g.ladies && <div className="attire-col"><h4>Ladies</h4><p>{highlightAttire(g.ladies)}</p></div>}
                            </div>
                          )}
                          {g.colors.length > 0 && (
                            <div className="swatches">
                              <small>Palette</small>
                              <span className="swatch-row">
                                {g.colors.map((c, k) => <span key={c + k} className="swatch" style={{ background: c, ["--k" as string]: k }} title={c} />)}
                              </span>
                            </div>
                          )}
                          {g.note && <p className="acc-note">{g.note}</p>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
