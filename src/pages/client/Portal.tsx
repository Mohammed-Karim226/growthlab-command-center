import ClientLayout from "@/components/ClientLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ClientPortal() {
  return (
    <ClientLayout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Your Dashboard</h2>
          <p className="text-muted-foreground">
            Manage your Gmail accounts and view performance reports
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="glass-card border-white/10">
            <CardHeader>
              <CardTitle>Gmail Accounts</CardTitle>
              <CardDescription>Connected Gmail accounts</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">No Gmail accounts connected</p>
              <Button className="mt-4 bg-primary hover:bg-primary/90">
                Connect Gmail
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card border-white/10">
            <CardHeader>
              <CardTitle>Performance Reports</CardTitle>
              <CardDescription>Your monthly reports</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">No reports available yet</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </ClientLayout>
  );
}
