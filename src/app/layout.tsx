import type { Metadata, Viewport } from "next";
import { Alexandria, Bricolage_Grotesque, IBM_Plex_Mono, IBM_Plex_Sans_Arabic, Instrument_Sans } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--font-display", display: "swap" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: "400", variable: "--font-mono", display: "swap" });
const arHead = Alexandria({ subsets: ["arabic", "latin"], weight: "700", variable: "--font-ar-head", display: "swap", preload: false });
const arText = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-ar", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL("https://apex28i.github.io"),
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#F6F7F3", colorScheme: "light" };
/* Runs before first paint: language and direction for /ar, and a "lite" flag for devices or
   connections that should not run continuous animation (data saver, 2G, <=2 GB memory, <=2 cores). */
const boot = `(function(){var d=document.documentElement;try{
if(location.pathname.indexOf('/ar')===0){d.lang='ar';d.dir='rtl';}
var n=navigator,cn=n.connection||{};
var lite=cn.saveData||/(^|-)2g$/.test(cn.effectiveType||'')||(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2);
if(lite)d.setAttribute('data-lite','1');
d.classList.add('js');
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable} ${arHead.variable} ${arText.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
