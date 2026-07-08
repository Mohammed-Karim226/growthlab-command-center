"use client";

import { useAuth } from "@/_core/hooks/useAuth";
import Login from "@/pages/Login";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Page() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || !user) return;

    if (user.role === "admin") {
      router.replace("/admin/dashboard");
    } else {
      router.replace("/client/portal");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  // Show nothing while redirect is in flight
  return null;
}
