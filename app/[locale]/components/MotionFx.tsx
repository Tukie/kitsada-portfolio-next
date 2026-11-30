"use client";

// Page-wide motion, driven by data attributes so each section only marks what it wants:
// - a thin progress bar at the top that fills as you scroll the page
// - [data-reveal]       section titles: words rise in from a mask when they scroll into view
// - [data-stagger]      grids: children rise in one after another, rippling out from the first
// - .fx-card            cards: a soft light follows the cursor (CSS in globals.css; this sets --mx/--my)
// - [data-tilt]         cards that lean toward the mouse in 3D
// - [data-magnetic]     buttons that pull toward the cursor and spring back
// Mount once, after the sections, so everything it looks for is already in the page.
import { useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

export default function MotionFx() {
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.fromTo(
      bar.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.3 },
      }
    );

    // Card light: one listener for every card on the page.
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.<HTMLElement>(".fx-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    const cleanups = [() => document.removeEventListener("pointermove", onMove)];

    if (prefersReducedMotion()) return () => cleanups.forEach((c) => c());

    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      const split = SplitText.create(el, { type: "words", mask: "words" });
      // Thai marks sit above and below the line box; give each mask headroom so they aren't clipped.
      gsap.set(split.masks, { paddingTop: "0.35em", marginTop: "-0.35em", paddingBottom: "0.2em", marginBottom: "-0.2em" });
      gsap.from(split.words, {
        yPercent: 110,
        duration: 1,
        ease: "expo.out",
        stagger: 0.06,
        scrollTrigger: { trigger: el, start: "top 85%" },
      });
    });

    gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((grid) => {
      gsap.from(grid.children, {
        autoAlpha: 0,
        y: 50,
        scale: 0.95,
        duration: 0.9,
        ease: "expo.out",
        stagger: { each: 0.08, grid: "auto", from: "start" },
        scrollTrigger: { trigger: grid, start: "top 85%" },
      });
    });

    // Only with a real mouse: tilt and magnet make no sense under a finger.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      gsap.utils.toArray<HTMLElement>("[data-tilt]").forEach((el) => {
        gsap.set(el, { transformPerspective: 1200 });
        const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" });
        const ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
          ry(((e.clientX - r.left) / r.width - 0.5) * 8);
        };
        const leave = () => {
          rx(0);
          ry(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-magnetic]").forEach((el) => {
        const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
        const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          x((e.clientX - (r.left + r.width / 2)) * 0.3);
          y((e.clientY - (r.top + r.height / 2)) * 0.3);
        };
        const leave = () => {
          gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)", overwrite: true });
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      });
    }

    // Splitting changes text layout, so measure the triggers again.
    ScrollTrigger.refresh();
    return () => cleanups.forEach((c) => c());
  });

  return (
    <div
      ref={bar}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-primary"
    />
  );
}
