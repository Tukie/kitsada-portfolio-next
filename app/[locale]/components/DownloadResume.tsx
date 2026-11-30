"use client";

import { IconDownload } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useTranslations } from "next-intl";

export default function DownloadResume({
  onDownloadResume,
}: {
  onDownloadResume: (lang: "en" | "th") => void;
}) {

  const t = useTranslations("Hero");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          className="font-semibold p-6 w-fit"
          variant={"default"}
          size={"lg"}
        >
          <IconDownload size={24} />
          <span className="text-lg">{t("resume")}</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("downloadResume")}</DialogTitle>
          <DialogDescription>{t("resumeChoose")}</DialogDescription>
        </DialogHeader>
        <div className="flex items-center justify-center gap-7 p-5">
          {(["en", "th"] as const).map((lang) => (
            <Button
              key={lang}
              className="w-1/2 p-7 font-semibold"
              size="lg"
              onClick={() => onDownloadResume(lang)}
            >
              <IconDownload size={24} />
              <span className="text-lg">{lang.toUpperCase()}</span>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
