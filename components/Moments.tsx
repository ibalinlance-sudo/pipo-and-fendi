"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { defaultWedding } from "@/lib/wedding";
import { useHiddenSections, useWedding } from "./WeddingProvider";

type Photo = { id: string; guest: string };
const PER_LINE = 7; // prints on each photo line before it repeats (few photos are repeated to fill it)
// each print shows the whole photo in its own shape (only extreme panoramas / screenshots are kept in bounds)
const shape = (w: number, h: number) => Math.min(2.2, Math.max(0.45, w / h));

/** "Shared Moments": the guests' photos hanging on two gliding photo lines, clear and labelled. */
export default function Moments({ photos: initial }: { photos: Photo[] }) {
  // starts with the photos the server found; "moments-refresh" (sent after a guest uploads) reloads them and,
  // when asked, scrolls here — the section appears by itself if it had nothing to show before
  const [photos, setPhotos] = useState(initial);
  const scrollNext = useRef(false);
  useEffect(() => {
    const refresh = async (e: Event) => {
      scrollNext.current = !!(e as CustomEvent).detail?.scroll;
      try {
        const d = await (await fetch(`/api/moments?fresh=1&t=${Date.now()}`, { cache: "no-store" })).json();
        if (Array.isArray(d.photos)) setPhotos(d.photos);
      } catch { /* keep what we have */ }
      if (scrollNext.current) requestAnimationFrame(() => document.getElementById("shared-moments")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    window.addEventListener("moments-refresh", refresh);
    return () => window.removeEventListener("moments-refresh", refresh);
  }, []);
  const wedding = useWedding();
  const m = { ...defaultWedding.moments, ...wedding.moments };
  const hidden = useHiddenSections();
  const canUpload = wedding.snap?.uploads !== false && !hidden.includes("snap");
  const [idx, setIdx] = useState<number | null>(null);
  const [ratio, setRatio] = useState<Record<string, number>>({});
  const n = photos.length;

  // the two lines: few photos are repeated (offset on the second line, which also runs the other way) so each line is
  // long enough to glide; ten or more are shared out between the lines, alternately
  const lines = useMemo(() => {
    if (!n) return [] as number[][];
    const all = Array.from({ length: n }, (_, i) => i);
    const split = n >= 10 ? [all.filter((i) => i % 2 === 0), all.filter((i) => i % 2 === 1)] : [all, [...all].reverse()];
    return split.map((ids, r) => {
      const out: number[] = [];
      for (let k = r ? Math.ceil(ids.length / 2) : 0; out.length < Math.max(PER_LINE, ids.length); k++) out.push(ids[k % ids.length]);
      return out;
    });
  }, [n]);

  const go = useCallback((d: number) => setIdx((i) => (i === null || !n ? i : (i + d + n) % n)), [n]);
  useEffect(() => {
    if (idx === null) return;
    document.body.classList.add("locked");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.classList.remove("locked"); };
  }, [idx, go]);

  if (!n) return <section id="shared-moments" hidden />; // waits here: shows itself after a guest uploads
  const src = (i: number) => `/api/moments/${photos[i].id}`;
  return (
    <section id="shared-moments" className="moments">
      <header className="mo-head reveal">
        {m.eyebrow && <p className="mo-eyebrow">{m.eyebrow}</p>}
        <h2 className="mo-title">{m.title || "Shared Moments"}</h2>
        <span className="mo-orn" aria-hidden>
          <svg viewBox="0 0 160 14" fill="none" stroke="currentColor" strokeWidth=".8" strokeLinecap="round">
            <path d="M8 7 H64 M96 7 H152" />
            <path d="M80 2.5 L84.5 7 L80 11.5 L75.5 7 Z" fill="currentColor" fillOpacity=".3" />
            <path d="M73 7 q -5 -5 -10 -2.5 q 4 3.5 10 2.5 Z M87 7 q 5 -5 10 -2.5 q -4 3.5 -10 2.5 Z" fill="currentColor" fillOpacity=".25" />
          </svg>
        </span>
        {m.intro && <p className="mo-intro">{m.intro}</p>}
        {m.count && <span className="mo-count">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden><path d="M4 8h3l2-3h6l2 3h3v11H4Z" /><circle cx="12" cy="13" r="3.5" /></svg>{m.count.replace("{n}", String(n)).replace(/photos/i, (w) => (n === 1 ? w.slice(0, -1) : w))}
        </span>}
      </header>

      {/* two photo lines strung across the section, like a garland: each print hangs from a gold clasp and
          sways a little; the top line glides left, the bottom one right (paused while touched). Tap a print to open it. */}
      <div className="mo-lines">
        {lines.map((line, r) => (
          <div key={r} className={`mo-line mo-line-${r}`} style={{ "--dur": `${Math.max(34, line.length * 6)}s` } as React.CSSProperties}>
            <div className="mo-track">
              {[0, 1].map((dup) => (
                <div key={dup} className="mo-set" aria-hidden={dup === 1}>
                  {line.map((i, k) => (
                    <div key={`${dup}-${k}`} className="mo-hang"
                      style={{ "--sway": `${3.4 + (k % 3) * 0.8}s`, "--d": `${-((k * 1.7 + r * 0.9) % 4)}s` } as React.CSSProperties}>
                      <span className="mo-pin" aria-hidden />
                      <button type="button" className="mo-print" onClick={() => setIdx(i)} tabIndex={dup ? -1 : 0}
                        aria-label={`Open photo shared by ${photos[i].guest}`}>
                        <span className="mo-img" style={{ aspectRatio: String(ratio[photos[i].id] ?? 4 / 5) }}>
                          <img src={src(i)} alt="" loading="lazy" decoding="async"
                            onLoad={(e) => { const im = e.currentTarget; const id = photos[i].id; if (im.naturalWidth && !ratio[id]) setRatio((x) => ({ ...x, [id]: shape(im.naturalWidth, im.naturalHeight) })); }} />
                        </span>
                        <span className="mo-cap">{m.byLabel && <small>{m.byLabel}</small>}<b>{photos[i].guest}</b></span>
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {canUpload && m.cta && (
        <div className="mo-foot reveal">
          <a className="mo-cta" href="#snap-share">
            {m.cta}
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M6 11l6-6 6 6" /></svg>
          </a>
        </div>
      )}

      {/* rendered on the page body, so nothing on the page can sit above it */}
      {idx !== null && photos[idx] && createPortal(
        <Viewer photos={photos} idx={idx} src={src} byLabel={m.byLabel} onGo={go} onPick={setIdx} onClose={() => setIdx(null)} />,
        document.body,
      )}
    </section>
  );
}

/** The photo viewer: the photo large, swipe (phones) or arrows / keys to move through them, a strip of thumbnails
 *  to jump to any photo, and who shared it. The photos either side are loaded ahead so swiping is instant. */
function Viewer({ photos, idx, src, byLabel, onGo, onPick, onClose }: {
  photos: Photo[]; idx: number; src: (i: number) => string; byLabel?: string;
  onGo: (d: number) => void; onPick: (i: number) => void; onClose: () => void;
}) {
  const n = photos.length;
  const start = useRef<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  // keep the current thumbnail in view
  useEffect(() => {
    strip.current?.querySelector<HTMLElement>(".is-on")?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [idx]);
  const onDown = (e: React.PointerEvent) => { start.current = { x: e.clientX, y: e.clientY }; };
  const onMove = (e: React.PointerEvent) => { if (start.current) setDrag(e.clientX - start.current.x); };
  const onUp = (e: React.PointerEvent) => {
    const s = start.current; start.current = null; setDrag(0);
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && n > 1) onGo(dx < 0 ? 1 : -1);
    else if (Math.abs(dy) > 90 && dy > 0) onClose(); // swipe down closes
  };
  const near = n > 1 ? [(idx + 1) % n, (idx - 1 + n) % n] : [];
  return (
    <div className="mo-viewer" role="dialog" aria-modal="true" aria-label="Shared photos" onClick={onClose}>
      <div className="mo-v-stage" onClick={(e) => e.stopPropagation()}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { start.current = null; setDrag(0); }}>
        <figure key={photos[idx].id} className="mo-v-photo" style={{ translate: `${drag}px 0` }}>
          <img src={src(idx)} alt={`Photo shared by ${photos[idx].guest}`} draggable={false} />
          <figcaption>{byLabel && <small>{byLabel}</small>}<b>{photos[idx].guest}</b></figcaption>
        </figure>
        {near.map((i) => <link key={i} rel="preload" as="image" href={src(i)} />)}
      </div>

      <div className="mo-v-top" onClick={(e) => e.stopPropagation()}>
        <span className="mo-v-count">{idx + 1} / {n}</span>
        <button type="button" className="mo-v-btn" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      {n > 1 && <>
        <button type="button" className="mo-v-btn mo-v-prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); onGo(-1); }}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button type="button" className="mo-v-btn mo-v-next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); onGo(1); }}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
        </button>
        <div ref={strip} className="mo-v-strip" onClick={(e) => e.stopPropagation()}>
          {photos.map((p, i) => (
            <button key={p.id} type="button" className={i === idx ? "is-on" : ""} onClick={() => onPick(i)}
              aria-label={`Photo ${i + 1}, shared by ${p.guest}`} aria-current={i === idx}>
              <img src={src(i)} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </>}
      <p className="mo-v-hint" aria-hidden>{n > 1 ? "Swipe to browse · swipe down to close" : "Swipe down to close"}</p>
    </div>
  );
}
