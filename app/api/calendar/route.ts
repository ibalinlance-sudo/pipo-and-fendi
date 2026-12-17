import { getContent } from "@/lib/content";
import { buildIcs } from "@/lib/date";

// The wedding as a real .ics address. Phones need a link they can open: iPhone/iPad Safari then shows its own
// "Add to Calendar" sheet, and Android hands the file to the calendar app. A file made in the page (blob) is
// ignored there, and blocked in in-app browsers.
export async function GET() {
  const ics = buildIcs(await getContent());
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="wedding.ics"',
      "Cache-Control": "public, max-age=300",
    },
  });
}
