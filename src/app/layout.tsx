import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-ar", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL("https://apex28i.github.io"),
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#FAFAF8", colorScheme: "light" };

/* Runs before first paint: sets language/direction for /ar, and decides once whether
   the WebGL journey runs (motion allowed, WebGL available, not a very low-end device). */
const boot = `(function(){var d=document.documentElement;try{
if(location.pathname.indexOf('/ar')===0){d.lang='ar';d.dir='rtl';}
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var c=document.createElement('canvas');var g=c.getContext('webgl2')||c.getContext('webgl');
if(g){var x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();}
var cores=navigator.hardwareConcurrency;
d.setAttribute('data-scene',(!rm&&g&&!(cores&&cores<=2))?'on':'off');
d.setAttribute('data-motion',rm?'reduce':'ok');
var seen=false;try{seen=!!sessionStorage.getItem('apex-intro')}catch(e){}
if(rm||seen)d.classList.add('no-intro');
d.classList.add('js');
}catch(e){d.setAttribute('data-scene','off');d.classList.add('js','no-intro');}})();`;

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
