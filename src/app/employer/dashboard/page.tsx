import AuthGuard from "@/features/auth/components/AuthGuard";
import EmployerDashboard from "@/features/employer/components/EmployerDashboard";

export default function EmployerDashboardPage() {
  return (
    <AuthGuard role="employer">
      <EmployerDashboard />
    </AuthGuard>
  );
}
