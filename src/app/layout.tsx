import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import "../index.css";
import TRPCProvider from "@/trpc/Provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ClerkProvider } from '@clerk/nextjs';

export const metadata: Metadata = {
  title: {
    default: "GrowthLab Command Center",
    template: "%s | GrowthLab",
  },
  description:
    "GrowthLab Command Center — manage clients, leads, and social media outreach.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
            <TRPCProvider>
              <TooltipProvider>
                <ErrorBoundary>
                  {children}
                </ErrorBoundary>
                <Toaster />
              </TooltipProvider>
            </TRPCProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
