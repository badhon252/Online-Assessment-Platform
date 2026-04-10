import AuthGuard from "@/features/auth/components/AuthGuard";
import ExamDetail from "@/features/employer/components/ExamDetail";

export default function ExamDetailPage() {
  return (
    <AuthGuard role="employer">
      <ExamDetail />
    </AuthGuard>
  );
}
