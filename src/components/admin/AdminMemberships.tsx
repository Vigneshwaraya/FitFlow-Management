import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface Membership {
  id: string;
  user_id: string;
  plan_name: string;
  start_date: string;
  end_date: string;
  status: string;
  profile?: { name: string; email: string };
}

export default function AdminMemberships() {
  const [memberships, setMemberships] = useState<Membership[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data: mems } = await supabase.from("memberships").select("*").order("created_at", { ascending: false });
      const { data: profiles } = await supabase.from("profiles").select("user_id, name, email");
      
      const mapped = (mems ?? []).map((m) => ({
        ...m,
        profile: (profiles ?? []).find((p) => p.user_id === m.user_id),
      }));
      setMemberships(mapped);
    };
    fetch();
  }, []);

  const statusColor = (s: string) => s === "active" ? "bg-success/20 text-success" : s === "expired" ? "bg-destructive/20 text-destructive" : "bg-muted text-muted-foreground";

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">Memberships</h1>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Start</TableHead>
              <TableHead>End</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {memberships.map((m) => (
              <TableRow key={m.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{m.profile?.name || "—"}</p>
                    <p className="text-xs text-muted-foreground">{m.profile?.email}</p>
                  </div>
                </TableCell>
                <TableCell>{m.plan_name}</TableCell>
                <TableCell className="text-sm">{new Date(m.start_date).toLocaleDateString()}</TableCell>
                <TableCell className="text-sm">{new Date(m.end_date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge className={`capitalize ${statusColor(m.status)}`}>{m.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
            {memberships.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No memberships</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
