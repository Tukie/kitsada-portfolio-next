import { Button } from "@/components/ui/button";
import { useMounted } from "@/lib/use-mounted";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";

export default function LangToggle() {
  const locale = useLocale();
  const mounted = useMounted();
  const router = useRouter();

  const changeLang = () => {
    router.replace(
      `/${locale === "en" ? "th" : "en"}${window?.location?.hash || ""}`
    );
  };

  if (!mounted) return null;

  return (
    <Button
      onClick={changeLang}
      className="transition-colors duration-200 bg-primary px-6 text-white"
      variant="ghost"
      size={"icon"}
    >
      {locale === "en" ? "EN" : "TH"}
    </Button>
  );
}
