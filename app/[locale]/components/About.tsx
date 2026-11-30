"use client";

// About — a bento grid of cards, each with its own entrance:
// - every card rises in when it enters (cards in one row follow each other via data-delay)
// - statement: words ink in as it scrolls through
// - years: the number counts up and the "+" pops
// - strengths / education: the icon pops in, then the text lines rise
// Hover lifts a card and gives each icon a small move of its own.
// Contact details live in the Contact section, not here.
import dayjs from "dayjs";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { IconFileText, IconLayout, IconRocket, IconSchool } from "@tabler/icons-react";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const WORK_START = "2023-07-10";

// One icon per strength, each with its own hover move.
const STRENGTH_ICONS = [
  { Icon: IconRocket, hover: "group-hover:-translate-y-0.5 group-hover:translate-x-0.5" },
  { Icon: IconLayout, hover: "group-hover:rotate-90" },
  { Icon: IconFileText, hover: "group-hover:-rotate-12" },
];

type Strength = { title: string; body: string };

const card =
  "about-card fx-card group rounded-[1.75rem] border border-black/5 bg-white p-7 transition-[translate,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.3)] dark:border-white/10 dark:bg-zinc-900 md:p-8";
const iconWrap =
  "about-pop grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white";

export default function About() {
  const root = useRef<HTMLElement>(null);
  const t = useTranslations("About");
  const years = dayjs().diff(dayjs(WORK_START), "year");
  const strengths = t.raw("strengths") as Strength[];

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.utils.toArray<HTMLElement>(".about-card").forEach((el) => {
        const tl = gsap.timeline({
          delay: Number(el.dataset.delay ?? 0),
          // No `once: true`: a once-trigger that is already passed kills itself inside ScrollTrigger's
          // refresh loop (e.g. reloading mid-page) and crashes it. Default toggleActions play once anyway.
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
        tl.from(el, { autoAlpha: 0, y: 60, scale: 0.96, duration: 1, ease: "expo.out" });

        const pops = el.querySelectorAll(".about-pop");
        if (pops.length) tl.from(pops, { scale: 0, rotate: -60, duration: 0.8, ease: "back.out(2)" }, 0.25);

        const lines = el.querySelectorAll(".about-in");
        if (lines.length) tl.from(lines, { autoAlpha: 0, y: 18, duration: 0.7, ease: "power3.out", stagger: 0.08 }, 0.35);

        const count = el.querySelector(".about-count");
        if (count) {
          const c = { v: 0 };
          tl.to(c, { v: years, duration: 1.4, ease: "power2.out", onUpdate: () => void (count.textContent = String(Math.round(c.v))) }, 0.2);
        }
      });

      // Thai has no spaces between words, so the Thai copy is spaced at phrase breaks: each
      // phrase inks in as one "word". Split once, without autoSplit: word spans wrap on their
      // own, and re-splitting from autoSplit creates a ScrollTrigger in the middle of a
      // ScrollTrigger refresh, which crashes the page on reload.
      const split = SplitText.create(".about-statement", { type: "words" });
      gsap.fromTo(
        split.words,
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: ".about-statement", start: "top 80%", end: "bottom 45%", scrub: true },
        }
      );
    },
    { scope: root }
  );

  return (
    <section ref={root} id="about" className="container mx-auto px-6 py-24 md:px-10 md:py-32">
      <h2 className="mb-8 font-mono text-xs tracking-[0.25em] text-foreground/50 uppercase">01 — {t("eyebrow")}</h2>

      <div className="grid gap-4 md:grid-cols-3">
        <div className={cn(card, "flex items-end md:col-span-2")}>
          <p className="about-statement font-display text-[clamp(1.6rem,3.2vw,2.75rem)] leading-[1.25] font-medium">
            {t("statement", { years })}
          </p>
        </div>

        <div
          data-delay="0.12"
          className={cn(card, "fx-light flex flex-col justify-between gap-10 border-transparent bg-primary text-white dark:border-transparent dark:bg-primary")}
        >
          <p className="font-display text-[clamp(4.5rem,9vw,7.5rem)] leading-none font-semibold">
            <span className="about-count">{years}</span>
            <span className="about-pop inline-block">+</span>
          </p>
          <p className="about-in text-white/80">{t("yearsLabel")}</p>
        </div>

        {strengths.map((s, i) => {
          const { Icon, hover } = STRENGTH_ICONS[i] ?? STRENGTH_ICONS[0];
          return (
            <div key={s.title} data-delay={i * 0.12} className={cn(card, "flex flex-col")}>
              <div className="flex items-center justify-between">
                <span className={iconWrap}>
                  <Icon size={22} className={cn("transition-transform duration-500 ease-out", hover)} />
                </span>
                <span className="about-in font-mono text-xs text-foreground/40">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="about-in mt-10 font-display text-2xl font-semibold">{s.title}</h3>
              <p className="about-in mt-2 text-foreground/60">{s.body}</p>
            </div>
          );
        })}

        <div className={cn(card, "flex flex-col gap-4 md:col-span-3 md:flex-row md:items-center md:gap-6")}>
          <span className={iconWrap}>
            <IconSchool size={22} className="transition-transform duration-500 ease-out group-hover:-rotate-12" />
          </span>
          <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-6">
            <span className="about-in font-mono text-xs tracking-[0.25em] text-foreground/50 uppercase">{t("educationLabel")}</span>
            <span className="about-in font-display text-xl">{t("educationValue")}</span>
            <span className="about-in text-sm text-foreground/50">{t("educationNote")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
