"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

interface Plan {
  nameKey: MessageKey;
  price: string;
  periodKey: MessageKey;
  descKey: MessageKey;
  features: MessageKey[];
  ctaKey: MessageKey;
  highlighted: boolean;
}

const PLANS: Plan[] = [
  {
    nameKey: "pricing.starter.name",
    price: "$0",
    periodKey: "pricing.starter.period",
    descKey: "pricing.starter.desc",
    features: ["pricing.starter.f1", "pricing.starter.f2", "pricing.starter.f3"],
    ctaKey: "pricing.starter.cta",
    highlighted: false,
  },
  {
    nameKey: "pricing.pro.name",
    price: "$19",
    periodKey: "pricing.pro.period",
    descKey: "pricing.pro.desc",
    features: [
      "pricing.pro.f1",
      "pricing.pro.f2",
      "pricing.pro.f3",
      "pricing.pro.f4",
      "pricing.pro.f5",
    ],
    ctaKey: "pricing.pro.cta",
    highlighted: true,
  },
  {
    nameKey: "pricing.team.name",
    price: "$49",
    periodKey: "pricing.team.period",
    descKey: "pricing.team.desc",
    features: [
      "pricing.team.f1",
      "pricing.team.f2",
      "pricing.team.f3",
      "pricing.team.f4",
      "pricing.team.f5",
    ],
    ctaKey: "pricing.team.cta",
    highlighted: false,
  },
];

export function Pricing() {
  const { t } = useT();
  return (
    <section id="pricing" className="relative py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-gradient mb-4">
            {t("pricing.title")}
          </h2>
          <p className="text-white/60">{t("pricing.subtitle")}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {PLANS.map((p) => (
            <div
              key={p.nameKey}
              className={`relative glass rounded-2xl p-7 flex flex-col ${
                p.highlighted ? "border-[#7c5cff]/40 bg-white/[0.06] glow" : ""
              }`}
            >
              {p.highlighted && (
                <Badge variant="primary" className="absolute -top-3 left-1/2 -translate-x-1/2">
                  {t("pricing.popular")}
                </Badge>
              )}

              <h3 className="text-xl font-semibold text-white">{t(p.nameKey)}</h3>
              <p className="text-sm text-white/60 mt-1">{t(p.descKey)}</p>

              <div className="mt-6 mb-6">
                <span className="text-4xl font-semibold text-white">{p.price}</span>
                <span className="text-white/50 ml-1">{t(p.periodKey)}</span>
              </div>

              <ul className="space-y-3 mb-7 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-white/80">
                    <Check className="size-4 text-[#19d3ff] mt-0.5 shrink-0" />
                    <span>{t(f)}</span>
                  </li>
                ))}
              </ul>

              <Button asChild variant={p.highlighted ? "default" : "secondary"} className="w-full">
                <Link href="/signup">{t(p.ctaKey)}</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
