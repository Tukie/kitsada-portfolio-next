// One place to register GSAP plugins. Import gsap and friends from here, not from "gsap" directly.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Entrance animations play on enter, and finish instantly when the page is already scrolled past
// them (a reload mid-page restores the scroll position). With the default "play none none none"
// those would stay hidden. Scrubbed triggers ignore toggleActions.
ScrollTrigger.defaults({ toggleActions: "play complete none none" });

export { gsap, ScrollTrigger, SplitText, useGSAP };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
