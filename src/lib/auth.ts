"use client";

// Lightweight mock auth: stores the user in localStorage.
// Swap this for a real auth provider (NextAuth, Clerk, Supabase) later.

export interface MockUser {
  id: string;
  email: string;
  name: string;
}

const KEY = "vc.user";

export function getCurrentUser(): MockUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MockUser;
  } catch {
    return null;
  }
}

export function signIn(email: string, name?: string): MockUser {
  const user: MockUser = {
    id: crypto.randomUUID(),
    email,
    name: name ?? email.split("@")[0],
  };
  window.localStorage.setItem(KEY, JSON.stringify(user));
  return user;
}

export function signOut() {
  window.localStorage.removeItem(KEY);
}
