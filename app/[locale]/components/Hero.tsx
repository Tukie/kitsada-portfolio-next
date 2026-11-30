"use client";

// Hero — centered "arch portrait". The portrait opens inside an arch and the name sits at the
// arch's foot, below the face (blend mode keeps it readable on both photo and background). On scroll the
// arch narrows, the photo drifts and the name's letter-spacing opens up. Behind it all, the tools I
// use float around (HeroStack).
import Image from "next/image";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import DownloadResume from "./DownloadResume";
import HeroStack from "./HeroStack";

export default function Hero({ years }: { years: number }) {
  const root = useRef<HTMLElement>(null);
  const t = useTranslations("Hero");
  const name = t("name");

  useGSAP(
    () => {
      gsap.set(root.current, { autoAlpha: 1 });
      if (prefersReducedMotion()) return;

      const arch = (inset: string) => `inset(${inset} round 999px 999px 0 0)`;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.fromTo(".hero-arch", { clipPath: arch("100% 0% 0% 0%") }, { clipPath: arch("0% 0% 0% 0%"), duration: 1.4, ease: "expo.inOut" })
        .from(".hero-photo", { scale: 1.35, duration: 1.6 }, 0)
        .from(".hero-name-inner", { yPercent: 110, duration: 1.1 }, 0.6)
        .from(".hero-fade", { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.08 }, 0.9);

      const scroll = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      // fromTo with explicit start: a plain .to() would record the arch mid-intro as its start value.
      gsap.fromTo(
        ".hero-arch",
        { clipPath: arch("0% 0% 0% 0%") },
        { clipPath: arch("0% 12% 0% 12%"), ease: "none", immediateRender: false, scrollTrigger: scroll }
      );
      gsap.to(".hero-photo", { yPercent: 10, ease: "none", scrollTrigger: scroll });
      gsap.to(".hero-name", { letterSpacing: "0.08em", ease: "none", scrollTrigger: scroll });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      className="hero-root invisible relative flex min-h-dvh flex-col items-center justify-center px-6 pt-20 pb-28 text-center"
    >
      {/* Hidden until the intro starts; without JavaScript there is no intro, so show it as is. */}
      <noscript>
        <style>{".hero-root{visibility:visible!important}"}</style>
      </noscript>
      <HeroStack />
      {/* Positioned so it paints over the floating tiles; no z-index, so the name's blend mode still
          reaches the page behind. */}
      <div className="relative flex w-full flex-col items-center">
        <p className="hero-fade font-mono text-xs tracking-[0.25em] text-foreground/50 uppercase">
          {t("role")}
        </p>

        {/* Arch width also follows screen height, so the whole hero fits in one screen under the header. */}
        <div className="hero-arch mt-8 aspect-[4/5] w-[min(68vw,360px,calc((100svh-28rem)*0.8))] overflow-hidden">
          <Image src="/profile.png" alt={name} width={480} height={600} priority className="hero-photo h-full w-full object-cover" />
        </div>
        {/* Pulled up by its own height so it sits on the shirt at the arch's foot, clear of the face. */}
        <h1 className="hero-name relative z-10 -mt-[1.1em] w-full font-display text-[clamp(2.8rem,9vw,8.5rem)] leading-none font-semibold whitespace-nowrap text-white mix-blend-difference">
          {/* The padding gives Thai marks above and below the letters room inside the mask. */}
          <span className="-my-[0.3em] block overflow-hidden py-[0.3em]">
            <span className="hero-name-inner block">{name}</span>
          </span>
        </h1>

        <p className="hero-fade mt-10 max-w-xl font-display text-2xl">{t("headline")}</p>
        <p className="hero-fade mt-3 max-w-xl text-foreground/60">{t("sub", { years })}</p>
        <div className="hero-fade mt-8">
          <span data-magnetic className="inline-block">
            <DownloadResume
              onDownloadResume={(lang) => window.open(`/resume/resume-kitsada-butnam-${lang}.pdf`, "_blank")}
            />
          </span>
        </div>
      </div>
    </section>
  );
}
