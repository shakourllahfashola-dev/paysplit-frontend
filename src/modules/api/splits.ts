import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { createIdempotencyKey } from "@/lib/api/idempotency";
import { queryKeys } from "@/lib/api/query-keys";
import type {
  AllocationType,
  DestinationType,
  RunNowPreviewResponse,
  SplitExecutionDetailResponse,
  SplitExecutionPageResponse,
  SplitRuleStatus,
  SplitRuleView,
  SplitRulesOverviewResponse,
} from "@/modules/contracts/types";

export function useSplitRulesOverview() {
  return useQuery({
    queryKey: queryKeys.splits.rulesOverview,
    queryFn: () => apiFetch<SplitRulesOverviewResponse>("/v1/split-rules"),
  });
}

export function useCreateSplitRuleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      destinationType: DestinationType;
      destinationId: string;
      allocationType: AllocationType;
      fixedAmountMinor?: number | null;
      percentageBps?: number | null;
      priority: number;
      status?: SplitRuleStatus;
    }) => apiFetch<SplitRuleView>("/v1/split-rules", { method: "POST", body: payload }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.splits.rulesOverview });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateSplitRuleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      ruleId,
      payload,
    }: {
      ruleId: string;
      payload: {
        name: string;
        allocationType: AllocationType;
        fixedAmountMinor?: number | null;
        percentageBps?: number | null;
        priority: number;
        status?: SplitRuleStatus;
      };
    }) => apiFetch<SplitRuleView>(`/v1/split-rules/${ruleId}`, { method: "PATCH", body: payload }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.splits.rulesOverview });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateSplitRuleStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ruleId, status }: { ruleId: string; status: SplitRuleStatus }) =>
      apiFetch<SplitRuleView>(`/v1/split-rules/${ruleId}/status`, {
        method: "PATCH",
        body: { status },
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.splits.rulesOverview });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteSplitRuleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ruleId: string) => apiFetch<void>(`/v1/split-rules/${ruleId}`, { method: "DELETE" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.splits.rulesOverview });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useRunNowPreview(enabled: boolean, salaryDepositId?: string) {
  const suffix = salaryDepositId ? `?salaryDepositId=${encodeURIComponent(salaryDepositId)}` : "";
  return useQuery({
    queryKey: queryKeys.splits.runNowPreview(salaryDepositId),
    queryFn: () => apiFetch<RunNowPreviewResponse>(`/v1/splits/run-now/preview${suffix}`),
    enabled,
  });
}

export function useExecuteRunNowMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (salaryDepositId?: string | null) =>
      apiFetch<SplitExecutionDetailResponse>("/v1/splits/run-now", {
        method: "POST",
        idempotencyKey: createIdempotencyKey(),
        body: salaryDepositId ? { salaryDepositId } : {},
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.splits.rulesOverview });
      void qc.invalidateQueries({ queryKey: ["splits", "history"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["transactions"] });
      void qc.invalidateQueries({ queryKey: queryKeys.destinations.wallets });
    },
  });
}

export function useSplitHistory(page = 0, size = 20) {
  return useQuery({
    queryKey: queryKeys.splits.history(page, size),
    queryFn: () => apiFetch<SplitExecutionPageResponse>(`/v1/splits/history?page=${page}&size=${size}`),
  });
}

export function useSplitExecutionDetail(executionId: string | null) {
  return useQuery({
    queryKey: queryKeys.splits.historyDetail(executionId ?? ""),
    queryFn: () =>
      apiFetch<SplitExecutionDetailResponse>(`/v1/splits/history/${executionId}`),
    enabled: Boolean(executionId),
  });
}
