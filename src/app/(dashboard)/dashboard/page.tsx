"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { sileo } from "sileo";
import { ApiError } from "@/lib/api/problem";
import { formatMinorToCurrency } from "@/lib/money";
import { useCurrentUser, useCustomerLogoutMutation } from "@/modules/api/auth";
import { useDashboardSummary } from "@/modules/api/dashboard-tx";
import { useOnboardingStatus, useSalaryAccount } from "@/modules/api/onboarding";
import { useSplitRulesOverview } from "@/modules/api/splits";
import type { TransactionSummaryView } from "@/modules/contracts/types";
import { CashFlowChart } from "@/modules/dashboard/cash-flow-chart";
import { DashboardHero } from "@/modules/dashboard/dashboard-hero";
import { SalaryPartitionDonut } from "@/modules/dashboard/salary-partition-donut";
import { SalarySetupModal } from "@/modules/onboarding/salary-setup-modal";
import {
  mapTransactionStatusToBadge,
  TransactionReceiptModal,
} from "@/modules/transactions/transaction-receipt-modal";
import { CategoryBadge, StatusBadge, type StatusBadgeVariant } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  KpiCard,
  SurfaceFrame,
} from "@/ui/primitives/card";
import { SearchInput } from "@/ui/primitives/input";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { SegmentedTabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

function mapKycStatusToBadge(status?: string): StatusBadgeVariant {
  switch (status) {
    case "APPROVED":
      return "approved";
    case "IN_PROGRESS":
      return "in_progress";
    case "PENDING_REVIEW":
      return "pending_review";
    case "REJECTED":
      return "rejected";
    default:
      return "action_required";
  }
}

function maskDvaNumber(accountNumber?: string): string {
  if (!accountNumber || accountNumber.length < 4) {
    return "******";
  }
  return `******${accountNumber.slice(-4)}`;
}

function formatShortDate(iso?: string | null): string {
  if (!iso) {
    return "—";
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function inferTransactionScope(tx: TransactionSummaryView): "WALLET" | "BENEFICIARY" | "SALARY" {
  const type = tx.transactionType.toUpperCase();
  const cat = tx.category.toUpperCase();
  if (type.includes("WALLET") || cat === "WALLET") {
    return "WALLET";
  }
  if (type.includes("BENEFICIARY") || type.includes("PAYOUT") || cat === "BENEFICIARY") {
    return "BENEFICIARY";
  }
  return "SALARY";
}

function DashboardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setupQuery = searchParams.get("setup");

  const { data: user } = useCurrentUser();
  const onboardingQuery = useOnboardingStatus();
  const salaryAccountQuery = useSalaryAccount();
  const logoutMutation = useCustomerLogoutMutation();
  const { data: splitOverview } = useSplitRulesOverview();

  const [months, setMonths] = React.useState(6);
  const [salaryModalOverride, setSalaryModalOverride] = React.useState<boolean | null>(null);
  const [copiedAccount, setCopiedAccount] = React.useState(false);
  const [hideBalance, setHideBalance] = React.useState(false);
  const [activitySearch, setActivitySearch] = React.useState("");
  const [activityScope, setActivityScope] = React.useState<"ALL" | "WALLET" | "BENEFICIARY">(
    "ALL"
  );
  const [selectedTxId, setSelectedTxId] = React.useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = React.useState(false);

  const summaryQuery = useDashboardSummary(months);

  const onboarding = onboardingQuery.data;
  const kycStatus = summaryQuery.data?.kycStatus ?? onboarding?.kycStatus ?? user?.kycStatus ?? "NOT_STARTED";
  const kycApproved = kycStatus === "APPROVED";
  const salaryView = salaryAccountQuery.data;
  const salaryAccount =
    summaryQuery.data?.salaryAccount ?? salaryView?.account ?? onboarding?.salaryAccount ?? null;

  const salaryModalOpen = salaryModalOverride ?? (setupQuery === "salary" && kycApproved);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Clear navigation cleanly even if upstream fails
    }
    router.replace("/login");
  };

  const handleCopyAccount = async (accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopiedAccount(true);
      sileo.success({
        title: "Account number copied",
        description: "Virtual salary account number copied to clipboard.",
      });
      window.setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      setCopiedAccount(false);
      sileo.error({
        title: "Clipboard unavailable",
        description: "Could not copy account number automatically.",
      });
    }
  };

  const handleExportDashboardCsv = async () => {
    setExportingCsv(true);
    try {
      const response = await fetch("/api/proxy/v1/transactions/statement.csv", {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`Export failed (${response.status})`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "paysplit-statement.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      sileo.success({
        title: "Statement exported",
        description: "Your CSV transaction statement has been downloaded.",
      });
    } catch (err) {
      sileo.error({
        title: "Export failed",
        description: err instanceof ApiError || err instanceof Error ? err.message : "Could not export CSV statement.",
      });
    } finally {
      setExportingCsv(false);
    }
  };

  if (!user) {
    return null;
  }

  const kycCtaHref =
    onboarding?.nextStep === "PROFILE"
      ? "/onboarding/profile"
      : onboarding?.nextStep === "LIVENESS"
        ? "/onboarding/liveness"
        : "/onboarding/kyc";

  const kycCtaLabel =
    kycStatus === "REJECTED"
      ? "Retry KYC"
      : onboarding?.nextStep === "LIVENESS"
        ? "Resume Liveness"
        : "Complete KYC";

  const checklistItems = [
    {
      label: "Profile Basics",
      done: Boolean(onboarding?.profileCompleted ?? user.countryCode),
    },
    {
      label: "Identity Verification & Liveness",
      done: kycApproved,
    },
    {
      label: "Dedicated Salary Account",
      done: Boolean(salaryView?.provisioned ?? onboarding?.salaryAccountProvisioned ?? salaryAccount),
    },
    {
      label: "Salary Schedule",
      done: Boolean(onboarding?.salaryScheduleConfigured ?? salaryAccount?.expectedSalaryMinor),
    },
  ];

  const completedStepsCount = checklistItems.filter((item) => item.done).length;
  const summary = summaryQuery.data;
  const currency = summary?.currencyCode ?? user.currencyCode ?? "NGN";

  const rules = splitOverview?.rules ?? [];
  const activeRules = rules.filter((r) => r.status === "ACTIVE");
  const projectedWalletMinor = activeRules
    .filter((r) => r.destinationType === "WALLET")
    .reduce((acc, r) => acc + r.projectedAmountMinor, 0);
  const projectedBenMinor = activeRules
    .filter((r) => r.destinationType === "BENEFICIARY")
    .reduce((acc, r) => acc + r.projectedAmountMinor, 0);

  const baseSalaryForRate =
    summary && summary.latestConfirmedSalaryMinor > 0
      ? summary.latestConfirmedSalaryMinor
      : (salaryAccount?.expectedSalaryMinor ?? 0);
  const allocationRatePct =
    baseSalaryForRate > 0 && summary
      ? Math.min(100, Math.round((summary.projectedAllocatedMinor / baseSalaryForRate) * 100))
      : 0;

  const targetWalletCount = (summary?.topWallets ?? []).filter(
    (w) => typeof w.targetAmountMinor === "number" && w.targetAmountMinor > 0
  ).length;

  const isFundAvailable =
    summary?.fundStatus === "AVAILABLE" ||
    summary?.fundStatus === "FUNDED" ||
    summary?.fundStatus === "ALLOCATED" ||
    (summary?.splittableAvailableMinor ?? 0) > 0;

  const recentTransactions = (summary?.recentTransactions ?? []).filter((tx) => {
    const scope = inferTransactionScope(tx);
    if (activityScope !== "ALL" && scope !== activityScope) {
      return false;
    }
    if (activitySearch.trim()) {
      const q = activitySearch.trim().toLowerCase();
      const hay =
        `${tx.description ?? ""} ${tx.destinationName ?? ""} ${tx.referenceCode ?? ""}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  return (
    <>
      {kycApproved && salaryAccount ? (
        <>
          <DashboardHero
            firstName={user.firstName ?? "there"}
            notifications={summary?.recentNotifications ?? []}
            exporting={exportingCsv}
            onExportClick={() => void handleExportDashboardCsv()}
          />

          {summary?.salaryExpectedButNotReceived ? (
            <div
              role="status"
              className="border-warning-accent/40 bg-warning-bg text-warning-text mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Your expected payday has passed, and no salary deposit has been confirmed yet
                  this month. Splits run only when funds arrive in your collection account.
                </span>
              </div>
              <Button variant="outline" size="sm" asChild className="bg-white">
                <Link href="#salary-account-card">Check Account Details</Link>
              </Button>
            </div>
          ) : null}

          <SurfaceFrame className="mb-6 space-y-5">
            {summaryQuery.isLoading ? (
              <LoadingSkeleton rows={3} label="Loading dashboard metrics" />
            ) : summaryQuery.isError ? (
              <ErrorBanner
                message="Unable to load live dashboard metrics."
                onRetry={() => void summaryQuery.refetch()}
              />
            ) : summary ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-gray-700">
                        Salary Account Balance
                      </span>
                      <button
                        type="button"
                        onClick={() => setHideBalance((prev) => !prev)}
                        aria-label={hideBalance ? "Show balance" : "Hide balance"}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-md text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
                      >
                        {hideBalance ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <div className="tabular-money mt-4 text-2xl font-bold tracking-tight text-black sm:text-[26px]">
                      {hideBalance
                        ? "₦••••••"
                        : formatMinorToCurrency(summary.salaryBalanceMinor ?? 0, {
                            currency,
                          })}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-gray-700">
                        {maskDvaNumber(salaryAccount.accountNumber)} {user.firstName}{" "}
                        {user.lastName}
                      </span>
                      <a
                        href="#salary-account-card"
                        className="font-semibold text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-brand-600"
                      >
                        View Account Details
                      </a>
                    </div>
                  </div>

                  <KpiCard
                    label="Split Allocation"
                    href="/split-rules"
                    hrefLabel="Manage Split Rules"
                    value={formatMinorToCurrency(summary.projectedAllocatedMinor ?? 0, {
                      currency,
                    })}
                    footer={
                      <div className="flex items-center justify-between gap-2">
                        <span>{activeRules.length} Split running</span>
                        <span className="text-success-text font-semibold">
                          ↑ {allocationRatePct}% of Salary
                        </span>
                      </div>
                    }
                  />

                  <KpiCard
                    label="Total in Wallets"
                    href="/wallets"
                    hrefLabel="View Wallets"
                    value={formatMinorToCurrency(summary.totalWalletBalanceMinor ?? 0, {
                      currency,
                    })}
                    footer={
                      <div className="flex items-center justify-between gap-2">
                        <span>{summary.topWallets.length} Active wallets</span>
                        <span>{targetWalletCount} Target wallets</span>
                      </div>
                    }
                  />

                  <KpiCard
                    label="Expected Next Split Run"
                    href="/split-rules"
                    hrefLabel="View Split Rules"
                    value={
                      salaryAccount.nextExpectedPayday
                        ? formatShortDate(salaryAccount.nextExpectedPayday)
                        : "Not Scheduled"
                    }
                    footer={
                      <div className="flex items-center justify-between gap-2">
                        <span>Fund Status:</span>
                        <StatusBadge
                          status={isFundAvailable ? "active" : "unavailable"}
                          label={isFundAvailable ? "Available" : "Unavailable"}
                        />
                      </div>
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <CashFlowChart
                      totalConfirmedSalaryMinor={summary.latestConfirmedSalaryMinor ?? 0}
                      monthOverMonthChangePercent={summary.monthOverMonthChangePercent}
                      points={summary.monthlyCashFlow ?? []}
                      months={months}
                      onMonthsChange={setMonths}
                      currencyCode={currency}
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <SalaryPartitionDonut
                      salaryBaselineMinor={salaryAccount.expectedSalaryMinor ?? 0}
                      projectedWalletAllocationMinor={projectedWalletMinor}
                      projectedBeneficiaryAllocationMinor={projectedBenMinor}
                      projectedRemainderMinor={summary.projectedRemainderMinor ?? 0}
                      projectedAllocationPercent={allocationRatePct}
                      confirmedSalaryMinor={summary.latestConfirmedSalaryMinor ?? 0}
                      currencyCode={currency}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <Card className="lg:col-span-7">
                    <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <CardTitle>Recent Activity &amp; Splits</CardTitle>
                      <div className="flex flex-wrap items-center gap-2">
                        <SearchInput
                          aria-label="Search recent activity"
                          placeholder="Search"
                          value={activitySearch}
                          onChange={(e) => setActivitySearch(e.target.value)}
                          className="w-full sm:w-40"
                        />
                        <SegmentedTabs
                          ariaLabel="Filter recent activity"
                          value={activityScope}
                          onChange={setActivityScope}
                          options={[
                            { value: "ALL", label: "All Transactions" },
                            { value: "WALLET", label: "Wallets" },
                            { value: "BENEFICIARY", label: "Beneficiaries" },
                          ]}
                        />
                      </div>
                    </CardHeader>
                    <CardContent>
                      {recentTransactions.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-gray-200 bg-surface-subtle px-4 py-10 text-center">
                          <p className="text-sm font-medium text-black">No activity yet</p>
                          <p className="mt-1 text-xs text-gray-700">
                            Confirmed salary deposits and split runs will appear here.
                          </p>
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-100 rounded-xl border border-gray-100 bg-white">
                          {recentTransactions.map((tx) => {
                            const scope = inferTransactionScope(tx);
                            const isPositive = (tx.signedAmountMinor ?? 0) >= 0;
                            const isWallet = scope === "WALLET";
                            return (
                              <button
                                key={tx.id}
                                type="button"
                                onClick={() => tx.id && setSelectedTxId(tx.id)}
                                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-brand-600"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <span
                                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                                      isPositive
                                        ? "bg-success-bg text-success-text"
                                        : isWallet
                                          ? "bg-brand-50 text-brand-700"
                                          : "bg-danger-bg text-danger-text"
                                    }`}
                                  >
                                    {isPositive ? (
                                      <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                                    ) : (
                                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                                    )}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-black">
                                      {tx.destinationName ?? tx.description}
                                    </p>
                                    <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-700">
                                      <CategoryBadge>{tx.category}</CategoryBadge>
                                      <span>{formatShortDate(tx.createdAt)}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-3">
                                  <div className="text-right">
                                    <p
                                      className={`tabular-money text-sm font-semibold ${
                                        isPositive
                                          ? "text-success-text"
                                          : isWallet
                                            ? "text-brand-700"
                                            : "text-danger-text"
                                      }`}
                                    >
                                      {isPositive ? "+" : ""}
                                      {formatMinorToCurrency(tx.signedAmountMinor ?? 0, {
                                        currency: tx.currencyCode ?? currency,
                                      })}
                                    </p>
                                    <StatusBadge
                                      status={mapTransactionStatusToBadge(tx.status)}
                                      label={tx.status}
                                    />
                                  </div>
                                  <ChevronRight
                                    className="h-4 w-4 text-gray-500"
                                    aria-hidden="true"
                                  />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between text-xs text-gray-700">
                        <span>Showing {recentTransactions.length} recent entries</span>
                        <Link
                          href="/transactions"
                          className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-brand-600"
                        >
                          View Full Ledger
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="lg:col-span-5">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle>Wallets</CardTitle>
                      <Link
                        href="/wallets"
                        aria-label="Manage all wallets"
                        className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-brand-600"
                      >
                        Manage
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </CardHeader>
                    <CardContent>
                      {(summary.topWallets ?? []).length === 0 ? (
                        <div className="rounded-xl border border-dashed border-gray-200 bg-surface-subtle px-4 py-10 text-center">
                          <p className="text-sm font-medium text-black">No wallets created yet</p>
                          <p className="mt-1 text-xs text-gray-700">
                            Create savings or expense wallets to allocate salary funds.
                          </p>
                          <Button variant="primary" size="sm" asChild className="mt-4">
                            <Link href="/wallets">Create Wallet</Link>
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {(summary.topWallets ?? []).map((w) => (
                            <Link
                              key={w.id}
                              href={`/wallets/${w.id}`}
                              className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-surface-subtle px-4 py-3 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-brand-600"
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
                                  style={{ backgroundColor: w.accentColor ?? "#2689D4" }}
                                >
                                  <Wallet className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <div>
                                  <p className="text-sm font-semibold text-black">{w.name}</p>
                                  <p className="text-xs text-gray-700">
                                    {w.category?.toLowerCase()}
                                  </p>
                                </div>
                              </div>
                              <span className="tabular-money text-sm font-bold text-black">
                                {formatMinorToCurrency(w.balanceMinor ?? 0, {
                                  currency: w.currencyCode ?? currency,
                                })}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </>
            ) : null}
          </SurfaceFrame>
        </>
      ) : (
        <PageHeader
          title={`Good day, ${user.firstName ?? "there"}!`}
          subtitle={user.email}
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="md"
                isLoading={logoutMutation.isPending}
                onClick={() => void handleLogout()}
              >
                Sign out
              </Button>
            </div>
          }
        />
      )}

      <div className="space-y-6">
        <SurfaceFrame>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-brand-700" aria-hidden="true" />
                    Setup Checklist
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {completedStepsCount} of {checklistItems.length} onboarding milestones completed
                  </CardDescription>
                </div>
                <StatusBadge
                  status={mapKycStatusToBadge(kycStatus)}
                  label={kycStatus.replaceAll("_", " ")}
                />
              </div>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {checklistItems.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between rounded-xl border border-gray-100 bg-surface-subtle px-4 py-3"
                  >
                    <span className="text-sm font-medium text-black">{item.label}</span>
                    {item.done ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-success-text"
                        aria-label="Completed"
                      />
                    ) : (
                      <span className="text-xs font-medium text-gray-700">Pending</span>
                    )}
                  </div>
                ))}
              </div>

              {!kycApproved ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 bg-brand-50/60 px-4 py-3">
                  <p className="text-sm text-gray-800">
                    Complete regional identity verification and liveness to unlock your dedicated
                    salary virtual account and automated salary splitting.
                  </p>
                  <Button variant="primary" size="md" asChild>
                    <Link href={kycCtaHref}>{kycCtaLabel}</Link>
                  </Button>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </SurfaceFrame>

        <SurfaceFrame id="salary-account-card">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-brand-700" aria-hidden="true" />
                    Dedicated Salary Collection Account
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Share this virtual bank account with your employer to trigger automatic salary
                    splits on confirmed deposits.
                  </CardDescription>
                </div>
                {salaryAccount ? (
                  <StatusBadge status="active" label={salaryAccount.status ?? "ACTIVE"} />
                ) : (
                  <StatusBadge status="paused" label="LOCKED" />
                )}
              </div>
            </CardHeader>

            <CardContent>
              {salaryAccountQuery.isLoading ? (
                <LoadingSkeleton rows={3} label="Loading dedicated salary account" />
              ) : !kycApproved ? (
                <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-gray-200 bg-surface-subtle p-6 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <Lock className="mt-0.5 h-5 w-5 shrink-0 text-gray-700" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-black">
                        Salary Virtual Account Locked
                      </p>
                      <p className="mt-1 text-xs text-gray-700">
                        Your Paystack virtual collection account will be provisioned immediately
                        after KYC approval.
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="md" asChild>
                    <Link href={kycCtaHref}>{kycCtaLabel}</Link>
                  </Button>
                </div>
              ) : !salaryAccount ? (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-150 bg-surface-subtle p-5">
                  <p className="text-sm text-gray-800">
                    Your identity is approved. Your dedicated salary collection account is being
                    finalized.
                  </p>
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => void salaryAccountQuery.refetch()}
                  >
                    Refresh Account Status
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-gray-150 bg-kpi-gradient p-4">
                      <p className="text-xs font-medium text-gray-700">Bank Name</p>
                      <p className="mt-1 text-base font-semibold text-black">
                        {salaryAccount.bankName}
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-150 bg-kpi-gradient p-4">
                      <p className="text-xs font-medium text-gray-700">Account Number</p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="tabular-money text-lg font-bold tracking-wide text-black">
                          {salaryAccount.accountNumber}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label="Copy salary account number"
                          onClick={() => void handleCopyAccount(salaryAccount.accountNumber ?? "")}
                        >
                          {copiedAccount ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-success-text" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-gray-150 bg-kpi-gradient p-4">
                      <p className="text-xs font-medium text-gray-700">Account Name</p>
                      <p className="mt-1 text-base font-semibold text-black">
                        {salaryAccount.accountName}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-100 bg-surface-subtle p-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs font-medium text-gray-700">Employer</p>
                      <p className="mt-1 text-sm font-semibold text-black">
                        {salaryAccount.employerName ?? "Not configured yet"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-700">Expected Monthly Salary</p>
                      <p className="tabular-money mt-1 text-sm font-semibold text-black">
                        {typeof salaryAccount.expectedSalaryMinor === "number"
                          ? formatMinorToCurrency(salaryAccount.expectedSalaryMinor, {
                              currency: salaryAccount.currencyCode ?? "NGN",
                            })
                          : "Not configured yet"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-700">Next Expected Payday</p>
                      <p className="mt-1 text-sm font-semibold text-black">
                        {salaryAccount.nextExpectedPayday
                          ? `${salaryAccount.nextExpectedPayday} (Day ${salaryAccount.expectedSalaryDay})`
                          : "Not configured yet"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-gray-700">
                      {salaryAccount.disclaimer ??
                        "Expected date only — splits execute only when a salary deposit is confirmed."}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href="/split-rules">Split Rules</Link>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSalaryModalOverride(true)}
                      >
                        {salaryAccount.employerName ? "Edit Salary Schedule" : "Configure Salary"}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </SurfaceFrame>
      </div>

      <SalarySetupModal
        open={salaryModalOpen}
        onOpenChange={(nextOpen) => {
          setSalaryModalOverride(nextOpen);
          if (!nextOpen && setupQuery === "salary") {
            router.replace("/dashboard");
          }
        }}
      />

      <TransactionReceiptModal
        transactionId={selectedTxId}
        open={Boolean(selectedTxId)}
        onClose={() => setSelectedTxId(null)}
      />
    </>
  );
}

export default function CustomerDashboardPage() {
  return (
    <CustomerShell>
      {() => (
        <React.Suspense fallback={<LoadingSkeleton rows={5} label="Loading dashboard" />}>
          <DashboardInner />
        </React.Suspense>
      )}
    </CustomerShell>
  );
}
