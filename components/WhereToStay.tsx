"use client";
import { useEffect, useRef, useState } from "react";
import { useWedding, usePhotoSlot } from "./WeddingProvider";
import { QR, VenueSlides } from "./Venues";
import Photo from "./Photo";
import type { Hotel } from "@/lib/wedding";

// "0960 565 6308" → "+639605656308" (Philippine mobile numbers); other numbers keep their digits and a leading +
function telHref(phone: string) {
  const d = phone.replace(/[^\d+]/g, "");
  return `tel:${/^0\d{10}$/.test(d) ? "+63" + d.slice(1) : d}`;
}

// the hotel's discount code: tap to copy (falls back to selecting the text where the clipboard is blocked)
function BookingCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2200); }
    catch { const r = document.createRange(); if (ref.current) { r.selectNodeContents(ref.current); getSelection()?.removeAllRanges(); getSelection()?.addRange(r); } }
  };
  return (
    <button type="button" className="stay-code" onClick={copy} aria-label={`Booking code ${code}. Tap to copy.`}>
      <span className="stay-code-label">Exclusive booking code</span>
      <b ref={ref}>{code}</b>
      <span className="stay-code-hint" aria-live="polite">{copied ? "Copied ✓" : "Tap to copy"}</span>
    </button>
  );
}

function HotelCard({ h, i }: { h: Hotel; i: number }) {
  const images = (h.images ?? []).filter(Boolean);
  return (
    <article className="venue stay-card" aria-roledescription="slide" aria-label={`${i + 1}: ${h.name}`}>
      {images.length > 0 && (
        <div className="spot-media">
          <VenueSlides images={images} alt={h.name} delay={5000 + i * 1200} />
          {h.credit && (
            <a className="spot-credit" href={h.creditUrl || undefined} target="_blank" rel="noopener noreferrer">Photo: {h.credit}</a>
          )}
        </div>
      )}
      <div className="venue-body">
        <div className="venue-top">
          <span className="venue-label">Recommended Stay</span>
        </div>
        <h3 className="venue-name">{h.name}</h3>
        {h.address && <p className="venue-addr">{h.address}</p>}
        {h.note && <p className="stay-note">{h.note}</p>}
        {h.bookingCode && <BookingCode code={h.bookingCode} />}
        {h.phone && (
          <p className="stay-call">
            Room reservations{h.phoneLabel ? ` · ${h.phoneLabel}` : ""}
            <a href={telHref(h.phone)}>{h.phone}</a>
          </p>
        )}
        {h.mapUrl && (
          <div className="venue-map">
            <QR value={h.mapUrl} label={`QR code: directions to ${h.name}`} />
            <div className="venue-map-text">
              <p className="venue-scan">Scan the code or</p>
              <a className="venue-btn" href={h.mapUrl} target="_blank" rel="noopener noreferrer">
                <span>Get Directions</span>
                <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </a>
              <p className="venue-via">
                opens in Google Maps
                {h.wazeUrl && <> · or <a href={h.wazeUrl} target="_blank" rel="noopener noreferrer">open in Waze</a></>}
              </p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

// The hotels side by side in a row that scrolls left and right: swipe on phones, arrows (or swipe/trackpad) on computers.
// Cards snap into place; the dots show where you are and jump to a hotel.
function StayCarousel({ hotels }: { hotels: Hotel[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [ends, setEnds] = useState({ start: true, end: hotels.length < 2 });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const cards = Array.from(el.children) as HTMLElement[];
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, bestD = Infinity;
      cards.forEach((c, k) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bestD) { bestD = d; best = k; } });
      setAt(best);
      setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [hotels.length]);

  const go = (k: number) => {
    const el = track.current, card = el?.children[Math.max(0, Math.min(hotels.length - 1, k))] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: "smooth" });
  };

  if (hotels.length === 1) return <div className="venues stay-list is-single"><HotelCard h={hotels[0]} i={0} /></div>;
  return (
    <div className="stay-carousel reveal d1" role="region" aria-roledescription="carousel" aria-label="Recommended places to stay">
      <button type="button" className="stay-arrow stay-prev" onClick={() => go(at - 1)} disabled={ends.start} aria-label="Previous hotel">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <div ref={track} className="stay-track" tabIndex={0}>
        {hotels.map((h, i) => <HotelCard key={h.name + i} h={h} i={i} />)}
      </div>
      <button type="button" className="stay-arrow stay-next" onClick={() => go(at + 1)} disabled={ends.end} aria-label="Next hotel">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
      </button>
      <div className="stay-dots">
        {hotels.map((h, i) => (
          <button key={h.name + i} type="button" className={i === at ? "is-on" : ""} onClick={() => go(i)} aria-label={`Show ${h.name}`} aria-current={i === at} />
        ))}
      </div>
    </div>
  );
}

export default function WhereToStay() {
  const a = useWedding().accommodation;
  const banner = usePhotoSlot("stay");
  const hotels = (a?.hotels ?? []).filter((h) => !h.hidden && h.name);
  if (!hotels.length) return null;
  return (
    <section id="where-to-stay" className="stay-sec">
      <div className={`dress-hero ${banner.m || banner.d ? "" : "no-photo"}`}>
        <div className="bg-photo"><Photo name="stay" alt="" /></div>
        <div className="shade" />
        <div className="inner reveal">
          {a.eyebrow && <p className="eyebrow">{a.eyebrow}</p>}
          <h2 className="title">{a.title || "Where to Stay"}</h2>
          <div className="rule" />
        </div>
      </div>
      <div className="section container" style={{ paddingTop: 30 }}>
        {a.intro && <p className="lead center stay-intro reveal">{a.intro}</p>}
        <StayCarousel hotels={hotels} />
        {a.note && <p className="stay-foot reveal">{a.note}</p>}
      </div>
    </section>
  );
}
