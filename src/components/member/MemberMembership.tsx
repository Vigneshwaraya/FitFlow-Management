import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ClipboardList, Loader2 } from "lucide-react";

interface Membership {
  id: string;
  plan_name: string;
  start_date: string;
  end_date: string;
  status: string;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  duration_days: number;
}

export default function MemberMembership() {
  const { user } = useAuth();
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchData = async () => {
    if (!user) return;
    const [memsRes, plansRes] = await Promise.all([
      supabase.from("memberships").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("membership_plans").select("*").eq("is_active", true),
    ]);
    setMemberships(memsRes.data ?? []);
    setPlans(plansRes.data ?? []);
  };

  useEffect(() => { fetchData(); }, [user]);

  const activeMembership = memberships.find((m) => m.status === "active");

  const handleRenew = async () => {
    if (!user || !selectedPlan) return;
    const plan = plans.find((p) => p.id === selectedPlan);
    if (!plan) return;

    setLoading(true);
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.duration_days);

    const { data: membership, error: memError } = await supabase.from("memberships").insert({
      user_id: user.id,
      plan_id: plan.id,
      plan_name: plan.name,
      start_date: startDate.toISOString().split("T")[0],
      end_date: endDate.toISOString().split("T")[0],
      status: "active",
    }).select().single();

    if (memError) {
      toast({ title: "Error", description: memError.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    // Create simulated payment
    await supabase.from("payments").insert({
      user_id: user.id,
      membership_id: membership.id,
      amount: plan.price,
      status: "paid",
    });

    toast({ title: "Membership activated!", description: `${plan.name} - $${plan.price}` });
    setLoading(false);
    fetchData();
  };

  const statusColor = (s: string) => s === "active" ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive";

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">My Membership</h1>

      {activeMembership ? (
        <Card className="border-border border-l-4 border-l-success">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-success" />Active Membership
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="font-medium">{activeMembership.plan_name}</p>
            <p className="text-sm text-muted-foreground">
              {new Date(activeMembership.start_date).toLocaleDateString()} — {new Date(activeMembership.end_date).toLocaleDateString()}
            </p>
            <Badge className={statusColor(activeMembership.status)}>Active</Badge>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border border-l-4 border-l-warning">
          <CardContent className="py-6">
            <p className="text-muted-foreground">No active membership. Choose a plan below to get started.</p>
          </CardContent>
        </Card>
      )}

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-heading">{activeMembership ? "Renew / Change Plan" : "Choose a Plan"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={selectedPlan} onValueChange={setSelectedPlan}>
            <SelectTrigger>
              <SelectValue placeholder="Select a plan" />
            </SelectTrigger>
            <SelectContent>
              {plans.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name} — ${p.price} / {p.duration_days} days</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleRenew} className="gradient-primary" disabled={!selectedPlan || loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            {activeMembership ? "Renew Membership" : "Subscribe"}
          </Button>
        </CardContent>
      </Card>

      {memberships.length > 1 && (
        <Card className="border-border">
          <CardHeader><CardTitle className="font-heading text-lg">History</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {memberships.slice(1).map((m) => (
                <div key={m.id} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{m.plan_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(m.start_date).toLocaleDateString()} — {new Date(m.end_date).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge className={statusColor(m.status)}>{m.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
