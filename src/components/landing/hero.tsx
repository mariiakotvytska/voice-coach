"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/lib/i18n/provider";

export function Hero() {
  const { t } = useT();
  return (
    <section className="relative pt-32 pb-24 px-6 overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />

      <div className="absolute top-20 left-1/4 size-96 rounded-full bg-[#7c5cff]/20 blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-10 right-1/4 size-80 rounded-full bg-[#19d3ff]/15 blur-3xl animate-pulse-glow" />

      <div className="relative max-w-5xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Badge variant="primary" className="mb-6">
            <Sparkles className="size-3" /> {t("hero.badge")}
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.05] text-gradient mb-6"
        >
          {t("hero.title.l1")}
          <br />
          {t("hero.title.l2")}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          {t("hero.subtitle")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <Button asChild size="lg" className="group">
            <Link href="/signup">
              {t("hero.cta.primary")} <ArrowRight className="size-4 group-hover:translate-x-1 transition" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <a href="#analytics">{t("hero.cta.secondary")}</a>
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-6 text-xs text-white/40"
        >
          {t("hero.disclaimer")}
        </motion.p>
      </div>
    </section>
  );
}
