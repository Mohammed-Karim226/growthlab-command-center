"use client";

import ClientLayout from "@/components/ClientLayout";

export default function Page() {
  return (
    <ClientLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Reports</h1>
        <p className="text-muted-foreground">View your performance reports</p>
      </div>
    </ClientLayout>
  );
}
