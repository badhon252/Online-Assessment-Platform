import AuthGuard from "@/features/auth/components/AuthGuard";
import ExamScreen from "@/features/candidate/components/ExamScreen";

export default function ExamPage() {
  return (
    <AuthGuard role="candidate">
      <ExamScreen />
    </AuthGuard>
  );
}
