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
  { label: "Dashboard", href: "/dashboard" },
  { label: "Transactions", href: "/transactions" },
  { label: "Destinations", href: "/wallets" },
  { label: "Split Rules", href: "/split-rules" },
] as const;

const ADMIN_TABS = [
  { label: "Overview", href: "/admin" },
  { label: "Manage Users", href: "/admin/users" },
  { label: "Transactions", href: "/admin/transactions" },
  { label: "Test Pay-In", href: "/admin/pay-in" },
  { label: "Settings", href: "/admin/settings" },
] as const;

const CUSTOMER_MOBILE_TABS = [
  { label: "Home", href: "/dashboard", Icon: Home },
  { label: "History", href: "/transactions", Icon: History },
  { label: "Wallet", href: "/wallets", Icon: Wallet },
  { label: "Split Rules", href: "/split-rules", Icon: GitFork },
] as const;

const ADMIN_MOBILE_TABS = [
  { label: "Overview", href: "/admin", Icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", Icon: Users },
  { label: "Ledger", href: "/admin/transactions", Icon: History },
  { label: "Pay-In", href: "/admin/pay-in", Icon: Coins },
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
  hasUnreadNotifications?: boolean;
  onSearchClick?: () => void;
  onNotificationClick?: () => void;
  searchSlot?: React.ReactNode;
  notificationSlot?: React.ReactNode;
  profileHref?: string;
}

export function TopNav({
  portal,
  userName = "Account",
  unreadCount = 0,
  hasUnreadNotifications = false,
  onSearchClick,
  onNotificationClick,
  searchSlot,
  notificationSlot,
  profileHref,
}: TopNavProps) {
  const pathname = usePathname() ?? "";
  const tabs = portal === "admin" ? ADMIN_TABS : CUSTOMER_TABS;
  const resolvedProfileHref = profileHref ?? (portal === "admin" ? "/admin/settings" : "/settings");
  const hasUnread = hasUnreadNotifications || unreadCount > 0;

  return (
    <header className="sticky top-0 z-30 border-b border-gray-100 bg-white">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href={portal === "admin" ? "/admin" : "/dashboard"}
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
        >
          <BrandLogo variant="light" />
        </Link>

        <nav aria-label={`${portal} navigation`} className="hidden h-full items-center gap-7 md:flex">
          {tabs.map((tab) => {
            const active = isRouteActive(pathname, tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-full items-center text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
                  active ? "font-semibold text-black" : "font-normal text-gray-700 hover:text-black"
                )}
              >
                {tab.label}
                {active ? (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-500" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {searchSlot ??
            (onSearchClick ? (
              <button
                type="button"
                onClick={onSearchClick}
                aria-label="Search"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-150 bg-white text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <Link
                href={portal === "admin" ? "/admin/users" : "/transactions"}
                aria-label={portal === "admin" ? "Search platform users" : "Search transactions"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-150 bg-white text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </Link>
            ))}

          {notificationSlot ??
            (onNotificationClick ? (
              <button
                type="button"
                onClick={onNotificationClick}
                aria-label={hasUnread ? "Notifications (unread)" : "Notifications"}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-150 bg-white text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {hasUnread ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-danger-accent"
                  />
                ) : null}
              </button>
            ) : (
              <Link
                href={portal === "admin" ? "/admin/settings#operations" : "/settings#notifications"}
                aria-label={hasUnread ? "Notifications (unread)" : "Notifications"}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-150 bg-white text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {hasUnread ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-danger-accent"
                  />
                ) : null}
              </Link>
            ))}

          <Link
            href={resolvedProfileHref}
            aria-label={`Profile settings (${userName})`}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-gray-150 bg-white px-2.5 text-sm font-medium text-gray-850 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="hidden max-w-[110px] truncate sm:inline">{userName}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav({ portal = "customer" }: { portal?: "customer" | "admin" }) {
  const pathname = usePathname() ?? "";
  if (portal === "admin") {
    return (
      <nav
        aria-label="Admin mobile navigation"
        className="fixed inset-x-3 bottom-4 z-30 mx-auto max-w-md rounded-full border border-gray-150 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-5 gap-1">
          {ADMIN_MOBILE_TABS.map(({ label, href, Icon }) => {
            const active = isRouteActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-full py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand-600",
                    active ? "bg-brand-50 text-brand-700" : "text-gray-700 hover:text-black"
                  )}
                >
                  <Icon className="mb-0.5 h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-4 bottom-4 z-30 mx-auto max-w-sm rounded-full border border-gray-150 bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-4 gap-1">
        {CUSTOMER_MOBILE_TABS.map(({ label, href, Icon }) => {
          const active = isRouteActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center rounded-full py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand-600",
                  active ? "bg-brand-50 text-brand-700" : "text-gray-700 hover:text-black"
                )}
              >
                <Icon className="mb-0.5 h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
