"use client";

// Contact — the closing panel, an editorial index on the brand purple. The headline inks in word
// by word as you scroll; on the right, a numbered list (01 Email, 02 LINE, 03 Resume, 04 Ask AI).
// Hovering a row sweeps white across it. The AI questions open the chat with that question sent.
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useLenis } from "lenis/react";
import { IconArrowUp, IconArrowUpRight, IconCheck, IconCopy, IconDownload } from "@tabler/icons-react";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";
import { askAI } from "@/lib/ask-ai";

const EMAIL = "sadawutsunee.2885@gmail.com";
const LINE_ID = "nookkitsada1";
const LINE_URL = `https://line.me/ti/p/~${LINE_ID}`;

const RESUMES = [
  { lang: "EN", href: "/resume/resume-kitsada-butnam-en.pdf" },
  { lang: "TH", href: "/resume/resume-kitsada-butnam-th.pdf" },
];

const row =
  "ct-row group relative isolate flex items-start gap-5 border-b border-white/15 py-7 transition-colors duration-300 hover:text-primary md:gap-8 md:py-8";
const sweep =
  "pointer-events-none absolute inset-y-0 -inset-x-4 -z-10 origin-left scale-x-0 rounded-2xl bg-white transition-transform duration-500 ease-out group-hover:scale-x-100 md:-inset-x-6";
const caption =
  "font-mono text-xs tracking-[0.2em] text-white/60 uppercase transition-colors group-hover:text-primary/60";
const value = "mt-2 block font-display text-2xl font-semibold md:text-4xl";
const pill =
  "inline-flex items-center gap-2 rounded-full border border-white/30 text-sm transition-colors group-hover:border-primary/30 hover:bg-primary hover:text-white";

export default function Contact({ year }: { year: number }) {
  const root = useRef<HTMLElement>(null);
  const t = useTranslations("Contact");
  const questions = t.raw("ask.questions") as string[];
  const lenis = useLenis();
  const [user, domain] = EMAIL.split("@");

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const split = SplitText.create(".ct-title", { type: "words" });
      gsap.fromTo(
        split.words,
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.15,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 75%", end: "top 20%", scrub: true },
        }
      );

      gsap.from(".ct-row", {
        autoAlpha: 0,
        x: 60,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.09,
        scrollTrigger: { trigger: ".ct-list", start: "top 80%" },
      });
      gsap.from(".ct-q", {
        autoAlpha: 0,
        y: 16,
        duration: 0.6,
        ease: "expo.out",
        stagger: 0.06,
        scrollTrigger: { trigger: ".ct-qs", start: "top 92%" },
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="contact"
      className="relative mt-10 overflow-hidden rounded-t-[2.5rem] bg-primary pt-24 pb-36 text-primary-foreground md:rounded-t-[3.5rem] md:pt-32"
    >
      <div className="container mx-auto px-6 md:px-10">
        <div className="grid gap-14 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-5">
            <div className="md:sticky md:top-28">
              <p className="font-mono text-xs tracking-[0.25em] text-white/60 uppercase">05 — {t("eyebrow")}</p>
              <h2 className="ct-title mt-5 font-display text-5xl leading-[1.05] font-semibold md:text-7xl">{t("title")}</h2>
              <p className="mt-6 max-w-md text-lg text-white/75">{t("sub")}</p>
            </div>
          </div>

          <ol className="ct-list md:col-span-7">
            <li className={row}>
              <span aria-hidden className={sweep} />
              <Num n="01" />
              <div className="min-w-0 flex-1">
                <p className={caption}>{t("email")}</p>
                {/* Wrap after the @ only, never mid-word. */}
                <a href={`mailto:${EMAIL}`} className={value}>
                  {user}@<wbr />
                  {domain}
                </a>
              </div>
              <CopyButton label={t("copy")} copiedLabel={t("copied")} />
            </li>

            <li className={row}>
              <span aria-hidden className={sweep} />
              <Num n="02" />
              <a href={LINE_URL} target="_blank" rel="noreferrer" className="min-w-0 flex-1">
                <span className={`block ${caption}`}>LINE</span>
                <span className={value}>{LINE_ID}</span>
              </a>
              <IconArrowUpRight size={28} className="mt-1 shrink-0 transition-transform group-hover:rotate-45" />
            </li>

            <li className={row}>
              <span aria-hidden className={sweep} />
              <Num n="03" />
              <div className="min-w-0 flex-1">
                <p className={caption}>{t("resume")}</p>
                <div className="mt-3 flex gap-2">
                  {RESUMES.map((r) => (
                    <a key={r.lang} href={r.href} download className={`${pill} px-4 py-2 font-medium`}>
                      <IconDownload size={16} /> {r.lang}
                    </a>
                  ))}
                </div>
              </div>
            </li>

            <li className={row}>
              <span aria-hidden className={sweep} />
              <Num n="04" />
              <button type="button" onClick={() => askAI()} className="min-w-0 flex-1 text-left">
                <span className={`block ${caption}`}>{t("askCaption")}</span>
                <span className={value}>{t("ask.title")}</span>
              </button>
              <IconArrowUpRight size={28} className="mt-1 shrink-0 transition-transform group-hover:rotate-45" />
            </li>

            <li className="ct-qs flex flex-wrap gap-2 pt-6">
              {questions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => askAI(q)}
                  className="ct-q rounded-full bg-white/12 px-4 py-2 text-left text-sm text-white/90 transition-colors hover:bg-white hover:text-primary"
                >
                  {q}
                </button>
              ))}
            </li>
          </ol>
        </div>

        <footer className="mt-24 flex flex-col gap-4 border-t border-white/15 pt-6 text-sm text-white/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} · {t("credit")}
          </p>
          <button
            type="button"
            onClick={() => lenis?.scrollTo(0)}
            className="inline-flex w-fit items-center gap-2 transition-colors hover:text-white"
          >
            {t("top")}
            <IconArrowUp size={16} />
          </button>
        </footer>
      </div>
    </section>
  );
}

function Num({ n }: { n: string }) {
  return <span className="pt-1.5 font-mono text-sm text-white/50 transition-colors group-hover:text-primary/70">{n}</span>;
}

function CopyButton({ label, copiedLabel }: { label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      // No clipboard access (permissions or an insecure page): open the mail app instead.
      window.location.href = `mailto:${EMAIL}`;
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button type="button" onClick={copy} aria-label={copied ? copiedLabel : `${label} ${EMAIL}`} className={`${pill} mt-1 shrink-0 p-2.5`}>
      {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
    </button>
  );
}
