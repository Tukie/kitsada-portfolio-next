"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// Site-wide smooth scrolling (Lenis), driven by GSAP's ticker so ScrollTrigger animations stay
// in sync with the smoothed scroll. It also smooths in-page anchor links like `#about`.
// Inner scroll areas that must scroll on their own need `data-lenis-prevent`.
export default function SmoothScroll() {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    const lenis = lenisRef.current?.lenis;
    const tick = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    lenis?.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      lenis?.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ lerp: 0.09, anchors: true, autoRaf: false }}
    />
  );
}
