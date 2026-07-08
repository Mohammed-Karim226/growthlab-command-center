import ClientLayout from "@/components/ClientLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ClientReports() {
  return (
    <ClientLayout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Performance Reports</h2>
          <p className="text-muted-foreground">
            View your monthly performance metrics
          </p>
        </div>

        <Card className="glass-card border-white/10">
          <CardHeader>
            <CardTitle>Monthly Reports</CardTitle>
            <CardDescription>Your performance data and charts</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">No reports available yet</p>
          </CardContent>
        </Card>
      </div>
    </ClientLayout>
  );
}
