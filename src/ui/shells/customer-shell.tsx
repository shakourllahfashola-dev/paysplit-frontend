"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/problem";
import { useCurrentUser } from "@/modules/api/auth";
import type { UserProfileView } from "@/modules/contracts/types";
import { NotificationsPopover } from "@/modules/notifications/notifications-popover";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { MobileBottomNav, TopNav } from "@/ui/shells/top-nav";

export function CustomerShell({
  children,
  fullBleedHero = false,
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

  if (isLoading || (error instanceof ApiError && (error.status === 401 || error.status === 403))) {
    return (
      <div className="min-h-screen bg-white pb-24 md:pb-12">
        <TopNav portal="customer" userName="Account" />
        <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          <LoadingSkeleton rows={5} label="Loading PaySplit account" />
        </main>
        <MobileBottomNav portal="customer" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-white pb-24 md:pb-12">
        <TopNav portal="customer" userName="Account" />
        <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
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
    <div className="min-h-screen bg-[#FBFBFB] pb-24 md:pb-12">
      <TopNav
        portal="customer"
        userName={user.firstName}
        notificationSlot={<NotificationsPopover />}
      />
      <main
        id="main-content"
        className={
          fullBleedHero
            ? "w-full"
            : "mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8"
        }
      >
        {typeof children === "function" ? children(user) : children}
      </main>
      <MobileBottomNav portal="customer" />
    </div>
  );
}
