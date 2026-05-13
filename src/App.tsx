import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginPage from "./components/auth/LoginPage";
import SignupPage from "./components/auth/SignupPage";
import ForgotPasswordPage from "./components/auth/ForgotPasswordPage";
import ResetPasswordPage from "./components/auth/ResetPasswordPage";
import Dashboard from "./pages/Dashboard";
import AdminUsersPage from "./pages/admin/UsersPage";
import AdminPlansPage from "./pages/admin/PlansPage";
import AdminMembershipsPage from "./pages/admin/MembershipsPage";
import AdminPaymentsPage from "./pages/admin/PaymentsPage";
import AdminSettingsPage from "./pages/admin/SettingsPage";
import AdminAttendancePage from "./pages/admin/AttendancePage";
import ProfilePage from "./pages/member/ProfilePage";
import MembershipPage from "./pages/member/MembershipPage";
import MemberPaymentsPage from "./pages/member/PaymentsPage";
import MemberWorkoutsPage from "./pages/member/WorkoutsPage";
import MemberAttendancePage from "./pages/member/AttendancePage";
import TrainerMembersPage from "./pages/trainer/MembersPage";
import TrainerWorkoutsPage from "./pages/trainer/WorkoutsPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            
            {/* Admin routes */}
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={["admin"]}><AdminUsersPage /></ProtectedRoute>} />
            <Route path="/admin/plans" element={<ProtectedRoute allowedRoles={["admin"]}><AdminPlansPage /></ProtectedRoute>} />
            <Route path="/admin/memberships" element={<ProtectedRoute allowedRoles={["admin"]}><AdminMembershipsPage /></ProtectedRoute>} />
            <Route path="/admin/payments" element={<ProtectedRoute allowedRoles={["admin"]}><AdminPaymentsPage /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={["admin"]}><AdminSettingsPage /></ProtectedRoute>} />
            <Route path="/admin/attendance" element={<ProtectedRoute allowedRoles={["admin"]}><AdminAttendancePage /></ProtectedRoute>} />
            
            {/* Member routes */}
            <Route path="/member/profile" element={<ProtectedRoute allowedRoles={["member"]}><ProfilePage /></ProtectedRoute>} />
            <Route path="/member/membership" element={<ProtectedRoute allowedRoles={["member"]}><MembershipPage /></ProtectedRoute>} />
            <Route path="/member/payments" element={<ProtectedRoute allowedRoles={["member"]}><MemberPaymentsPage /></ProtectedRoute>} />
            <Route path="/member/workouts" element={<ProtectedRoute allowedRoles={["member"]}><MemberWorkoutsPage /></ProtectedRoute>} />
            <Route path="/member/attendance" element={<ProtectedRoute allowedRoles={["member"]}><MemberAttendancePage /></ProtectedRoute>} />
            
            {/* Trainer routes */}
            <Route path="/trainer/members" element={<ProtectedRoute allowedRoles={["trainer"]}><TrainerMembersPage /></ProtectedRoute>} />
            <Route path="/trainer/workouts" element={<ProtectedRoute allowedRoles={["trainer"]}><TrainerWorkoutsPage /></ProtectedRoute>} />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
