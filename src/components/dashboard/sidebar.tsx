"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Mic,
  LayoutDashboard,
  Upload,
  History,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { useT } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const NAV: { href: string; labelKey: MessageKey; icon: typeof Mic }[] = [
  { href: "/dashboard", labelKey: "sidebar.overview", icon: LayoutDashboard },
  { href: "/dashboard/upload", labelKey: "sidebar.newAnalysis", icon: Upload },
  { href: "/dashboard/history", labelKey: "sidebar.history", icon: History },
  { href: "/dashboard/settings", labelKey: "sidebar.settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useT();

  function handleSignOut() {
    signOut();
    router.push("/");
  }

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col gap-2 px-4 py-6 border-r border-white/5 bg-black/20">
      <Link href="/dashboard" className="flex items-center gap-2 px-2 mb-6 text-white">
        <span className="size-8 rounded-lg bg-gradient-to-br from-[#7c5cff] to-[#19d3ff] grid place-items-center shadow-lg shadow-[#7c5cff]/40">
          <Mic className="size-4 text-white" />
        </span>
        <span className="font-semibold tracking-tight">VoiceCoach</span>
      </Link>

      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition",
                active
                  ? "bg-white/10 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/5",
              )}
            >
              <item.icon className="size-4" />
              <span>{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3">
        <div className="px-2">
          <LanguageToggle />
        </div>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/5 transition"
        >
          <LogOut className="size-4" />
          {t("sidebar.signout")}
        </button>
      </div>
    </aside>
  );
}
