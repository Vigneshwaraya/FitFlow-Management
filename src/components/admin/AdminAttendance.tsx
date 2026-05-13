import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Users, CalendarDays, TrendingUp } from "lucide-react";
import { format } from "date-fns";

interface CheckInWithProfile {
  id: string;
  user_id: string;
  checked_in_at: string;
  checked_out_at: string | null;
  name: string;
  email: string;
}

export default function AdminAttendance() {
  const [checkIns, setCheckIns] = useState<CheckInWithProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data: cData } = await supabase
        .from("check_ins")
        .select("*")
        .order("checked_in_at", { ascending: false })
        .limit(100);

      const { data: pData } = await supabase.from("profiles").select("user_id, name, email");

      const profileMap = new Map((pData ?? []).map((p) => [p.user_id, p]));
      const items: CheckInWithProfile[] = (cData ?? []).map((c: any) => {
        const p = profileMap.get(c.user_id);
        return { ...c, name: p?.name ?? "Unknown", email: p?.email ?? "" };
      });

      setCheckIns(items);
      setLoading(false);
    };
    fetch();
  }, []);

  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");
  const todayCheckIns = checkIns.filter((c) => format(new Date(c.checked_in_at), "yyyy-MM-dd") === todayStr);
  const currentlyIn = checkIns.filter((c) => !c.checked_out_at);

  const filtered = checkIns.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p className="text-muted-foreground">Loading attendance...</p>;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">Attendance Tracking</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">Currently In Gym</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold text-green-500">{currentlyIn.length}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">Today's Visits</CardTitle>
            <CalendarDays className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold">{todayCheckIns.length}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">Total Records</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold">{checkIns.length}</p>
          </CardContent>
        </Card>
      </div>

      <Input placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />

      <Card className="border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Check In</TableHead>
                <TableHead>Check Out</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">No check-in records found.</TableCell>
                </TableRow>
              ) : (
                filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {format(new Date(c.checked_in_at), "MMM d, h:mm a")}
                    </TableCell>
                    <TableCell className="text-sm">
                      {c.checked_out_at ? format(new Date(c.checked_out_at), "h:mm a") : "—"}
                    </TableCell>
                    <TableCell>
                      {c.checked_out_at ? (
                        <Badge variant="secondary" className="text-xs">Completed</Badge>
                      ) : (
                        <Badge className="bg-green-600 text-primary-foreground text-xs">Active</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
