"use client";

import { Mic } from "lucide-react";
import { useT } from "@/lib/i18n/provider";

export function Footer() {
  const { t } = useT();
  return (
    <footer className="border-t border-white/5 px-6 py-10 mt-12">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-white/70 text-sm">
          <span className="size-6 rounded-md bg-gradient-to-br from-[#7c5cff] to-[#19d3ff] grid place-items-center">
            <Mic className="size-3 text-white" />
          </span>
          <span>VoiceCoach</span>
          <span className="text-white/30 ml-2">© 2026</span>
        </div>

        <div className="flex gap-6 text-xs text-white/50">
          <a href="#" className="hover:text-white transition">{t("footer.privacy")}</a>
          <a href="#" className="hover:text-white transition">{t("footer.terms")}</a>
          <a href="#" className="hover:text-white transition">{t("footer.security")}</a>
          <a href="#" className="hover:text-white transition">{t("footer.contact")}</a>
        </div>
      </div>
    </footer>
  );
}
