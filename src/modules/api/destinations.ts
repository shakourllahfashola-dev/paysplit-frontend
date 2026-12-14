import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { createIdempotencyKey } from "@/lib/api/idempotency";
import { queryKeys } from "@/lib/api/query-keys";
import type {
  BankInfo,
  BeneficiaryView,
  MoveToSalaryResponse,
  ResolvedBankAccount,
  TransactionSummaryView,
  WalletActivityPageResponse,
  WalletCategory,
  WalletDetailView,
  WalletSummaryView,
} from "@/modules/contracts/types";

export function useBanks() {
  return useQuery({
    queryKey: queryKeys.destinations.banks,
    queryFn: () => apiFetch<BankInfo[]>("/v1/banks"),
    staleTime: 10 * 60_000,
  });
}

export function useResolveBankAccountMutation() {
  return useMutation({
    mutationFn: (payload: { bankCode: string; accountNumber: string }) =>
      apiFetch<ResolvedBankAccount>("/v1/banks/resolve", {
        method: "POST",
        body: payload,
      }),
  });
}

export function useWallets() {
  return useQuery({
    queryKey: queryKeys.destinations.wallets,
    queryFn: () => apiFetch<WalletSummaryView[]>("/v1/wallets"),
  });
}

export function useWalletDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.destinations.walletDetail(id),
    queryFn: () => apiFetch<WalletDetailView>(`/v1/wallets/${id}`),
    enabled: Boolean(id),
  });
}

export function useAllWalletActivity(filters: {
  direction?: string;
  search?: string;
  page?: number;
  size?: number;
}) {
  const params = new URLSearchParams();
  if (filters.direction && filters.direction !== "ALL") params.set("direction", filters.direction);
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  params.set("page", String(filters.page ?? 0));
  params.set("size", String(filters.size ?? 10));
  const qs = params.toString();

  return useQuery({
    queryKey: queryKeys.destinations.allWalletActivity(filters),
    queryFn: () => apiFetch<WalletActivityPageResponse>(`/v1/wallets/activity?${qs}`),
  });
}

export function useWalletActivity(
  id: string,
  filters: { direction?: string; search?: string; page?: number; size?: number } = {}
) {
  const params = new URLSearchParams();
  if (filters.direction && filters.direction !== "ALL") params.set("direction", filters.direction);
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  params.set("page", String(filters.page ?? 0));
  params.set("size", String(filters.size ?? 10));
  const qs = params.toString();

  return useQuery({
    queryKey: queryKeys.destinations.walletActivity(id, filters),
    queryFn: () => apiFetch<WalletActivityPageResponse>(`/v1/wallets/${id}/activity?${qs}`),
    enabled: Boolean(id),
  });
}

export function useCreateWalletMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      category: WalletCategory;
      description?: string | null;
      accentColor?: string;
      targetAmountMinor?: number | null;
    }) => apiFetch<WalletSummaryView>("/v1/wallets", { method: "POST", body: payload }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.destinations.wallets });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: queryKeys.splits.rulesOverview });
    },
  });
}

export function useUpdateWalletMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      category: WalletCategory;
      description?: string | null;
      accentColor?: string;
      targetAmountMinor?: number | null;
    }) => apiFetch<WalletSummaryView>(`/v1/wallets/${id}`, { method: "PATCH", body: payload }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.destinations.wallets });
      void qc.invalidateQueries({ queryKey: queryKeys.destinations.walletDetail(id) });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteWalletMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/v1/wallets/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.destinations.wallets });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useMoveToSalaryMutation(walletId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { amountMinor: number; description?: string }) =>
      apiFetch<MoveToSalaryResponse>(`/v1/wallets/${walletId}/move-to-salary`, {
        method: "POST",
        body: {
          amountMinor: payload.amountMinor,
          idempotencyKey: createIdempotencyKey(),
          description: payload.description,
        },
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.destinations.wallets });
      void qc.invalidateQueries({ queryKey: queryKeys.destinations.walletDetail(walletId) });
      void qc.invalidateQueries({ queryKey: queryKeys.destinations.walletActivity(walletId) });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useBeneficiaries() {
  return useQuery({
    queryKey: queryKeys.destinations.beneficiaries,
    queryFn: () => apiFetch<BeneficiaryView[]>("/v1/beneficiaries"),
  });
}

export function useBeneficiaryDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.destinations.beneficiaryDetail(id),
    queryFn: () => apiFetch<BeneficiaryView>(`/v1/beneficiaries/${id}`),
    enabled: Boolean(id),
  });
}

export function useBeneficiaryTransfers(id: string) {
  return useQuery({
    queryKey: queryKeys.destinations.beneficiaryTransfers(id),
    queryFn: () => apiFetch<TransactionSummaryView[]>(`/v1/beneficiaries/${id}/transfers`),
    enabled: Boolean(id),
  });
}

export function useCreateBeneficiaryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      bankCode: string;
      accountNumber: string;
      category: string;
      narration?: string | null;
    }) => apiFetch<BeneficiaryView>("/v1/beneficiaries", { method: "POST", body: payload }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.destinations.beneficiaries });
      void qc.invalidateQueries({ queryKey: queryKeys.splits.rulesOverview });
    },
  });
}

export function useDeleteBeneficiaryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/v1/beneficiaries/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.destinations.beneficiaries });
      void qc.invalidateQueries({ queryKey: queryKeys.splits.rulesOverview });
    },
  });
}
