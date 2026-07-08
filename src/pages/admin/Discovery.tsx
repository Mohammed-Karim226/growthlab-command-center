import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDiscovery() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">YouTube Discovery</h1>
          <p className="text-muted-foreground">Find and manage channel prospects</p>
        </div>

        <Card className="glass-card border-white/10">
          <CardHeader>
            <CardTitle>Discovery Engine</CardTitle>
            <CardDescription>Search for YouTube channels by niche</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Discovery interface coming soon</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
