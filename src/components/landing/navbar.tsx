"use client";

import Link from "next/link";
import { Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { useT } from "@/lib/i18n/provider";

export function Navbar() {
  const { t } = useT();
  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 sm:px-8 pt-4">
      <nav className="mx-auto max-w-6xl glass rounded-2xl px-5 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-white font-semibold">
          <span className="size-8 rounded-lg bg-gradient-to-br from-[#7c5cff] to-[#19d3ff] grid place-items-center shadow-lg shadow-[#7c5cff]/40">
            <Mic className="size-4 text-white" />
          </span>
          <span className="tracking-tight">VoiceCoach</span>
        </Link>

        <div className="hidden md:flex items-center gap-7 text-sm text-white/70">
          <a href="#features" className="hover:text-white transition">{t("nav.features")}</a>
          <a href="#analytics" className="hover:text-white transition">{t("nav.analytics")}</a>
          <a href="#pricing" className="hover:text-white transition">{t("nav.pricing")}</a>
          <a href="#testimonials" className="hover:text-white transition">{t("nav.customers")}</a>
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle className="mr-1 hidden sm:inline-flex" />
          <Button asChild variant="ghost" size="sm">
            <Link href="/signin">{t("nav.signin")}</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/signup">{t("nav.getStarted")}</Link>
          </Button>
        </div>
      </nav>
    </header>
  );
}
