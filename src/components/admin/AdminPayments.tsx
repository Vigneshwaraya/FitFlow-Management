import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface Payment {
  id: string;
  user_id: string;
  amount: number;
  status: string;
  payment_date: string;
  profile?: { name: string; email: string };
}

export default function AdminPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data: pays } = await supabase.from("payments").select("*").order("payment_date", { ascending: false });
      const { data: profiles } = await supabase.from("profiles").select("user_id, name, email");
      const mapped = (pays ?? []).map((p) => ({
        ...p,
        profile: (profiles ?? []).find((pr) => pr.user_id === p.user_id),
      }));
      setPayments(mapped);
    };
    fetch();
  }, []);

  const statusColor = (s: string) => s === "paid" ? "bg-success/20 text-success" : s === "pending" ? "bg-warning/20 text-warning" : "bg-destructive/20 text-destructive";

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">Payments</h1>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{p.profile?.name || "—"}</p>
                    <p className="text-xs text-muted-foreground">{p.profile?.email}</p>
                  </div>
                </TableCell>
                <TableCell className="font-medium">${p.amount}</TableCell>
                <TableCell className="text-sm">{new Date(p.payment_date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge className={`capitalize ${statusColor(p.status)}`}>{p.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
            {payments.length === 0 && (
              <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No payments</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
