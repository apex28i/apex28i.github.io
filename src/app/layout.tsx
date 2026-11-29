import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const display = Geist({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-ar", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL("https://apex28i.github.io"),
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#0F1012", colorScheme: "dark" };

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
    <html lang="en" className={`${display.variable} ${mono.variable} ${arabic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}.intro{display:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
