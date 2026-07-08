"use client";

import { useUser, useSession, useClerk } from "@clerk/nextjs";
import { trpc } from "@/lib/trpc";
import { useCallback, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

type UseAuthOptions = {
  /**
   * When true, automatically redirect to `redirectPath` when the user is
   * not authenticated. Defaults to false.
   */
  redirectOnUnauthenticated?: boolean;
  /** Destination URL when redirecting unauthenticated users. */
  redirectPath?: string;
};

export function useAuth(options?: UseAuthOptions) {
  const {
    redirectOnUnauthenticated = false,
    redirectPath = "/sign-in",
  } = options ?? {};

  const { user, isLoaded: userLoaded } = useUser();
  const { session, isLoaded: sessionLoaded } = useSession();
  const { signOut } = useClerk();
  const router = useRouter();
  const pathname = usePathname();
  
  const utils = trpc.useUtils();
  const meQuery = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
    enabled: !!session?.user?.id,
  });

  const logout = useCallback(async () => {
    try {
      await signOut();
    } finally {
      utils.auth.me.setData(undefined, null);
      await utils.auth.me.invalidate();
      router.push("/sign-in");
    }
  }, [signOut, utils, router]);

  const loading = !userLoaded || !sessionLoaded || meQuery.isLoading;
  const isAuthenticated = !!session && !!meQuery.data;
  const userData = meQuery.data ?? null;

  // Redirect unauthenticated users when the option is set
  useEffect(() => {
    if (!redirectOnUnauthenticated) return;
    if (loading) return;
    if (isAuthenticated) return;
    if (typeof window === "undefined") return;
    if (!pathname || pathname === redirectPath || pathname.startsWith("/sign-")) return;

    router.push(redirectPath);
  }, [
    redirectOnUnauthenticated,
    redirectPath,
    loading,
    isAuthenticated,
    pathname,
    router,
  ]);

  return {
    user: userData,
    loading,
    error: meQuery.error ?? null,
    isAuthenticated,
    refresh: () => meQuery.refetch(),
    logout,
    clerkUser: user,
  };
}
