"use client";

// Skills — a labeled radial "mind map". A thin ring split into one colored arc per group (arc size
// follows the group's skill count), a stem from each arc to the group name, then a curved branch
// to every skill, named beside its icon on the outer side so it reads without hovering. The icon's
// ring shows the level (thick / thin / dashed) and so do the dots. Hovering a skill shows it in
// the middle and fades the other groups. Branches draw on scroll. Below md the map is too small,
// so it becomes one card per group.
//
// Layout is computed in a 1000×1000 box: the SVG draws the ring and branches, and the labels and
// icons are HTML placed on top with percentages, so they stay crisp.
import Image from "next/image";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { GROUPS, type Group, type Level, LEVEL_DOTS, LEVEL_RING, type SkillItem } from "./skill-data";

// ---- Geometry (1000×1000 box) ----
const C = 500;

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  // Rounded: server and browser trig can differ in the last digits, which breaks hydration.
  const round = (v: number) => Math.round(v * 100) / 100;
  return { x: round(C + r * Math.cos(a)), y: round(C + r * Math.sin(a)) };
};

const arcPath = (r: number, from: number, to: number) => {
  const a = polar(r, from);
  const b = polar(r, to);
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${b.x} ${b.y}`;
};

// Filled ring slice between two radii.
const pct = (v: number) => `${v / 10}%`;

type RadialLeaf = SkillItem & { deg: number; from: number; to: number };
type RadialGroup = Group & { index: number; from: number; to: number; mid: number; leaves: RadialLeaf[] };

// Each group gets a slice weighted by its skill count (+extra so small groups still have room);
// each skill gets an equal share of its group's slice. Groups go clockwise in `order`, with the
// first one centered on the right (0°).
function radialGroups(order: string[], { extra = 2, pad = 5 } = {}): RadialGroup[] {
  const groups = order.map((name) => GROUPS.find((g) => g.name === name)!);
  const total = groups.reduce((s, g) => s + g.skills.length + extra, 0);
  let start = -(((groups[0].skills.length + extra) / total) * 360) / 2;
  return groups.map((g, index) => {
    const span = ((g.skills.length + extra) / total) * 360;
    const from = start;
    const to = start + span;
    start = to;
    const n = g.skills.length;
    const step = (span - pad * 2) / n;
    const leaves = g.skills.map((s, i) => {
      const a = from + pad + step * i;
      return { ...s, from: a, to: a + step, deg: n === 1 ? (from + to) / 2 : a + step / 2 };
    });
    return { ...g, index, from, to, mid: (from + to) / 2, leaves };
  });
}

type Active = { name: string; level?: Level; color: string; group: string } | null;

// The label in the middle of the ring: "Skills", or the hovered skill / group.

const RING_R = 130;
const HUB_R = 235;
const LEAF_R = 370;

// The big groups sit on the sides, where names stack vertically; at the top and bottom of the
// circle names run sideways and would collide, so only small groups go there.
const ORDER = ["Frontend", "Mobile", "Database", "Backend", "Other", "Languages"];

const TREE = radialGroups(ORDER, { extra: 1.5, pad: 3 }).map((g) => {
  const hub = polar(HUB_R, g.mid);
  return {
    ...g,
    arc: arcPath(RING_R, g.from + 2, g.to - 2),
    stem: polar(RING_R + 8, g.mid),
    hub,
    nodes: g.leaves.map((l) => {
      const pos = polar(LEAF_R, l.deg);
      // Curve: bend through a point pushed out along the hub's direction.
      const ctrl = polar(HUB_R + 80, (g.mid + l.deg) / 2);
      const cos = Math.cos((l.deg * Math.PI) / 180);
      return { ...l, pos, path: `M ${hub.x} ${hub.y} Q ${ctrl.x} ${ctrl.y} ${pos.x} ${pos.y}`, side: cos > 0.25 ? "right" : cos < -0.25 ? "left" : "mid" };
    }),
  };
});

export default function Skill() {
  const root = useRef<HTMLElement>(null);
  const t = useTranslations("Skill");
  const [active, setActive] = useState<Active>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".mm-tree", start: "top 70%" } });
      tl.fromTo(".mm-arc", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", stagger: 0.08 })
        .from(".rd-center", { autoAlpha: 0, duration: 0.6 }, 0.3);
      TREE.forEach((g, i) => {
        const at = 0.5 + i * 0.12;
        tl.fromTo(`.mm-stem-${i}`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35 }, at)
          .from(`.mm-hub-${i}`, { autoAlpha: 0, scale: 0.6, duration: 0.4, ease: "back.out(2)" }, at + 0.25)
          .fromTo(`.mm-branch-${i}`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, stagger: 0.03 }, at + 0.4)
          .from(`.mm-leaf-${i}`, { autoAlpha: 0, scale: 0.6, duration: 0.45, ease: "back.out(2)", stagger: 0.03 }, at + 0.6);
      });
    },
    { scope: root }
  );

  const dim = (g: string) => active && active.group !== g;

  return (
    <section ref={root} id="skills" className="container mx-auto px-6 py-24 md:px-10 md:py-32">
      <SkillHeader />
      <SkillsSrList />

      {/* Narrower than the column so the outer labels have room. */}
      <div aria-hidden className="mm-tree relative mx-auto mt-6 hidden aspect-square w-[78%] max-w-[min(760px,82vh)] md:block">
        <svg viewBox="0 0 1000 1000" className="absolute inset-0 size-full overflow-visible">
          {TREE.map((g, i) => (
            <g key={g.name} className={cn("transition-opacity duration-300", dim(g.name) && "opacity-20")}>
              <path d={g.arc} pathLength={1} strokeDasharray="1 1" className="mm-arc" fill="none" stroke={g.color} strokeWidth={8} strokeLinecap="round" />
              <line className={`mm-stem-${i}`} pathLength={1} strokeDasharray="1 1" x1={g.stem.x} y1={g.stem.y} x2={g.hub.x} y2={g.hub.y} stroke={g.color} strokeWidth={2.5} />
              {g.nodes.map((n) => (
                <path key={n.name} className={`mm-branch-${i}`} d={n.path} pathLength={1} strokeDasharray="1 1" fill="none" stroke={g.color} strokeOpacity={0.5} strokeWidth={1.5} />
              ))}
            </g>
          ))}
        </svg>

        <RadialCenter active={active} width="20%" />

        {TREE.map((g, i) => (
          <div key={g.name} className={cn("pointer-events-none absolute inset-0 transition-opacity duration-300", dim(g.name) && "opacity-20")}>
            <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pct(g.hub.x), top: pct(g.hub.y) }}>
              <span className={`mm-hub-${i} flex items-center gap-1.5 rounded-full bg-background px-2 py-0.5 text-sm font-semibold whitespace-nowrap`}>
                <span className="size-2 rounded-full" style={{ backgroundColor: g.color }} />
                {g.name}
              </span>
            </span>

            {g.nodes.map((n) => (
              <button
                key={n.name}
                type="button"
                tabIndex={-1}
                onMouseEnter={() => setActive({ name: n.name, level: n.level, color: g.color, group: g.name })}
                onMouseLeave={() => setActive(null)}
                className="group/n pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: pct(n.pos.x), top: pct(n.pos.y) }}
              >
                <span className={`mm-leaf-${i} relative block`}>
                  <span
                    className={cn("grid size-10 place-items-center rounded-full bg-white transition-[scale] duration-300 group-hover/n:scale-110", LEVEL_RING[n.level])}
                    style={{ borderColor: g.color }}
                  >
                    <Image src={`/${n.icon}`} alt="" width={26} height={26} className="size-5 object-contain" />
                  </span>
                  {/* Name and level dots on the outer side of the icon. */}
                  <span
                    className={cn(
                      "absolute top-1/2 flex -translate-y-1/2 flex-col gap-1 text-[13px] leading-none font-medium whitespace-nowrap",
                      n.side === "right" && "left-full ml-2 items-start",
                      n.side === "left" && "right-full mr-2 items-end",
                      n.side === "mid" && "top-auto left-1/2 mt-1 -translate-x-1/2 translate-y-0 items-center",
                      n.side === "mid" && (n.deg < 0 || n.deg > 180 ? "bottom-full mb-1" : "top-full")
                    )}
                  >
                    {n.name}
                    <LevelDots level={n.level} color={g.color} />
                  </span>
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>

      <p className="mt-6 hidden text-center text-sm text-foreground/50 md:block">{t("hint")}</p>

      <MobileSkillCards />
    </section>
  );
}

// The label in the middle of the ring: "Skills", or the hovered skill / group.
function RadialCenter({ active, className, width = "26%" }: { active: Active; className?: string; width?: string }) {
  const t = useTranslations("Skill");
  return (
    <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width }}>
      <div className={cn("rd-center flex flex-col items-center text-center", className)}>
        {active ? (
          <>
            <p className="font-display text-2xl leading-tight font-semibold lg:text-3xl">{active.name}</p>
            <p className="mt-1 text-sm font-medium" style={{ color: active.color }}>
              {active.level ? `${active.group} · ${t(active.level)}` : active.group}
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-3xl font-semibold tracking-wide uppercase lg:text-4xl">{t("center")}</p>
            <p className="mt-2 text-xs opacity-50">{t("hint")}</p>
          </>
        )}
      </div>
    </div>
  );
}
function SkillHeader({ className }: { className?: string }) {
  const t = useTranslations("Skill");
  return (
    <div className={className}>
      <h2 className="font-mono text-xs tracking-[0.25em] text-foreground/50 uppercase">03 — {t("eyebrow")}</h2>
      <p data-reveal className="mt-4 font-display text-4xl font-semibold md:text-5xl">{t("title")}</p>
    </div>
  );
}
// 1–3 dots for the level, in the group's color.
function LevelDots({ level, color, className }: { level: Level; color: string; className?: string }) {
  return (
    <span className={cn("flex items-center gap-1", className)}>
      {[0, 1, 2].map((d) => (
        <span
          key={d}
          className={cn("size-1.5 rounded-full", d >= LEVEL_DOTS[level] && "opacity-20")}
          style={{ backgroundColor: color }}
        />
      ))}
    </span>
  );
}
// Screen readers get the plain list; the options are visual.
function SkillsSrList() {
  const t = useTranslations("Skill");
  return (
    <ul className="sr-only">
      {GROUPS.map((g) => (
        <li key={g.name}>
          {g.name}: {g.skills.map((s) => `${s.name} (${t(s.level)})`).join(", ")}
        </li>
      ))}
    </ul>
  );
}
// Below md the radial variants are too small, so they all fall back to one card per group.
function MobileSkillCards({ className }: { className?: string }) {
  const t = useTranslations("Skill");
  return (
    <div aria-hidden data-stagger className={cn("mt-10 grid gap-4 md:hidden", className)}>
      {GROUPS.map((g) => (
        <div key={g.name} className="fx-card rounded-[1.75rem] border border-black/5 bg-white p-6 dark:border-white/10 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-xs font-medium tracking-[0.15em] uppercase">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: g.color }} />
              {g.name}
            </span>
            <span className="text-xs text-foreground/45">{t("skillsCount", { n: g.skills.length })}</span>
          </div>
          <ul className="mt-5 grid gap-3">
            {g.skills.map((s) => (
              <li key={s.name} className="flex items-center gap-3">
                <span
                  className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-white", LEVEL_RING[s.level])}
                  style={{ borderColor: g.color }}
                >
                  <Image src={`/${s.icon}`} alt="" width={28} height={28} className="size-5 object-contain" />
                </span>
                <span className="flex-1">{s.name}</span>
                <LevelDots level={s.level} color={g.color} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
