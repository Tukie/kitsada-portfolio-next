"use client";

// Projects — pinned horizontal reel. On desktop the section pins and scrolling down slides the
// project panels sideways; each screenshot drifts inside its browser frame while it passes, and a
// counter + progress bar track where you are. On mobile the panels simply stack.
import Image from "next/image";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { IconArrowUpRight, IconBrandGithub } from "@tabler/icons-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

type Item = { title: string; kind: string; desc: string; stack: string[] };

const PROJECTS = [
  { link: "https://bung-kan-community-learning-center.vercel.app/", image: "/projects/learning-center.webp" },
  { link: "https://time-ad-pj.rf.gd/Time-ad-PJ/landing.php", image: "/projects/time-attendance.webp" },
  { link: "https://movie-app-psi-beryl.vercel.app/browse", image: "/projects/moviehub.webp" },
];

const GITHUB = "https://github.com/Tukie";

const pad = (n: number) => String(n).padStart(2, "0");
const host = (url: string) => new URL(url).host;

export default function Project() {
  const root = useRef<HTMLElement>(null);
  const t = useTranslations("Projects");
  const items = (t.raw("items") as Item[]).map((item, i) => ({ ...item, ...PROJECTS[i] }));

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      const mm = gsap.matchMedia();

      // Desktop: pin and slide the track sideways.
      mm.add("(min-width: 768px)", () => {
        const track = root.current!.querySelector<HTMLElement>(".pj-track")!;
        const view = track.parentElement!;
        const counter = root.current!.querySelector<HTMLElement>(".pj-current")!;
        const distance = () => track.scrollWidth - view.clientWidth;

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              counter.textContent = pad(Math.round(self.progress * (items.length - 1)) + 1);
            },
          },
        });

        gsap.fromTo(
          ".pj-bar",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
          }
        );

        if (reduce) return;

        gsap.from(".pj-head", {
          autoAlpha: 0,
          y: 30,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });

        gsap.utils.toArray<HTMLElement>(".pj-panel").forEach((panel, i) => {
          // Screenshot drifts against the slide, so it feels deeper than its frame.
          const shot = panel.querySelector(".pj-shot");
          if (shot) {
            gsap.fromTo(
              shot,
              { xPercent: -6 },
              {
                xPercent: 6,
                ease: "none",
                scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
              }
            );
          }

          // Text rises in as each panel arrives. The first one is already on screen when the pin
          // starts, so it plays as the section scrolls into view instead.
          gsap.from(panel.querySelectorAll(".pj-reveal"), {
            autoAlpha: 0,
            y: 40,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger:
              i === 0
                ? { trigger: root.current, start: "top 55%" }
                : { trigger: panel, containerAnimation: slide, start: "left 70%" },
          });
        });
      });

      // Mobile: stacked panels rise in one by one.
      mm.add("(max-width: 767px)", () => {
        if (reduce) return;
        gsap.utils.toArray<HTMLElement>(".pj-panel").forEach((panel) => {
          gsap.from(panel, {
            autoAlpha: 0,
            y: 60,
            duration: 1,
            ease: "expo.out",
            scrollTrigger: { trigger: panel, start: "top 88%" },
          });
        });
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="project"
      className="relative overflow-hidden py-24 md:flex md:h-svh md:flex-col md:justify-center md:py-0 md:pb-16"
    >
      <div className="container mx-auto px-6 md:px-10">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className="pj-head font-mono text-xs tracking-[0.25em] text-foreground/50 uppercase">04 — {t("eyebrow")}</h2>
            <p data-reveal className="mt-4 font-display text-4xl font-semibold md:text-5xl">{t("title")}</p>
          </div>

          <div className="pj-head hidden w-48 shrink-0 md:block">
            <p className="flex items-baseline justify-end gap-1 font-mono text-sm text-foreground/50">
              <span className="pj-current font-display text-3xl font-semibold text-primary">01</span>
              <span>/ {pad(items.length)}</span>
            </p>
            <div className="mt-3 h-px w-full bg-foreground/10">
              <div className="pj-bar h-px w-full origin-left bg-primary" />
            </div>
            <p className="mt-2 text-right text-xs text-foreground/45">{t("hint")}</p>
          </div>
        </div>

        <div className="mt-10 md:mt-12">
          <div className="pj-track flex flex-col gap-6 md:w-max md:flex-row md:gap-8">
            {items.map((p, i) => (
              <article
                key={p.link}
                data-tilt
                className="pj-panel fx-card grid gap-6 rounded-[1.75rem] border border-black/5 bg-white p-5 dark:border-white/10 dark:bg-zinc-900 md:min-h-[min(60svh,540px)] md:w-[min(80vw,1080px)] md:grid-cols-12 md:gap-10 md:p-8"
              >
                <div className="flex flex-col md:col-span-5">
                  <div className="pj-reveal flex items-baseline justify-between gap-4">
                    <span className="font-display text-6xl leading-none font-semibold text-primary/20 lg:text-7xl">{pad(i + 1)}</span>
                    <span className="font-mono text-xs tracking-[0.2em] text-foreground/45 uppercase">{p.kind}</span>
                  </div>
                  <h3 className="pj-reveal mt-6 font-display text-2xl leading-tight font-semibold md:mt-auto md:text-3xl lg:text-4xl">{p.title}</h3>
                  <p className="pj-reveal mt-3 text-foreground/65 lg:text-lg">{p.desc}</p>
                  <ul className="pj-reveal mt-5 flex flex-wrap gap-2">
                    {p.stack.map((s) => (
                      <li key={s} className="rounded-full border border-foreground/15 px-3 py-1 text-sm text-foreground/70">
                        {s}
                      </li>
                    ))}
                  </ul>
                  {/* Reveal, magnet and hover scale each on their own layer, so they never share a transform. */}
                  <div className="pj-reveal mt-6 w-fit">
                    <span data-magnetic className="inline-block">
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-transform hover:scale-[1.03]"
                      >
                        {t("view")}
                        <span className="sr-only">: {p.title}</span>
                        <IconArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </span>
                  </div>
                </div>

                <a
                  href={p.link}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={-1}
                  aria-hidden
                  className="group order-first flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-zinc-100 dark:border-white/10 dark:bg-zinc-800 md:order-last md:col-span-7"
                >
                  <span className="flex items-center gap-1.5 px-4 py-2.5">
                    <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="size-2.5 rounded-full bg-[#febc2e]" />
                    <span className="size-2.5 rounded-full bg-[#28c840]" />
                    <span className="ml-3 truncate rounded-md bg-white/70 px-3 py-0.5 font-mono text-[11px] text-foreground/50 dark:bg-white/10">
                      {host(p.link)}
                    </span>
                  </span>
                  <span className="relative block aspect-[16/10] overflow-hidden md:aspect-auto md:flex-1">
                    <span className="pj-shot absolute inset-y-0 -inset-x-[8%] block">
                      <Image
                        src={p.image}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </span>
                  </span>
                </a>
              </article>
            ))}

            <a
              href={GITHUB}
              target="_blank"
              rel="noreferrer"
              className="pj-panel group flex flex-col justify-between gap-10 rounded-[1.75rem] bg-primary p-7 text-primary-foreground md:w-[min(28vw,340px)] md:p-8"
            >
              <IconBrandGithub size={40} className="pj-reveal" />
              <div className="pj-reveal">
                <p className="font-display text-2xl font-semibold md:text-3xl">{t("more")}</p>
                <p className="mt-2 text-primary-foreground/75">{t("moreSub")}</p>
                <IconArrowUpRight
                  size={28}
                  className="mt-6 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
