import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";
import type {
  MessageResponse,
  RegisterResponse,
  UserProfileView,
} from "@/modules/contracts/types";

interface SessionResponse {
  user: UserProfileView;
}

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: () => apiFetch<UserProfileView>("/v1/auth/me"),
    retry: false,
  });
}

export function useCurrentAdmin() {
  return useQuery({
    queryKey: queryKeys.auth.adminMe,
    queryFn: () => apiFetch<UserProfileView>("/v1/admin/me"),
    retry: false,
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (payload: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      confirmPassword: string;
    }) =>
      apiFetch<RegisterResponse>("/api/auth/register", {
        method: "POST",
        body: payload,
      }),
  });
}

export function useVerifyEmailMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { email: string; code: string }) =>
      apiFetch<SessionResponse>("/api/auth/verify-email", {
        method: "POST",
        body: payload,
      }),
    onSuccess: (res) => {
      qc.setQueryData(queryKeys.auth.me, res.user);
    },
  });
}

export function useResendVerificationMutation() {
  return useMutation({
    mutationFn: (payload: { email: string }) =>
      apiFetch<MessageResponse>("/api/auth/resend-verification", {
        method: "POST",
        body: payload,
      }),
  });
}

export function useCustomerLoginMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { email: string; password: string; rememberMe?: boolean }) =>
      apiFetch<SessionResponse>("/api/auth/login", {
        method: "POST",
        body: payload,
      }),
    onSuccess: (res) => {
      qc.setQueryData(queryKeys.auth.me, res.user);
    },
  });
}

export function useCustomerLogoutMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<MessageResponse>("/api/auth/logout", { method: "POST" }),
    onSuccess: () => {
      qc.removeQueries({ queryKey: queryKeys.auth.me });
    },
  });
}

export function useForgotPasswordMutation(portal: "customer" | "admin" = "customer") {
  const endpoint =
    portal === "admin" ? "/api/admin/auth/forgot-password" : "/api/auth/forgot-password";
  return useMutation({
    mutationFn: (payload: { email: string }) =>
      apiFetch<MessageResponse>(endpoint, { method: "POST", body: payload }),
  });
}

export function useResetPasswordMutation(portal: "customer" | "admin" = "customer") {
  const endpoint =
    portal === "admin" ? "/api/admin/auth/reset-password" : "/api/auth/reset-password";
  return useMutation({
    mutationFn: (payload: {
      email: string;
      code: string;
      newPassword: string;
      confirmPassword: string;
    }) => apiFetch<MessageResponse>(endpoint, { method: "POST", body: payload }),
  });
}

export function useAdminLoginMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { email: string; password: string }) =>
      apiFetch<SessionResponse>("/api/admin/auth/login", {
        method: "POST",
        body: payload,
      }),
    onSuccess: (res) => {
      qc.setQueryData(queryKeys.auth.adminMe, res.user);
    },
  });
}

export function useAdminLogoutMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<MessageResponse>("/api/admin/auth/logout", { method: "POST" }),
    onSuccess: () => {
      qc.removeQueries({ queryKey: queryKeys.auth.adminMe });
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (payload: { currentPassword: string; newPassword: string }) =>
      apiFetch<MessageResponse>("/v1/profile/change-password", {
        method: "POST",
        body: payload,
      }),
  });
}

export function useAdminChangePasswordMutation() {
  return useMutation({
    mutationFn: (payload: { currentPassword: string; newPassword: string }) =>
      apiFetch<MessageResponse>("/v1/admin/settings/change-password", {
        method: "POST",
        body: payload,
      }),
  });
}

export function useUpdateProfileMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      firstName: string;
      lastName: string;
      phoneNumber?: string | null;
      timezone: string;
    }) =>
      apiFetch<UserProfileView>("/v1/profile", {
        method: "PATCH",
        body: payload,
      }),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.auth.me, updated);
    },
  });
}
