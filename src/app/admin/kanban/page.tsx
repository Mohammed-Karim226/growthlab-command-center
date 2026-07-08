"use client";

import DashboardLayout from "@/components/DashboardLayout";

export default function Page() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Kanban</h1>
        <p className="text-muted-foreground">Manage your lead pipeline</p>
      </div>
    </DashboardLayout>
  );
}
