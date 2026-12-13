"use client";

import * as React from "react";
import { Bell, CheckCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotifications,
} from "@/modules/api/dashboard-tx";

export function NotificationsPopover() {
  const { data } = useNotifications(20);
  const markRead = useMarkNotificationReadMutation();
  const markAllRead = useMarkAllNotificationsReadMutation();
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const notifications = data?.items ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  React.useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-150 bg-white text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600 cursor-pointer"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-500" />
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Recent notifications"
          className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-gray-150 bg-white p-3 shadow-xl sm:w-96"
        >
          <div className="mb-2 flex items-center justify-between border-b border-gray-100 px-1 pb-2">
            <span className="text-xs font-semibold text-black">Notifications</span>
            {unreadCount > 0 ? (
              <button
                type="button"
                disabled={markAllRead.isPending}
                onClick={() => markAllRead.mutate()}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-700 hover:underline cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Mark all read
              </button>
            ) : (
              <span className="text-[11px] text-gray-500">All caught up</span>
            )}
          </div>

          {notifications.length === 0 ? (
            <p className="py-6 text-center text-xs text-gray-600">No notifications yet.</p>
          ) : (
            <ul className="max-h-72 space-y-1.5 overflow-y-auto">
              {notifications.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!item.read) markRead.mutate(item.id);
                    }}
                    className={cn(
                      "w-full rounded-xl p-2.5 text-left transition-colors hover:bg-gray-50 cursor-pointer",
                      !item.read && "bg-brand-50/50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-black">{item.title}</p>
                      {!item.read ? (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-gray-700">{item.body}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
