import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Dumbbell } from "lucide-react";

export default function TrainerDashboardContent() {
  const { user } = useAuth();
  const [memberCount, setMemberCount] = useState(0);
  const [workoutCount, setWorkoutCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    supabase.from("trainer_assignments").select("id", { count: "exact", head: true }).eq("trainer_id", user.id)
      .then(({ count }) => setMemberCount(count ?? 0));
    supabase.from("workout_plans").select("id", { count: "exact", head: true }).eq("trainer_id", user.id)
      .then(({ count }) => setWorkoutCount(count ?? 0));
  }, [user]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">Trainer Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Assigned Members</CardTitle>
            <Users className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold">{memberCount}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm text-muted-foreground">Workout Plans</CardTitle>
            <Dumbbell className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold">{workoutCount}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
