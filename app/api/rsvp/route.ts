import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { scriptPost } from "@/lib/appsScript";
import { getContent } from "@/lib/content";
import { WISHES_TAG } from "@/lib/wishes";
import { entourageByName, entourageKeys, guestByName, searchGuests } from "@/lib/guestList";
import { nameKey, slugify } from "@/lib/wedding";

type Row = { row: number; name: string; attending: string; guests: number; phone: string; message: string; guestLink: string; companions?: string };

const splitNames = (v: string) => v.split(/\s*[,;\n]\s*/).map((x) => x.trim()).filter(Boolean);

/** The newest RSVP row of an entourage member: their personal-link row, or one under their name. */
async function entourageRow(name: string): Promise<Row | undefined> {
  const res = await scriptPost("rsvps");
  if (!res.ok) throw new Error(res.error || "Could not read RSVPs");
  const key = nameKey(name);
  const rows = (res.rows as Row[] | undefined) ?? [];
  return [...rows].reverse().find((r) => (r.guestLink && nameKey(r.guestLink) === key) || nameKey(r.name) === key);
}

// Public RSVP search (search mode): GET /api/rsvp?q=<name>  →  { ok, matches: [{ name, pax, entourage? }], suggestions: [...] }
// An entourage member's current reply: GET /api/rsvp?entourage=<exact name>  →  { ok, seats, hasMessage, companions }
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const q = params.get("q") ?? "";
  const who = params.get("entourage");
  try {
    if (who) {
      const ent = await entourageByName(who.slice(0, 120));
      if (!ent) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
      const row = await entourageRow(ent.name);
      const seats = row && row.attending === "yes" ? Math.max(1, Math.min(ent.pax, Number(row.guests) || 1)) : ent.pax;
      const companions = row && row.attending === "yes" ? splitNames(row.companions ?? "").slice(0, seats - 1) : [];
      return NextResponse.json({ ok: true, seats, hasMessage: Boolean(row?.message), companions }, { headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ ok: true, ...(await searchGuests(q)) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("RSVP search failed", e);
    return NextResponse.json({ ok: false, error: "We couldn’t search the guest list. Please try again." }, { status: 502 });
  }
}

const PHONE = /^\+?[0-9][0-9 ()\-.]{6,19}$/;

// Public RSVP endpoint — forwards to the Apps Script so its URL stays private.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return NextResponse.json({ ok: false, error: "Invalid RSVP." }, { status: 400 });
  const clip = (v: unknown, n: number) => String(v ?? "").slice(0, n);
  const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
  let name = clip(b.name, 120).trim();
  if (b.entourage === true) return entourageUpdate(name, b);
  const attending = b.attending === "yes" ? "yes" : b.attending === "no" ? "no" : "";
  if (!name || !attending) return bad("Name and attendance are required.");
  const phone = clip(b.phone, 30).trim();
  if ((attending === "yes" || phone) && !PHONE.test(phone)) return bad("Please enter a valid phone number.");
  if (clip(b.message, 1000).trim().length < 3) return bad("Please leave a message for the couple.");

  // search mode: only encoded names can reply, and never for more seats than reserved for them
  const content = await getContent();
  const { rsvp } = content;
  // the Entourage answers only through their personal invite link (it also counts them in the RSVP list)
  if (entourageKeys(content).has(slugify(name))) {
    return bad("You’re part of our entourage! You have your own personal invitation. Please reply through the link we sent you.", 403);
  }
  let maxPax = Math.max(1, Math.min(10, Number(rsvp.maxGuests) || 1));
  if (rsvp.mode === "search") {
    const entry = await guestByName(name);
    if (!entry) return bad("We couldn’t find your name on the guest list. Please search again or message the couple.", 404);
    if (entry.confirmed) return bad("You’ve already confirmed. Thank you! If anything has changed, please message the couple.", 409);
    name = entry.name;
    maxPax = entry.pax;
  }

  const res = await scriptPost("rsvp", {
    name, attending, phone,
    guests: attending === "yes" ? Math.max(1, Math.min(maxPax, Number(b.guests) || 1)) : 0,
    message: clip(b.message, 1000),
    guestLink: clip(b.guestLink, 80),
    submittedAt: new Date().toISOString(),
  });
  if (res.ok) revalidateTag(WISHES_TAG); // new message shows on the wishes wall right away
  return NextResponse.json({ ok: res.ok, error: res.ok ? undefined : "Could not save your RSVP." }, { status: res.ok ? 200 : 502 });
}

/**
 * An entourage member found in the RSVP search: they already answered on their personal invitation, so here they only
 * change how many of their reserved seats they'll use and leave a message. Their existing RSVP row is updated, never duplicated.
 */
async function entourageUpdate(name: string, b: Record<string, unknown>) {
  const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
  const ent = await entourageByName(name);
  if (!ent?.entourage) return bad("We couldn’t find you in our entourage. Please search again or message the couple.", 404);
  const status = ent.entourage.status;
  if (status === "pending") return bad("Your personal invitation is still waiting for your reply. Please open the link we sent you to answer.", 403);
  const message = String(b.message ?? "").trim().slice(0, 1000);
  if (message && message.length < 3) return bad("Please write a few more words for the couple.");
  try {
    const row = await entourageRow(ent.name);
    const attending = status === "approved" ? "yes" : "no";
    const guests = attending === "yes" ? Math.max(1, Math.min(ent.pax, Number(b.guests) || 1)) : 0;
    if (!row && !message && attending === "no") return bad("Please write a message for the couple.");
    // the names of everyone coming with them: one per extra seat
    const companions = attending === "yes" && Array.isArray(b.companions)
      ? b.companions.map((n) => String(n ?? "").replace(/[,;\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80)) : [];
    if (attending === "yes" && (companions.length !== guests - 1 || companions.some((n) => n.length < 2))) {
      return bad(guests === 2 ? "Please enter the name of the person coming with you." : "Please enter the name of each person coming with you.");
    }
    const res = await scriptPost("updateRsvp", {
      row: row?.row ?? 0, expectName: row?.name ?? "", name: row?.name || ent.name, attending, guests,
      phone: row?.phone ?? "", message: message || row?.message || "", companions: companions.join(", "),
    });
    if (!res.ok) throw new Error(res.error || "updateRsvp failed");
    revalidateTag(WISHES_TAG);
    return NextResponse.json({ ok: true, guests });
  } catch (e) {
    console.error("Entourage RSVP update failed", e);
    return bad("We couldn’t save your changes just now. Please try again in a moment.", 502);
  }
}
