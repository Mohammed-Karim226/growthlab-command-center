import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | Admin — GrowthLab",
  },
};

/**
 * Shared layout for all /admin/* routes.
 * No providers needed here — they are already in the root layout.
 * Suspense boundaries live inside each page's Client Component tree.
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
