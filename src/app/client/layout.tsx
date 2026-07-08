import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Portal",
    template: "%s | Portal — GrowthLab",
  },
};

/**
 * Shared layout for all /client/* routes.
 */
export default function ClientSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
