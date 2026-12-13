import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { createIdempotencyKey } from "@/lib/api/idempotency";
import { queryKeys } from "@/lib/api/query-keys";
import type {
  AdminAuditLogPageResponse,
  AdminOverviewResponse,
  AdminSystemStatusResponse,
  AdminTestPayInPageResponse,
  AdminTestPayInView,
  AdminTransactionsPageResponse,
  AdminUserDetailResponse,
  AdminUsersPageResponse,
} from "@/modules/contracts/types";

export function useAdminOverview() {
  return useQuery({
    queryKey: queryKeys.admin.overview,
    queryFn: () => apiFetch<AdminOverviewResponse>("/v1/admin/overview"),
  });
}

export function useAdminUsers(filters: { search?: string; kycStatus?: string; page?: number; size?: number }) {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.kycStatus && filters.kycStatus !== "ALL") params.set("kycStatus", filters.kycStatus);
  params.set("page", String(filters.page ?? 0));
  params.set("size", String(filters.size ?? 20));

  return useQuery({
    queryKey: queryKeys.admin.users(filters),
    queryFn: () => apiFetch<AdminUsersPageResponse>(`/v1/admin/users?${params.toString()}`),
  });
}

export function useAdminUserDetail(userId: string) {
  return useQuery({
    queryKey: queryKeys.admin.userDetail(userId),
    queryFn: () => apiFetch<AdminUserDetailResponse>(`/v1/admin/users/${userId}`),
    enabled: Boolean(userId),
  });
}

export function useAdminReviewKycMutation(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { decision: "APPROVE" | "REJECT"; reason?: string }) =>
      apiFetch<AdminUserDetailResponse>(`/v1/admin/users/${userId}/kyc-review`, {
        method: "POST",
        body: payload,
      }),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.admin.userDetail(userId), updated);
      void qc.invalidateQueries({ queryKey: queryKeys.admin.overview });
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
}

export function useAdminUpdateUserStatusMutation(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { active: boolean; reason?: string }) =>
      apiFetch<AdminUserDetailResponse>(`/v1/admin/users/${userId}/status`, {
        method: "PATCH",
        body: payload,
      }),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.admin.userDetail(userId), updated);
      void qc.invalidateQueries({ queryKey: queryKeys.admin.overview });
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
}

export function useAdminPayIns(page = 0, size = 15) {
  return useQuery({
    queryKey: queryKeys.admin.payIns(page, size),
    queryFn: () => apiFetch<AdminTestPayInPageResponse>(`/v1/admin/pay-ins?page=${page}&size=${size}`),
  });
}

export function useAdminSimulatePayInMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      userId: string;
      amountMinor: number;
      senderName: string;
      triggerAutoSplit: boolean;
      notes?: string | null;
    }) =>
      apiFetch<AdminTestPayInView>("/v1/admin/pay-ins", {
        method: "POST",
        idempotencyKey: createIdempotencyKey(),
        body: payload,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "pay-ins"] });
      void qc.invalidateQueries({ queryKey: queryKeys.admin.overview });
      void qc.invalidateQueries({ queryKey: ["admin", "transactions"] });
    },
  });
}

export function useAdminTransactions(filters: {
  search?: string;
  status?: string;
  page?: number;
  size?: number;
}) {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  params.set("page", String(filters.page ?? 0));
  params.set("size", String(filters.size ?? 20));

  return useQuery({
    queryKey: queryKeys.admin.transactions(filters),
    queryFn: () =>
      apiFetch<AdminTransactionsPageResponse>(`/v1/admin/transactions?${params.toString()}`),
  });
}

export function useAdminAuditLogs(page = 0, size = 15) {
  return useQuery({
    queryKey: queryKeys.admin.auditLogs({ page, size }),
    queryFn: () => apiFetch<AdminAuditLogPageResponse>(`/v1/admin/audit-logs?page=${page}&size=${size}`),
  });
}

export function useAdminSystemStatus() {
  return useQuery({
    queryKey: queryKeys.admin.systemStatus,
    queryFn: () => apiFetch<AdminSystemStatusResponse>("/v1/admin/system-status"),
  });
}
