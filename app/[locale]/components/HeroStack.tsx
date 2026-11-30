"use client";

// Hero background — the tools I use float around the portrait as small white tiles. They pop in
// after the intro, bob gently, follow the mouse by depth (near ones move more) and drift outward
// and fade as you scroll away. On phones only the outer few show.
import Image from "next/image";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

// x / y in % of the hero; size in px; depth 0.3 (far) to 1 (near). Kept clear of the centre column.
const ICONS = [
  { src: "/vue.svg", x: 9, y: 16, size: 64, depth: 1, rot: -8 },
  { src: "/typescript.png", x: 21, y: 34, size: 46, depth: 0.5, rot: 6 },
  { src: "/php.png", x: 7, y: 52, size: 58, depth: 0.8, rot: 4 },
  { src: "/tailwind.webp", x: 20, y: 70, size: 44, depth: 0.4, rot: -5 },
  { src: "/laravel.svg", x: 10, y: 84, size: 52, depth: 0.7, rot: 8, mobile: true },
  { src: "/nuxt.svg", x: 89, y: 15, size: 58, depth: 0.9, rot: 7, mobile: true },
  { src: "/react-native.png", x: 77, y: 30, size: 44, depth: 0.45, rot: -6 },
  { src: "/javascript.png", x: 92, y: 46, size: 50, depth: 0.7, rot: -4 },
  { src: "/sql.png", x: 79, y: 62, size: 46, depth: 0.5, rot: 5 },
  { src: "/nodejs.svg", x: 90, y: 80, size: 56, depth: 0.85, rot: -7, mobile: true },
];

export default function HeroStack() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const tiles = gsap.utils.toArray<HTMLElement>(".hs-tile");
      tiles.forEach((el) => gsap.set(el, { rotation: Number(el.dataset.rot) }));
      gsap.from(tiles, { autoAlpha: 0, scale: 0.3, duration: 1, ease: "back.out(2)", stagger: 0.07, delay: 1 });
      if (prefersReducedMotion()) return;

      tiles.forEach((el) => {
        gsap.to(el, {
          y: gsap.utils.random(-14, 14),
          rotation: `+=${gsap.utils.random(-6, 6)}`,
          duration: gsap.utils.random(2.6, 4.2),
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: 1.6,
        });
      });

      // Mouse parallax and scroll scatter each get their own wrapper layer, so they never fight the
      // bobbing tile (or each other) over the same transform.
      const movers = gsap.utils.toArray<HTMLElement>(".hs-mouse").map((el) => ({
        x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }),
        depth: Number(el.dataset.depth),
      }));
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => {
          m.x(-nx * 60 * m.depth);
          m.y(-ny * 40 * m.depth);
        });
      };
      window.addEventListener("pointermove", onMove);

      gsap.utils.toArray<HTMLElement>(".hs-scroll").forEach((el) => {
        const side = Number(el.dataset.x) < 50 ? -1 : 1;
        const depth = Number(el.dataset.depth);
        gsap.to(el, {
          x: side * 120 * depth,
          y: -80 * depth,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "60% top", scrub: true },
        });
      });

      return () => window.removeEventListener("pointermove", onMove);
    },
    { scope: root }
  );

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {ICONS.map((icon) => (
        <div
          key={icon.src}
          className={cn("hs-scroll absolute", !icon.mobile && "hidden md:block")}
          style={{ left: `${icon.x}%`, top: `${icon.y}%` }}
          data-x={icon.x}
          data-depth={icon.depth}
        >
          <div className="hs-mouse" data-depth={icon.depth}>
            {/* Centring lives on its own layer: GSAP owns the transforms of the layers around it. */}
            <div className="-translate-x-1/2 -translate-y-1/2">
              <div
                data-rot={icon.rot}
                className="hs-tile grid place-items-center rounded-2xl border border-black/5 bg-white shadow-[0_12px_30px_-12px_rgba(76,29,149,0.35)] dark:border-white/10 dark:bg-zinc-900"
                style={{
                  width: icon.size,
                  height: icon.size,
                  opacity: 0.55 + icon.depth * 0.45,
                  filter: icon.depth < 0.5 ? "blur(1px)" : undefined,
                }}
              >
                <Image src={icon.src} alt="" width={icon.size} height={icon.size} className="size-[58%] object-contain" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
