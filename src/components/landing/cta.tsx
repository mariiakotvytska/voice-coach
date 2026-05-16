"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/provider";

export function CTA() {
  const { t } = useT();
  return (
    <section className="relative py-24 px-6">
      <div className="max-w-4xl mx-auto glass rounded-3xl p-10 md:p-16 text-center glow overflow-hidden relative">
        <div className="absolute -top-20 -right-20 size-72 bg-[#7c5cff]/30 blur-3xl rounded-full" />
        <div className="absolute -bottom-20 -left-20 size-72 bg-[#19d3ff]/20 blur-3xl rounded-full" />

        <h2 className="relative text-3xl md:text-5xl font-semibold tracking-tight text-gradient mb-4">
          {t("cta.title")}
        </h2>
        <p className="relative text-white/70 max-w-xl mx-auto mb-8">
          {t("cta.subtitle")}
        </p>
        <Button asChild size="lg" className="relative group">
          <Link href="/signup">
            {t("cta.button")} <ArrowRight className="size-4 group-hover:translate-x-1 transition" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
