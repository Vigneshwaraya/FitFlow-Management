import { useAuth } from "@/hooks/useAuth";
import AdminDashboard from "@/components/admin/AdminDashboard";
import MemberDashboardContent from "@/components/member/MemberDashboardContent";
import TrainerDashboardContent from "@/components/trainer/TrainerDashboardContent";
import DashboardLayout from "@/components/layout/DashboardLayout";

export default function Dashboard() {
  const { role } = useAuth();

  return (
    <DashboardLayout>
      {role === "admin" && <AdminDashboard />}
      {role === "trainer" && <TrainerDashboardContent />}
      {role === "member" && <MemberDashboardContent />}
    </DashboardLayout>
  );
}
