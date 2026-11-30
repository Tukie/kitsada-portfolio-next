"use client";

import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { IconMoon, IconSun } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/lib/use-mounted";

export default function ThemeToggle() {
  const t = useTranslations("Navbar");
  const mounted = useMounted();
  const { resolvedTheme, setTheme } = useTheme();

  // The theme is only known in the browser; render nothing until then to avoid a mismatch.
  if (!mounted) return null;

  const dark = resolvedTheme === "dark";
  return (
    <Button
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={t(dark ? "themeLight" : "themeDark")}
      className="transition-colors duration-200"
      variant="ghost"
      size="icon"
    >
      {dark ? <IconSun className="h-6 w-6" /> : <IconMoon className="h-6 w-6" />}
    </Button>
  );
}
