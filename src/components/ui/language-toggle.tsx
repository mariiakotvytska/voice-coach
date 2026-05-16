"use client";

import { Globe } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import type { Locale } from "@/lib/i18n/messages";
import { cn } from "@/lib/utils";

const LOCALES: { code: Locale; short: string }[] = [
  { code: "en", short: "EN" },
  { code: "uk", short: "UK" },
];

interface LanguageToggleProps {
  variant?: "default" | "compact";
  className?: string;
}

export function LanguageToggle({
  variant = "default",
  className,
}: LanguageToggleProps) {
  const { locale, setLocale } = useT();

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-0.5",
        className,
      )}
      role="group"
      aria-label="Language switcher"
    >
      {variant !== "compact" && (
        <Globe className="size-3.5 text-white/40 ml-2" aria-hidden />
      )}
      {LOCALES.map((l) => {
        const active = locale === l.code;
        return (
          <button
            key={l.code}
            type="button"
            onClick={() => setLocale(l.code)}
            className={cn(
              "px-2.5 py-1 rounded-full text-xs font-medium transition-all",
              active
                ? "bg-gradient-to-r from-[#7c5cff] to-[#19d3ff] text-white shadow-md shadow-[#7c5cff]/30"
                : "text-white/60 hover:text-white",
            )}
            aria-pressed={active}
          >
            {l.short}
          </button>
        );
      })}
    </div>
  );
}
