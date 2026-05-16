import { AuthForm } from "@/components/auth/auth-form";

export const metadata = { title: "Create account — VoiceCoach" };

export default function SignUpPage() {
  return <AuthForm mode="signup" />;
}
