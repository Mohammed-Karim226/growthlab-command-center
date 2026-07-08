import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminKanban() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Lead Review Board</h1>
          <p className="text-muted-foreground">Review and approve outreach emails</p>
        </div>

        <Card className="glass-card border-white/10">
          <CardHeader>
            <CardTitle>Kanban Board</CardTitle>
            <CardDescription>Drag and drop to manage lead status</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Kanban board coming soon</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
