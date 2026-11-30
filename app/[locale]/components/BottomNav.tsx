"use client";

import { useEffect, useRef, useState } from "react";
import {
  IconBriefcase,
  IconLayoutGrid,
  IconMail,
  IconSparkles,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import AIChat from "./AIChat";

// Floating section menu, centered near the bottom of the screen.
// The center button opens the AI chat instead of jumping to a section.
const items = [
  { key: "about", target: "about", icon: IconUser },
  { key: "experience", target: "experience", icon: IconBriefcase },
  { key: "ai", target: null, icon: null },
  { key: "projects", target: "project", icon: IconLayoutGrid },
  { key: "contact", target: "contact", icon: IconMail },
] as const;

export default function BottomNav() {
  const t = useTranslations("Navbar");
  const [active, setActive] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const aiButton = useRef<HTMLButtonElement>(null);

  // Highlight the section in the middle of the screen.
  useEffect(() => {
    // Skills has no menu item, but is watched so nothing stays highlighted while it's on screen.
    const ids = [...items.flatMap((i) => (i.target ? [i.target] : [])), "skills"];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    // Nothing is active while the hero is on screen.
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.4) setActive(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2">
        {/* Layer 1 — glass bar with the section links. The middle slot only keeps room
            (and the label) for the AI button. */}
        <nav
          aria-label={t("sections")}
          className="flex items-end gap-1 rounded-[1.75rem] border border-black/5 bg-white px-2 py-2 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.35)] dark:border-white/10 dark:bg-zinc-900"
        >
          {items.map(({ key, target, icon: Icon }) => {
            if (!target) {
              return (
                <span key={key} aria-hidden className="flex min-w-16 flex-col items-center gap-1 px-1 pb-1">
                  <span className="h-[22px]" />
                  <span className="text-[11px] font-semibold whitespace-nowrap text-primary">{t(key)}</span>
                </span>
              );
            }

            const isActive = active === target;
            return (
              <a
                key={key}
                href={`#${target}`}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "flex min-w-16 flex-col items-center gap-1 rounded-2xl px-1 pb-1 no-underline transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-200 dark:hover:text-white"
                )}
              >
                <Icon size={22} stroke={isActive ? 2.2 : 1.6} />
                <span className={cn("text-[11px] whitespace-nowrap", isActive && "font-semibold")}>
                  {t(key)}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Layer 2 — the AI button floats over the middle slot and sticks out above the bar.
            Its hit area runs down over the label so the label is clickable too. */}
        <button
          ref={aiButton}
          type="button"
          onClick={() => setChatOpen((o) => !o)}
          aria-expanded={chatOpen}
          aria-label={t("ai")}
          className="group absolute -top-6 bottom-0 left-1/2 flex w-16 -translate-x-1/2 justify-center"
        >
          <span
            className={cn(
              "flex size-14 items-center justify-center rounded-full border-4 border-white bg-primary text-white transition-transform group-hover:scale-105 group-active:scale-95 dark:border-zinc-900",
              chatOpen && "ring-4 ring-primary/25"
            )}
          >
            {chatOpen ? <IconX size={24} stroke={2} /> : <IconSparkles size={24} stroke={2} />}
          </span>
        </button>

        {/* The chat pops up straight above the AI button. */}
        <AIChat isOpen={chatOpen} onOpenChange={setChatOpen} returnFocus={() => aiButton.current?.focus()} />
      </div>
    </>
  );
}
