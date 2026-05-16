"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, type MockUser } from "@/lib/auth";

// Client-side gate: redirects to /signin if no mock user is present.
// Use as a normal wrapper: <AuthGate><Content /></AuthGate>
export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const u = getCurrentUser();
    if (!u) {
      router.replace("/signin");
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="min-h-screen grid place-items-center text-white/60 text-sm">
        Loading…
      </div>
    );
  }

  return <>{children}</>;
}

// Hook to read the current mock user inside client components.
export function useCurrentUser(): MockUser | null {
  const [user, setUser] = useState<MockUser | null>(null);
  useEffect(() => setUser(getCurrentUser()), []);
  return user;
}
