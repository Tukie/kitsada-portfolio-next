"use client";

import Image from "next/image";
import ThemeToggle from "./ThemeToggle";
import LangToggle from "./LangToggle";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// Header: logo on the left, actions on the right. It sits on top of the page and scrolls away
// with it — no background or border. Section links live in the floating BottomNav.
export default function NavBar() {
  const t = useTranslations("Navbar");

  return (
    <nav className="absolute top-0 left-0 z-30 w-full py-4">
      <div className="container mx-auto flex items-center justify-between px-4">
        <Link
          href="#"
          className="text-lg font-semibold text-primary no-underline dark:text-white"
        >
          {t("name")}
        </Link>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com/Tukie"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              src="/github.png"
              alt={t("github")}
              width={24}
              height={24}
              className="rounded-full bg-white"
            />
          </a>
          <LangToggle />
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
