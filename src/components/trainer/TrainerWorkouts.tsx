import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Dumbbell, UserCircle, Calendar } from "lucide-react";

interface WorkoutPlan {
  id: string;
  member_id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
  member_name?: string;
}

interface AssignedMember {
  member_id: string;
  name: string;
}

const WORKOUT_TEMPLATES = [
  {
    name: "Push/Pull/Legs",
    content: `Day 1: Push (Chest, Shoulders, Triceps)
- Bench Press 4x8-10
- Overhead Press 3x10
- Incline Dumbbell Press 3x12
- Lateral Raises 3x15
- Tricep Pushdowns 3x12
- Overhead Tricep Extension 3x12

Day 2: Pull (Back, Biceps)
- Deadlifts 4x6-8
- Barbell Rows 4x10
- Lat Pulldowns 3x12
- Face Pulls 3x15
- Barbell Curls 3x10
- Hammer Curls 3x12

Day 3: Legs
- Squats 4x8-10
- Romanian Deadlifts 3x10
- Leg Press 3x12
- Leg Curls 3x12
- Calf Raises 4x15
- Walking Lunges 3x12 each leg`,
  },
  {
    name: "Upper/Lower Split",
    content: `Day 1: Upper Body
- Bench Press 4x8
- Barbell Rows 4x8
- Overhead Press 3x10
- Pull-ups 3x8-12
- Dumbbell Curls 3x12
- Tricep Dips 3x12

Day 2: Lower Body
- Squats 4x8
- Romanian Deadlifts 4x10
- Leg Press 3x12
- Leg Curls 3x12
- Calf Raises 4x15
- Plank 3x60s`,
  },
  {
    name: "Full Body (Beginner)",
    content: `Day 1: Full Body A
- Goblet Squats 3x12
- Dumbbell Bench Press 3x12
- Dumbbell Rows 3x12
- Overhead Press 3x10
- Plank 3x30s
- Bodyweight Lunges 3x10 each

Day 2: Full Body B
- Deadlifts 3x8
- Push-ups 3x15
- Lat Pulldowns 3x12
- Dumbbell Shoulder Press 3x10
- Leg Curls 3x12
- Bicycle Crunches 3x15 each`,
  },
];

export default function TrainerWorkouts() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<WorkoutPlan[]>([]);
  const [members, setMembers] = useState<AssignedMember[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<WorkoutPlan | null>(null);
  const [form, setForm] = useState({ member_id: "", title: "", content: "" });
  const { toast } = useToast();

  const fetchData = async () => {
    if (!user) return;
    const { data: plans } = await supabase.from("workout_plans").select("*").eq("trainer_id", user.id).order("created_at", { ascending: false });
    const { data: assignments } = await supabase.from("trainer_assignments").select("member_id").eq("trainer_id", user.id);

    if (assignments && assignments.length > 0) {
      const memberIds = assignments.map((a) => a.member_id);
      const { data: profiles } = await supabase.from("profiles").select("user_id, name").in("user_id", memberIds);
      setMembers((profiles ?? []).map((p) => ({ member_id: p.user_id, name: p.name })));

      const mapped = (plans ?? []).map((w) => ({
        ...w,
        member_name: (profiles ?? []).find((p) => p.user_id === w.member_id)?.name,
      }));
      setWorkouts(mapped);
    } else {
      setMembers([]);
      setWorkouts(plans ?? []);
    }
  };

  useEffect(() => { fetchData(); }, [user]);

  const openNew = () => {
    setEditing(null);
    setForm({ member_id: "", title: "", content: "" });
    setOpen(true);
  };

  const openEdit = (w: WorkoutPlan) => {
    setEditing(w);
    setForm({ member_id: w.member_id, title: w.title, content: w.content });
    setOpen(true);
  };

  const applyTemplate = (template: typeof WORKOUT_TEMPLATES[0]) => {
    setForm({ ...form, title: template.name, content: template.content });
  };

  const handleSave = async () => {
    if (!user) return;
    if (editing) {
      const { error } = await supabase.from("workout_plans").update({ title: form.title, content: form.content }).eq("id", editing.id);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Workout updated" });
    } else {
      const { error } = await supabase.from("workout_plans").insert({
        trainer_id: user.id,
        member_id: form.member_id,
        title: form.title,
        content: form.content,
      });
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Workout created" });
    }
    setOpen(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("workout_plans").delete().eq("id", id);
    toast({ title: "Workout deleted" });
    fetchData();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold">Workout Plans</h1>
          <p className="text-sm text-muted-foreground mt-1">Create and manage workout plans for your members</p>
        </div>
        <Button onClick={openNew} className="gradient-primary" disabled={members.length === 0}>
          <Plus className="h-4 w-4 mr-2" />New Plan
        </Button>
      </div>

      {members.length === 0 && (
        <Card className="border-border border-dashed bg-muted/20">
          <CardContent className="py-6 text-center text-muted-foreground">
            <UserCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No members assigned to you yet. Ask your admin to assign members.</p>
          </CardContent>
        </Card>
      )}

      {workouts.length === 0 && members.length > 0 ? (
        <Card className="border-border">
          <CardContent className="py-12 text-center">
            <Dumbbell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-40" />
            <h3 className="text-lg font-heading font-semibold mb-2">No Workout Plans Yet</h3>
            <p className="text-muted-foreground text-sm mb-4">Start by creating a workout plan for one of your assigned members.</p>
            <Button onClick={openNew} className="gradient-primary">
              <Plus className="h-4 w-4 mr-2" />Create First Plan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {workouts.map((w) => (
            <Card key={w.id} className="border-border">
              <CardHeader className="flex flex-row items-start justify-between">
                <div>
                  <CardTitle className="font-heading text-lg flex items-center gap-2">
                    <Dumbbell className="h-4 w-4 text-primary" />
                    {w.title}
                  </CardTitle>
                  <div className="flex items-center gap-3 mt-1">
                    <Badge variant="outline" className="text-xs">
                      <UserCircle className="h-3 w-3 mr-1" />
                      {w.member_name || "Unknown"}
                    </Badge>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(w.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(w)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(w.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap leading-relaxed text-muted-foreground">{w.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editing ? "Edit Workout" : "New Workout Plan"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {!editing && (
              <>
                <div className="space-y-2">
                  <Label>Member</Label>
                  <Select value={form.member_id} onValueChange={(v) => setForm({ ...form, member_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger>
                    <SelectContent>
                      {members.map((m) => (
                        <SelectItem key={m.member_id} value={m.member_id}>{m.name || "Unnamed"}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Quick Templates</Label>
                  <div className="flex flex-wrap gap-2">
                    {WORKOUT_TEMPLATES.map((t) => (
                      <Button key={t.name} variant="outline" size="sm" onClick={() => applyTemplate(t)} className="text-xs">
                        {t.name}
                      </Button>
                    ))}
                  </div>
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. 12-Week Strength Program" />
            </div>
            <div className="space-y-2">
              <Label>Workout Content</Label>
              <Textarea rows={12} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Day 1: Chest & Triceps&#10;- Bench Press 4x10&#10;- Incline Dumbbell Press 3x12..." className="font-mono text-sm" />
            </div>
            <Button onClick={handleSave} className="w-full gradient-primary" disabled={!form.title || !form.content || (!editing && !form.member_id)}>
              {editing ? "Update" : "Create"} Workout Plan
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
