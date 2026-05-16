import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Sign in — VoiceCoach" };

export default function SignInPage() {
  return <AuthForm mode="signin" />;
}
