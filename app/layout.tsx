import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";


const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Jira Issue Viewer",
  description: "Simple app to view Jira issues",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} antialiased min-h-screen flex flex-col`}
      >
        <AuthGuard>
            {children}
        </AuthGuard>
      </body>
    </html>
  );
}
