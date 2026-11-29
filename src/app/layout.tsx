import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight, IBM_Plex_Mono, Amiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-serif", display: "swap" });
const sans = Inter_Tight({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono", display: "swap" });
const arSerif = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--f-ar-serif", display: "swap", preload: false });
const arSans = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--f-ar-sans", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL("https://apex28i.github.io"),
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#12110E", colorScheme: "light" };

/* Before first paint: language and direction for /ar. That is the only script the page needs to start. */
const boot = `(function(){var d=document.documentElement;if(location.pathname.indexOf('/ar')===0){d.lang='ar';d.dir='rtl';}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable} ${arSerif.variable} ${arSans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
