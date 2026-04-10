import AuthGuard from "@/features/auth/components/AuthGuard";
import CandidateDashboard from "@/features/candidate/components/CandidateDashboard";

export default function CandidateDashboardPage() {
  return (
    <AuthGuard role="candidate">
      <CandidateDashboard />
    </AuthGuard>
  );
}
