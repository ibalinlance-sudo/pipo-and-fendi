"use client";
// Love story: a timeline of chapters (when · title · text · photo), edited in the dashboard's Love Story tab.
// Scroll animation: each chapter card swings in from its own side (left, then right…) every time it scrolls
// into view. Only the card moves; its photo and words stay still inside it.
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useWedding } from "./WeddingProvider";
import { photoSide } from "@/lib/wedding";
import SectionDeco from "./SectionDeco";
import Bubbles from "./Bubbles";

export default function LoveStory() {
  const { loveStory } = useWedding();
  const chapters = (loveStory?.chapters ?? []).filter((c) => c.title || c.text || c.image);
  const line = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = line.current;
    if (!ol) return;
    // watch the still outer slot (li), never the swinging card: the card starts pushed off the side and turned in 3D,
    // and some in-app browsers (Messenger, Instagram) measure that sliver as "not visible", so it never appeared
    const items = Array.from(ol.querySelectorAll<HTMLElement>(".story-slot"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("seen"));
      return;
    }
    // reveal when a card comes on screen; reset once it is fully off screen, so it plays again next time
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.intersectionRatio >= 0.08) e.target.classList.add("seen");
      else if (!e.isIntersecting) e.target.classList.remove("seen");
    }), { threshold: [0, 0.08] });

    // wait until the envelope intro is gone, so no card plays its reveal behind it
    let mo: MutationObserver | undefined;
    const start = () => items.forEach((el) => io.observe(el));
    if (document.body.classList.contains("locked")) {
      mo = new MutationObserver(() => {
        if (!document.body.classList.contains("locked")) { mo?.disconnect(); start(); }
      });
      mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    } else start();
    return () => { io.disconnect(); mo?.disconnect(); };
  }, [chapters.length]);

  if (!chapters.length) return null;

  return (
    <section id="love-story" className="section sec-cream grain story has-deco">
      <SectionDeco spots={["tr", "bl", "ml"]} />
      <Bubbles variant="scatter" />
      <div className="container">
        <header className="sec-head reveal">
          <p className="eyebrow">{loveStory.eyebrow}</p>
          <h2 className="title">{loveStory.title}</h2>
          <div className="rule" />
          {loveStory.intro && <p className="lead story-intro">{loveStory.intro}</p>}
        </header>

        <ol ref={line} className="story-line">
          {chapters.map((c, i) => (
            <li key={i} className="story-slot">
             <div className={`story-item ${photoSide(c, i) === "right" ? "flip" : ""}`}>
              {c.image && <StoryShots title={c.title} srcs={[c.image, ...(c.images ?? []).filter(Boolean)]} />}
              <div className="story-text">
                {c.when && <p className="story-when">{c.when}</p>}
                {c.title && <h3 className="story-title">{c.title}</h3>}
                {c.text && <p className="story-body">{c.text}</p>}
              </div>
             </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** A chapter's photo frame: always portrait (4:5). Each photo fits whole inside it; a landscape photo gets soft
 *  blush-and-cream bands above and below. With several photos it turns through them on its own (a slow crossfade,
 *  paused while off screen) and a tap shows the next one. Library photos are served resized (they show at ≤340px); uploaded/remote ones pass through. */
function StoryShots({ srcs, title }: { srcs: string[]; title: string }) {
  const [at, setAt] = useState(0);
  const frame = useRef<HTMLElement>(null);
  const many = srcs.length > 1;
  useEffect(() => {
    if (!many || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    if (frame.current) io.observe(frame.current);
    const t = setInterval(() => { if (visible && !document.hidden) setAt((a) => (a + 1) % srcs.length); }, 3800);
    return () => { clearInterval(t); io.disconnect(); };
  }, [many, srcs.length]);
  const img = (src: string, i: number) => (
    <Image key={src + i} src={src} alt={i === 0 ? title : ""} width={0} height={0} sizes="(max-width: 759px) 46vw, 340px" quality={78}
      className={`story-slide ${i === at ? "is-on" : ""}`}
      loading="eager" fetchPriority="low" unoptimized={!src.startsWith("/")} />
  );
  if (!many) return <figure className="story-photo"><span className="story-shot">{img(srcs[0], 0)}</span></figure>;
  return (
    <figure ref={frame} className="story-photo is-many">
      <button type="button" className="story-shot" onClick={() => setAt((a) => (a + 1) % srcs.length)}
        aria-label={`${title}: show the next photo (${at + 1} of ${srcs.length})`}>
        {srcs.map(img)}
      </button>
      <span className="story-dots" aria-hidden>{srcs.map((_, i) => <i key={i} className={i === at ? "is-on" : ""} />)}</span>
    </figure>
  );
}
