"use client";
import { useEffect, useState } from "react";
import { weddingParts, googleCalendarUrl, outlookCalendarUrl, downloadIcs, ICS_URL, weekdayOf } from "@/lib/date";
import Photo from "./Photo";
import { useWedding } from "./WeddingProvider";
import { IconCalendar } from "./Icons";
import { defaultWedding } from "@/lib/wedding";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["S", "M", "T", "W", "T", "F", "S"];
const SLIDE_MS = 5500;

// Phones and tablets (iPadOS reports itself as a Mac, so count touch points too).
const isMobile = () =>
  /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
// Browsers inside Messenger, Facebook, Instagram, LINE, WeChat, TikTok… cannot hand a file to Calendar.
const isInApp = () => /FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|MicroMessenger|TikTok|musical_ly|Snapchat/i.test(navigator.userAgent);

export default function SaveTheDate() {
  const wedding = useWedding();
  const { year, month, day } = weddingParts(wedding);
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const weekCol = (first + day - 1) % 7;
  // full weeks: muted days from the neighbouring months fill the gaps
  const total = Math.ceil((first + days) / 7) * 7;
  const cells = Array.from({ length: total }, (_, i) => {
    const n = i - first + 1;
    if (n < 1) return { n: prevDays + n, muted: true };
    if (n > days) return { n: n - days, muted: true };
    return { n, muted: false };
  });

  // phones: crossfade through the Save the Date slides (computers keep the landscape photo)
  // a Save the Date phone photo picked in the dashboard (Section photos) leads the slideshow
  const sdM = wedding.photos.slots.savedate?.m;
  const customM = sdM && sdM !== defaultWedding.photos.slots.savedate.m ? sdM : undefined;
  const slides = [customM, ...(wedding.photos.savedateSlides ?? []).filter((s) => s !== customM)].filter(Boolean) as string[];
  const [slide, setSlide] = useState(0);
  // set after mount, so the server render and the first client render agree
  const [inApp, setInApp] = useState(false);
  useEffect(() => setInApp(isInApp()), []);
  useEffect(() => {
    if (slides.length < 2) return;
    const id = setInterval(() => setSlide((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(id);
  }, [slides.length]);
  const alt = `${wedding.groom} and ${wedding.bride}`;

  return (
    <section id="save-the-date" className={`savedate ${slides.length ? "has-slides" : ""}`}>
      <div className="sd-photo">
        <div className="bg-photo sd-static"><Photo name="savedate" alt={alt} /></div>
        {slides.length > 0 && (
          <div className="bg-photo sd-slides" style={{ "--slide-ms": `${SLIDE_MS}ms` } as React.CSSProperties}>
            {slides.map((src, i) => (
              <img key={src + i} className={i === slide % slides.length ? "on" : ""} src={src} alt={i === slide % slides.length ? alt : ""}
                loading="lazy" decoding="async" />
            ))}
          </div>
        )}
        <div className="shade" />
      </div>

      <div className="sd-card reveal">
        <div className="sd-paper">
          <p className="sd-title">Save the Date</p>
          <p className="sd-sub">for the wedding of {wedding.groom} &amp; {wedding.bride}</p>

          <div className="sd-date" aria-label={`${weekdayOf(wedding)}, ${MONTHS[month]} ${day}, ${year}`}>
            <span className="sd-month">{MONTHS[month]}</span>
            <div className="sd-row">
              <span className="sd-side">{weekdayOf(wedding)}</span>
              <span className="sd-day">{day}</span>
              <span className="sd-side">{year}</span>
            </div>
            <span className="sd-time">at {wedding.ceremony.time}</span>
          </div>

          <div className="sd-cal" role="grid" aria-label={`${MONTHS[month]} ${year}`}>
            {DOW.map((d, i) => <div key={i} className={`dow ${i === weekCol ? "on" : ""}`} aria-hidden>{d}</div>)}
            {cells.map((c, i) => {
              const target = !c.muted && c.n === day;
              return (
                <div key={i} className={`day ${c.muted ? "muted" : ""} ${target ? "target" : ""}`} aria-current={target ? "date" : undefined}>
                  {c.n}
                  {target && (
                    <svg className="sd-ink" viewBox="0 0 60 60" aria-hidden>
                      <path pathLength={1} d="M33 7C49 6 57 18 55 31c-2 15-17 24-31 21C10 49 3 36 7 23 11 12 22 5 38 8" />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>

          <div className="sd-actions">
            <a className="sd-btn" href={googleCalendarUrl(wedding)} target="_blank" rel="noopener noreferrer"><IconCalendar /> Google</a>
            {/* Apple: phones open the real .ics address (iOS shows "Add to Calendar", Android hands it to the calendar
                app); computers keep saving the file from the page */}
            <a className="sd-btn" href={ICS_URL} type="text/calendar"
              onClick={(e) => { if (!isMobile()) { e.preventDefault(); downloadIcs(wedding); } }}>
              <IconCalendar /> Apple
            </a>
            {/* Outlook: phones open Outlook's own "add event" page (Outlook mobile cannot import a downloaded file);
                computers get the .ics file, which opens in Outlook as before */}
            <a className="sd-btn" href={outlookCalendarUrl(wedding)} target="_blank" rel="noopener noreferrer"
              onClick={(e) => { if (!isMobile()) { e.preventDefault(); downloadIcs(wedding); } }}>
              <IconCalendar /> Outlook
            </a>
          </div>
          {inApp && <p className="sd-cal-tip">Opened from Messenger or another app? For Apple Calendar, tap ⋯ and choose <b>Open in browser</b> first.</p>}
        </div>
      </div>
    </section>
  );
}
