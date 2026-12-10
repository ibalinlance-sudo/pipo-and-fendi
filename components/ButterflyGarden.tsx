"use client";
import { useEffect, useRef, useState } from "react";
import { ButterflyArt, BUTTERFLY_TONES } from "./ButterflyArt";
import type { FreeButterfly } from "./EnvButterflies";

// The butterflies that came out of the envelope, living on over the whole site:
//  · fly: an erratic butterfly zigzag, wandering a little, then choosing somewhere to land
//  · land on something real on screen (the card, a photo, a title), slowing down as they arrive
//  · rest there — wings opening and closing slowly, shuffling round now and then — and STAY,
//    until someone taps or clicks it; then it darts away, wanders, and settles somewhere else
// They keep their distance: in the air they steer apart, and none lands near another.
// The only other time they leave is when the invitation opens ("View Invitation"), since the card they sit on goes.
// Positions are kept in page coordinates, so a resting butterfly stays on the page as you scroll.
// Scrolling stirs them but leaves them where they are: a resting one gives a startled flutter and a little hop and stays put,
// one in the air jinks and flutters faster — none follow you down the page; you scroll past them.
// Small and gentle (Pipo & Fendi): each butterfly has a home section. The hero keeps up to three; the garden sections
// (VISITS) each invite one or two the first time they come into view, and those stay in that section — they fly and
// land there, and you scroll away from them. With the site full, a newcomer takes the place of one that is off screen.
// Off for reduced motion.

type B = {
  id: number; x: number; y: number; vx: number; vy: number; heading: number; scale: number; size: number; flap: number;
  mode: "fly" | "rest"; tx: number; ty: number; land: boolean; until: number; restHeading: number;
  seed: number; speed: number; startled: number; hops: number; tone: number;
  leaveAt: number; leaving: boolean; // passers-through: after leaveAt they fly off the page and are gone
  startleAt: number; // when a scroll last startled it (resting: flutter + hop in place)
  home: string; // id of the section it lives in once the invitation is open
};

// what a butterfly may land on (whatever of these is on screen). Never buttons a guest needs to tap (View Invitation,
// the FAQ questions): a butterfly on top would take that tap.
const PERCH = [".env-card", ".env-pocket", ".cl", ".intro-names", "main img", ".title", ".story-photo", ".footer-seal", "h2"].join(",");
const SPACE = 120; // px kept between butterflies (resting spots and in the air), at size 1
const MAX = 9; // never more than this many on the site
// section id → [chance of a visit, fewest, most] — rolled once, the first time the section comes into view
const VISITS: Record<string, [number, number, number]> = {
  "save-the-date": [0.7, 1, 1],
  "love-story": [0.8, 1, 2],
  details: [0.9, 1, 2],
  "where-to-stay": [0.6, 1, 1],
  "dress-code": [0.9, 1, 2],
  gallery: [0.9, 1, 2],
  playlist: [0.7, 1, 1],
  reminders: [0.8, 1, 2],
  gifts: [0.7, 1, 1],
  thanks: [0.8, 1, 2],
};
const HERO_BURST = 0; // released from the bottom of the hero on the first scroll down it
const HERO_MAX = 3;
const SIZE_MAX = 0.5; // small: never drawn larger than this // at most this many land on the hero at a time (the rest settle elsewhere or keep to the sides)

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
// the middle of the screen is kept clear (that's where the names, titles and text are): screen coordinates
const inCenter = (x: number, y: number, W: number, H: number) => Math.abs(x - W / 2) < W * 0.24 && Math.abs(y - H / 2) < H * 0.3;
// a spot toward the left or right side of the screen
const sideX = (W: number) => (Math.random() < 0.5 ? rnd(24, W * 0.26) : rnd(W * 0.74, W - 24));
const angDiff = (a: number, b: number) => ((b - a + 540) % 360) - 180;

