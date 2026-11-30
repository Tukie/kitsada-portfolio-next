"use client";

// Experience — sticky timeline. Left: heading and total time in work, pinned with CSS sticky.
// Right: the current job as a card (a line runs down the bullets as you scroll and each bullet
// lights up as the line reaches it; stack chips pop in), then the internship as a one-line card.
import dayjs from "dayjs";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { IconBriefcase } from "@tabler/icons-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const WORK_START = "2023-07-10";

type Job = { company: string; position: string; period: string; bullets: string[]; stack: string[] };

const card =
  "exp-card fx-card rounded-[1.75rem] border border-black/5 bg-white p-7 dark:border-white/10 dark:bg-zinc-900 md:p-10";

export default function Experiences() {
  const root = useRef<HTMLElement>(null);
  const t = useTranslations("Experience");
  const job = t.raw("job") as Job;

  const start = dayjs(WORK_START);
  const years = dayjs().diff(start, "year");
  const months = dayjs().diff(start.add(years, "year"), "month");
  const duration = [years && t("years", { n: years }), months && t("months", { n: months })].filter(Boolean);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // Heading column.
      gsap.from(".exp-head", {
        autoAlpha: 0,
        y: 30,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
      gsap.from(".exp-duration-inner", {
        yPercent: 110,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: ".exp-duration", start: "top 85%" },
      });

      // Cards rise in.
      gsap.utils.toArray<HTMLElement>(".exp-card").forEach((el) => {
        gsap.from(el, {
          autoAlpha: 0,
          y: 60,
          scale: 0.96,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });

      // The line runs down the bullets; each bullet lights up as the line reaches it.
      const items = gsap.utils.toArray<HTMLElement>(".exp-item");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".exp-bullets", start: "top 70%", end: "bottom 50%", scrub: true },
      });
      tl.fromTo(".exp-line", { scaleY: 0 }, { scaleY: 1, ease: "none", duration: 1 }, 0);
      items.forEach((li, i) => {
        const at = (i + 0.15) / items.length;
        tl.fromTo(li.querySelector(".exp-dot"), { scale: 0 }, { scale: 1, duration: 0.08, ease: "none" }, at);
        tl.fromTo(li.querySelector(".exp-text"), { opacity: 0.25 }, { opacity: 1, duration: 0.12, ease: "none" }, at);
      });

      gsap.from(".exp-chip", {
        autoAlpha: 0,
        scale: 0.6,
        duration: 0.6,
        ease: "back.out(2)",
        stagger: 0.05,
        scrollTrigger: { trigger: ".exp-stack", start: "top 90%" },
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="experience" className="container mx-auto px-6 py-24 md:px-10 md:py-32">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-28">
            <h2 className="exp-head font-mono text-xs tracking-[0.25em] text-foreground/50 uppercase">02 — {t("eyebrow")}</h2>
            <p data-reveal className="mt-4 font-display text-4xl font-semibold md:text-5xl">{t("title")}</p>
            <div className="exp-duration mt-10 font-display text-5xl leading-[1.05] font-semibold text-primary md:text-6xl">
              {duration.map((d) => (
                <span key={String(d)} className="-my-[0.25em] block overflow-hidden py-[0.25em]">
                  <span className="exp-duration-inner block">{d}</span>
                </span>
              ))}
            </div>
            <p className="exp-head mt-3 text-foreground/55">{t("totalLabel")}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 md:col-span-8">
          <article className={card}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-semibold md:text-3xl">{job.company}</h3>
                <p className="mt-1 text-foreground/60">{job.position}</p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-primary" />
                </span>
                {t("now")}
              </span>
            </div>
            <p className="mt-4 font-mono text-xs tracking-[0.2em] text-foreground/45 uppercase">{job.period}</p>

            <ol className="exp-bullets relative mt-8">
              {/* Track, and the line that fills it on scroll. Centered on the 15px markers. */}
              <span aria-hidden className="absolute top-3 bottom-3 left-[7px] w-px bg-foreground/10" />
              <span aria-hidden className="exp-line absolute top-3 bottom-3 left-[7px] w-px origin-top bg-primary" />
              {job.bullets.map((b) => (
                <li key={b} className="exp-item relative flex gap-5 py-3">
                  <span className="relative z-10 mt-1.5 grid size-[15px] shrink-0 place-items-center rounded-full border-2 border-primary bg-white dark:bg-zinc-900">
                    <span className="exp-dot size-[7px] rounded-full bg-primary" />
                  </span>
                  <span className="exp-text text-lg text-foreground/80">{b}</span>
                </li>
              ))}
            </ol>

            <ul className="exp-stack mt-8 flex flex-wrap gap-2">
              {job.stack.map((s) => (
                <li key={s} className="exp-chip rounded-full border border-foreground/15 px-3 py-1 text-sm text-foreground/70">
                  {s}
                </li>
              ))}
            </ul>
          </article>

          <article className={cn(card, "flex flex-col gap-3 md:flex-row md:items-center md:gap-6 md:py-7")}>
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
              <IconBriefcase size={22} />
            </span>
            <div className="flex-1">
              <p className="font-mono text-xs tracking-[0.25em] text-foreground/50 uppercase">{t("earlier.label")}</p>
              <p className="mt-1 font-semibold">{t("earlier.company")}</p>
            </div>
            <p className="text-sm text-foreground/55">
              {t("earlier.position")} · {t("earlier.period")}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
