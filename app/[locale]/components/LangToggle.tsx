"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "@/i18n/navigation";

// Shows the current language; clicking switches to the other one and keeps the section hash.
export default function LangToggle() {
  const t = useTranslations("Navbar");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const next = locale === "en" ? "th" : "en";

  return (
    <Button
      onClick={() => router.replace(`${pathname}${window.location.hash}`, { locale: next })}
      aria-label={t("switchLang")}
      className="bg-primary px-6 text-white transition-colors duration-200"
      variant="ghost"
      size="icon"
    >
      {locale.toUpperCase()}
    </Button>
  );
}
