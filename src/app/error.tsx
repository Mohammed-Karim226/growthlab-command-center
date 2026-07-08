"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RotateCcw } from "lucide-react";

/**
 * Next.js App Router error boundary.
 * Catches unhandled errors thrown in route segments and their children.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to an error reporting service in production
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <div className="flex items-center justify-center min-h-screen p-8 bg-background">
      <div className="flex flex-col items-center w-full max-w-2xl p-8">
        <AlertTriangle size={48} className="text-destructive mb-6" />

        <h2 className="text-xl font-semibold mb-2 text-foreground">
          Something went wrong
        </h2>
        <p className="text-muted-foreground text-sm mb-6 text-center">
          An unexpected error occurred. The team has been notified.
        </p>

        {process.env.NODE_ENV !== "production" && (
          <div className="p-4 w-full rounded-lg bg-muted overflow-auto mb-6">
            <pre className="text-sm text-muted-foreground whitespace-pre-wrap break-words">
              {error?.stack ?? error?.message}
            </pre>
          </div>
        )}

        <Button onClick={reset} variant="default">
          <RotateCcw size={16} className="mr-2" />
          Try again
        </Button>
      </div>
    </div>
  );
}
