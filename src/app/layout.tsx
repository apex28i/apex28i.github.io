import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });
const arSans = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--f-ar", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL("https://apex28i.github.io"),
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#E9E9E5", colorScheme: "light" };

/* Before first paint: language and direction for /ar. That is the only script the page needs to start. */
const boot = `(function(){var d=document.documentElement;if(location.pathname.indexOf('/ar')===0){d.lang='ar';d.dir='rtl';}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${arSans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
