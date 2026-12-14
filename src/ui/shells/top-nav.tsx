"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Coins,
  GitFork,
  History,
  Home,
  LayoutDashboard,
  Search,
  Settings,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { BrandLogo } from "@/ui/primitives/brand-logo";

const CUSTOMER_TABS = [
  { label: "Dashboard", href: "/dashboard", Icon: Home },
  { label: "Transactions", href: "/transactions", Icon: History },
  { label: "Destination", href: "/wallets", Icon: Wallet },
  { label: "Split Rules", href: "/split-rules", Icon: GitFork },
] as const;

const ADMIN_TABS = [
  { label: "Overview", href: "/admin", Icon: LayoutDashboard },
  { label: "Manage Users", href: "/admin/users", Icon: Users },
  { label: "Transactions", href: "/admin/transactions", Icon: History },
  { label: "Test Pay-In", href: "/admin/pay-in", Icon: Coins },
  { label: "Settings", href: "/admin/settings", Icon: Settings },
] as const;

export function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  if (href === "/wallets") {
    return pathname.startsWith("/wallets") || pathname.startsWith("/beneficiaries");
  }
  if (href === "/split-rules") {
    return pathname.startsWith("/split-rules") || pathname.startsWith("/split-history");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export interface TopNavProps {
  portal: "customer" | "admin";
  userName?: string;
  unreadCount?: number;
  searchSlot?: React.ReactNode;
  notificationSlot?: React.ReactNode;
}

export function TopNav({
  portal,
  userName = "Account",
  unreadCount = 0,
  searchSlot,
  notificationSlot,
}: TopNavProps) {
  const pathname = usePathname() ?? "";
  const tabs = portal === "admin" ? ADMIN_TABS : CUSTOMER_TABS;
  const profileHref = portal === "admin" ? "/admin/settings" : "/settings";

  return (
    <header className="sticky top-0 z-30 border-b border-gray-100 bg-white">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href={portal === "admin" ? "/admin" : "/dashboard"}
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
        >
          <BrandLogo variant="light" />
        </Link>

        <nav aria-label={`${portal} primary navigation`} className="hidden h-full items-center gap-8 md:flex">
          {tabs.map((tab) => {
            const active = isRouteActive(pathname, tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-full items-center px-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500",
                  active ? "font-semibold text-black" : "font-normal text-gray-700 hover:text-black"
                )}
              >
                {tab.label}
                {active ? (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2.5px] bg-brand-500" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {searchSlot ?? (
            <Link
              href={portal === "admin" ? "/admin/users" : "/transactions"}
              aria-label={portal === "admin" ? "Search platform users" : "Search transactions"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-white text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-500"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}

          {notificationSlot ?? (
            <Link
              href={portal === "admin" ? "/admin/settings" : "/settings#notifications"}
              aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-white text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-500"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 ? (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-brand-500" />
              ) : null}
            </Link>
          )}

          <Link
            href={profileHref}
            aria-label={`${userName} account settings`}
            className="inline-flex h-10 items-center gap-2.5 rounded-[10px] border border-[#E5E7EB] bg-white px-3 text-sm font-medium text-gray-850 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-brand-500"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-800 text-[11px] font-semibold text-white">
              {userName ? userName.slice(0, 1).toUpperCase() : <User className="h-3.5 w-3.5" aria-hidden="true" />}
            </span>
            <span className="hidden max-w-28 truncate sm:inline">{userName}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav({ portal }: { portal: "customer" | "admin" }) {
  const pathname = usePathname() ?? "";
  const tabs = portal === "admin" ? ADMIN_TABS : CUSTOMER_TABS;

  return (
    <nav
      aria-label={`${portal} mobile navigation`}
      className="fixed inset-x-3 bottom-4 z-30 mx-auto max-w-md rounded-full border border-gray-150 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur md:hidden"
    >
      <ul className="grid grid-flow-col auto-cols-fr items-center gap-1">
        {tabs.map((tab) => {
          const active = isRouteActive(pathname, tab.href);
          const Icon = tab.Icon;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                data-figma-brand={active ? "true" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium transition-colors",
                  active ? "bg-brand-50/90 text-brand-500" : "text-gray-700 hover:text-black"
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full",
                    active ? "bg-brand-50 text-brand-500" : ""
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="truncate">{tab.label.replace("Manage ", "").replace("Test ", "")}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