export default function ButterflyGarden() {
  const [list, setList] = useState<number[]>([]);
  const bs = useRef<B[]>([]);
  const els = useRef(new Map<number, HTMLSpanElement>());
  const nextId = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // is this spot (page coords) clear of every other butterfly — where it rests or is about to land?
    const clear = (b: B, x: number, y: number) => bs.current.every((o) => {
      if (o === b) return true;
      const gap = SPACE * (o.size + b.size) / 2;
      const ox = o.mode === "rest" || o.land ? o.tx : o.x, oy = o.mode === "rest" || o.land ? o.ty : o.y;
      return Math.hypot(ox - x, oy - y) > gap;
    });

    // is this page point on the hero?
    const inHero = (x: number, y: number) => {
      const r = document.getElementById("home")?.getBoundingClientRect();
      if (!r) return false;
      const top = r.top + window.scrollY;
      return x >= r.left && x <= r.right && y >= top && y <= top + r.height;
    };

    // once the invitation is open each keeps to its home section: its box in page coordinates (null while the envelope is up)
    const homeBox = (b: B) => {
      if (document.body.classList.contains("locked")) return null;
      const r = (document.getElementById(b.home) ?? document.getElementById("home"))?.getBoundingClientRect();
      return r ? { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY } : null;
    };

    // somewhere to go: a free spot on something visible to land on, or a point in the air to wander through
    const pickTarget = (b: B, now: number, landChance: number) => {
      const W = window.innerWidth, H = window.innerHeight, sy = window.scrollY, hero = homeBox(b);
      if (Math.random() < landChance) {
        const spots = Array.from(document.querySelectorAll<HTMLElement>(PERCH)).map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 50 && r.height > 30 && r.bottom > 80 && r.top < H - 40 && r.right > 20 && r.left < W - 20);
        for (let k = 0; k < 24 && spots.length; k++) {
          const r = spots[Math.floor(Math.random() * spots.length)];
          const onEdge = Math.random() < 0.4; // perch along the top edge, or somewhere on its face
          const x = Math.min(W - 24, Math.max(24, rnd(r.left + r.width * 0.12, r.right - r.width * 0.12)));
          const y = Math.min(H - 30, Math.max(80, onEdge ? r.top + 4 : rnd(r.top + r.height * 0.15, r.bottom - r.height * 0.15)));
          if (inCenter(x, y, W, H) || !clear(b, x, y + sy)) continue;
          if (hero && (y + sy < hero.top + 70 || y + sy > hero.bottom - 50)) continue; // only perches inside its home section
          if (inHero(x, y + sy) && bs.current.filter((o) => o !== b && (o.mode === "rest" || o.land) && inHero(o.tx, o.ty)).length >= HERO_MAX) continue;
          b.tx = x; b.ty = y + sy; b.land = true;
          b.until = now + 12000; // if it somehow can't get there, choose again
          return;
        }
      }
      // wander through the open air for a moment (then it looks for somewhere to land)
      for (let k = 0; k < 12; k++) {
        b.tx = sideX(W); b.ty = hero ? rnd(hero.top + 90, Math.max(hero.top + 100, hero.bottom - 60)) : sy + rnd(90, H - 60);
        if (clear(b, b.tx, b.ty)) break;
      }
      b.land = false;
      b.until = now + rnd(1800, 3800);
    };

    const takeOff = (b: B, now: number, from?: { x: number; y: number }) => {
      if (b.leaving) return; // already on its way off the page
      b.mode = "fly";
      const away = from ? Math.atan2(b.y - from.y, b.x - from.x) : rnd(-Math.PI * 0.85, -Math.PI * 0.15); // mostly upward
      const burst = from ? 280 : 150;
      b.vx = Math.cos(away) * burst; b.vy = Math.sin(away) * burst;
      b.startled = from ? now + 900 : 0;
      b.hops = 0;
      pickTarget(b, now, 0); // a short flutter first, then it chooses where to settle
      b.until = now + rnd(1200, 2600);
      els.current.get(b.id)?.classList.remove("is-resting");
    };

    const add = (d: FreeButterfly, home = "home") => {
      if (bs.current.length >= MAX) {
        // make room: the one furthest off screen quietly leaves (never one the guest can see)
        const sy = window.scrollY, H = window.innerHeight;
        const off = bs.current.filter((o) => o.y < sy - 150 || o.y > sy + H + 150)
          .sort((a, c) => Math.abs(c.y - sy) - Math.abs(a.y - sy))[0];
        if (!off) return;
        bs.current = bs.current.filter((o) => o !== off);
        setList((l) => l.filter((x) => x !== off.id));
      }
      const id = nextId.current++;
      const now = performance.now();
      const b: B = {
        id, x: d.x, y: d.y, vx: d.vx, vy: d.vy, heading: d.heading, scale: Math.min(d.scale, SIZE_MAX), size: Math.min(d.size, SIZE_MAX), flap: d.flap,
        mode: "fly", tx: 0, ty: 0, land: false, until: 0, restHeading: 0,
        seed: Math.random() * 100, speed: rnd(80, 125) * (0.8 + d.size * 0.25), startled: 0, hops: 0, tone: d.tone ?? 0,
        leaveAt: d.leave ? now + rnd(900, 2200) : Infinity, leaving: false, startleAt: -1e9, home,
      };
      pickTarget(b, now, 0); // first a little wander in the open air
      b.until = now + rnd(2000, 3400);
      bs.current.push(b);
      setList((l) => [...l, id]);
    };
    const onFree = (e: Event) => add((e as CustomEvent<FreeButterfly>).detail);

    // a newcomer fluttering in from the side of the screen (or up from y), heading into the page
    const tones = () => Math.floor(Math.random() * BUTTERFLY_TONES.length);
    const visitor = (y: number, fromBottom = false, home = "home") => {
      const W = window.innerWidth, left = Math.random() < 0.5;
      const size = rnd(0.36, SIZE_MAX), speed = rnd(80, 120);
      const x = fromBottom ? sideX(W) : left ? -30 : W + 30;
      const a = fromBottom ? rnd(-Math.PI * 0.7, -Math.PI * 0.3) : left ? rnd(-0.5, 0.2) : Math.PI + rnd(-0.2, 0.5);
      add({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, heading: a * 180 / Math.PI + 90,
        scale: size, size, flap: rnd(0.12, 0.17), tone: tones() }, home);
    };
    const opened = () => !document.body.classList.contains("locked");
    const later: ReturnType<typeof setTimeout>[] = [];

    // sections that bring their own visitors, once, when they first come into view (after the envelope is open)
    const seen = new Set<string>();
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      const id = (en.target as HTMLElement).id;
      if (!en.isIntersecting || seen.has(id) || !opened()) return;
      seen.add(id);
      const [chance, lo, hi] = VISITS[id];
      if (Math.random() > chance) return;
      const n = lo + Math.floor(Math.random() * (hi - lo + 1));
      for (let k = 0; k < n; k++) later.push(setTimeout(() => {
        const r = (en.target as HTMLElement).getBoundingClientRect(), H = window.innerHeight;
        const top = Math.max(90, r.top), bottom = Math.min(H - 60, r.bottom);
        visitor(window.scrollY + (bottom > top ? rnd(top, bottom) : rnd(90, H - 60)), false, id);
      }, 250 + k * rnd(500, 900)));
    }), { threshold: 0.25 });
    const watch = () => Object.keys(VISITS).forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    watch();
    later.push(setTimeout(watch, 1500)); // sections that render a moment later

    // the invitation opening up: the card goes, so everyone resting on it takes off and settles in the site
    const scatter = () => { const now = performance.now(); bs.current.forEach((b) => b.mode === "rest" && takeOff(b, now)); };

    let raf = 0, last = performance.now(), lastSy = window.scrollY, sv = 0, heroBurst = false, openedAt = 0, toppedUp = false;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = now / 1000, sy = window.scrollY, H = window.innerHeight, W = window.innerWidth;
      // scroll speed (px/s, smoothed): + while scrolling down
      sv += ((sy - lastSy) / Math.max(dt, 0.001) - sv) * Math.min(1, dt * 10);
      lastSy = sy;
      const stir = Math.min(1, Math.abs(sv) / 900); // 0 = still, 1 = a quick flick
      // a few seconds after the invitation opens, fill the hero up to three (none came from the envelope when it was skipped)
      if (!toppedUp && opened()) {
        openedAt ||= now;
        if (now - openedAt > 3500) {
          toppedUp = true;
          const hero = document.getElementById("home")?.getBoundingClientRect();
          if (hero && hero.bottom > 0) for (let k = bs.current.length; k < MAX; k++)
            later.push(setTimeout(() => visitor(window.scrollY + Math.max(120, Math.min(hero.bottom - 80, rnd(H * 0.25, H * 0.75)))), (k - bs.current.length) * 700));
        }
      }
      // the first scroll down the hero sends a few more up from its lower edge
      if (!heroBurst && sv > 120 && opened()) {
        const hero = document.getElementById("home")?.getBoundingClientRect();
        if (hero && hero.top < 10 && hero.bottom > H * 0.4) {
          heroBurst = true;
          for (let k = 0; k < HERO_BURST; k++) later.push(setTimeout(() => visitor(window.scrollY + window.innerHeight + 20, true), k * 280));
        }
      }
      let gone: number[] | null = null;
      for (const b of bs.current) {
        const el = els.current.get(b.id);
        if (!el) continue;
        if (!b.leaving && now > b.leaveAt) {
          // off it goes: up and out past the nearer side of the screen
          b.leaving = true; b.mode = "fly"; b.land = false;
          el.classList.remove("is-resting");
          b.tx = b.x < W / 2 ? -220 : W + 220; b.ty = sy + rnd(-H * 0.35, H * 0.15);
          b.speed *= 1.35;
        }
        if (b.leaving && (b.x < -90 || b.x > W + 90 || b.y - sy < -110 || b.y - sy > H + 110)) {
          (gone ??= []).push(b.id);
          continue;
        }
        const onScreen = b.y - sy > -40 && b.y - sy < H + 40;
        // scrolling startles the resting ones in view: a quick flutter and a little hop, then they settle again where they were
        if (b.mode === "rest" && onScreen && stir > 0.12 && now - b.startleAt > 1400 && Math.random() < dt * 8 * stir) {
          b.startleAt = now;
          b.restHeading += rnd(-25, 25);
          el.classList.add("is-startled");
          later.push(setTimeout(() => el.classList.remove("is-startled"), 700));
        }
        if (b.mode === "fly" && stir > 0.05 && onScreen) {
          // in the air: a flustered jink side to side — but it stays on its own course; the page scrolls past it
          b.vx += Math.sin(s * 11 + b.seed) * 70 * stir * dt * 10;
          b.vy += Math.cos(s * 9 + b.seed) * 40 * stir * dt * 10;
        }
        if (b.mode === "fly") {
          const dx = b.tx - b.x, dy = b.ty - b.y, dist = Math.hypot(dx, dy) || 1;
          const near = b.land ? Math.min(1, dist / 120) : 1;
          const startled = now < b.startled ? 1.8 : 1;
          const speed = b.speed * startled * (b.land ? 0.3 + 0.7 * near : 1);
          // butterfly flight: never a straight line — the course swings side to side and jinks now and then
          const wobble = (Math.sin(s * 1.3 + b.seed) * 0.8 + Math.sin(s * 3.7 + b.seed * 2) * 0.45 + Math.sin(s * 7.9 + b.seed) * 0.2) * near;
          const a = Math.atan2(dy, dx) + wobble;
          let wx = Math.cos(a) * speed, wy = Math.sin(a) * speed;
          // keep apart: veer away from any butterfly too close (resting or flying)
          for (const o of bs.current) {
            if (o === b) continue;
            const ex = b.x - o.x, ey = b.y - o.y, d = Math.hypot(ex, ey) || 1, gap = SPACE * (o.size + b.size) / 2;
            if (d < gap) { const push = (1 - d / gap) * 320 * near; wx += (ex / d) * push; wy += (ey / d) * push; }
          }
          // drift out of the middle of the screen, toward the nearer side
          if (!b.leaving && inCenter(b.x, b.y - sy, W, H)) wx += Math.sign(b.x - W / 2 || 1) * 170;
          const steer = Math.min(1, dt * (b.land && dist < 60 ? 6 : 2.4));
          b.vx += (wx - b.vx) * steer;
          b.vy += (wy - b.vy) * steer;
          b.x += b.vx * dt; b.y += b.vy * dt;
          const want = Math.atan2(b.vy, b.vx) * 180 / Math.PI + 90;
          b.heading += angDiff(b.heading, want) * Math.min(1, dt * 7);
          b.scale += (b.size * (1 + Math.sin(s * 0.6 + b.seed) * 0.1) - b.scale) * Math.min(1, dt * 1.5); // nearer and farther
          if (b.land && dist < 5) {
            // touch down: settle head-up-ish, wings slowing to a rest — and stay
            b.mode = "rest"; b.x = b.tx; b.y = b.ty; b.vx = b.vy = 0;
            b.restHeading = b.heading + angDiff(b.heading, rnd(-35, 35));
            el.classList.add("is-resting");
          } else if (b.leaving) {
            // just keep going until it is off the page
          } else if (b.land && !clear(b, b.tx, b.ty)) {
            pickTarget(b, now, 1); // someone else took that spot first
          } else if (!b.land && (dist < 30 || now > b.until)) {
            b.hops++;
            pickTarget(b, now, b.hops >= 2 ? 1 : 0.7); // after a wander or two it always goes to land
          } else if (now > b.until) {
            pickTarget(b, now, 1);
          }
          if (!b.leaving && (b.x < -120 || b.x > W + 120)) pickTarget(b, now, 1); // never lost off the side
        } else {
          // resting: now and then it shuffles round a little
          b.heading += angDiff(b.heading, b.restHeading + Math.sin(s * 0.4 + b.seed) * 5) * Math.min(1, dt * 3);
          if (Math.random() < dt * 0.06) b.restHeading += rnd(-20, 20);
        }
        const hopT = (now - b.startleAt) / 700; // 0→1 during a startled hop
        const bob = b.mode === "fly" ? Math.sin(s * Math.PI * 2 / b.flap) * 2 : hopT >= 0 && hopT < 1 ? -Math.sin(hopT * Math.PI) * 7 : 0;
        const vy = b.y - sy + bob;
        if (vy < -120 || vy > H + 120) { el.style.visibility = "hidden"; continue; }
        el.style.visibility = "";
        el.style.transform = `translate(${b.x.toFixed(1)}px, ${vy.toFixed(1)}px) rotate(${b.heading.toFixed(1)}deg) scale(${b.scale.toFixed(3)})`;
      }
      if (gone) {
        const out = new Set(gone);
        bs.current = bs.current.filter((b) => !out.has(b.id));
        setList((l) => l.filter((id) => !out.has(id)));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // tapping / clicking a butterfly sends it off (one listener serves them all)
    const onDown = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest?.(".garden-fly") as HTMLElement | null;
      if (!t) return;
      const b = bs.current.find((x) => String(x.id) === t.dataset.id);
      if (!b) return;
      e.preventDefault();
      takeOff(b, performance.now(), { x: e.clientX, y: e.clientY + window.scrollY });
    };

    window.addEventListener("butterfly:free", onFree);
    window.addEventListener("butterflies:scatter", scatter);
    window.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      later.forEach(clearTimeout);
      window.removeEventListener("butterfly:free", onFree);
      window.removeEventListener("butterflies:scatter", scatter);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  if (!list.length) return null;
  return (
    <div className="garden" aria-hidden>
      {list.map((id) => {
        const b = bs.current.find((x) => x.id === id);
        return (
          <span key={id} data-id={id} className="garden-fly bfly"
            ref={(el) => { if (el) els.current.set(id, el); else els.current.delete(id); }}
            style={{ transform: b ? `translate(${b.x}px, ${b.y - (typeof window === "undefined" ? 0 : window.scrollY)}px) rotate(${b.heading}deg) scale(${b.scale})` : undefined,
              "--flap": `${b?.flap ?? 0.16}s`, "--flap-delay": `${-(id % 5) * 0.05}s`, "--rest-delay": `${-(id % 5) * 0.7}s` } as React.CSSProperties}>
            <ButterflyArt id={`g${id}`} tone={b?.tone ?? id} />
          </span>
        );
      })}
    </div>
  );
}
