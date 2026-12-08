import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
