"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Activity, LogOut } from "lucide-react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useAdminAuditLogs, useAdminSystemStatus } from "@/modules/api/admin";
import { useAdminChangePasswordMutation, useAdminLogoutMutation } from "@/modules/api/auth";
import type { UserProfileView } from "@/modules/contracts/types";
import { changePasswordSchema, type ChangePasswordFormValues } from "@/modules/validation/schemas";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

function AdminSettingsContent({ admin }: { admin: UserProfileView }) {
  const router = useRouter();
  const logoutMutation = useAdminLogoutMutation();
  const changePassword = useAdminChangePasswordMutation();
  const { data: systemStatus, isLoading: statusLoading } = useAdminSystemStatus();
  const { data: auditData, isLoading: auditLoading } = useAdminAuditLogs(0, 15);
  const auditLogs = auditData?.items ?? [];

  const [pwError, setPwError] = React.useState<string | null>(null);
  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const handlePasswordSubmit = passwordForm.handleSubmit(async (values) => {
    setPwError(null);
    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      sileo.success({
        title: "Admin password updated",
        description: "Your admin credentials have been changed.",
      });
      passwordForm.reset();
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Failed to update admin password.");
    }
  });

  const handleSignOut = async () => {
    await logoutMutation.mutateAsync();
    sileo.info({ title: "Admin signed out" });
    router.push("/admin/login");
  };

  return (
    <>
      <PageHeader
        title="Setting"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Setting" },
        ]}
      />

      <div className="rounded-[24px] border border-gray-100 bg-white p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
          {/* Left Column matching Figma Admin Settings */}
          <aside className="space-y-5">
            <div className="bg-kpi-ice rounded-[20px] border border-brand-100/80 p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gray-850 text-xl font-bold text-white">
                  {(admin.firstName || "A").slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold text-black">
                    {admin.firstName} {admin.lastName}
                  </p>
                  <p className="text-xs text-gray-700">Super Admin</p>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-brand-100 pt-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-700">Account ID:</span>
                  <span className="truncate font-medium text-black">{admin.email}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-700">Created:</span>
                  <span className="font-medium text-black">
                    {new Date(admin.createdAt).toLocaleDateString("en-CA")}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <Button
                  type="button"
                  variant="brandOutline"
                  size="lg"
                  className="w-full"
                  isLoading={logoutMutation.isPending}
                  onClick={() => void handleSignOut()}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out
                </Button>
              </div>
            </div>

            <div className="rounded-[20px] border border-gray-100 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-black">
                  <Activity className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  System Health
                </h2>
                <Badge variant="success">Healthy</Badge>
              </div>
              <div className="mt-4 space-y-2 text-xs text-gray-700">
                {statusLoading || !systemStatus ? (
                  <LoadingSkeleton rows={2} label="Loading system status" />
                ) : (
                  <>
                    <p>Paystack Configured: {systemStatus.paystackConfigured ? "Yes" : "Sandbox Fallback"}</p>
                    <p>Dojah KYC Configured: {systemStatus.dojahConfigured ? "Yes" : "Sandbox Fallback"}</p>
                    <p>
                      Email Provider: {systemStatus.emailProvider} (
                      {systemStatus.emailConfigured ? "Configured" : "Dev Log"})
                    </p>
                    <p>
                      Webhooks: {systemStatus.totalWebhooksCount} total (
                      {systemStatus.failedWebhooksCount} failed)
                    </p>
                  </>
                )}
              </div>
            </div>
          </aside>

          {/* Right Main Column */}
          <div className="space-y-6 rounded-[20px] border border-gray-100 bg-white p-5 sm:p-6">
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-black">Personal details</h2>
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-gray-100 p-4 sm:grid-cols-2 sm:p-5">
                <FieldWrapper id="adm-first" label="First name">
                  <Input id="adm-first" readOnly value={admin.firstName} className="bg-surface-subtle" />
                </FieldWrapper>
                <FieldWrapper id="adm-last" label="Last name">
                  <Input id="adm-last" readOnly value={admin.lastName} className="bg-surface-subtle" />
                </FieldWrapper>
                <FieldWrapper id="adm-email" label="Email address">
                  <Input id="adm-email" readOnly value={admin.email} className="bg-surface-subtle" />
                </FieldWrapper>
                <FieldWrapper id="adm-phone" label="Phone Number">
                  <Input
                    id="adm-phone"
                    readOnly
                    value={admin.phoneNumber ?? "Not set"}
                    className="bg-surface-subtle"
                  />
                </FieldWrapper>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-base font-semibold text-black">Security</h2>
              <form
                onSubmit={handlePasswordSubmit}
                noValidate
                className="space-y-4 rounded-2xl border border-gray-100 p-4 sm:p-5"
              >
                <div>
                  <p className="text-sm font-semibold text-black">Password</p>
                  <p className="text-xs text-gray-700">Rotate seeded or active administrator password.</p>
                </div>

                {pwError ? <ErrorBanner title="Change password error" message={pwError} /> : null}

                <FieldWrapper
                  id="adm-cur-pw"
                  label="Current Password"
                  error={passwordForm.formState.errors.currentPassword?.message}
                  required
                >
                  <Input
                    id="adm-cur-pw"
                    type="password"
                    allowPasswordToggle
                    placeholder="Enter current password"
                    hasError={Boolean(passwordForm.formState.errors.currentPassword)}
                    {...passwordForm.register("currentPassword")}
                  />
                </FieldWrapper>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper
                    id="adm-new-pw"
                    label="New Password"
                    error={passwordForm.formState.errors.newPassword?.message}
                    required
                  >
                    <Input
                      id="adm-new-pw"
                      type="password"
                      allowPasswordToggle
                      placeholder="Enter new password"
                      hasError={Boolean(passwordForm.formState.errors.newPassword)}
                      {...passwordForm.register("newPassword")}
                    />
                  </FieldWrapper>
                  <FieldWrapper
                    id="adm-confirm-pw"
                    label="Confirm New Password"
                    error={passwordForm.formState.errors.confirmPassword?.message}
                    required
                  >
                    <Input
                      id="adm-confirm-pw"
                      type="password"
                      allowPasswordToggle
                      placeholder="Re-enter new password"
                      hasError={Boolean(passwordForm.formState.errors.confirmPassword)}
                      {...passwordForm.register("confirmPassword")}
                    />
                  </FieldWrapper>
                </div>

                <Button
                  type="submit"
                  variant="brandOutline"
                  size="sm"
                  isLoading={passwordForm.formState.isSubmitting || changePassword.isPending}
                >
                  Change password
                </Button>
              </form>
            </section>

            <section id="operations" className="space-y-4">
              <h2 className="text-base font-semibold text-black">Recent Operations Audit Trail</h2>
              <div className="rounded-2xl border border-gray-100 p-4 sm:p-5">
                {auditLoading ? (
                  <LoadingSkeleton rows={3} label="Loading audit log entries" />
                ) : auditLogs.length === 0 ? (
                  <p className="py-6 text-center text-xs text-gray-700">No audit entries recorded yet.</p>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {auditLogs.map((entry, idx) => {
                      const id = entry.id ?? entry.ID ?? `audit-${idx}`;
                      const action = entry.action ?? entry.Action ?? "AUDIT_EVENT";
                      const actorRole = entry.actorRole ?? entry.ActorRole ?? "SYSTEM";
                      const entityType = entry.entityType ?? entry.EntityType ?? "ENTITY";
                      const entityId = entry.entityId ?? entry.EntityID ?? "";
                      const rawDate = entry.createdAt ?? entry.CreatedAt ?? "";
                      const parsed = rawDate ? new Date(rawDate) : null;
                      const formattedDate =
                        parsed && !Number.isNaN(parsed.getTime()) ? parsed.toLocaleString() : "—";
                      return (
                        <li
                          key={id}
                          className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-mono font-semibold text-black">{action}</p>
                            <p className="text-[11px] text-gray-700">
                              {actorRole} • {entityType}
                              {entityId ? ` (${entityId})` : ""}
                            </p>
                          </div>
                          <span className="text-[11px] text-gray-700">{formattedDate}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

export default function AdminSettingsPage() {
  return <AdminShell>{(admin) => <AdminSettingsContent admin={admin} />}</AdminShell>;
}
