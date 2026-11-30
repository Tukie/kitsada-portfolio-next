"use client";

// AI chat panel. It lives inside BottomNav's centered wrapper and pops up straight above the
// Ask AI button, growing out of it. It stays mounted while closed so the conversation is kept.
import { Fragment, useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { IconArrowUp, IconSparkles, IconX } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { ASK_AI_EVENT } from "@/lib/ask-ai";

interface Message {
  id: number;
  text: string;
  sender: "user" | "ai";
}

// The model answers in light markdown: **bold** and "- " lists. Render just those.
function renderInline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  );
}

function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (!list.length) return;
    blocks.push(
      <ul key={blocks.length} className="list-disc space-y-1 pl-5">
        {list.map((item, i) => (
          <li key={i}>{renderInline(item)}</li>
        ))}
      </ul>
    );
    list = [];
  };
  text.split("\n").forEach((raw) => {
    const line = raw.trim();
    const bullet = line.match(/^(?:[-*•]|\d+\.)\s+(.*)$/);
    if (bullet) return void list.push(bullet[1]);
    flush();
    if (line) blocks.push(<p key={blocks.length}>{renderInline(line)}</p>);
  });
  flush();
  return <div className="space-y-2">{blocks}</div>;
}

export default function AIChat({
  isOpen,
  onOpenChange,
  returnFocus,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where focus goes when the panel closes itself (the Ask AI button). */
  returnFocus?: () => void;
}) {
  const t = useTranslations("AIChat");
  const suggestions = useTranslations("Contact").raw("ask.questions") as string[];

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  // Read synchronously, so two sends in the same tick can't both get through.
  const busy = useRef(false);
  const nextId = useRef(0);

  const close = () => {
    onOpenChange(false);
    returnFocus?.();
  };

  const scrollToBottom = () =>
    requestAnimationFrame(() =>
      scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" })
    );

  const sendMessage = async (text: string) => {
    if (!text.trim() || busy.current) return;
    busy.current = true;
    setMessages((prev) => [...prev, { id: nextId.current++, text: text.trim(), sender: "user" }]);
    setInput("");
    setIsTyping(true);
    field.current?.focus();
    scrollToBottom();

    let reply: string;
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      reply = res.ok && data?.data ? data.data : t("error");
    } catch {
      reply = t("error");
    }

    setMessages((prev) => [...prev, { id: nextId.current++, text: reply, sender: "ai" }]);
    setIsTyping(false);
    busy.current = false;
    scrollToBottom();
  };

  // askAI() from elsewhere on the page opens the chat and, with a question, sends it.
  const onAskAI = useEffectEvent((e: Event) => {
    onOpenChange(true);
    const question = (e as CustomEvent<string | undefined>).detail;
    if (!question) return;
    // Still answering: leave the question in the field rather than dropping it.
    if (busy.current) setInput(question);
    else sendMessage(question);
  });
  useEffect(() => {
    const handler = (e: Event) => onAskAI(e);
    window.addEventListener(ASK_AI_EVENT, handler);
    return () => window.removeEventListener(ASK_AI_EVENT, handler);
  }, []);

  // Focus the field on open; Escape closes.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape") close();
  });
  useEffect(() => {
    if (!isOpen) return;
    const id = setTimeout(() => field.current?.focus({ preventScroll: true }), 200);
    const handler = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", handler);
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", handler);
    };
  }, [isOpen]);

  return (
    <div
      role="dialog"
      aria-label={t("title")}
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "absolute bottom-full left-1/2 mb-10 w-[min(24rem,calc(100vw-1.5rem))] -translate-x-1/2 origin-bottom transition-[opacity,scale,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        isOpen ? "visible scale-100 opacity-100" : "invisible translate-y-4 scale-90 opacity-0"
      )}
    >
      <div className="flex h-[min(34rem,calc(100dvh-11rem))] flex-col overflow-hidden rounded-[1.75rem] border border-black/5 bg-white shadow-[0_24px_60px_-20px_rgba(76,29,149,0.45)] dark:border-white/10 dark:bg-zinc-900">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 pt-5 pb-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-white">
            <IconSparkles size={20} stroke={2} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-tight text-zinc-900 dark:text-white">{t("title")}</p>
            <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {t("sub")}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={t("close")}
            className="grid size-9 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <IconX size={18} />
          </button>
        </div>

        {/* Conversation */}
        <div
          ref={scroller}
          role="log"
          aria-live="polite"
          data-lenis-prevent
          className="flex-1 space-y-4 overflow-y-auto overscroll-contain border-t border-black/5 px-5 py-5 dark:border-white/10"
        >
          <div className="rounded-2xl rounded-tl-md bg-primary/[0.07] px-4 py-3 text-sm leading-relaxed text-zinc-800 dark:bg-white/5 dark:text-zinc-100">
            {t("greeting")}
          </div>

          {messages.length === 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">{t("try")}</p>
              {suggestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="block w-full rounded-2xl border border-primary/15 px-4 py-2.5 text-left text-sm text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {messages.map((m) =>
            m.sender === "user" ? (
              <div
                key={m.id}
                className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-white"
              >
                {m.text}
              </div>
            ) : (
              <div
                key={m.id}
                className="max-w-[92%] rounded-2xl rounded-tl-md bg-primary/[0.07] px-4 py-3 text-sm leading-relaxed text-zinc-800 dark:bg-white/5 dark:text-zinc-100"
              >
                <RichText text={m.text} />
              </div>
            )
          )}

          {isTyping && (
            <div
              role="status"
              aria-label={t("typing")}
              className="flex w-fit gap-1 rounded-2xl rounded-tl-md bg-primary/[0.07] px-4 py-3.5 dark:bg-white/5"
            >
              {[0, 0.15, 0.3].map((d) => (
                <span
                  key={d}
                  className="size-1.5 rounded-full motion-safe:animate-bounce bg-primary/60"
                  style={{ animationDelay: `${d}s` }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3"
        >
          <div className="flex items-center gap-2 rounded-full border border-black/10 bg-zinc-50 py-1.5 pr-1.5 pl-5 transition-colors focus-within:border-primary dark:border-white/10 dark:bg-white/5">
            <input
              ref={field}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("placeholder")}
              aria-label={t("placeholder")}
              // readOnly, not disabled: a disabled field drops focus while the answer loads.
              readOnly={isTyping}
              className="min-w-0 flex-1 bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label={t("send")}
              className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-white transition-[opacity,scale] hover:scale-105 disabled:scale-100 disabled:opacity-30"
            >
              <IconArrowUp size={18} stroke={2.2} />
            </button>
          </div>
        </form>
      </div>

      {/* Tail pointing down at the Ask AI button */}
      <span
        aria-hidden
        className="absolute -bottom-1.5 left-1/2 size-4 -translate-x-1/2 rotate-45 rounded-sm border-r border-b border-black/5 bg-white dark:border-white/10 dark:bg-zinc-900"
      />
    </div>
  );
}
