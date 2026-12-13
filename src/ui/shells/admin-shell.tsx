"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Activity } from "lucide-react";
import { ApiError } from "@/lib/api/problem";
import { useCurrentAdmin } from "@/modules/api/auth";
import type { UserProfileView } from "@/modules/contracts/types";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { MobileBottomNav, TopNav } from "@/ui/shells/top-nav";

export function AdminShell({
  children,
}: {
  children: React.ReactNode | ((admin: UserProfileView) => React.ReactNode);
}) {
  const router = useRouter();
  const { data: admin, isLoading, error, refetch } = useCurrentAdmin();

  React.useEffect(() => {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      router.replace("/admin/login");
    }
  }, [error, router]);

  if (isLoading || (error instanceof ApiError && (error.status === 401 || error.status === 403))) {
    return (
      <div className="min-h-screen bg-white pb-24 md:pb-12">
        <TopNav portal="admin" userName="Admin" />
        <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <LoadingSkeleton rows={5} label="Loading PaySplit Admin Console" />
        </main>
        <MobileBottomNav portal="admin" />
      </div>
    );
  }

  if (error || !admin) {
    return (
      <div className="min-h-screen bg-white pb-24 md:pb-12">
        <TopNav portal="admin" userName="Admin" />
        <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <ErrorBanner
            title="Unable to load admin console"
            message={error instanceof Error ? error.message : "Failed to load admin profile"}
            onRetry={() => void refetch()}
          />
        </main>
        <MobileBottomNav portal="admin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-12">
      <TopNav portal="admin" userName={admin.firstName || "Admin"} />
      <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center gap-2 text-xs font-medium text-gray-700 md:hidden">
          <Activity className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
          <span>Isolated Admin Console</span>
        </div>
        {typeof children === "function" ? children(admin) : children}
      </main>
      <MobileBottomNav portal="admin" />
    </div>
  );
}
