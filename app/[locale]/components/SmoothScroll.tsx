"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// Site-wide smooth scrolling (Lenis), driven by GSAP's ticker so ScrollTrigger animations stay
// in sync with the smoothed scroll. It also smooths in-page anchor links like `#about`.
// Inner scroll areas that must scroll on their own need `data-lenis-prevent`.
export default function SmoothScroll() {
  const lenisRef = useRef<LenisRef>(null);

  // Tell ScrollTrigger about every Lenis scroll. useLenis waits for the instance to exist,
  // which a plain mount effect would not (Lenis is created in ReactLenis's own effect).
  useLenis(ScrollTrigger.update);

  useEffect(() => {
    const tick = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ lerp: 0.09, anchors: true, autoRaf: false }}
    />
  );
}
