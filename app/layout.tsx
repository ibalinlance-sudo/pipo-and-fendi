import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, EB_Garamond, Pinyon_Script } from "next/font/google";
import { getContent } from "@/lib/content";
import { shareMeta, siteUrl } from "@/lib/seo";
import { themeCss } from "@/lib/theme";
import "./globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-display" });
const garamond = EB_Garamond({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-body" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script" });

export async function generateMetadata(): Promise<Metadata> {
  const w = await getContent();
  const couple = `${w.groom} & ${w.bride}`;
  return {
    metadataBase: new URL(siteUrl),
    applicationName: couple,
    keywords: [...new Set([couple, `${w.groom} and ${w.bride}`, `${w.bride} and ${w.groom}`, `${w.groomFull} and ${w.brideFull}`, `${w.groom} and ${w.bride} wedding`, `${w.groomFull.split(" ").pop()} ${w.brideFull.split(" ").pop()} wedding`, "wedding", "wedding invitation", "Batangas wedding", "Alitagtag wedding", "Sefriya Farm and Orchard wedding", "garden wedding", `${w.groom} and ${w.bride} wedding invitation`, "RSVP", w.dateLabel, w.ceremony.name, w.reception.name, w.hashtag].filter(Boolean))],
    authors: [{ name: couple }],
    creator: couple,
    category: "wedding",
    appleWebApp: { capable: true, title: couple, statusBarStyle: "black-translucent" },
    formatDetection: { telephone: false, email: false, address: false },
    ...shareMeta(w),
  };
}

export const viewport: Viewport = { themeColor: "#fdf3e6", colorScheme: "light", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // fonts & colours chosen in the dashboard (validated in lib/theme.ts)
  const theme = themeCss((await getContent()).theme);
  // the dashboard keeps the original fonts, whatever the site uses
  const css = theme && `${theme}html:root:has(.db){--font-display:${cormorant.style.fontFamily};--font-body:${garamond.style.fontFamily};--font-script:${script.style.fontFamily}}`;
  return (
    <html lang="en" className={`${cormorant.variable} ${garamond.variable} ${script.variable}`}>
      {css && <head><style id="wedding-theme" dangerouslySetInnerHTML={{ __html: css }} /></head>}
      <body>{children}</body>
    </html>
  );
}
