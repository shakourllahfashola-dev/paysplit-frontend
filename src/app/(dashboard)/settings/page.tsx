"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, LogOut } from "lucide-react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useChangePasswordMutation, useCustomerLogoutMutation } from "@/modules/api/auth";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferencesMutation,
} from "@/modules/api/dashboard-tx";
import { useSalaryAccount } from "@/modules/api/onboarding";
import type { NotificationPreference, UserProfileView } from "@/modules/contracts/types";
import { SalarySetupModal } from "@/modules/onboarding/salary-setup-modal";
import { changePasswordSchema, type ChangePasswordFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";
import { Tabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

function SettingsContent({ user }: { user: UserProfileView }) {
  const router = useRouter();
  const logoutMutation = useCustomerLogoutMutation();
  const changePassword = useChangePasswordMutation();
  const { data: salaryData } = useSalaryAccount();
  const { data: preferences } = useNotificationPreferences();
  const updatePrefs = useUpdateNotificationPreferencesMutation();

  const [tab, setTab] = React.useState("profile");
  const [salaryOpen, setSalaryOpen] = React.useState(false);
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
      sileo.success({ title: "Password updated", description: "Your login credentials have changed." });
      passwordForm.reset();
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Failed to change password.");
    }
  });

  const handleSignOut = async () => {
    await logoutMutation.mutateAsync();
    sileo.info({ title: "Signed out" });
    router.push("/login");
  };

  const toggleItems: Array<{
    key: Exclude<keyof NotificationPreference, "updatedAt">;
    label: string;
    desc: string;
  }> = [
    { key: "emailSalaryReceived", label: "Salary Received Emails", desc: "Notify when payroll settles into your DVA." },
    { key: "emailSplitCompleted", label: "Split Completed Emails", desc: "Send itemized summaries when split rules finish." },
    { key: "emailTransferFailed", label: "Transfer Failure Alerts", desc: "Immediate alert when an external payout fails." },
    { key: "emailPaydayReminder", label: "Expected Payday Reminders", desc: "Reminder around your configured payday date." },
    { key: "emailMonthlySummary", label: "Monthly Split Digest", desc: "Monthly allocation rollup report." },
    { key: "inAppEnabled", label: "In-App Notification Bell", desc: "Show real-time alerts inside the header bell menu." },
  ];

  const handleTogglePref = (key: Exclude<keyof NotificationPreference, "updatedAt">, checked: boolean) => {
    if (!preferences) return;
    updatePrefs.mutate({ ...preferences, [key]: checked });
  };

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Manage your profile, salary expectations, notification preferences, security, and data export."
        actions={
          <Button
            type="button"
            variant="outline"
            isLoading={logoutMutation.isPending}
            onClick={() => void handleSignOut()}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </Button>
        }
      />

      <div className="mb-6">
        <Tabs
          value={tab}
          onChange={setTab}
          options={[
            { id: "profile", label: "Profile & Salary" },
            { id: "security", label: "Security" },
            { id: "notifications", label: "Notifications" },
            { id: "privacy", label: "Data Export" },
          ]}
        />
      </div>

      {tab === "profile" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Personal Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <p><span className="text-gray-600">Name:</span> <strong className="text-black">{user.firstName} {user.lastName}</strong></p>
              <p><span className="text-gray-600">Email:</span> <strong className="text-black">{user.email}</strong></p>
              <p><span className="text-gray-600">Country:</span> <strong className="text-black">{user.countryCode ?? "Not set"}</strong></p>
              <p><span className="text-gray-600">KYC Status:</span> <strong className="text-success-text">{user.kycStatus}</strong></p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Salary Schedule</CardTitle>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={user.kycStatus !== "APPROVED"}
                onClick={() => setSalaryOpen(true)}
              >
                Edit Schedule
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <p><span className="text-gray-600">Employer:</span> <strong className="text-black">{salaryData?.account?.employerName ?? "Not set"}</strong></p>
              <p><span className="text-gray-600">Expected Payday:</span> <strong className="text-black">{salaryData?.account?.expectedSalaryDay ? `${salaryData.account.expectedSalaryDay}th monthly` : "Not set"}</strong></p>
              <p><span className="text-gray-600">Account Status:</span> <strong className="text-black">{salaryData?.account?.status ?? "NOT PROVISIONED"}</strong></p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {tab === "security" ? (
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4">
              {pwError ? <ErrorBanner title="Change password error" message={pwError} /> : null}
              <FieldWrapper
                id="sec-current"
                label="Current password"
                error={passwordForm.formState.errors.currentPassword?.message}
                required
              >
                <Input
                  id="sec-current"
                  type="password"
                  allowPasswordToggle
                  hasError={Boolean(passwordForm.formState.errors.currentPassword)}
                  {...passwordForm.register("currentPassword")}
                />
              </FieldWrapper>
              <FieldWrapper
                id="sec-new"
                label="New password"
                error={passwordForm.formState.errors.newPassword?.message}
                required
              >
                <Input
                  id="sec-new"
                  type="password"
                  allowPasswordToggle
                  hasError={Boolean(passwordForm.formState.errors.newPassword)}
                  {...passwordForm.register("newPassword")}
                />
              </FieldWrapper>
              <FieldWrapper
                id="sec-confirm"
                label="Confirm new password"
                error={passwordForm.formState.errors.confirmPassword?.message}
                required
              >
                <Input
                  id="sec-confirm"
                  type="password"
                  allowPasswordToggle
                  hasError={Boolean(passwordForm.formState.errors.confirmPassword)}
                  {...passwordForm.register("confirmPassword")}
                />
              </FieldWrapper>
              <Button
                type="submit"
                isLoading={passwordForm.formState.isSubmitting || changePassword.isPending}
              >
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {tab === "notifications" ? (
        <Card id="notifications" className="max-w-2xl">
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-gray-100">
            {toggleItems.map((item) => (
              <label key={item.key} className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
                <div>
                  <p className="text-xs font-semibold text-black">{item.label}</p>
                  <p className="text-[11px] text-gray-600">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(preferences?.[item.key])}
                  disabled={!preferences || updatePrefs.isPending}
                  onChange={(e) => handleTogglePref(item.key, e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-brand-700"
                />
              </label>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {tab === "privacy" ? (
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>Personal Data Export</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-gray-700">
            <p>
              Download a structured JSON copy of your profile, masked salary account, wallets, beneficiaries, split history, and preferences.
            </p>
            <Button variant="outline" asChild>
              <a href="/api/proxy/v1/profile/export" download="paysplit-user-data.json">
                <Download className="h-4 w-4" aria-hidden="true" />
                Download User Data JSON
              </a>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <SalarySetupModal open={salaryOpen} onOpenChange={setSalaryOpen} />
    </>
  );
}

export default function SettingsPage() {
  return <CustomerShell>{(user) => <SettingsContent user={user} />}</CustomerShell>;
}
