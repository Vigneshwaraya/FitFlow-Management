import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

interface AssignedMember {
  member_id: string;
  name: string;
  email: string;
}

export default function TrainerMembers() {
  const { user } = useAuth();
  const [members, setMembers] = useState<AssignedMember[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data: assignments } = await supabase.from("trainer_assignments").select("member_id").eq("trainer_id", user.id);
      if (!assignments || assignments.length === 0) { setMembers([]); return; }
      const memberIds = assignments.map((a) => a.member_id);
      const { data: profiles } = await supabase.from("profiles").select("user_id, name, email").in("user_id", memberIds);
      setMembers((profiles ?? []).map((p) => ({ member_id: p.user_id, name: p.name, email: p.email })));
    };
    fetch();
  }, [user]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">My Members</h1>
      {members.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-8 text-center text-muted-foreground">
            <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No members assigned yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <Card key={m.member_id} className="border-border">
              <CardContent className="pt-6">
                <p className="font-heading font-semibold">{m.name || "Unnamed"}</p>
                <p className="text-sm text-muted-foreground">{m.email}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
