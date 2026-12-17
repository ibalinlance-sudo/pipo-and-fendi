import type { Wedding } from "./wedding";

export const weddingDate = (w: Wedding) => new Date(w.dateISO);

// Month/day/year as they appear in the wedding's own timezone (taken from the ISO string, not the viewer's clock).
export function weddingParts(w: Wedding) {
  const [y, m, d] = w.dateISO.slice(0, 10).split("-").map(Number);
  return { year: y, month: m - 1, day: d };
}

export const weekdayOf = (w: Wedding) =>
  new Date(w.dateISO).toLocaleDateString("en-US", { weekday: "long", timeZone: "Asia/Manila" });

const pad = (n: number) => String(n).padStart(2, "0");
const utcStamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

function eventRange(w: Wedding) {
  const start = new Date(weddingDate(w).getTime() - 30 * 60 * 1000); // call time: 30 min before ceremony
  const end = new Date(weddingDate(w).getTime() + 8 * 60 * 60 * 1000);
  return { start, end };
}

const eventTitle = (w: Wedding) => `${w.groom} & ${w.bride}'s Wedding`;
const eventDetails = (w: Wedding) =>
  `Ceremony: ${w.ceremony.name}, ${w.ceremony.address} (${w.ceremony.time})\nReception: ${w.reception.name}${w.reception.address ? ", " + w.reception.address : ""} (${w.reception.time})`;

export function googleCalendarUrl(w: Wedding) {
  const { start, end } = eventRange(w);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: eventTitle(w),
    dates: `${utcStamp(start)}/${utcStamp(end)}`,
    details: eventDetails(w),
    location: `${w.ceremony.name}, ${w.ceremony.address}`,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

// Outlook "add event" page: on phones it opens Outlook on the web (or hands over to the Outlook app), which cannot
// import a downloaded .ics file. Times in UTC (ISO with Z).
export function outlookCalendarUrl(w: Wedding) {
  const { start, end } = eventRange(w);
  const q = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: eventTitle(w),
    startdt: start.toISOString(),
    enddt: end.toISOString(),
    body: eventDetails(w),
    location: `${w.ceremony.name}, ${w.ceremony.address}`,
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${q}`;
}

// RFC 5545: lines are folded at 75 octets (a CRLF then one space); iOS and Outlook reject or cut longer lines.
function fold(line: string) {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out: string[] = [];
  let cur = "", size = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (size + n > (out.length ? 74 : 75)) { out.push(cur); cur = ""; size = 0; }
    cur += ch; size += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

/** The wedding as an iCalendar file (one event, a reminder the day before), for Apple Calendar, Outlook and others. */
export function buildIcs(w: Wedding) {
  const { start, end } = eventRange(w);
  const esc = (s: string) => s.replace(/[,;\\]/g, (c) => "\\" + c).replace(/\r?\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//wedding//invite//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${utcStamp(start)}-wedding@invite`, `DTSTAMP:${utcStamp(new Date())}`,
    `DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(end)}`,
    `SUMMARY:${esc(eventTitle(w))}`, `DESCRIPTION:${esc(eventDetails(w))}`,
    `LOCATION:${esc(`${w.ceremony.name}, ${w.ceremony.address}`)}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Wedding tomorrow", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].map(fold).join("\r\n") + "\r\n";
}

/** Same file served from a real address (app/api/calendar): phones need this, see SaveTheDate. */
export const ICS_URL = "/api/calendar";

// Desktop: save the file straight from the page (opens in Calendar / Outlook from the downloads).
export function downloadIcs(w: Wedding) {
  const url = URL.createObjectURL(new Blob([buildIcs(w)], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "wedding.ics" });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
