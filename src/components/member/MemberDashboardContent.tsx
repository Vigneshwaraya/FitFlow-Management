import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClipboardList, CreditCard, Dumbbell } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function MemberDashboardContent() {
  const { user } = useAuth();
  const [membership, setMembership] = useState<any>(null);
  const [paymentCount, setPaymentCount] = useState(0);
  const [workoutCount, setWorkoutCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    supabase.from("memberships").select("*").eq("user_id", user.id).eq("status", "active").limit(1).single()
      .then(({ data }) => setMembership(data));
    supabase.from("payments").select("id", { count: "exact", head: true }).eq("user_id", user.id)
      .then(({ count }) => setPaymentCount(count ?? 0));
    supabase.from("workout_plans").select("id", { count: "exact", head: true }).eq("member_id", user.id)
      .then(({ count }) => setWorkoutCount(count ?? 0));
  }, [user]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">Welcome back!</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Membership</CardTitle>
            <ClipboardList className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            {membership ? (
              <>
                <p className="font-heading font-bold">{membership.plan_name}</p>
                <Badge className="bg-success/20 text-success mt-1">Active</Badge>
              </>
            ) : (
              <p className="text-muted-foreground text-sm">No active membership</p>
            )}
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Payments</CardTitle>
            <CreditCard className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold">{paymentCount}</p>
            <p className="text-xs text-muted-foreground">total transactions</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Workouts</CardTitle>
            <Dumbbell className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold">{workoutCount}</p>
            <p className="text-xs text-muted-foreground">assigned plans</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
