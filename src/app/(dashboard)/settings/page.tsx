"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, KeyRound, Shield, UserCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { z } from "zod";
import { formatMinorToCurrency } from "@/lib/money";
import {
  useChangePasswordMutation,
  useCustomerLogoutMutation,
  useUpdateProfileMutation,
} from "@/modules/api/auth";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferencesMutation,
} from "@/modules/api/dashboard-tx";
import { useSalaryAccount } from "@/modules/api/onboarding";
import type { NotificationPreference, UserProfileView } from "@/modules/contracts/types";
import { SalarySetupModal } from "@/modules/onboarding/salary-setup-modal";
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
import { SegmentedTabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

const TIMEZONE_OPTIONS = [
  { value: "Africa/Lagos", label: "Africa/Lagos (WAT +01:00)" },
  { value: "UTC", label: "UTC (+00:00)" },
  { value: "Europe/London", label: "Europe/London (GMT/BST)" },
  { value: "America/New_York", label: "America/New York (EST/EDT)" },
] as const;

const profileSettingsSchema = z.object({
  firstName: z.string().trim().min(2, "First name is required"),
  lastName: z.string().trim().min(2, "Last name is required"),
  phoneNumber: z.string().trim().optional(),
  timezone: z.string().trim().min(1, "Select a timezone"),
});

type ProfileSettingsFormValues = z.infer<typeof profileSettingsSchema>;

function ProfileFormSection({ profile }: { profile: UserProfileView }) {
  const updateProfile = useUpdateProfileMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileSettingsFormValues>({
    resolver: zodResolver(profileSettingsSchema),
    defaultValues: {
      firstName: profile.firstName ?? "",
      lastName: profile.lastName ?? "",
      phoneNumber: profile.phoneNumber ?? "",
      timezone: profile.timezone || "Africa/Lagos",
    },
  });

  const onSubmit = async (values: ProfileSettingsFormValues) => {
    try {
      await updateProfile.mutateAsync({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        phoneNumber: values.phoneNumber?.trim() || null,
        timezone: values.timezone,
      });
      sileo.success({
        title: "Profile updated",
        description: "Personal details and timezone preferences saved.",
      });
    } catch (err) {
      sileo.error({
        title: "Could not save profile",
        description: err instanceof Error ? err.message : "Unable to save profile settings.",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal Details &amp; Preferences</CardTitle>
        <CardDescription>
          Update your display name, contact number, and timezone used for payday reminders.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="settings-first-name">First Name</Label>
              <Input
                id="settings-first-name"
                className="mt-1.5"
                aria-invalid={Boolean(errors.firstName)}
                {...register("firstName")}
              />
              <FormFieldError message={errors.firstName?.message} />
            </div>

            <div>
              <Label htmlFor="settings-last-name">Last Name</Label>
              <Input
                id="settings-last-name"
                className="mt-1.5"
                aria-invalid={Boolean(errors.lastName)}
                {...register("lastName")}
              />
              <FormFieldError message={errors.lastName?.message} />
            </div>

            <div>
              <Label htmlFor="settings-email">Email Address</Label>
              <Input
                id="settings-email"
                value={profile.email ?? ""}
                disabled
                className="mt-1.5 bg-gray-50"
              />
            </div>

            <div>
              <Label htmlFor="settings-phone">Phone Number</Label>
              <Input
                id="settings-phone"
                className="mt-1.5"
                placeholder="+2348034567890"
                aria-invalid={Boolean(errors.phoneNumber)}
                {...register("phoneNumber")}
              />
              <FormFieldError message={errors.phoneNumber?.message} />
            </div>

            <div>
              <Label htmlFor="settings-timezone">Timezone</Label>
              <select
                id="settings-timezone"
                className="mt-1.5 flex h-11 w-full rounded-[10px] border border-input-border bg-white px-3.5 text-sm text-black focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                {...register("timezone")}
              >
                {TIMEZONE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <FormFieldError message={errors.timezone?.message} />
            </div>

            <div className="flex flex-col justify-end">
              <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-surface-subtle px-4 py-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-gray-800">
                  <UserCheck className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  KYC Verification
                </span>
                <StatusBadge
                  status={profile.kycStatus === "APPROVED" ? "approved" : "pending"}
                  label={profile.kycStatus}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={updateProfile.isPending}
            >
              Save Profile Changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function NotificationPrefsSection({ prefs }: { prefs: NotificationPreference }) {
  const updatePrefs = useUpdateNotificationPreferencesMutation();
  const [state, setState] = React.useState({
    emailSalaryReceived: Boolean(prefs.emailSalaryReceived ?? true),
    emailSplitCompleted: Boolean(prefs.emailSplitCompleted ?? true),
    emailTransferFailed: Boolean(prefs.emailTransferFailed ?? true),
    emailPaydayReminder: Boolean(prefs.emailPaydayReminder ?? true),
    emailMonthlySummary: Boolean(prefs.emailMonthlySummary ?? true),
    inAppEnabled: Boolean(prefs.inAppEnabled ?? true),
  });

  const toggleItems = [
    {
      key: "inAppEnabled",
      label: "In-App Notifications",
      desc: "Show real-time salary deposit, split, and payout alerts in your header bell and hero stack.",
    },
    {
      key: "emailSalaryReceived",
      label: "Salary Deposit Emails",
      desc: "Receive confirmation emails whenever Paystack confirms a credit to your salary account.",
    },
    {
      key: "emailSplitCompleted",
      label: "Split Execution Summaries",
      desc: "Receive an allocation summary email after automatic or manual Run Now splits.",
    },
    {
      key: "emailTransferFailed",
      label: "Failed Payout Alerts",
      desc: "Immediate notification if an external beneficiary transfer fails and reverses.",
    },
    {
      key: "emailPaydayReminder",
      label: "Expected Payday Reminders",
      desc: "Reminder 2 days before your expected monthly payday to review active split rules.",
    },
    {
      key: "emailMonthlySummary",
      label: "Monthly Split Recap",
      desc: "Receive a monthly digest summarizing salary allocations across your destinations.",
    },
  ] as const;

  const handleSave = async () => {
    try {
      await updatePrefs.mutateAsync(state);
      sileo.success({
        title: "Preferences saved",
        description: "Notification preferences updated.",
      });
    } catch (err) {
      sileo.error({
        title: "Save failed",
        description:
          err instanceof Error ? err.message : "Could not save notification preferences.",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Preferences</CardTitle>
        <CardDescription>
          Control which transactional emails and in-app alerts PaySplit sends you.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="divide-y divide-gray-100 rounded-xl border border-gray-100 bg-white">
          {toggleItems.map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-start justify-between gap-4 p-4 hover:bg-surface-subtle"
            >
              <div>
                <p className="text-sm font-semibold text-black">{item.label}</p>
                <p className="mt-0.5 text-xs text-gray-700">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={state[item.key]}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, [item.key]: e.target.checked }))
                }
                className="mt-1 h-4 w-4 shrink-0 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              />
            </label>
          ))}
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="primary"
            size="md"
            isLoading={updatePrefs.isPending}
            onClick={() => void handleSave()}
          >
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SettingsContent({ user }: { user: UserProfileView }) {
  const router = useRouter();
  const salaryQuery = useSalaryAccount();
  const prefsQuery = useNotificationPreferences();
  const changePassword = useChangePasswordMutation();
  const logout = useCustomerLogoutMutation();

  const [activeTab, setActiveTab] = React.useState<
    "profile" | "salary" | "notifications" | "security"
  >("profile");
  const [salaryModalOpen, setSalaryModalOpen] = React.useState(false);
  const [exportingData, setExportingData] = React.useState(false);

  const {
    register: registerPwd,
    handleSubmit: handlePwdSubmit,
    reset: resetPwd,
    formState: { errors: pwdErrors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const salaryAccount = salaryQuery.data?.account ?? null;

  const onPasswordSubmit = async (values: ChangePasswordFormValues) => {
    try {
      const res = await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      sileo.success({
        title: "Password updated",
        description: res.message ?? "Your password has been updated.",
      });
      resetPwd();
    } catch (err) {
      sileo.error({
        title: "Password update failed",
        description: err instanceof Error ? err.message : "Could not update password.",
      });
    }
  };

  const handleExportJson = async () => {
    setExportingData(true);
    try {
      const response = await fetch("/api/proxy/v1/profile/export", {
        credentials: "same-origin",
      });
      if (!response.ok) {
        throw new Error(`Export failed (${response.status})`);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = "paysplit-data-export.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      sileo.success({
        title: "Data exported",
        description: "Your JSON data archive has been downloaded.",
      });
    } catch (err) {
      sileo.error({
        title: "Export failed",
        description: err instanceof Error ? err.message : "Failed to export data.",
      });
    } finally {
      setExportingData(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
    } catch {
      // ignore
    }
    router.replace("/login");
  };

  return (
    <>
      <PageHeader
        title="Profile & Settings"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Settings" },
        ]}
        actions={
          <Button
            type="button"
            variant="outline"
            size="md"
            isLoading={logout.isPending}
            onClick={() => void handleLogout()}
          >
            Sign out
          </Button>
        }
      />

      <SurfaceFrame className="space-y-6">
        <SegmentedTabs
          ariaLabel="Settings sections"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { value: "profile", label: "Profile" },
            { value: "salary", label: "Salary Schedule" },
            { value: "notifications", label: "Notifications" },
            { value: "security", label: "Security & Data" },
          ]}
        />

        {activeTab === "profile" ? <ProfileFormSection key={user.id} profile={user} /> : null}

        {activeTab === "salary" ? (
          <Card>
            <CardHeader>
              <CardTitle>Salary Collection &amp; Payday Schedule</CardTitle>
              <CardDescription>
                Manage your employer, expected salary baseline, and expected payday reminder.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {salaryAccount ? (
                <>
                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-100 bg-surface-subtle p-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-gray-700">Employer</p>
                      <p className="mt-1 text-sm font-semibold text-black">
                        {salaryAccount.employerName ?? "Not configured"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-700">Expected Monthly Salary</p>
                      <p className="tabular-money mt-1 text-sm font-semibold text-black">
                        {typeof salaryAccount.expectedSalaryMinor === "number"
                          ? formatMinorToCurrency(salaryAccount.expectedSalaryMinor)
                          : "Not configured"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-700">Expected Payday</p>
                      <p className="mt-1 text-sm font-semibold text-black">
                        {salaryAccount.nextExpectedPayday
                          ? `${salaryAccount.nextExpectedPayday} (Day ${salaryAccount.expectedSalaryDay})`
                          : "Not configured"}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => setSalaryModalOpen(true)}
                  >
                    Edit Salary Schedule
                  </Button>
                </>
              ) : (
                <p className="text-sm text-gray-700">
                  Complete KYC verification on your dashboard to provision your dedicated salary
                  account first.
                </p>
              )}
            </CardContent>
          </Card>
        ) : null}

        {activeTab === "notifications" ? (
          prefsQuery.isLoading ? (
            <LoadingSkeleton rows={4} label="Loading notification preferences" />
          ) : prefsQuery.isError || !prefsQuery.data ? (
            <ErrorBanner
              message="Unable to load notification preferences."
              onRetry={() => void prefsQuery.refetch()}
            />
          ) : (
            <NotificationPrefsSection key={`prefs-${user.id}`} prefs={prefsQuery.data} />
          )
        ) : null}

        {activeTab === "security" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  Change Password
                </CardTitle>
                <CardDescription>
                  Updating your password revokes older refresh sessions automatically.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handlePwdSubmit(onPasswordSubmit)}
                  className="space-y-4"
                  noValidate
                >
                  <div>
                    <Label htmlFor="pwd-current">Current Password</Label>
                    <PasswordInput
                      id="pwd-current"
                      className="mt-1.5"
                      aria-invalid={Boolean(pwdErrors.currentPassword)}
                      {...registerPwd("currentPassword")}
                    />
                    <FormFieldError message={pwdErrors.currentPassword?.message} />
                  </div>

                  <div>
                    <Label htmlFor="pwd-new">New Password</Label>
                    <PasswordInput
                      id="pwd-new"
                      className="mt-1.5"
                      aria-invalid={Boolean(pwdErrors.newPassword)}
                      {...registerPwd("newPassword")}
                    />
                    <FormFieldError message={pwdErrors.newPassword?.message} />
                  </div>

                  <div>
                    <Label htmlFor="pwd-confirm">Confirm New Password</Label>
                    <PasswordInput
                      id="pwd-confirm"
                      className="mt-1.5"
                      aria-invalid={Boolean(pwdErrors.confirmPassword)}
                      {...registerPwd("confirmPassword")}
                    />
                    <FormFieldError message={pwdErrors.confirmPassword?.message} />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={changePassword.isPending}
                  >
                    Update Password
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  Personal Data Export
                </CardTitle>
                <CardDescription>
                  Download a structured JSON copy of your PaySplit profile, wallets, masked
                  beneficiaries, split rules, split history, and notifications.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  isLoading={exportingData}
                  onClick={() => void handleExportJson()}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Export My Data (JSON)
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </SurfaceFrame>

      <SalarySetupModal open={salaryModalOpen} onOpenChange={setSalaryModalOpen} />
    </>
  );
}

export default function SettingsPage() {
  return <CustomerShell>{(user) => <SettingsContent user={user} />}</CustomerShell>;
}
