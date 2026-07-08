"use client";

import DashboardLayout from "@/components/DashboardLayout";

export default function Page() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Discovery</h1>
        <p className="text-muted-foreground">Find new prospects</p>
      </div>
    </DashboardLayout>
  );
}
