"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronRight, Copy, Download, LogOut, Wallet } from "lucide-react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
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
import { useWallets } from "@/modules/api/destinations";
import { useSalaryAccount } from "@/modules/api/onboarding";
import type { NotificationPreference, UserProfileView } from "@/modules/contracts/types";
import { SalarySetupModal } from "@/modules/onboarding/salary-setup-modal";
import { changePasswordSchema, type ChangePasswordFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";
import { Tabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

const WALLET_ROW_TINTS = ["bg-wallet-mint", "bg-wallet-coral", "bg-wallet-lavender"];

function SettingsContent({ user }: { user: UserProfileView }) {
  const router = useRouter();
  const logoutMutation = useCustomerLogoutMutation();
  const updateProfile = useUpdateProfileMutation();
  const changePassword = useChangePasswordMutation();
  const { data: salaryData } = useSalaryAccount();
  const { data: wallets = [] } = useWallets();
  const { data: preferences } = useNotificationPreferences();
  const updatePrefs = useUpdateNotificationPreferencesMutation();

  const [salaryOpen, setSalaryOpen] = React.useState(false);
  const [notifTab, setNotifTab] = React.useState<"email" | "inapp">("email");
  const [showPasswordForm, setShowPasswordForm] = React.useState(false);
  const [pwError, setPwError] = React.useState<string | null>(null);

  const [firstName, setFirstName] = React.useState(user.firstName);
  const [lastName, setLastName] = React.useState(user.lastName);
  const [phoneNumber, setPhoneNumber] = React.useState(user.phoneNumber ?? "");

  const salaryAccount = salaryData?.account ?? null;

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({
        firstName: firstName.trim() || user.firstName,
        lastName: lastName.trim() || user.lastName,
        phoneNumber: phoneNumber.trim() || null,
        timezone: user.timezone || "Africa/Lagos",
      });
      sileo.success({ title: "Profile updated", description: "Your personal details were saved." });
    } catch (err) {
      sileo.error({
        title: "Could not save profile",
        description: err instanceof Error ? err.message : "Update failed.",
      });
    }
  };

  const handlePasswordSubmit = passwordForm.handleSubmit(async (values) => {
    setPwError(null);
    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      sileo.success({ title: "Password updated", description: "Your login credentials have changed." });
      passwordForm.reset();
      setShowPasswordForm(false);
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Failed to change password.");
    }
  });

  const handleSignOut = async () => {
    await logoutMutation.mutateAsync();
    sileo.info({ title: "Signed out" });
    router.push("/login");
  };

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      sileo.success({ title: `${label} copied`, description: value });
    } catch {
      sileo.info({ title: label, description: value });
    }
  };

  const toggleItems: Array<{
    key: Exclude<keyof NotificationPreference, "updatedAt">;
    group: "email" | "inapp";
    label: string;
    desc: string;
  }> = [
    {
      key: "emailSalaryReceived",
      group: "email",
      label: "Salary Received Emails",
      desc: "Notify when payroll settles into your DVA.",
    },
    {
      key: "emailSplitCompleted",
      group: "email",
      label: "Split Completed Emails",
      desc: "Send itemized summaries when split rules finish.",
    },
    {
      key: "emailTransferFailed",
      group: "email",
      label: "Transfer Failure Alerts",
      desc: "Immediate alert when an external payout fails.",
    },
    {
      key: "emailPaydayReminder",
      group: "email",
      label: "Expected Payday Reminders",
      desc: "Reminder around your configured payday date.",
    },
    {
      key: "emailMonthlySummary",
      group: "email",
      label: "Monthly Split Digest",
      desc: "Monthly allocation rollup report.",
    },
    {
      key: "inAppEnabled",
      group: "inapp",
      label: "In-App Notification Bell",
      desc: "Show real-time alerts inside the header bell menu.",
    },
  ];

  const handleTogglePref = (key: Exclude<keyof NotificationPreference, "updatedAt">, checked: boolean) => {
    if (!preferences) return;
    updatePrefs.mutate({ ...preferences, [key]: checked });
  };

  const memberSince = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const shortAccountId = `USER-${user.id.replaceAll("-", "").slice(0, 8).toUpperCase()}`;

  return (
    <>
      <PageHeader
        title="Profile & Setting"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Profile & Setting" },
        ]}
      />

      <div className="rounded-[24px] border border-gray-100 bg-white p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
          {/* Left Sidebar matching Figma */}
          <aside className="space-y-5">
            <div className="bg-kpi-ice rounded-[20px] border border-brand-100/80 p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gray-850 text-xl font-bold text-white">
                  {user.firstName.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-lg font-semibold text-black">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-xs text-gray-700">
                    {user.kycStatus === "APPROVED" ? "Verified KYC" : user.kycStatus.replaceAll("_", " ")}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-brand-100 pt-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-700">Account ID:</span>
                  <button
                    type="button"
                    onClick={() => void copyText(shortAccountId, "Account ID")}
                    className="inline-flex items-center gap-1.5 font-mono font-semibold text-black hover:text-brand-600 cursor-pointer"
                  >
                    {shortAccountId}
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-700">Member since:</span>
                  <span className="font-medium text-black">{memberSince}</span>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <Button variant="brandOutline" size="md" className="w-full" asChild>
                  <a href="/api/proxy/v1/profile/export" download="paysplit-user-data.json">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download Data JSON
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  className="w-full"
                  isLoading={logoutMutation.isPending}
                  onClick={() => void handleSignOut()}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out
                </Button>
              </div>
            </div>

            {/* Account Details NUBAN Card matching Figma */}
            <div className="rounded-[20px] border border-gray-100 bg-white p-5">
              <h2 className="text-sm font-medium text-black">Account Details</h2>
              <div className="mt-3 rounded-2xl border border-gray-100 bg-surface-subtle p-4">
                <div className="flex items-center justify-between text-xs text-gray-700">
                  <span>Account Number:</span>
                  {salaryAccount ? (
                    <button
                      type="button"
                      aria-label="Copy salary account number"
                      onClick={() => void copyText(salaryAccount.accountNumber, "Account Number")}
                      className="text-gray-800 hover:text-black cursor-pointer"
                    >
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
                <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-black">
                  {salaryAccount ? salaryAccount.accountNumber : "Pending KYC"}
                </p>
                <p className="mt-3 text-[11px] text-gray-700">Account Name:</p>
                <p className="text-xs font-semibold text-black">
                  {salaryAccount?.accountName ?? `${user.firstName} ${user.lastName}`}
                </p>
                <p className="mt-2.5 text-[11px] text-gray-700">Bank Name:</p>
                <p className="text-xs font-semibold text-black">
                  {salaryAccount?.bankName ?? "PaySplit Virtual Bank"}
                </p>
              </div>

              {wallets.length > 0 ? (
                <div className="mt-5 space-y-2">
                  <h3 className="text-sm font-medium text-black">Wallets</h3>
                  {wallets.slice(0, 3).map((w, idx) => (
                    <Link
                      key={w.id}
                      href={`/wallets/${w.id}`}
                      className={`${WALLET_ROW_TINTS[idx % WALLET_ROW_TINTS.length]} flex items-center justify-between rounded-xl border border-gray-100 px-3.5 py-2.5 text-xs transition-opacity hover:opacity-90`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-white">
                          <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-semibold text-black">{w.name}</p>
                          <p className="text-[10px] text-gray-700">{w.category}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 font-semibold text-black tabular-money">
                        {formatMinorToCurrency(w.balanceMinor, { currency: w.currencyCode })}
                        <ChevronRight className="h-3.5 w-3.5 text-gray-600" aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              ) : null}

              <div className="mt-5 rounded-2xl border border-gray-100 p-4 text-xs">
                <p className="font-semibold text-black">Here to help</p>
                <p className="mt-1 text-gray-700">
                  Questions about your account? Our support team is available around the clock.
                </p>
                <Link
                  href="/transactions"
                  data-figma-brand="true"
                  className="mt-2 inline-block font-semibold text-brand-500 hover:underline"
                >
                  View activity ledger →
                </Link>
              </div>
            </div>
          </aside>

          {/* Right Main Column matching Figma */}
          <div className="space-y-6 rounded-[20px] border border-gray-100 bg-white p-5 sm:p-6">
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-black">Personal details</h2>
              <form
                onSubmit={(e) => void handleProfileSave(e)}
                className="space-y-4 rounded-2xl border border-gray-100 p-4 sm:p-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper id="set-first" label="First name">
                    <Input
                      id="set-first"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </FieldWrapper>
                  <FieldWrapper id="set-last" label="Last name">
                    <Input
                      id="set-last"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </FieldWrapper>
                  <FieldWrapper id="set-email" label="Email address">
                    <Input id="set-email" value={user.email} readOnly className="bg-surface-subtle text-gray-700" />
                  </FieldWrapper>
                  <FieldWrapper id="set-phone" label="Phone Number">
                    <Input
                      id="set-phone"
                      value={phoneNumber}
                      placeholder="+2348012345678"
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </FieldWrapper>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" variant="brandOutline" size="sm" isLoading={updateProfile.isPending}>
                    Save profile details
                  </Button>
                </div>
              </form>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-black">Salary Income Source</h2>
                <Button
                  type="button"
                  size="sm"
                  variant="brandOutline"
                  disabled={user.kycStatus !== "APPROVED"}
                  onClick={() => setSalaryOpen(true)}
                >
                  Edit Schedule
                </Button>
              </div>
              <div className="space-y-4 rounded-2xl border border-gray-100 p-4 sm:p-5">
                <FieldWrapper id="sal-employer" label="Employer">
                  <Input
                    id="sal-employer"
                    readOnly
                    value={salaryAccount?.employerName ?? "Not configured"}
                    className="bg-surface-subtle"
                  />
                </FieldWrapper>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldWrapper id="sal-amount" label="Monthly Salary Amount">
                    <Input
                      id="sal-amount"
                      readOnly
                      value={
                        salaryAccount?.expectedSalaryMinor
                          ? formatMinorToCurrency(salaryAccount.expectedSalaryMinor, {
                              currency: salaryAccount.currencyCode,
                            })
                          : "Not set"
                      }
                      className="bg-surface-subtle tabular-money"
                    />
                  </FieldWrapper>
                  <FieldWrapper id="sal-day" label="Expected Payday Day of Month">
                    <Input
                      id="sal-day"
                      readOnly
                      value={
                        salaryAccount?.expectedSalaryDay
                          ? `${salaryAccount.expectedSalaryDay}th`
                          : "Not set"
                      }
                      className="bg-surface-subtle"
                    />
                  </FieldWrapper>
                </div>
              </div>
            </section>

            <section id="notifications" className="space-y-4">
              <h2 className="text-base font-semibold text-black">Notifications</h2>
              <div className="rounded-2xl border border-gray-100 p-4 sm:p-5">
                <Tabs
                  ariaLabel="Notification categories"
                  value={notifTab}
                  onChange={(id) => setNotifTab(id as "email" | "inapp")}
                  options={[
                    { id: "email", label: "Email Notifications" },
                    { id: "inapp", label: "In-App Alerts" },
                  ]}
                />

                <div className="mt-4 divide-y divide-gray-100">
                  {toggleItems
                    .filter((item) => item.group === notifTab)
                    .map((item) => {
                      const checked = Boolean(preferences?.[item.key]);
                      return (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-4 py-3.5"
                        >
                          <div>
                            <p className="text-xs font-semibold text-black">{item.label}</p>
                            <p className="text-[11px] text-gray-700">{item.desc}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={checked}
                            aria-label={item.label}
                            disabled={!preferences || updatePrefs.isPending}
                            onClick={() => handleTogglePref(item.key, !checked)}
                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-brand-500 disabled:opacity-50 cursor-pointer ${
                              checked ? "bg-brand-500" : "bg-gray-200"
                            }`}
                          >
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                                checked ? "translate-x-5" : "translate-x-0.5"
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            </section>

            <section id="security" className="space-y-4">
              <h2 className="text-base font-semibold text-black">Security</h2>
              <div className="rounded-2xl border border-gray-100 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-black">Password</p>
                    <p className="text-xs text-gray-700">Keep your PaySplit account credentials secure.</p>
                  </div>
                  <Button
                    type="button"
                    variant="brandOutline"
                    size="sm"
                    onClick={() => setShowPasswordForm((prev) => !prev)}
                  >
                    {showPasswordForm ? "Cancel" : "Change password"}
                  </Button>
                </div>

                {showPasswordForm ? (
                  <form onSubmit={handlePasswordSubmit} noValidate className="mt-5 space-y-4 border-t border-gray-100 pt-4">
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
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                    </div>
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      isLoading={passwordForm.formState.isSubmitting || changePassword.isPending}
                    >
                      Update Password
                    </Button>
                  </form>
                ) : null}
              </div>
            </section>
          </div>
        </div>
      </div>

      <SalarySetupModal open={salaryOpen} onOpenChange={setSalaryOpen} />
    </>
  );
}

export default function SettingsPage() {
  return <CustomerShell>{(user) => <SettingsContent user={user} />}</CustomerShell>;
}
