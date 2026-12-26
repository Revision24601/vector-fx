"use client";

import { Search, Bell } from "lucide-react";

export default function Topbar() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border-default bg-bg-secondary/50 px-6">
      {/* Search */}
      <div className="flex items-center gap-2 rounded-md border border-border-default bg-bg-primary/50 px-3 py-1.5">
        <Search className="h-3.5 w-3.5 text-text-tertiary" />
        <input
          type="text"
          placeholder="Search..."
          className="w-48 bg-transparent text-sm text-text-primary placeholder:text-text-tertiary outline-none"
        />
        <kbd className="hidden rounded border border-border-default bg-bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-text-tertiary sm:inline-block">
          ⌘K
        </kbd>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Live indicator */}
        <div className="hidden items-center gap-2 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-green animate-pulse" />
          <span className="text-xs text-text-secondary">Live</span>
        </div>

        {/* Notifications */}
        <button className="relative flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-150 hover:bg-bg-hover">
          <Bell className="h-4 w-4 text-text-secondary" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent-red" />
        </button>

        {/* User avatar */}
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-bg-tertiary text-xs font-medium text-text-secondary ring-1 ring-border-default">
          JD
        </div>
      </div>
    </header>
  );
}
