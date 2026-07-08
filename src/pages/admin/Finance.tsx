import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminFinance() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Finance</h1>
          <p className="text-muted-foreground">Manage subscriptions and payments</p>
        </div>

        <Card className="glass-card border-white/10">
          <CardHeader>
            <CardTitle>Financial Overview</CardTitle>
            <CardDescription>Revenue and payment tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">No data yet</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
