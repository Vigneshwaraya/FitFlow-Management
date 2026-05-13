import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { LogIn, LogOut, Clock, CalendarDays } from "lucide-react";
import { format } from "date-fns";

interface CheckIn {
  id: string;
  checked_in_at: string;
  checked_out_at: string | null;
  notes: string;
}

export default function MemberAttendance() {
  const { user } = useAuth();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [activeCheckIn, setActiveCheckIn] = useState<CheckIn | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchCheckIns = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("check_ins")
      .select("*")
      .eq("user_id", user.id)
      .order("checked_in_at", { ascending: false })
      .limit(30);
    const items = (data ?? []) as CheckIn[];
    setCheckIns(items);
    setActiveCheckIn(items.find((c) => !c.checked_out_at) ?? null);
    setLoading(false);
  };

  useEffect(() => { fetchCheckIns(); }, [user]);

  const handleCheckIn = async () => {
    if (!user) return;
    const { error } = await supabase.from("check_ins").insert({ user_id: user.id });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Checked In!", description: "Welcome to the gym! Have a great workout." });
      fetchCheckIns();
    }
  };

  const handleCheckOut = async () => {
    if (!activeCheckIn) return;
    const { error } = await supabase
      .from("check_ins")
      .update({ checked_out_at: new Date().toISOString() })
      .eq("id", activeCheckIn.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Checked Out!", description: "Great session! See you next time." });
      fetchCheckIns();
    }
  };

  const thisMonth = checkIns.filter((c) => {
    const d = new Date(c.checked_in_at);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  if (loading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">Attendance</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Status</CardTitle>
          </CardHeader>
          <CardContent>
            {activeCheckIn ? (
              <Badge className="bg-green-600 text-primary-foreground">Currently In Gym</Badge>
            ) : (
              <Badge variant="outline">Not Checked In</Badge>
            )}
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">This Month</CardTitle>
            <CalendarDays className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold">{thisMonth} visits</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm text-muted-foreground">Total Visits</CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold">{checkIns.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-3">
        {!activeCheckIn ? (
          <Button onClick={handleCheckIn} size="lg" className="gap-2">
            <LogIn className="h-5 w-5" /> Check In
          </Button>
        ) : (
          <Button onClick={handleCheckOut} size="lg" variant="outline" className="gap-2">
            <LogOut className="h-5 w-5" /> Check Out
          </Button>
        )}
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-heading">Recent Check-ins</CardTitle>
        </CardHeader>
        <CardContent>
          {checkIns.length === 0 ? (
            <p className="text-muted-foreground text-sm">No check-ins yet. Hit the Check In button to get started!</p>
          ) : (
            <div className="space-y-2">
              {checkIns.map((c) => (
                <div key={c.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{format(new Date(c.checked_in_at), "MMM d, yyyy")}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(c.checked_in_at), "h:mm a")}
                      {c.checked_out_at && ` → ${format(new Date(c.checked_out_at), "h:mm a")}`}
                    </p>
                  </div>
                  {c.checked_out_at ? (
                    <Badge variant="secondary" className="text-xs">Completed</Badge>
                  ) : (
                    <Badge className="bg-green-600 text-primary-foreground text-xs">Active</Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
