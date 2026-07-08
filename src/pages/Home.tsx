/**
 * Home — placeholder page.
 *
 * Authenticated users are redirected from `/` to their role-based dashboard
 * before this ever renders. This file is kept as a fallback shell.
 */
import { useAuth } from "@/_core/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || !user) return;
    router.replace(user.role === "admin" ? "/admin/dashboard" : "/client/portal");
  }, [user, loading, router]);

  return null;
}
