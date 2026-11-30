/** Scroll to a section with the browser's own smooth scrolling (the CSS scroll-padding handles the header). */
export function goTo(hash: string) {
  const el = hash === "#top" ? null : document.querySelector(hash);
  if (el) el.scrollIntoView({ behavior: "smooth" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
  history.replaceState(null, "", hash);
}

export function downloadCv() {
  const a = document.createElement("a");
  a.href = "/Zuhair-Saleh-CV.pdf";
  a.download = "Zuhair-Saleh-CV.pdf";
  a.click();
  window.dispatchEvent(new CustomEvent("koki", { detail: { type: "cv" } }));
}
