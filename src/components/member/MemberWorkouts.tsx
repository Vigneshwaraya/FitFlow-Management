import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dumbbell, Calendar, Clock, Target } from "lucide-react";

interface WorkoutPlan {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export default function MemberWorkouts() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<WorkoutPlan[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from("workout_plans").select("*").eq("member_id", user.id).order("created_at", { ascending: false })
      .then(({ data }) => setWorkouts(data ?? []));
  }, [user]);

  const parseWorkoutDays = (content: string) => {
    const days = content.split(/\n(?=Day\s+\d|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i);
    return days.filter(d => d.trim());
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-heading font-bold">My Workouts</h1>
        <Badge variant="outline" className="text-xs">
          {workouts.length} plan{workouts.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      {workouts.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-12 text-center">
            <Dumbbell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-40" />
            <h3 className="text-lg font-heading font-semibold mb-2">No Workout Plans Yet</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Your trainer hasn't assigned any workout plans yet. Once they do, you'll see your personalized plans here with exercise details, sets, and reps.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {workouts.map((w) => {
            const days = parseWorkoutDays(w.content);
            return (
              <Card key={w.id} className="border-border overflow-hidden">
                <CardHeader className="bg-muted/30">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="font-heading text-xl flex items-center gap-2">
                        <Target className="h-5 w-5 text-primary" />
                        {w.title}
                      </CardTitle>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Started {new Date(w.created_at).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Updated {new Date(w.updated_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <Badge className="bg-primary/10 text-primary border-primary/20">Active</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  {days.length > 1 ? (
                    <Tabs defaultValue="0">
                      <TabsList className="mb-4">
                        {days.map((_, i) => (
                          <TabsTrigger key={i} value={String(i)} className="text-xs">
                            {days[i].split("\n")[0]?.trim().substring(0, 20) || `Day ${i + 1}`}
                          </TabsTrigger>
                        ))}
                      </TabsList>
                      {days.map((day, i) => (
                        <TabsContent key={i} value={String(i)}>
                          <div className="text-sm whitespace-pre-wrap leading-relaxed">{day.trim()}</div>
                        </TabsContent>
                      ))}
                    </Tabs>
                  ) : (
                    <div className="text-sm whitespace-pre-wrap leading-relaxed">{w.content}</div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
