"use client";
import { useEffect, useRef } from "react";

// The opening when the wax seal is tapped: unhurried and all in gold, like gold leaf catching the light.
//  1. a warm glow gathers at the seal while a few motes drift in toward it
//  2. the seal releases a soft halo and one fine gold ring that widens and fades
//  3. gold dust blooms outward in a slow, wide cloud and floats, twinkling, while a swirl of fine dust rises
//  4. as the flap lifts, a gentle shower of golden glitter settles over the envelope
// No rays, no streaks, no shaking. One full-screen canvas over the envelope; off for reduced motion.

type P = {
  kind: "dust" | "glint" | "mote" | "swirl";
  x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; c: string;
  ph: number; tw: number; spin?: number; rad?: number; ang?: number; delay?: number; grav: number; drag: number;
};

const GOLD = ["255,246,222", "252,234,188", "240,214,152", "224,192,124", "206,168,96"];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const GATHER = 20; // frames the glow gathers before the release (~330 ms)

export default function SealBurst({ fire, origin }: { fire: boolean; origin: React.RefObject<HTMLElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current, at = origin.current;
    if (!fire || !cv || !at || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const box = at.getBoundingClientRect();
    const ox = box.left + box.width / 2, oy = box.top + box.height / 2;
    const k = Math.min(1.3, Math.max(0.75, Math.min(W, H) / 680));
    const ps: P[] = [];
    const add = (p: Omit<P, "life" | "ph" | "tw">) => ps.push({ life: 0, ph: Math.random() * 6.28, tw: Math.random() * 6.28, ...p });

    // 1. a few motes drifting in toward the seal
    for (let i = 0; i < 26; i++) {
      add({ kind: "mote", x: 0, y: 0, vx: 0, vy: 0, max: GATHER + 6, r: (0.9 + Math.random() * 1.2) * k, c: pick(GOLD),
        rad: (90 + Math.random() * 120) * k, ang: Math.random() * 6.28, spin: 0.05 + Math.random() * 0.04, grav: 0, drag: 1 });
    }
    // 3. the bloom: slow, wide, floating gold dust (no trails) and twinkling glints
    const bloom = (n: number, speed: number, delay: number) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.28, v = (0.25 + Math.pow(Math.random(), 0.7) * 0.75) * speed * k;
        add({ kind: "dust", x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 0.6, delay: delay + Math.random() * 6,
          max: 150 + Math.random() * 120, r: (0.7 + Math.random() * 1.7) * k, c: pick(GOLD), grav: 0.012, drag: 0.955 });
      }
    };
    const glints = (n: number, speed: number, delay: number, fromTop = false) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.28, v = (0.3 + Math.random() * 0.7) * speed * k;
        add({ kind: "glint", delay: delay + Math.random() * (fromTop ? 40 : 10),
          x: fromTop ? ox + (Math.random() - 0.5) * box.width * 4.5 : ox, y: fromTop ? oy - (60 + Math.random() * 140) * k : oy,
          vx: fromTop ? (Math.random() - 0.5) * 0.4 : Math.cos(a) * v, vy: fromTop ? 0.2 + Math.random() * 0.5 : Math.sin(a) * v - 0.4,
          max: 160 + Math.random() * 120, r: (1.4 + Math.random() * 2.2) * k, c: pick(GOLD), grav: 0.008, drag: fromTop ? 0.995 : 0.96 });
      }
    };
    const swirl = (n: number, delay: number) => {
      for (let i = 0; i < n; i++) {
        add({ kind: "swirl", x: ox, y: oy, vx: 0, vy: 0, delay: delay + Math.random() * 30, max: 170 + Math.random() * 100,
          r: (0.6 + Math.random() * 1.2) * k, c: pick(GOLD), rad: (14 + Math.random() * 26) * k, ang: Math.random() * 6.28,
          spin: (i % 2 ? -1 : 1) * (0.025 + Math.random() * 0.025), grav: 0, drag: 1 });
      }
    };

    bloom(160, 9, GATHER);
    glints(46, 6, GATHER + 2);
    swirl(70, GATHER + 10);
    glints(40, 0, GATHER + 50, true); // 4. glitter settling as the flap lifts

    let f = 0, raf = 0, last = 0;
    const END = GATHER + 330;

    const star = (x: number, y: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y - s * 2.4); ctx.quadraticCurveTo(x, y, x + s * 2.4, y); ctx.quadraticCurveTo(x, y, x, y + s * 2.4);
      ctx.quadraticCurveTo(x, y, x - s * 2.4, y); ctx.quadraticCurveTo(x, y, x, y - s * 2.4); ctx.fill();
    };
    const halo = (r: number, a: number) => {
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, r);
      g.addColorStop(0, `rgba(255,248,228,${a})`); g.addColorStop(0.35, `rgba(250,222,160,${a * 0.5})`); g.addColorStop(1, "rgba(224, 147, 162, 0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, r, 0, 6.28); ctx.fill();
    };

    const frame = (t: number) => {
      const dt = Math.min(2.5, (t - (last || t)) / 16.7); last = t; f += dt;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      // the glow: gathers, then releases into a wide soft halo that fades slowly
      if (f < GATHER) halo((36 + (f / GATHER) * 50) * k, 0.5 * (f / GATHER));
      else {
        const p = (f - GATHER) / 90;
        if (p < 1) halo((86 + Math.sin(p * Math.PI / 2) * 200) * k, 0.62 * Math.pow(1 - p, 1.6));
      }
      // one fine gold ring
      const rp = (f - GATHER) / 80;
      if (rp > 0 && rp < 1) {
        const e = 1 - Math.pow(1 - rp, 3);
        ctx.strokeStyle = `rgba(242,214,156,${0.55 * Math.pow(1 - rp, 1.3)})`; ctx.lineWidth = 1.2 * k;
        ctx.beginPath(); ctx.arc(ox, oy, (30 + e * 260) * k, 0, 6.28); ctx.stroke();
      }

      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        if (p.delay && p.delay > 0) { p.delay -= dt; continue; }
        p.life += dt; p.ph += 0.02 * dt; p.tw += 0.09 * dt;
        if (p.life >= p.max) { ps.splice(i, 1); continue; }
        const life = p.life / p.max;
        const fade = Math.min(1, p.life / 10) * (1 - Math.pow(life, 2.2)); // fade in, then out slowly
        const tw = 0.55 + 0.45 * Math.sin(p.tw);

        if (p.kind === "mote") {
          p.rad! *= Math.pow(0.88, dt); p.ang! += p.spin! * dt;
          const x = ox + Math.cos(p.ang!) * p.rad!, y = oy + Math.sin(p.ang!) * p.rad!;
          ctx.fillStyle = `rgba(${p.c},${0.8 * Math.min(1, p.life / 6)})`; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.28); ctx.fill();
          continue;
        }
        if (p.kind === "swirl") { // fine dust turning slowly around the envelope as it rises
          p.rad! += (1.1 * (1 - life) + 0.2) * k * dt; p.ang! += p.spin! * dt;
          p.x = ox + Math.cos(p.ang!) * p.rad!; p.y = oy + Math.sin(p.ang!) * p.rad! * 0.45 - p.life * 0.75 * k;
        } else {
          p.vx *= Math.pow(p.drag, dt); p.vy = p.vy * Math.pow(p.drag, dt) + p.grav * dt;
          p.x += (p.vx + Math.sin(p.ph * 3) * 0.12) * dt; p.y += p.vy * dt; // a gentle sway as it floats
        }

        if (p.kind === "glint") {
          const a = fade * Math.pow(Math.max(0, Math.sin(p.tw)), 1.5);
          if (a < 0.02) continue;
          ctx.fillStyle = `rgba(${p.c},${a})`;
          star(p.x, p.y, p.r * (0.55 + 0.45 * Math.sin(p.tw)));
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
          g.addColorStop(0, `rgba(${p.c},${a * 0.3})`); g.addColorStop(1, `rgba(${p.c},0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.28); ctx.fill();
        } else { // a soft glowing speck of gold
          const a = fade * tw, R = p.r * 2.4;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
          g.addColorStop(0, `rgba(${p.c},${a})`); g.addColorStop(0.4, `rgba(${p.c},${a * 0.45})`); g.addColorStop(1, `rgba(${p.c},0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 6.28); ctx.fill();
        }
      }
      ctx.globalCompositeOperation = "source-over";

      if (ps.length || f < END) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [fire, origin]);

  return <canvas ref={canvas} className="seal-burst" aria-hidden />;
}
