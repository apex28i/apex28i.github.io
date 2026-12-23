"use client";
import { useState } from "react";

export default function CopyEmail({ email, label, done }: { email: string; label: string; done: string }) {
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setOk(true);
      setTimeout(() => setOk(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };
  return (
    <button type="button" className="btn btn-white" onClick={copy} aria-live="polite">
      <span key={String(ok)} className="swap">{ok ? done : label}</span>
    </button>
  );
}
