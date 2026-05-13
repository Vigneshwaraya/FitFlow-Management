import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface Payment {
  id: string;
  amount: number;
  status: string;
  payment_date: string;
}

export default function MemberPayments() {
  const { user } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from("payments").select("*").eq("user_id", user.id).order("payment_date", { ascending: false })
      .then(({ data }) => setPayments(data ?? []));
  }, [user]);

  const statusColor = (s: string) => s === "paid" ? "bg-success/20 text-success" : s === "pending" ? "bg-warning/20 text-warning" : "bg-destructive/20 text-destructive";

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">Payment History</h1>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">${p.amount}</TableCell>
                <TableCell className="text-sm">{new Date(p.payment_date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge className={`capitalize ${statusColor(p.status)}`}>{p.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
            {payments.length === 0 && (
              <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">No payments yet</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
