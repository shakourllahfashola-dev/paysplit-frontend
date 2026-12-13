"use client";

import * as React from "react";
import { Activity } from "lucide-react";
import { MobileBottomNav, TopNav } from "@/ui/shells/top-nav";

export function AdminShell({
  adminName = "Admin",
  children,
}: {
  adminName?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white pb-24 md:pb-12">
      <TopNav portal="admin" userName={adminName} />
      <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center gap-2 text-xs font-medium text-gray-700 md:hidden">
          <Activity className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
          <span>Isolated Admin Console</span>
        </div>
        {children}
      </main>
      <MobileBottomNav portal="admin" />
    </div>
  );
}
