"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink, TRPCClientError } from "@trpc/client";
import { useEffect, useState } from "react";
import { trpc } from "./client";
import superjson from "superjson";
import { UNAUTHED_ERR_MSG } from "@shared/const";
import { getLoginUrl } from "@/const";

const EXPECTED_CODES = new Set(["UNAUTHORIZED", "FORBIDDEN"]);

const redirectToLoginIfUnauthorized = (error: unknown) => {
  if (!(error instanceof TRPCClientError)) return;
  if (typeof window === "undefined") return;
  if (error.message !== UNAUTHED_ERR_MSG) return;

  window.location.href = getLoginUrl();
};

export default function TRPCProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Data stays fresh for 60 s before a background refetch
            staleTime: 60 * 1_000,
            // Don't retry on auth errors
            retry: (failureCount, error) => {
              if (
                error instanceof TRPCClientError &&
                EXPECTED_CODES.has(error.data?.code)
              ) {
                return false;
              }
              return failureCount < 2;
            },
          },
        },
      })
  );

  useEffect(() => {
    const qcUnsubscribe = queryClient.getQueryCache().subscribe((event) => {
      if (event.type === "updated" && event.action.type === "error") {
        const error = event.query.state.error;
        redirectToLoginIfUnauthorized(error);
        // Only log truly unexpected server errors
        if (
          error instanceof TRPCClientError &&
          !EXPECTED_CODES.has(error.data?.code)
        ) {
          console.error("[API Query Error]", error);
        }
      }
    });

    const mcUnsubscribe = queryClient.getMutationCache().subscribe((event) => {
      if (event.type === "updated" && event.action.type === "error") {
        const error = event.mutation.state.error;
        redirectToLoginIfUnauthorized(error);
        if (
          error instanceof TRPCClientError &&
          !EXPECTED_CODES.has(error.data?.code)
        ) {
          console.error("[API Mutation Error]", error);
        }
      }
    });

    return () => {
      qcUnsubscribe();
      mcUnsubscribe();
    };
  }, [queryClient]);

  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: "/api/trpc",
          transformer: superjson,
          fetch(input, init) {
            return globalThis.fetch(input, {
              ...(init ?? {}),
              credentials: "include",
            });
          },
        }),
      ],
    })
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </trpc.Provider>
  );
}
