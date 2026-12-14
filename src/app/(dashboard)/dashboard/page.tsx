"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  Play,
  Plus,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import { useDashboardSummary } from "@/modules/api/dashboard-tx";
import { useOnboardingStatus } from "@/modules/api/onboarding";
import { useSplitRulesOverview } from "@/modules/api/splits";
import type { UserProfileView } from "@/modules/contracts/types";
import { CashFlowChart } from "@/modules/dashboard/cash-flow-chart";
import { SalaryPartitionDonut } from "@/modules/dashboard/salary-partition-donut";
import { WalletFormModal } from "@/modules/destinations/wallet-form-modal";
import { SalarySetupModal } from "@/modules/onboarding/salary-setup-modal";
import { RunNowModal } from "@/modules/splits/run-now-modal";
import {
  ActivityDirectionIcon,
  formatFigmaDateTime,
  getAmountColorClass,
  resolveActivityVisualKind,
} from "@/ui/primitives/activity-row-helpers";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import {
  EmptyStateCard,
  ErrorBanner,
  LoadingSkeleton,
  StatusNoticeBanner,
} from "@/ui/primitives/state-feedback";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/ui/primitives/table";
import { CustomerShell } from "@/ui/shells/customer-shell";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function DashboardContent({ user }: { user: UserProfileView }) {
  const [months, setMonths] = React.useState(6);
  const [runNowOpen, setRunNowOpen] = React.useState(false);
  const [salarySetupOpen, setSalarySetupOpen] = React.useState(false);
  const [walletModalOpen, setWalletModalOpen] = React.useState(false);

  const { data: summary, isLoading, error, refetch } = useDashboardSummary(months);
  const { data: onboarding } = useOnboardingStatus();
  const { data: splitOverview } = useSplitRulesOverview();

  const rules = splitOverview?.rules ?? [];
  const activeRules = rules.filter((r) => r.status === "ACTIVE");
  const projectedWalletMinor = activeRules
    .filter((r) => r.destinationType === "WALLET")
    .reduce((acc, r) => acc + r.projectedAmountMinor, 0);
  const projectedBenMinor = activeRules
    .filter((r) => r.destinationType === "BENEFICIARY")
    .reduce((acc, r) => acc + r.projectedAmountMinor, 0);

  const salaryAccount = summary?.salaryAccount ?? onboarding?.salaryAccount ?? null;
  const kycApproved = (summary?.kycStatus ?? user.kycStatus) === "APPROVED";

  const checklist = [
    { label: "Verify Email", done: user.emailVerified, href: "/verify-email" },
    { label: "Complete KYC", done: kycApproved, href: "/onboarding/profile" },
    {
      label: "Set Expected Salary",
      done: Boolean(salaryAccount?.expectedSalaryMinor),
      href: "#salary-setup",
    },
    {
      label: "Add Destination",
      done:
        (summary?.topWallets.length ?? 0) > 0 ||
        (splitOverview?.availableDestinations.length ?? 0) > 0,
      href: "/wallets",
    },
    { label: "Create Split Rule", done: activeRules.length > 0, href: "/split-rules" },
  ];
  const completedCount = checklist.filter((c) => c.done).length;

  const baseSalaryForRate =
    summary && summary.latestConfirmedSalaryMinor > 0
      ? summary.latestConfirmedSalaryMinor
      : salaryAccount?.expectedSalaryMinor ?? 0;
  const allocationRatePct =
    baseSalaryForRate > 0 && summary
      ? Math.min(100, Math.round((summary.projectedAllocatedMinor / baseSalaryForRate) * 100))
      : 0;

  const formattedToday = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  const expectedPaydayLabel = salaryAccount?.nextExpectedPayday
    ? new Date(salaryAccount.nextExpectedPayday).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : salaryAccount?.expectedSalaryDay
      ? `${salaryAccount.expectedSalaryDay}th Monthly`
      : "Not Set";

  const latestNotification = summary?.recentNotifications?.[0];
  const notificationPreviewText = latestNotification
    ? latestNotification.body
    : !kycApproved
      ? "Complete identity and liveness verification to activate your dedicated NUBAN salary account."
      : summary?.fundStatus === "EMPTY" || !summary?.latestConfirmedSalaryMinor
        ? "Your dedicated salary account is active and ready for incoming payroll deposits."
        : "Deterministic split allocations are active across your configured wallets and beneficiaries.";

  const handleCopyAccount = async () => {
    if (!salaryAccount) return;
    try {
      await navigator.clipboard.writeText(salaryAccount.accountNumber);
      sileo.success({
        title: "Account number copied",
        description: `${salaryAccount.accountNumber} (${salaryAccount.bankName}) copied.`,
      });
    } catch {
      sileo.info({
        title: "Salary Account",
        description: `${salaryAccount.accountNumber} — ${salaryAccount.bankName}`,
      });
    }
  };

  return (
    <>
      {/* Full-Bleed Dark Hero matching Figma Dashboard */}
      <section className="bg-paysplit-dashboard-hero pt-8 pb-28 text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h1 className="text-2xl font-medium tracking-[-0.02em] text-white sm:text-3xl">
              {getTimeGreeting()}, {user.firstName}!
            </h1>
            <p className="mt-1 text-xs text-white/70">{formattedToday}</p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="w-full max-w-xs rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  <Bell className="h-3.5 w-3.5 text-brand-400" aria-hidden="true" />
                  Notification
                </span>
                <Link
                  href="/settings#notifications"
                  className="inline-flex items-center gap-0.5 text-[11px] font-medium text-brand-300 hover:text-brand-200"
                >
                  View
                  <ChevronRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-white/75">
                {notificationPreviewText}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
              <Button variant="darkOutline" size="md" asChild>
                <a href="/api/proxy/v1/transactions/statement.csv" download="paysplit-statement.csv">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Export
                </a>
              </Button>
              {summary && summary.splittableAvailableMinor > 0 ? (
                <Button type="button" variant="primary" size="md" onClick={() => setRunNowOpen(true)}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Run Split Now
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  disabled={!kycApproved}
                  onClick={() => setWalletModalOpen(true)}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create Wallet
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 pb-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="-mt-16 rounded-[24px] border border-gray-100 bg-white p-6 shadow-xs">
            <LoadingSkeleton rows={5} label="Loading customer financial dashboard" />
          </div>
        ) : error || !summary ? (
          <div className="-mt-16">
            <ErrorBanner
              title="Unable to reach PaySplit API"
              message={
                error instanceof Error
                  ? error.message
                  : "The backend service may be waking up or unreachable. Retry to refresh balances."
              }
              onRetry={() => void refetch()}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* 4 Overlapping Ice-Blue KPI Cards matching Figma */}
            <div className="relative z-10 -mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="bg-kpi-ice rounded-[14px] border-[#E6F1FC] shadow-xs">
                <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-gray-800">Unallocated Balance</p>
                    {salaryAccount ? (
                      <button
                        type="button"
                        onClick={() => void handleCopyAccount()}
                        className="inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#475467] hover:bg-white/70 hover:text-black cursor-pointer"
                        title="Copy Salary Account Number"
                      >
                        {salaryAccount.accountNumber}
                        <Copy className="h-3 w-3 text-[#667085]" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                  <p className="tabular-money mt-3 text-2xl font-bold tracking-tight text-black">
                    {formatMinorToCurrency(summary.salaryBalanceMinor, {
                      currency: summary.currencyCode,
                    })}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate text-gray-700">
                      {salaryAccount
                        ? `Direct deposit via ${salaryAccount.bankName}`
                        : "Salary account pending KYC"}
                    </span>
                    {kycApproved ? (
                      <button
                        type="button"
                        data-figma-brand="true"
                        onClick={() => setSalarySetupOpen(true)}
                        className="shrink-0 font-semibold text-brand-500 hover:underline cursor-pointer"
                      >
                        Configure
                      </button>
                    ) : null}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-kpi-ice rounded-[14px] border-[#E6F1FC] shadow-xs">
                <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-gray-800">Split Allocation</p>
                    <Link
                      href="/split-rules"
                      aria-label="Manage split rules"
                      className="text-gray-700 hover:text-black"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                  <p className="tabular-money mt-3 text-2xl font-bold tracking-tight text-black">
                    {formatMinorToCurrency(summary.projectedAllocatedMinor, {
                      currency: summary.currencyCode,
                    })}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-gray-700">Allocation Rate</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-success-text">
                      <TrendingUp className="h-3 w-3" aria-hidden="true" />
                      {allocationRatePct}% of Salary
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-kpi-ice rounded-[14px] border-[#E6F1FC] shadow-xs">
                <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-gray-800">Total in Wallets</p>
                    <Link
                      href="/wallets"
                      aria-label="Open wallets"
                      className="text-gray-700 hover:text-black"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                  <p className="tabular-money mt-3 text-2xl font-bold tracking-tight text-black">
                    {formatMinorToCurrency(summary.totalWalletBalanceMinor, {
                      currency: summary.currencyCode,
                    })}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-gray-700">Active Wallets</span>
                    <span className="font-semibold text-gray-850">
                      {summary.topWallets.length} Target Pockets
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-kpi-ice rounded-[14px] border-[#E6F1FC] shadow-xs">
                <CardContent className="flex h-full flex-col justify-between pt-5 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-gray-800">Expected Next Payday</p>
                    <Badge variant="brand">Expected</Badge>
                  </div>
                  <p className="mt-3 text-2xl font-bold tracking-tight text-black">
                    {expectedPaydayLabel}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-gray-700">Fund Status</span>
                    <span
                      className={`font-semibold ${
                        summary.fundStatus === "FUNDED" || summary.fundStatus === "ALLOCATED"
                          ? "text-success-text"
                          : summary.salaryExpectedButNotReceived
                            ? "text-danger-text"
                            : "text-brand-700"
                      }`}
                    >
                      {summary.salaryExpectedButNotReceived
                        ? "Overdue"
                        : summary.fundStatus === "EMPTY"
                          ? "Awaiting Deposit"
                          : "Funded"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {!kycApproved ? (
              <StatusNoticeBanner
                tone="warning"
                title="KYC Action Required"
                description="Complete identity and liveness checks to activate your dedicated salary account and unlock split rules."
                action={
                  <Button size="sm" asChild>
                    <Link href="/onboarding/profile">Continue KYC</Link>
                  </Button>
                }
              />
            ) : null}

            {salaryAccount?.status === "PENDING" ? (
              <StatusNoticeBanner
                tone="info"
                title="Salary Account Provisioning Pending"
                description="Your virtual NUBAN account is currently provisioning with your regional provider."
              />
            ) : null}

            {summary.salaryExpectedButNotReceived ? (
              <StatusNoticeBanner
                tone="warning"
                title="Salary Expected But Not Yet Received"
                description="Your expected payday has passed without a confirmed deposit in your dedicated salary account."
              />
            ) : summary.fundStatus === "EMPTY" || summary.latestConfirmedSalaryMinor === 0 ? (
              <StatusNoticeBanner
                tone="info"
                title="No Salary Received Yet (Expected Date Upcoming)"
                description="Share your PaySplit Salary Account with your payroll team or wait for your next scheduled deposit."
              />
            ) : null}

            {completedCount < checklist.length ? (
              <Card className="rounded-[24px] border-gray-100">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle>Account Setup Checklist</CardTitle>
                  <span data-figma-brand="true" className="text-xs font-semibold text-brand-500">
                    {completedCount} of {checklist.length} completed
                  </span>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                    {checklist.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={(e) => {
                          if (item.href === "#salary-setup") {
                            e.preventDefault();
                            setSalarySetupOpen(true);
                          }
                        }}
                        className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 bg-surface-subtle px-3 py-2.5 text-xs transition-colors hover:border-brand-200 hover:bg-brand-50/40"
                      >
                        <span className="font-medium text-gray-850">{item.label}</span>
                        {item.done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-success-text" aria-hidden="true" />
                        ) : (
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gray-700" aria-hidden="true" />
                        )}
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {/* Analytics Row matching Figma */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <CashFlowChart
                  totalConfirmedSalaryMinor={summary.latestConfirmedSalaryMinor}
                  monthOverMonthChangePercent={summary.monthOverMonthChangePercent}
                  points={summary.monthlyCashFlow}
                  months={months}
                  onMonthsChange={setMonths}
                  currencyCode={summary.currencyCode}
                />
              </div>

              <div className="lg:col-span-4">
                <SalaryPartitionDonut
                  salaryBaselineMinor={salaryAccount?.expectedSalaryMinor ?? 0}
                  projectedWalletAllocationMinor={projectedWalletMinor}
                  projectedBeneficiaryAllocationMinor={projectedBenMinor}
                  confirmedSalaryMinor={summary.latestConfirmedSalaryMinor}
                  currencyCode={summary.currencyCode}
                />
              </div>
            </div>

            {/* Recent Activity & Splits matching Figma */}
            <Card className="rounded-[24px] border-gray-100">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Activity &amp; Splits</CardTitle>
                <Link
                  href="/transactions"
                  data-figma-brand="true"
                  className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-500 hover:underline"
                >
                  View full ledger
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardHeader>
              <CardContent>
                {summary.recentTransactions.length === 0 ? (
                  <EmptyStateCard
                    icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
                    title="No salary or split transactions yet"
                    description="Once your employer credits your Salary Account, settled inflows and automated splits appear here."
                    action={
                      <Button variant="outline" size="sm" asChild>
                        <Link href="/split-rules">Review Split Rules</Link>
                      </Button>
                    }
                  />
                ) : (
                  <>
                    <div className="hidden md:block">
                      <DataTable>
                        <DataTableHead>
                          <DataTableRow>
                            <DataTableHeaderCell>Reference</DataTableHeaderCell>
                            <DataTableHeaderCell>Destination</DataTableHeaderCell>
                            <DataTableHeaderCell>Category</DataTableHeaderCell>
                            <DataTableHeaderCell>Date</DataTableHeaderCell>
                            <DataTableHeaderCell>Status</DataTableHeaderCell>
                            <DataTableHeaderCell className="text-right">Amount</DataTableHeaderCell>
                          </DataTableRow>
                        </DataTableHead>
                        <DataTableBody>
                          {summary.recentTransactions.slice(0, 6).map((tx) => {
                            const kind = resolveActivityVisualKind(
                              tx.direction,
                              tx.transactionType,
                              tx.category
                            );
                            const isInflow = kind === "salary";
                            return (
                              <DataTableRow key={tx.id}>
                                <DataTableCell className="font-mono text-xs text-gray-800">
                                  {tx.referenceCode}
                                </DataTableCell>
                                <DataTableCell>
                                  <div className="flex items-center gap-2.5">
                                    <ActivityDirectionIcon kind={kind} />
                                    <span className="font-medium text-black">{tx.description}</span>
                                  </div>
                                </DataTableCell>
                                <DataTableCell>
                                  <span className="inline-flex rounded-[6px] border border-[#D0D5DD] bg-white px-2.5 py-0.5 text-xs text-gray-800">
                                    {tx.category}
                                  </span>
                                </DataTableCell>
                                <DataTableCell className="text-xs text-gray-700">
                                  {formatFigmaDateTime(tx.createdAt)}
                                </DataTableCell>
                                <DataTableCell>
                                  <Badge
                                    variant={
                                      tx.status === "COMPLETED"
                                        ? "success"
                                        : tx.status === "FAILED"
                                          ? "danger"
                                          : "warning"
                                    }
                                  >
                                    {tx.status === "COMPLETED" ? "Success" : tx.status}
                                  </Badge>
                                </DataTableCell>
                                <DataTableCell
                                  data-figma-brand="true"
                                  className={`tabular-money text-right font-semibold ${getAmountColorClass(kind)}`}
                                >
                                  {isInflow ? "" : "-"}
                                  {formatMinorToCurrency(tx.amountMinor, {
                                    currency: tx.currencyCode,
                                  })}
                                </DataTableCell>
                              </DataTableRow>
                            );
                          })}
                        </DataTableBody>
                      </DataTable>
                    </div>

                    <ul className="divide-y divide-gray-100 md:hidden">
                      {summary.recentTransactions.slice(0, 5).map((tx) => {
                        const kind = resolveActivityVisualKind(
                          tx.direction,
                          tx.transactionType,
                          tx.category
                        );
                        const isInflow = kind === "salary";
                        return (
                          <li
                            key={tx.id}
                            className="flex items-center justify-between gap-3 py-3 text-xs"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <ActivityDirectionIcon kind={kind} />
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-black">{tx.description}</p>
                                <p className="mt-0.5 text-[11px] text-gray-700">
                                  {tx.category} • {tx.referenceCode}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p
                                data-figma-brand="true"
                                className={`tabular-money font-semibold ${getAmountColorClass(kind)}`}
                              >
                                {isInflow ? "" : "-"}
                                {formatMinorToCurrency(tx.amountMinor, {
                                  currency: tx.currencyCode,
                                })}
                              </p>
                              <p className="mt-0.5 text-[11px] text-gray-700">{tx.status}</p>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <RunNowModal open={runNowOpen} onOpenChange={setRunNowOpen} />
      <SalarySetupModal open={salarySetupOpen} onOpenChange={setSalarySetupOpen} />
      <WalletFormModal open={walletModalOpen} onOpenChange={setWalletModalOpen} />
    </>
  );
}

export default function CustomerDashboardPage() {
  return (
    <CustomerShell fullBleedHero>{(user) => <DashboardContent user={user} />}</CustomerShell>
  );
}
