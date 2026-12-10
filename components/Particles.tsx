"use client";
import { useEffect } from "react";

// Floating gold particles behind the text of the sections with a plain background (light or dark).
// Three depths: tiny sharp specks in front, soft glowing bokeh further back, and now and then a four-point star
// that twinkles. Everything sways gently as it rises. On light paper a few ivory petals also drift down, tumbling.
// Photos are left alone: a section that opens with a photo banner gets particles only in its plain part below it.
// The photo banners of the hero and the Entourage get "sparkle": golden glints over the photo (more twinkling stars).
// One canvas per area, drawn only while it is on screen; nothing runs for visitors who ask for reduced motion.

// [rgb, weight] — on light paper: hibiscus pink, butter yellow, moss olive, a touch of peach and burgundy; on dark panels: butter golds and pink
const LIGHT = [["236,129,149", 4], ["240,200,120", 4], ["137,140,39", 3], ["248,190,160", 2], ["122,26,53", 1]] as const;
const DARK = [["252,222,162", 4], ["246,206,140", 4], ["240,160,175", 3], ["255,240,225", 1]] as const;
// falling petals (light paper only): blush, hibiscus pink, peach, a little butter yellow
const PETALS = [["247,196,204", 4], ["236,129,149", 3], ["248,190,160", 3], ["252,222,162", 2]] as const;
type Kind = "speck" | "bokeh" | "star" | "petal";
type Mote = { k: Kind; x: number; y: number; r: number; vy: number; sway: number; sp: number; ph: number; a: number; tw: number; c: string; rot: number; vr: number };

/** Relative luminance (0–1) of every rgb()/rgba() colour in a CSS value (see-through ones skipped). */
function lum(css: string): number[] {
  const out: number[] = [];
  for (const m of css.matchAll(/rgba?\(([^)]+)\)/g)) {
    const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    if (a < 0.35) continue;
    out.push((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255);
  }
  return out;
}

/** "light" or "dark" for a plain background, null for a photo or a mix. */
function tone(el: HTMLElement, photoCheck = true): "light" | "dark" | null {
  const st = getComputedStyle(el);
  if (st.backgroundImage.includes("url(") || (photoCheck && el.querySelector(":scope > .bg-photo, :scope > div > .bg-photo"))) return null;
  let all = [...lum(st.backgroundColor), ...lum(st.backgroundImage)];
  if (!all.length) all = lum(getComputedStyle(document.body).backgroundColor); // shows the page
  if (all.length && all.every((l) => l > 0.75)) return "light";
  if (all.length && all.every((l) => l < 0.3)) return "dark";
  return null;
}

const weighted = (list: readonly (readonly [string, number])[]) => {
  const bag = list.flatMap(([c, w]) => Array(w).fill(c) as string[]);
  return () => bag[Math.floor(Math.random() * bag.length)];
};

