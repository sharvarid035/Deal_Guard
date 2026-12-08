"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Moon, Sun } from "lucide-react";

import { useTheme } from "@/components/ThemeProvider";

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const isHome = pathname === "/";
  const isAudit = pathname.startsWith("/audit");

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-[#0B1120]/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Top-Left Brand & Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200/90 transition-transform group-hover:scale-105 dark:ring-slate-700">
            <Image
              src="/dealguard-logo.png"
              alt="DealGuard Logo"
              width={34}
              height={34}
              className="h-8 w-8 object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
              Deal
              <span className="bg-gradient-to-r from-[#0077FF] to-[#00D084] bg-clip-text text-transparent">
                Guard
              </span>
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:block">
              B2B Contract &amp; Scope Radar
            </span>
          </div>
        </Link>

        {/* Top-Right Links, Theme Toggle & Launch CTA */}
        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-2 sm:gap-3"
        >
          <Link
            href="/"
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              isHome
                ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
            }`}
          >
            Home
          </Link>
          <Link
            href="/audit"
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              isAudit
                ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
            }`}
          >
            Audit Workspace
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>

          {!isAudit && (
            <Link
              href="/audit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0077FF] to-[#00D084] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[#0077FF]/50 sm:px-4 sm:text-sm"
            >
              Launch App
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
