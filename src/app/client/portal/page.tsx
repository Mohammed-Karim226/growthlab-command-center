"use client";

import ClientLayout from "@/components/ClientLayout";

export default function Page() {
  return (
    <ClientLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Client Portal</h1>
        <p className="text-muted-foreground">Welcome to your GrowthLab Portal</p>
      </div>
    </ClientLayout>
  );
}
