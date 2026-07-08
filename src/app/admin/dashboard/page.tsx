"use client";

import DashboardLayout from "@/components/DashboardLayout";

export default function Page() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground">Welcome to GrowthLab Command Center</p>
      </div>
    </DashboardLayout>
  );
}
