"use client";
import { useEffect, useRef, useState } from "react";
import { findInvite } from "@/lib/wedding";
import { weekdayOf } from "@/lib/date";
import { useHiddenSections, useWedding } from "./WeddingProvider";
import Monogram from "./Monogram";
import ButterflyGarden from "./ButterflyGarden";
import IntroScene, { type Stage } from "./IntroScene";
import { menuSections } from "@/lib/sections";


export default function Opening() {
  const wedding = useWedding();
  const weekday = weekdayOf(wedding);
  // menu follows the dashboard's section order and skips hidden sections
  const hidden = useHiddenSections();
  const sections: [string, string][] = [["Home", "home"], ...menuSections(wedding.layout?.order, hidden).map((s) => [s.menu, s.anchor] as [string, string])];
  const rsvpOn = !hidden.includes("rsvp");
  const [stage, setStage] = useState<Stage>("closed");
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [, setPlaying] = useState(false);
  const [guest, setGuest] = useState<string>();
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setGuest(findInvite(wedding, q.get("to"))?.nickname);
    // the dashboard's "View" buttons (?view=1#section) and the Snap & Share upload QR (?upload=1):
    // skip the envelope and go straight to that section
    if (q.has("view") || q.has("upload")) {
      setStage("open");
      const id = q.has("upload") ? "snap-share" : decodeURIComponent(window.location.hash.slice(1));
      if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView(), 80); // after the page unlocks
    }
  }, []);

  useEffect(() => {
    document.body.classList.toggle("locked", stage !== "open" || menu);
  }, [stage, menu]);

  // while the envelope is up the screen stays put on phones: the page is pinned (html.intro-open) and drags are ignored
  // (iOS Safari still pans a page with overflow: hidden, so touchmove is cancelled too; taps are unaffected)
  useEffect(() => {
    if (stage === "open") return;
    const html = document.documentElement;
    html.classList.add("intro-open");
    const stop = (e: TouchEvent) => { if (e.cancelable) e.preventDefault(); };
    document.addEventListener("touchmove", stop, { passive: false });
    return () => { html.classList.remove("intro-open"); document.removeEventListener("touchmove", stop); };
  }, [stage]);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // the Save the Date video asks the song to pause while it plays
  useEffect(() => {
    const pause = () => { userPaused.current = true; audio.current?.pause(); };
    window.addEventListener("wedding:pause-music", pause);
    return () => window.removeEventListener("wedding:pause-music", pause);
  }, []);

  // the wedding playlist "holds" the song while one of its tracks plays and "releases" it when paused or stopped:
  // the song fades out, then fades back in where it left off (only if it was playing before the hold)
  useEffect(() => {
    let held = false, wasPlaying = false, fade: ReturnType<typeof setInterval> | undefined;
    const ramp = (a: HTMLAudioElement, to: number, done?: () => void) => {
      clearInterval(fade);
      fade = setInterval(() => {
        const v = a.volume + (to > a.volume ? 0.05 : -0.05);
        if ((to > a.volume && v >= to) || (to <= a.volume && v <= to)) { a.volume = Math.max(0, Math.min(1, to)); clearInterval(fade); done?.(); }
        else a.volume = Math.max(0, Math.min(1, v));
      }, 40);
    };
    const hold = () => {
      const a = audio.current;
      if (!a || held) return;
      held = true;
      wasPlaying = !a.paused;
      if (wasPlaying) ramp(a, 0, () => a.pause());
    };
    const release = () => {
      const a = audio.current;
      if (!a || !held) return;
      held = false;
      if (!wasPlaying || userPaused.current) return;
      a.volume = 0;
      // phones may refuse a resume that wasn't started by a tap: then the guest's next tap brings the song back
      const resume = () => { if (!held && !userPaused.current) a.play().then(() => ramp(a, 0.7)).catch(() => {}); };
      a.play().then(() => ramp(a, 0.7)).catch(() => {
        a.volume = 0.7;
        window.addEventListener("pointerdown", resume, { once: true });
        window.addEventListener("keydown", resume, { once: true });
      });
    };
    window.addEventListener("wedding:music-hold", hold);
    window.addEventListener("wedding:music-release", release);
    return () => { clearInterval(fade); window.removeEventListener("wedding:music-hold", hold); window.removeEventListener("wedding:music-release", release); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, next: Stage) => timers.current.push(setTimeout(() => setStage(next), ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const open = () => {
    if (stage !== "closed") return;
    window.scrollTo({ top: 0 });
    startMusic();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage("rising");
      later(400, "ready");
      return;
    }
    // seal cracks + flap opens → card is drawn out (it stays in the envelope) → photos fan out + "View Invitation"
    setStage("opening");
    // seal cracks (0–1s) · flap peels open slowly (0.75–2.85s) · card drawn out (2.9–5.5s) · waits for the button
    later(2900, "rising");
    later(5500, "ready");
  };

  // "View Invitation": a staged exit into the site (globals.css, "View Invitation" — a staged exit)
  const view = () => {
    if (stage !== "ready") return;
    setStage("leaving");
    window.dispatchEvent(new Event("butterflies:scatter")); // any resting on the card take off as it comes forward
    // the hero starts its entrance while the envelope is still dissolving over it (see Hero.tsx)
    // photos tossed up · envelope drops · card pops (0–1.4s) → card comes forward and fills the screen (1.3–2.55s)
    // → holds a beat → dissolves into the hero (2.85–3.75s)
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timers.current.push(setTimeout(() => window.dispatchEvent(new Event("wedding:reveal")), calm ? 200 : 3350));
    later(calm ? 900 : 3800, "open");
  };

  // The envelope tap starts the song (browsers only allow sound after a tap). If that is blocked,
  // the next tap or key press anywhere starts it. It then loops for as long as the page is open.
  const userPaused = useRef(false);
  const startMusic = () => {
    const a = audio.current;
    if (!a || userPaused.current) return;
    a.volume = 0.7;
    a.play().then(() => setPlaying(true)).catch(() => {
      const retry = () => { if (!userPaused.current) a.play().then(() => setPlaying(true)).catch(() => {}); };
      window.addEventListener("pointerdown", retry, { once: true });
      window.addEventListener("keydown", retry, { once: true });
    });
  };


  return (
    <>
      {/* ── Opening scene ── */}
      {stage !== "open" && <IntroScene stage={stage} guest={guest} onOpen={open} onView={view} />}

      {/* the butterflies from the envelope, living on over the site */}
      <ButterflyGarden />

      {/* ── Nav ── */}
      <header className={`nav ${solid ? "solid" : ""} ${menu ? "menu-open" : ""}`}>
        <a href="#home" className="brand" onClick={() => setMenu(false)}><Monogram /></a>
        <div className="nav-right">
          {rsvpOn && <a href="#rsvp" className="nav-rsvp" onClick={() => setMenu(false)}>RSVP</a>}
          <button className={`burger ${menu ? "open" : ""}`} onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
            <span /><span /><span />
          </button>
        </div>
      </header>

      <nav className={`menu ${menu ? "open" : ""}`} aria-hidden={!menu}>
        <div className="menu-photo">
          <img src="/images/landscape/couples%20(3).webp" alt="" />
          <div className="menu-photo-cap">
            <Monogram />
            <span>{wedding.dateLabel}</span>
          </div>
        </div>
        <div className="menu-panel">
          <p className="menu-eyebrow">The Wedding of {wedding.groom} &amp; {wedding.bride}</p>
          <ol>
            {sections.map(([label, id], i) => (
              <li key={id} style={{ transitionDelay: menu ? `${0.15 + i * 0.05}s` : "0s" }}>
                <a href={`#${id}`} onClick={() => setMenu(false)} tabIndex={menu ? 0 : -1}>
                  <span className="mn-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mn-label">{label}</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="menu-foot">
            <span>{wedding.ceremony.name}</span>
            <span>{weekday}, {wedding.dateLabel} · {wedding.ceremony.time}</span>
          </div>
        </div>
      </nav>

      {/* ── Background music (only if configured) ── */}
      {wedding.music && (
        <>
          {/* no on-screen control: the song plays and loops in the background */}
          <audio ref={audio} src={wedding.music} loop preload="metadata" playsInline onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
        </>
      )}
    </>
  );
}
