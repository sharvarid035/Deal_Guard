import type { Metadata } from "next";
import "./globals.css";

import { Navbar } from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "DealGuard — B2B Contract & Scope-Creep Radar",
  description:
    "Audit B2B client communications against signed SOW clauses, quantify unbilled scope creep, and draft firm Change Request replies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans transition-colors dark:bg-[#0B1120] dark:text-slate-100">
        <ThemeProvider>
          <Navbar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
