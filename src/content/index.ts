import en from "./en.json";
import arJson from "./ar.json";

export type Content = typeof en;
export type Locale = "en" | "ar";

// Type-checks that the Arabic file has exactly the same shape as the English one.
const ar: Content = arJson;

export const content: Record<Locale, Content> = { en, ar };
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");
