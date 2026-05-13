import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CreditCard, Trophy, TrendingUp, Activity, Dumbbell } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface Stats {
  totalUsers: number;
  activeMembers: number;
  expiredMemberships: number;
  totalRevenue: number;
  totalWorkoutPlans: number;
  monthlySignups: { month: string; count: number }[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0, activeMembers: 0, expiredMemberships: 0, totalRevenue: 0, totalWorkoutPlans: 0, monthlySignups: [],
  });

  useEffect(() => {
    const fetchStats = async () => {
      const [usersRes, activeMembershipsRes, expiredRes, revenueRes, profilesRes, workoutsRes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("memberships").select("user_id").eq("status", "active"),
        supabase.from("memberships").select("id", { count: "exact", head: true }).eq("status", "expired"),
        supabase.from("payments").select("amount").eq("status", "paid"),
        supabase.from("profiles").select("created_at"),
        supabase.from("workout_plans").select("id", { count: "exact", head: true }),
      ]);

      const totalRevenue = (revenueRes.data ?? []).reduce((sum, p) => sum + Number(p.amount), 0);

      // Count distinct active members (unique user_ids with active memberships)
      const uniqueActiveMembers = new Set((activeMembershipsRes.data ?? []).map((m) => m.user_id)).size;

      // Monthly signups from profiles
      const monthMap: Record<string, number> = {};
      (profilesRes.data ?? []).forEach((p) => {
        const d = new Date(p.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        monthMap[key] = (monthMap[key] || 0) + 1;
      });
      const monthlySignups = Object.entries(monthMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-6)
        .map(([month, count]) => ({ month, count }));

      setStats({
        totalUsers: usersRes.count ?? 0,
        activeMembers: uniqueActiveMembers,
        expiredMemberships: expiredRes.count ?? 0,
        totalRevenue,
        totalWorkoutPlans: workoutsRes.count ?? 0,
        monthlySignups,
      });
    };
    fetchStats();
  }, []);

  const cards = [
    { title: "Total Users", value: stats.totalUsers, icon: Users, color: "text-primary" },
    { title: "Active Members", value: stats.activeMembers, icon: Trophy, color: "text-green-500" },
    { title: "Expired Memberships", value: stats.expiredMemberships, icon: TrendingUp, color: "text-yellow-500" },
    { title: "Total Revenue", value: `$${stats.totalRevenue.toFixed(2)}`, icon: CreditCard, color: "text-primary" },
    { title: "Workout Plans", value: stats.totalWorkoutPlans, icon: Dumbbell, color: "text-purple-500" },
    { title: "Avg Revenue/User", value: stats.totalUsers > 0 ? `$${(stats.totalRevenue / stats.totalUsers).toFixed(2)}` : "$0.00", icon: Activity, color: "text-cyan-500" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Card key={card.title} className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-heading font-bold">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-heading">Monthly Signups</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.monthlySignups.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.monthlySignups} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(230 25% 18%)" />
                <XAxis dataKey="month" stroke="hsl(220 15% 55%)" fontSize={11} tickLine={false} />
                <YAxis stroke="hsl(220 15% 55%)" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "hsl(230 40% 8%)", border: "1px solid hsl(230 25% 18%)", borderRadius: "0.5rem", fontSize: "0.8rem" }}
                  labelStyle={{ color: "hsl(220 20% 90%)" }}
                />
                <Bar dataKey="count" fill="hsl(239 84% 67%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted-foreground text-sm">No signup data yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
