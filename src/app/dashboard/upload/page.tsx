import { Uploader } from "@/components/dashboard/uploader";
import { AuthGate } from "@/components/dashboard/auth-gate";

export const metadata = { title: "New analysis — VoiceCoach" };

export default function UploadPage() {
  return (
    <AuthGate>
      <Uploader />
    </AuthGate>
  );
}
