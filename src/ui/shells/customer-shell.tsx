"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { ApiError } from "@/lib/api/problem";
import { useCurrentUser } from "@/modules/api/auth";
import type { UserProfileView } from "@/modules/contracts/types";
import { NotificationsPopover } from "@/modules/notifications/notifications-popover";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { MobileBottomNav, TopNav } from "@/ui/shells/top-nav";

export function CustomerShell({
  children,
}: {
  children: React.ReactNode | ((user: UserProfileView) => React.ReactNode);
  fullBleedHero?: boolean;
}) {
  const router = useRouter();
  const { data: user, isLoading, error, refetch } = useCurrentUser();

  React.useEffect(() => {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      router.replace("/login");
    }
  }, [error, router]);

  const searchSlot = (
    <Link
      href="/transactions"
      aria-label="Search transactions"
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-150 bg-white text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
    >
      <Search className="h-4 w-4" aria-hidden="true" />
    </Link>
  );

  if (isLoading || (error instanceof ApiError && (error.status === 401 || error.status === 403))) {
    return (
      <div className="min-h-screen bg-white pb-24 md:pb-12">
        <TopNav
          portal="customer"
          userName="Account"
          searchSlot={searchSlot}
          notificationSlot={<NotificationsPopover />}
        />
        <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <LoadingSkeleton rows={5} label="Loading PaySplit account" />
        </main>
        <MobileBottomNav portal="customer" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-white pb-24 md:pb-12">
        <TopNav
          portal="customer"
          userName="Account"
          searchSlot={searchSlot}
          notificationSlot={<NotificationsPopover />}
        />
        <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <ErrorBanner
            title="Unable to load PaySplit account"
            message={
              error instanceof Error
                ? error.message
                : "Backend service unavailable. Retry in a few seconds."
            }
            onRetry={() => void refetch()}
          />
        </main>
        <MobileBottomNav portal="customer" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-12">
      <TopNav
        portal="customer"
        userName={user.firstName}
        searchSlot={searchSlot}
        notificationSlot={<NotificationsPopover />}
      />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        {typeof children === "function" ? children(user) : children}
      </main>
      <MobileBottomNav portal="customer" />
    </div>
  );
}
