import AuthGuard from "@/features/auth/components/AuthGuard";
import ExamResults from "@/features/candidate/components/ExamResults";

export default function ExamResultsPage() {
  return (
    <AuthGuard role="candidate">
      <ExamResults />
    </AuthGuard>
  );
}
