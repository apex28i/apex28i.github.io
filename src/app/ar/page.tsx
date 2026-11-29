import type { Metadata } from "next";
import Site from "@/components/Site";
import { content } from "@/content";

const c = content.ar;
export const metadata: Metadata = {
  title: c.ui.meta.title,
  description: c.ui.meta.description,
  alternates: { canonical: "/ar/", languages: { en: "/", ar: "/ar/" } },
  openGraph: { title: c.ui.meta.title, description: c.ui.meta.description, type: "website", url: "/ar/", locale: "ar_IQ", images: ["/og.png"] },
  twitter: { card: "summary_large_image", title: c.ui.meta.title, description: c.ui.meta.description, images: ["/og.png"] },
};

export default function Page() {
  return <Site locale="ar" />;
}
