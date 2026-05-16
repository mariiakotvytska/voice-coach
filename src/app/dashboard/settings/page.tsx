"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useT } from "@/lib/i18n/provider";

export default function SettingsPage() {
  const { t } = useT();
  return (
    <div className="p-6 md:p-10 max-w-3xl">
      <h1 className="text-2xl font-semibold text-white mb-6">{t("settings.title")}</h1>
      <Card>
        <CardHeader>
          <CardTitle>{t("settings.card.title")}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-white/60">
          {t("settings.card.desc")}
        </CardContent>
      </Card>
    </div>
  );
}
