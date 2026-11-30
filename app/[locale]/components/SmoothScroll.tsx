"use client";

import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

// Site-wide smooth scrolling (Lenis). It also smooths in-page anchor links like `#about`.
// Inner scroll areas that must scroll on their own need `data-lenis-prevent`.
export default function SmoothScroll() {
  return <ReactLenis root options={{ lerp: 0.09, anchors: true, autoRaf: true }} />;
}
