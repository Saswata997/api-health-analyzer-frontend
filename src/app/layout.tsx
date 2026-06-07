import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "API Health Analyzer",
  description: "Operational dashboard for API health checks"
};

type RootLayoutProps = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
