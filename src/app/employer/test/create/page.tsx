import AuthGuard from "@/features/auth/components/AuthGuard";
import CreateOnlineTest from "@/features/employer/components/CreateOnlineTest";

export default function CreateOnlineTestPage() {
  return (
    <AuthGuard role="employer">
      <CreateOnlineTest />
    </AuthGuard>
  );
}
