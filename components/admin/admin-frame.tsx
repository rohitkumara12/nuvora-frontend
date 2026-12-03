"use client";

import { useState, type ReactNode } from "react";
import type { User } from "@/types/user";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

/** Kerangka dashboard: sidebar (drawer di mobile) + topbar + konten. */
export function AdminFrame({ user, children }: { user: User; children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar role={user.role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={user} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
