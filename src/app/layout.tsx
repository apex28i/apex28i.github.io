import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import data from "@/content/data.json";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const description = `${data.name}, ${data.title} (${data.positioning}). ${data.tagline}`;

export const metadata: Metadata = {
  title: `${data.name} | ${data.title}`,
  description,
  keywords: ["Full-Stack Developer", "Flutter", "NestJS", "Mobile Developer", "Backend Developer", "Node.js", "TypeScript"],
  authors: [{ name: data.name }],
  openGraph: { title: `${data.name} | ${data.title}`, description, type: "website" },
  twitter: { card: "summary", title: `${data.name} | ${data.title}`, description },
};

export const viewport: Viewport = {
  themeColor: "#07070c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: data.name,
    jobTitle: data.title,
    email: `mailto:${data.contact.email}`,
    telephone: data.contact.phone,
    sameAs: [data.contact.github, data.contact.linkedin],
    knowsAbout: data.skills.flatMap((s) => s.items),
  };
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body>
        <noscript><style>{`.reveal{opacity:1!important;transform:none!important}`}</style></noscript>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