function attach(section: HTMLElement, mode: "light" | "dark", sparkle = false) {
  if (section.querySelector(":scope > canvas.motes")) return () => {};
  const canvas = document.createElement("canvas");
  canvas.className = sparkle ? "motes motes-over" : "motes"; // over a photo: above the picture and its shade, under the text
  canvas.setAttribute("aria-hidden", "true");
  section.classList.add("has-motes");
  if (getComputedStyle(section).position === "static") section.style.position = "relative";
  section.prepend(canvas);
  const ctx = canvas.getContext("2d")!;
  const color = weighted(mode === "light" ? LIGHT : DARK);
  const petalColor = weighted(PETALS);
  const strength = sparkle ? 1.4 : mode === "light" ? 1.35 : 0.85; // gold on ivory, and glints over a photo, need more to be seen
  let w = 0, h = 0, motes: Mote[] = [], raf = 0, on = false, last = 0;

  const make = (y?: number, keep?: Kind): Mote => {
    const roll = Math.random();
    // light paper: about one in seven is a falling petal (a recycled mote keeps its kind, so the mix stays the same)
    const k: Kind = keep ?? (sparkle ? (roll < 0.5 ? "speck" : roll < 0.68 ? "bokeh" : "star")
      : mode === "light" && roll < 0.14 ? "petal" : roll < 0.6 ? "speck" : roll < 0.9 ? "bokeh" : "star");
    if (k === "petal") return {
      k, x: Math.random() * w, y: y ?? Math.random() * h, r: 2.6 + Math.random() * 2.4,
      vy: 0.14 + Math.random() * 0.22, sway: 0.5 + Math.random() * 0.7, sp: 0.006 + Math.random() * 0.01,
      ph: Math.random() * 6.28, tw: Math.random() * 6.28, a: 0.38 + Math.random() * 0.3, c: petalColor(),
      rot: Math.random() * 6.28, vr: (Math.random() < 0.5 ? -1 : 1) * (0.006 + Math.random() * 0.016),
    };
    const depth = k === "bokeh" ? 0.45 : 1; // bokeh sits further back: bigger, softer, slower
    return {
      k, x: Math.random() * w, y: y ?? Math.random() * h,
      r: k === "bokeh" ? 3.5 + Math.random() * 6 : k === "star" ? (sparkle ? 2.4 : 1.6) + Math.random() * (sparkle ? 2.6 : 1.8) : 0.6 + Math.random() * 1.6,
      vy: -(0.06 + Math.random() * 0.2) * depth, sway: 0.15 + Math.random() * 0.45, sp: 0.004 + Math.random() * 0.01,
      ph: Math.random() * 6.28, tw: Math.random() * 6.28,
      a: (k === "bokeh" ? 0.1 + Math.random() * 0.14 : 0.3 + Math.random() * 0.45) * strength,
      c: color(), rot: 0, vr: 0,
    };
  };
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = section.clientWidth; h = section.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = sparkle ? Math.round(Math.min(70, Math.max(26, (w * h) / 11000)))
      : Math.round(Math.min(mode === "light" ? 95 : 80, Math.max(22, (w * h) / (mode === "light" ? 12000 : 14000))));
    motes = Array.from({ length: n }, () => make());
  };
  const star = (x: number, y: number, s: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y - s * 2.4); ctx.quadraticCurveTo(x, y, x + s * 2.4, y); ctx.quadraticCurveTo(x, y, x, y + s * 2.4);
    ctx.quadraticCurveTo(x, y, x - s * 2.4, y); ctx.quadraticCurveTo(x, y, x, y - s * 2.4); ctx.fill();
  };
  const frame = (t: number) => {
    const dt = Math.min(48, t - (last || t)) / 16.7; last = t;
    ctx.clearRect(0, 0, w, h);
    if (mode === "dark") ctx.globalCompositeOperation = "lighter"; // light on dark: a real glow
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.ph += m.sp * dt; m.tw += (m.k === "star" ? 0.05 : 0.022) * dt;
      m.y += m.vy * dt;
      const x = m.x + Math.sin(m.ph) * m.sway * 18;
      if (m.k === "petal") { // drifts down, turning and tumbling (the squash makes it flip)
        if (m.y > h + 14) { motes[i] = make(-12, "petal"); continue; }
        m.rot += m.vr * dt;
        ctx.save();
        ctx.translate(x, m.y); ctx.rotate(m.rot); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(m.tw)));
        const g = ctx.createRadialGradient(-m.r * 0.4, 0, 0, 0, 0, m.r * 1.6);
        g.addColorStop(0, `rgba(${m.c},${m.a})`); g.addColorStop(1, `rgba(${m.c},${m.a * 0.55})`);
        ctx.fillStyle = g;
        ctx.beginPath(); // a rounded petal with a little notch at the tip
        ctx.moveTo(-m.r * 1.5, 0);
        ctx.bezierCurveTo(-m.r * 1.1, -m.r * 1.15, m.r * 1.1, -m.r * 1.05, m.r * 1.5, -m.r * 0.2);
        ctx.lineTo(m.r * 1.25, 0);
        ctx.lineTo(m.r * 1.5, m.r * 0.2);
        ctx.bezierCurveTo(m.r * 1.1, m.r * 1.05, -m.r * 1.1, m.r * 1.15, -m.r * 1.5, 0);
        ctx.fill();
        ctx.restore();
        continue;
      }
      if (m.y < -14) { motes[i] = make(h + 12, m.k); continue; }
      const tw = 0.6 + 0.4 * Math.sin(m.tw);
      if (m.k === "star") {
        const a = m.a * Math.max(0, Math.sin(m.tw)) ** 2; // mostly hidden, then a brief sparkle
        if (a < 0.02) continue;
        ctx.fillStyle = `rgba(${m.c},${a})`;
        star(x, m.y, m.r * (0.6 + 0.5 * Math.sin(m.tw)));
        const g = ctx.createRadialGradient(x, m.y, 0, x, m.y, m.r * 4);
        g.addColorStop(0, `rgba(${m.c},${a * 0.35})`); g.addColorStop(1, `rgba(${m.c},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, m.y, m.r * 4, 0, 6.28); ctx.fill();
        continue;
      }
      const a = m.a * tw;
      const R = m.k === "bokeh" ? m.r : m.r * 2.6;
      const g = ctx.createRadialGradient(x, m.y, 0, x, m.y, R);
      if (m.k === "bokeh") { // soft disc with a slightly brighter rim, like out-of-focus light
        g.addColorStop(0, `rgba(${m.c},${a * 0.7})`); g.addColorStop(0.75, `rgba(${m.c},${a})`); g.addColorStop(1, `rgba(${m.c},0)`);
      } else {
        g.addColorStop(0, `rgba(${m.c},${a})`); g.addColorStop(0.35, `rgba(${m.c},${a * 0.55})`); g.addColorStop(1, `rgba(${m.c},0)`);
      }
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, m.y, R, 0, 6.28); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!on) { on = true; last = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { on = false; cancelAnimationFrame(raf); };

  size();
  const ro = new ResizeObserver(() => { if (section.clientWidth !== w || section.clientHeight !== h) size(); });
  ro.observe(section);
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "80px" });
  io.observe(section);
  return () => { stop(); ro.disconnect(); io.disconnect(); canvas.remove(); section.classList.remove("has-motes"); };
}

export default function Particles() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanups = new Map<HTMLElement, () => void>();
    const scan = () => {
      document.querySelectorAll<HTMLElement>("main > section, main > div > section, footer").forEach((s) => {
        if (cleanups.has(s)) return;
        // the hero's photo and the Entourage banner: golden sparkle over the picture
        if (s.id === "home") { cleanups.set(s, attach(s, "dark", true)); return; }
        const banner = s.id === "entourage" ? s.querySelector<HTMLElement>(":scope > .ent-hero") : null;
        if (banner && !cleanups.has(banner)) cleanups.set(banner, attach(banner, "dark", true));
        const t = tone(s);
        if (t) { cleanups.set(s, attach(s, t)); return; }
        // a photo banner on top (Dress Code, Where to Stay…): the plain part under it still gets its particles
        if (!s.querySelector(":scope > .bg-photo, :scope > div > .bg-photo")) return;
        const bg = tone(s, false);
        s.querySelectorAll<HTMLElement>(":scope > .section").forEach((part) => {
          if (cleanups.has(part)) return;
          const own = getComputedStyle(part).backgroundColor;
          const pt = lum(own).length ? tone(part, false) : bg;
          if (pt) cleanups.set(part, attach(part, pt));
        });
      });
    };
    scan();
    // sections that appear later (Shared Moments after an upload, wishes loading in)
    const mo = new MutationObserver(() => scan());
    const main = document.querySelector("main");
    if (main) mo.observe(main, { childList: true });
    return () => { mo.disconnect(); cleanups.forEach((c) => c()); };
  }, []);
  return null;
}
