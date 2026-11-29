type LenisLike = { scrollTo: (t: Element | number, o?: { offset?: number; immediate?: boolean }) => void };

/** Scroll to a section, smoothly through Lenis when it is running. */
export function goTo(hash: string) {
  const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
  const el = hash === "#top" ? null : document.querySelector(hash);
  if (lenis) lenis.scrollTo(el ?? 0, { offset: el ? -70 : 0 });
  else if (el) el.scrollIntoView({ behavior: "smooth" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
  history.replaceState(null, "", hash);
}

export function downloadCv() {
  const a = document.createElement("a");
  a.href = "/Zuhair-Saleh-CV.pdf";
  a.download = "Zuhair-Saleh-CV.pdf";
  a.click();
}
