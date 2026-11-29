"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Content } from "@/content";

const Journey = dynamic(() => import("./Journey"), { ssr: false });

/** Loads three.js only when the device will actually run the journey. */
export default function JourneyLoader(props: { c: Content; dir: "ltr" | "rtl" }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(document.documentElement.getAttribute("data-scene") === "on");
  }, []);
  return on ? <Journey {...props} /> : null;
}
