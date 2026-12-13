"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Copy,
  Play,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import { CashFlowChart } from "@/modules/dashboard/cash-flow-chart";
import { SalaryPartitionDonut } from "@/modules/dashboard/salary-partition-donut";
import { SalarySetupModal } from "@/modules/onboarding/salary-setup-modal";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { RunNowModal } from "@/modules/splits/run-now-modal";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import {
  EmptyStateCard,
  ErrorBanner,
  LoadingSkeleton,
  StatusNoticeBanner,
} from "@/ui/primitives/state-feedback";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function CustomerDashboardPage() {
  const {
    uiMode,
    setUiMode,
    user,
    salaryAccount,
    salaryBalanceMinor,
    wallets,
    beneficiaries,
    rules,
    transactions,
    cashFlow,
  } = useFixtureStore();

  const [months, setMonths] = React.useState(6);
  const [runNowOpen, setRunNowOpen] = React.useState(false);
  const [salarySetupOpen, setSalarySetupOpen] = React.useState(false);
  const [providerDegraded, setProviderDegraded] = React.useState(false);

  const totalWalletBalanceMinor = wallets.reduce((acc, w) => acc + w.balanceMinor, 0);
  const activeRules = rules.filter((r) => r.status === "ACTIVE");
  const projectedWalletMinor = activeRules
    .filter((r) => r.destinationType === "WALLET")
    .reduce((acc, r) => acc + r.estimatedAmountMinor, 0);
  const projectedBenMinor = activeRules
    .filter((r) => r.destinationType === "BENEFICIARY")
    .reduce((acc, r) => acc + r.estimatedAmountMinor, 0);
  const latestConfirmedSalaryMinor =
    uiMode === "empty" ? 0 : salaryAccount.expectedSalaryMinor ?? 85_000_000;

  const checklist = [
    { label: "Verify Email", done: user.emailVerified, href: "/verify-email" },
    { label: "Complete KYC", done: user.kycStatus === "APPROVED", href: "/onboarding/profile" },
    {
      label: "Set Expected Salary",
      done: Boolean(salaryAccount.expectedSalaryMinor),
      href: "#salary-setup",
    },
    {
      label: "Add Destination",
      done: wallets.length + beneficiaries.length > 0,
      href: "/wallets",
    },
    { label: "Create Split Rule", done: activeRules.length > 0, href: "/split-rules" },
  ];

  const handleCopyAccount = async () => {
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
    <CustomerShell>
      <PageHeader
        title={`Welcome back, ${user.firstName}`}
        subtitle="Track confirmed salary inflows, deterministic partition rules, and wallet reserves."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="dashboard-state-preview">
              UI state preview mode
            </label>
            <select
              id="dashboard-state-preview"
              value={uiMode}
              onChange={(e) => setUiMode(e.target.value as typeof uiMode)}
              className="h-9 rounded-lg border border-gray-150 bg-white px-2.5 text-xs font-medium text-gray-800"
            >
              <option value="default">View: Populated</option>
              <option value="empty">View: Empty / First Run</option>
              <option value="loading">View: Loading Skeleton</option>
              <option value="error">View: Error Retry</option>
            </select>
            <Button type="button" variant="outline" size="md" onClick={() => setSalarySetupOpen(true)}>
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Expected Salary
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={uiMode === "empty" || salaryBalanceMinor <= 0}
              onClick={() => setRunNowOpen(true)}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Run Split Now
            </Button>
          </div>
        }
      />

      {uiMode === "loading" ? (
        <LoadingSkeleton rows={5} label="Loading customer financial dashboard" />
      ) : uiMode === "error" ? (
        <ErrorBanner
          title="Unable to reach PaySplit API"
          message="The backend service may be waking up from cold start or temporarily unreachable. Retry to refresh balances."
          onRetry={() => setUiMode("default")}
        />
      ) : (
        <div className="space-y-6">
          {/* Contextual PRD Status Banners */}
          {user.kycStatus !== "APPROVED" ? (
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

          {salaryAccount.status === "PENDING" ? (
            <StatusNoticeBanner
              tone="info"
              title="Salary Account Provisioning Pending"
              description="Your virtual NUBAN account is currently provisioning with Wema Bank."
            />
          ) : null}

          {uiMode === "empty" ? (
            <StatusNoticeBanner
              tone="warning"
              title="No Salary Received Yet (Expected Date Upcoming)"
              description="Share your PaySplit Salary Account with your payroll team or use Admin Test Pay-In to simulate an incoming salary deposit."
            />
          ) : null}

          {providerDegraded ? (
            <StatusNoticeBanner
              tone="danger"
              title="Transfer Provider Temporarily Unavailable"
              description="External payouts are queued cleanly and will retry automatically."
              action={
                <Button size="sm" variant="outline" onClick={() => setProviderDegraded(false)}>
                  Dismiss
                </Button>
              }
            />
          ) : null}

          {/* Progressive Setup Checklist */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Account Setup Checklist</CardTitle>
              <span className="text-xs font-medium text-brand-700">
                {checklist.filter((c) => c.done).length} of {checklist.length} completed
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
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gray-500" aria-hidden="true" />
                    )}
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 4 KPI Gradient Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-brand-100 bg-kpi-gradient">
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-700">Confirmed Salary Balance</p>
                <p className="tabular-money mt-2 text-2xl font-bold text-black">
                  {formatMinorToCurrency(uiMode === "empty" ? 0 : salaryBalanceMinor)}
                </p>
                <p className="mt-1 text-[11px] text-gray-600">Available for manual or priority splits</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-700">Total Internal Wallets</p>
                <p className="tabular-money mt-2 text-2xl font-bold text-brand-700">
                  {formatMinorToCurrency(uiMode === "empty" ? 0 : totalWalletBalanceMinor)}
                </p>
                <p className="mt-1 text-[11px] text-gray-600">
                  Across {wallets.filter((w) => !w.archived).length} active wallets
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-gray-700">Monthly Beneficiary Payouts</p>
                <p className="tabular-money mt-2 text-2xl font-bold text-black">
                  {formatMinorToCurrency(uiMode === "empty" ? 0 : projectedBenMinor)}
                </p>
                <p className="mt-1 text-[11px] text-gray-600">
                  Across {beneficiaries.length} verified bank beneficiaries
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-gray-700">Expected Next Payday</p>
                  <Badge variant="brand">Expected</Badge>
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-lg font-bold text-black">
                  <CalendarClock className="h-4 w-4 text-brand-700" aria-hidden="true" />
                  {salaryAccount.expectedPaydayDay
                    ? `${salaryAccount.expectedPaydayDay}th of month`
                    : "Not set"}
                </p>
                <p className="mt-1 text-[11px] text-gray-600">
                  Est. {formatMinorToCurrency(salaryAccount.expectedSalaryMinor ?? 0)}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Salary Account Card + Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <CashFlowChart
                totalConfirmedSalaryMinor={latestConfirmedSalaryMinor}
                monthOverMonthChangePercent={uiMode === "empty" ? null : 8.9}
                points={uiMode === "empty" ? [] : cashFlow}
                months={months}
                onMonthsChange={setMonths}
              />
            </div>

            <div className="space-y-6 lg:col-span-4">
              <SalaryPartitionDonut
                salaryBaselineMinor={salaryAccount.expectedSalaryMinor ?? 85_000_000}
                projectedWalletAllocationMinor={uiMode === "empty" ? 0 : projectedWalletMinor}
                projectedBeneficiaryAllocationMinor={uiMode === "empty" ? 0 : projectedBenMinor}
                confirmedSalaryMinor={uiMode === "empty" ? 0 : latestConfirmedSalaryMinor}
              />

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle>Dedicated Salary Account</CardTitle>
                  <Badge variant={salaryAccount.status === "ACTIVE" ? "success" : "warning"}>
                    {salaryAccount.status}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-2.5 text-xs">
                  <p className="text-gray-600">{salaryAccount.bankName}</p>
                  <div className="flex items-center justify-between rounded-xl border border-gray-150 bg-surface-subtle px-3 py-2">
                    <span className="font-mono text-base font-bold text-black">
                      {salaryAccount.accountNumber}
                    </span>
                    <Button type="button" size="sm" variant="outline" onClick={handleCopyAccount}>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </Button>
                  </div>
                  <p className="text-[11px] text-gray-600">{salaryAccount.accountName}</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Recent Activity Preview */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Ledger Activity</CardTitle>
              <Link href="/transactions" className="text-xs font-semibold text-brand-700 hover:underline">
                View all transactions
              </Link>
            </CardHeader>
            <CardContent>
              {uiMode === "empty" || transactions.length === 0 ? (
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
                <ul className="divide-y divide-gray-100">
                  {transactions.slice(0, 4).map((tx) => (
                    <li
                      key={tx.id}
                      className="flex items-center justify-between gap-4 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-black">{tx.description}</p>
                        <p className="mt-0.5 text-[11px] text-gray-600">
                          {tx.category} • {tx.referenceCode}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`tabular-money font-semibold ${
                            tx.direction === "CREDIT" ? "text-success-text" : "text-black"
                          }`}
                        >
                          {tx.direction === "CREDIT" ? "+" : "-"}
                          {formatMinorToCurrency(tx.amountMinor)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-600">{tx.status}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <RunNowModal open={runNowOpen} onOpenChange={setRunNowOpen} />
      <SalarySetupModal open={salarySetupOpen} onOpenChange={setSalarySetupOpen} />
    </CustomerShell>
  );
}
