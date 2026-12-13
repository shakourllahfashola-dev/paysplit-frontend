import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";
import type {
  DashboardSummaryResponse,
  NotificationItem,
  NotificationPreference,
  NotificationsListResponse,
  TransactionPageResponse,
  TransactionReceiptResponse,
} from "@/modules/contracts/types";

export function useDashboardSummary(months = 6) {
  return useQuery({
    queryKey: queryKeys.dashboard.summary(months),
    queryFn: () => apiFetch<DashboardSummaryResponse>(`/v1/dashboard/summary?months=${months}`),
  });
}

export function useTransactions(filters: {
  search?: string;
  category?: string;
  direction?: string;
  status?: string;
  page?: number;
  size?: number;
}) {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.category && filters.category !== "ALL") params.set("category", filters.category);
  if (filters.direction && filters.direction !== "ALL") params.set("direction", filters.direction);
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  params.set("page", String(filters.page ?? 0));
  params.set("size", String(filters.size ?? 20));
  const qs = params.toString();

  return useQuery({
    queryKey: queryKeys.transactions.list(filters),
    queryFn: () => apiFetch<TransactionPageResponse>(`/v1/transactions?${qs}`),
  });
}

export function useTransactionReceipt(id: string | null) {
  return useQuery({
    queryKey: queryKeys.transactions.receipt(id ?? ""),
    queryFn: () => apiFetch<TransactionReceiptResponse>(`/v1/transactions/${id}`),
    enabled: Boolean(id),
  });
}

export function useNotifications(limit = 20) {
  return useQuery({
    queryKey: queryKeys.notifications.list(limit),
    queryFn: () => apiFetch<NotificationsListResponse>(`/v1/notifications?limit=${limit}`),
  });
}

export function useMarkNotificationReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<NotificationItem>(`/v1/notifications/${id}/read`, { method: "POST" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["notifications"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<{ markedRead: number }>("/v1/notifications/read-all", { method: "POST" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["notifications"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useNotificationPreferences() {
  return useQuery({
    queryKey: queryKeys.notifications.preferences,
    queryFn: () => apiFetch<NotificationPreference>("/v1/notifications/preferences"),
  });
}

export function useUpdateNotificationPreferencesMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: NotificationPreference) =>
      apiFetch<NotificationPreference>("/v1/notifications/preferences", {
        method: "PATCH",
        body: payload,
      }),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.notifications.preferences, updated);
    },
  });
}
