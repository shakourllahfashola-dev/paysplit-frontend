"use client";

import * as React from "react";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { NotificationsPopover } from "@/modules/notifications/notifications-popover";
import { MobileBottomNav, TopNav } from "@/ui/shells/top-nav";

export function CustomerShell({ children }: { children: React.ReactNode }) {
  const { user } = useFixtureStore();

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-12">
      <TopNav
        portal="customer"
        userName={user.firstName}
        notificationSlot={<NotificationsPopover />}
      />
      <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <MobileBottomNav portal="customer" />
    </div>
  );
}
