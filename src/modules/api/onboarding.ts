import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";
import type {
  KycIdType,
  KycSummaryView,
  OnboardingStatusResponse,
  SalaryAccountSummary,
  SalaryAccountViewResponse,
} from "@/modules/contracts/types";

interface LivenessResponse {
  kyc: KycSummaryView;
  salaryAccount: SalaryAccountSummary | null;
}

export function useOnboardingStatus() {
  return useQuery({
    queryKey: queryKeys.onboarding.status,
    queryFn: () => apiFetch<OnboardingStatusResponse>("/v1/onboarding/status"),
  });
}

export function useSalaryAccount() {
  return useQuery({
    queryKey: queryKeys.onboarding.salaryAccount,
    queryFn: () => apiFetch<SalaryAccountViewResponse>("/v1/salary-account"),
  });
}

export function useSaveOnboardingProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      countryCode: string;
      phoneNumber: string;
      currencyCode?: string;
      timezone?: string;
    }) =>
      apiFetch<OnboardingStatusResponse>("/v1/onboarding/profile", {
        method: "PUT",
        body: payload,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.onboarding.status });
      void qc.invalidateQueries({ queryKey: queryKeys.auth.me });
    },
  });
}

export function useVerifyIdentityMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { regionCode: string; idType: KycIdType; idValue: string }) =>
      apiFetch<KycSummaryView>("/v1/kyc/verify-identity", {
        method: "POST",
        body: payload,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.onboarding.status });
      void qc.invalidateQueries({ queryKey: queryKeys.auth.me });
    },
  });
}

export function useVerifyLivenessMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { selfieBase64: string }) =>
      apiFetch<LivenessResponse>("/v1/kyc/liveness", {
        method: "POST",
        body: payload,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.onboarding.status });
      void qc.invalidateQueries({ queryKey: queryKeys.onboarding.salaryAccount });
      void qc.invalidateQueries({ queryKey: queryKeys.auth.me });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateSalaryScheduleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      employerName: string;
      expectedSalaryMinor: number;
      expectedSalaryDay: number;
    }) =>
      apiFetch<SalaryAccountSummary>("/v1/salary-account/schedule", {
        method: "PUT",
        body: payload,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.onboarding.status });
      void qc.invalidateQueries({ queryKey: queryKeys.onboarding.salaryAccount });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: queryKeys.splits.rulesOverview });
    },
  });
}
