import type { Metadata, Viewport } from "next";

import { AppProviders } from "@/providers/app-providers";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "PathSense",
    template: "%s | PathSense",
  },
  description: "AI spatial intelligence platform.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-svh antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
