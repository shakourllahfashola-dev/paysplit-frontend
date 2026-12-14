"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogOut, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useAdminSystemStatus } from "@/modules/api/admin";
import { useAdminChangePasswordMutation, useAdminLogoutMutation } from "@/modules/api/auth";
import type { UserProfileView } from "@/modules/contracts/types";
import { changePasswordSchema, type ChangePasswordFormValues } from "@/modules/validation/schemas";
import { StatusBadge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SurfaceFrame,
} from "@/ui/primitives/card";
import { FormFieldError, Input, Label, PasswordInput } from "@/ui/primitives/input";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

function AdminSettingsContent({ admin }: { admin: UserProfileView }) {
  const router = useRouter();
  const logoutMutation = useAdminLogoutMutation();
  const changePasswordMutation = useAdminChangePasswordMutation();
  const systemStatusQuery = useAdminSystemStatus();

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // ignore
    }
    router.replace("/admin/login");
  };

  const onSavePassword = async (values: ChangePasswordFormValues) => {
    try {
      const res = await changePasswordMutation.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset();
      sileo.success({
        title: "Password updated",
        description: res.message ?? "Administrator password changed successfully.",
      });
    } catch (err) {
      sileo.error({
        title: "Password change failed",
        description: err instanceof Error ? err.message : "Unable to change administrator password.",
      });
    }
  };

  const sys = systemStatusQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Settings"
        subtitle={`Manage administrator credentials for ${admin.email} and monitor integration readiness.`}
        actions={
          <Button
            variant="outline"
            size="md"
            isLoading={logoutMutation.isPending}
            onClick={() => void handleLogout()}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </Button>
        }
      />

      <SurfaceFrame>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Administrator Profile</CardTitle>
              <CardDescription>
                Read-only identity details associated with the active administrator session.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="admin-prof-first">First Name</Label>
                  <Input
                    id="admin-prof-first"
                    value={admin.firstName ?? ""}
                    disabled
                    className="mt-1.5 bg-gray-50"
                  />
                </div>
                <div>
                  <Label htmlFor="admin-prof-last">Last Name</Label>
                  <Input
                    id="admin-prof-last"
                    value={admin.lastName ?? ""}
                    disabled
                    className="mt-1.5 bg-gray-50"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="admin-prof-email">Email Address</Label>
                <Input
                  id="admin-prof-email"
                  value={admin.email ?? ""}
                  disabled
                  className="mt-1.5 bg-gray-50"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="admin-prof-phone">Phone Number</Label>
                  <Input
                    id="admin-prof-phone"
                    value={admin.phoneNumber ?? "Not configured"}
                    disabled
                    className="mt-1.5 bg-gray-50"
                  />
                </div>
                <div>
                  <Label htmlFor="admin-prof-tz">Timezone</Label>
                  <Input
                    id="admin-prof-tz"
                    value={admin.timezone ?? "Africa/Lagos"}
                    disabled
                    className="mt-1.5 bg-gray-50"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>
                Enforces BCrypt verification and revokes prior admin refresh tokens.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={passwordForm.handleSubmit(onSavePassword)}
                noValidate
                className="space-y-4"
              >
                <div>
                  <Label htmlFor="admin-curr-pw">Current Password</Label>
                  <div className="mt-1.5">
                    <PasswordInput
                      id="admin-curr-pw"
                      autoComplete="current-password"
                      {...passwordForm.register("currentPassword")}
                    />
                  </div>
                  <FormFieldError
                    message={passwordForm.formState.errors.currentPassword?.message}
                  />
                </div>

                <div>
                  <Label htmlFor="admin-new-pw">New Password</Label>
                  <div className="mt-1.5">
                    <PasswordInput
                      id="admin-new-pw"
                      autoComplete="new-password"
                      {...passwordForm.register("newPassword")}
                    />
                  </div>
                  <FormFieldError message={passwordForm.formState.errors.newPassword?.message} />
                </div>

                <div>
                  <Label htmlFor="admin-confirm-pw">Confirm New Password</Label>
                  <div className="mt-1.5">
                    <PasswordInput
                      id="admin-confirm-pw"
                      autoComplete="new-password"
                      {...passwordForm.register("confirmPassword")}
                    />
                  </div>
                  <FormFieldError
                    message={passwordForm.formState.errors.confirmPassword?.message}
                  />
                </div>

                <Button
                  type="submit"
                  variant="brandOutline"
                  size="md"
                  isLoading={changePasswordMutation.isPending}
                >
                  Update Admin Password
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <Card id="operations" className="mt-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Platform Integration Readiness &amp; Webhook Health</CardTitle>
                <CardDescription>
                  Read-only operational indicators (provider keys remain strictly server-side).
                </CardDescription>
              </div>
              <ShieldCheck className="h-5 w-5 text-brand-700" aria-hidden="true" />
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {systemStatusQuery.isLoading ? (
              <LoadingSkeleton rows={3} label="Loading system integration status" />
            ) : systemStatusQuery.error || !sys ? (
              <ErrorBanner
                title="Unable to load system status"
                message={
                  systemStatusQuery.error instanceof Error
                    ? systemStatusQuery.error.message
                    : "Failed to check system status"
                }
                onRetry={() => void systemStatusQuery.refetch()}
              />
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-surface-subtle p-3.5 text-sm">
                    <span className="font-medium text-black">Paystack Sandbox</span>
                    <StatusBadge
                      status={sys.paystackConfigured ? "active" : "paused"}
                      label={sys.paystackConfigured ? "Configured" : "Simulation"}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-surface-subtle p-3.5 text-sm">
                    <span className="font-medium text-black">Dojah Verification</span>
                    <StatusBadge
                      status={sys.dojahConfigured ? "active" : "paused"}
                      label={sys.dojahConfigured ? "Configured" : "Sandbox Mock"}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-surface-subtle p-3.5 text-sm">
                    <span className="font-medium text-black">
                      Email Delivery ({sys.emailProvider || "SMTP"})
                    </span>
                    <StatusBadge
                      status={sys.emailConfigured ? "active" : "paused"}
                      label={sys.emailConfigured ? "Configured" : "Console Log"}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-gray-100 bg-white p-3 text-xs">
                    <p className="text-gray-700">Default Currency / TZ</p>
                    <p className="mt-1 font-semibold text-black">
                      {sys.defaultCurrency} • {sys.defaultTimezone}
                    </p>
                  </div>
                  <div className="rounded-xl border border-gray-100 bg-white p-3 text-xs">
                    <p className="text-gray-700">Total Webhooks</p>
                    <p className="tabular-money mt-1 text-base font-bold text-black">
                      {sys.totalWebhooksCount ?? 0}
                    </p>
                  </div>
                  <div className="rounded-xl border border-gray-100 bg-white p-3 text-xs">
                    <p className="text-gray-700">Failed Webhooks</p>
                    <p className="tabular-money mt-1 text-base font-bold text-black">
                      {sys.failedWebhooksCount ?? 0}
                    </p>
                  </div>
                  <div className="rounded-xl border border-gray-100 bg-white p-3 text-xs">
                    <p className="text-gray-700">Pending / Failed Transfers</p>
                    <p className="tabular-money mt-1 text-base font-bold text-black">
                      {(sys.pendingTransfersCount ?? 0) + (sys.failedTransfersCount ?? 0)}
                    </p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </SurfaceFrame>
    </div>
  );
}

export default function AdminSettingsPage() {
  return <AdminShell>{(admin) => <AdminSettingsContent admin={admin} />}</AdminShell>;
}
