"use client";
import { useState } from "react";

export default function CopyEmail({ email, label, done }: { email: string; label: string; done: string }) {
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setOk(true);
      window.dispatchEvent(new CustomEvent("koki", { detail: { type: "copy" } }));
      setTimeout(() => setOk(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };
  return (
    <button type="button" className="btn btn-ghost" onClick={copy} aria-live="polite" data-magnetic>
      {ok ? done : label}
    </button>
  );
}
