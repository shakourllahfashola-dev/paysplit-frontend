"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, Bell, Search } from "lucide-react";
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

  const searchLink = (
    <Link
      href="/admin/users"
      aria-label="Search platform users"
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-150 bg-white text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
    >
      <Search className="h-4 w-4" aria-hidden="true" />
    </Link>
  );

  const opsBellLink = (
    <Link
      href="/admin/settings#operations"
      aria-label="System & webhook operations status"
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-150 bg-white text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
    >
      <Bell className="h-4 w-4" aria-hidden="true" />
    </Link>
  );

  if (isLoading || (error instanceof ApiError && (error.status === 401 || error.status === 403))) {
    return (
      <div className="min-h-screen bg-white">
        <TopNav
          portal="admin"
          userName="Admin"
          searchSlot={searchLink}
          notificationSlot={opsBellLink}
        />
        <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <LoadingSkeleton rows={5} label="Loading PaySplit Admin Console" />
        </main>
      </div>
    );
  }

  if (error || !admin) {
    return (
      <div className="min-h-screen bg-white">
        <TopNav
          portal="admin"
          userName="Admin"
          searchSlot={searchLink}
          notificationSlot={opsBellLink}
        />
        <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <ErrorBanner
            title="Unable to load admin console"
            message={error instanceof Error ? error.message : "Failed to load admin profile"}
            onRetry={() => void refetch()}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-12">
      <TopNav
        portal="admin"
        userName={admin.firstName || "Admin"}
        searchSlot={searchLink}
        notificationSlot={opsBellLink}
        profileHref="/admin/settings"
      />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center gap-2 text-xs text-gray-700 md:hidden">
          <Activity className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
          <span>Isolated Admin Console</span>
        </div>
        {typeof children === "function" ? children(admin) : children}
      </main>
      <MobileBottomNav portal="admin" />
    </div>
  );
}
