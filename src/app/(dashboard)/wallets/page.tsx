"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  ChevronRight,
  CreditCard,
  Home,
  Plane,
  Plus,
  Search,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import { useAllWalletActivity, useBeneficiaries, useWallets } from "@/modules/api/destinations";
import type { UserProfileView, WalletCategory } from "@/modules/contracts/types";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import { WalletFormModal } from "@/modules/destinations/wallet-form-modal";
import {
  ActivityDirectionIcon,
  formatFigmaDateTime,
  formatFigmaShortDate,
  getAmountColorClass,
  resolveActivityVisualKind,
} from "@/ui/primitives/activity-row-helpers";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { GoalProgressBar } from "@/ui/primitives/goal-progress-bar";
import { PaginationBar } from "@/ui/primitives/pagination-bar";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/ui/primitives/table";
import { Tabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

const CATEGORY_THEME: Record<
  WalletCategory,
  { surface: string; iconBg: string; label: string; Icon: typeof Wallet }
> = {
  TRAVEL: { surface: "bg-wallet-mint", iconBg: "bg-[#00A63E]", label: "Vacation", Icon: Plane },
  SAVINGS: { surface: "bg-wallet-mint", iconBg: "bg-[#00A63E]", label: "Savings", Icon: Wallet },
  EMERGENCY: {
    surface: "bg-wallet-coral",
    iconBg: "bg-[#F94D27]",
    label: "Emergency",
    Icon: Activity,
  },
  RENT: { surface: "bg-wallet-sky", iconBg: "bg-[#33A7F5]", label: "Housing", Icon: Home },
  BILLS: {
    surface: "bg-wallet-coral",
    iconBg: "bg-[#F94D27]",
    label: "Bills",
    Icon: CreditCard,
  },
  CUSTOM: {
    surface: "bg-wallet-lavender",
    iconBg: "bg-[#8B3DFF]",
    label: "Investment",
    Icon: TrendingUp,
  },
};

function WalletsContent({ user }: { user: UserProfileView }) {
  const router = useRouter();
  const { data: wallets = [], isLoading, error, refetch } = useWallets();
  const { data: beneficiaries = [] } = useBeneficiaries();
  const [modalOpen, setModalOpen] = React.useState(false);

  const [activitySearch, setActivitySearch] = React.useState("");
  const [directionFilter, setDirectionFilter] = React.useState<"ALL" | "IN" | "OUT">("ALL");
  const [activityPage, setActivityPage] = React.useState(0);

  const { data: activityData, isLoading: activityLoading } = useAllWalletActivity({
    search: activitySearch,
    direction: directionFilter,
    page: activityPage,
    size: 8,
  });
  const activityItems = activityData?.items ?? [];

  return (
    <>
      <PageHeader
        title="Destinations"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Destinations" },
        ]}
      />

      <div className="space-y-6 rounded-[24px] border border-gray-100 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value="wallets"
            onChange={(id) => {
              if (id === "beneficiaries") router.push("/beneficiaries");
            }}
            options={[
              { id: "wallets", label: "Wallets", count: wallets.length },
              { id: "beneficiaries", label: "Beneficiary", count: beneficiaries.length },
            ]}
          />

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setModalOpen(true)}
            disabled={user.kycStatus !== "APPROVED"}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Wallet
          </Button>
        </div>

        {user.kycStatus !== "APPROVED" ? (
          <KycLockedState />
        ) : isLoading ? (
          <LoadingSkeleton rows={3} label="Loading wallets" />
        ) : error ? (
          <ErrorBanner
            title="Could not load wallets"
            message={error instanceof Error ? error.message : "Failed to fetch wallets."}
            onRetry={() => void refetch()}
          />
        ) : wallets.length === 0 ? (
          <EmptyStateCard
            icon={<ShieldAlert className="h-5 w-5" aria-hidden="true" />}
            title="No Wallets Created Yet"
            description="Create purpose-built internal wallets like Rent, Emergency Reserve, or Travel to isolate partitioned salary funds."
            action={
              <Button type="button" onClick={() => setModalOpen(true)}>
                Create First Wallet
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {wallets.map((wallet) => {
              const theme = CATEGORY_THEME[wallet.category] ?? CATEGORY_THEME.CUSTOM;
              const Icon = theme.Icon;
              return (
                <div
                  key={wallet.id}
                  className={`${theme.surface} flex flex-col justify-between rounded-[20px] border border-gray-100/90 p-5`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`${theme.iconBg} flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h2 className="truncate text-sm font-semibold text-black">{wallet.name}</h2>
                          <p className="text-xs text-gray-700">{theme.label}</p>
                        </div>
                      </div>

                      <p className="tabular-money shrink-0 text-xl font-bold tracking-tight text-black">
                        {formatMinorToCurrency(wallet.balanceMinor, {
                          currency: wallet.currencyCode,
                        })}
                      </p>
                    </div>

                    <div className="mt-5">
                      <GoalProgressBar
                        targetMinor={wallet.targetAmountMinor}
                        progressPercent={wallet.progressPercent}
                        currencyCode={wallet.currencyCode}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-dashed border-gray-200 pt-3.5 text-xs">
                    <span className="text-gray-700">
                      Created: <strong className="font-medium text-gray-850">{formatFigmaShortDate(wallet.createdAt)}</strong>
                    </span>
                    <Link
                      href={`/wallets/${wallet.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-black hover:text-brand-600"
                    >
                      View wallet
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* All Wallet Activity table matching Figma */}
        {user.kycStatus === "APPROVED" ? (
          <div className="rounded-[20px] border border-gray-100 bg-white p-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-medium text-black">All Wallet Activity</h2>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-500"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="Search wallet activity"
                    value={activitySearch}
                    onChange={(e) => {
                      setActivitySearch(e.target.value);
                      setActivityPage(0);
                    }}
                    placeholder="Search"
                    className="h-9 w-44 rounded-xl border border-gray-150 bg-white pr-3 pl-9 text-xs text-black placeholder:text-gray-500 focus:border-brand-500 focus:outline-none sm:w-52"
                  />
                </div>

                <Tabs
                  ariaLabel="Filter wallet activity direction"
                  value={directionFilter}
                  onChange={(id) => {
                    setDirectionFilter(id as "ALL" | "IN" | "OUT");
                    setActivityPage(0);
                  }}
                  options={[
                    { id: "ALL", label: "All" },
                    { id: "IN", label: "Money in" },
                    { id: "OUT", label: "Money out" },
                  ]}
                />
              </div>
            </div>

            {activityLoading ? (
              <LoadingSkeleton rows={3} label="Loading wallet activity" />
            ) : activityItems.length === 0 ? (
              <p className="py-8 text-center text-xs text-gray-700">
                No wallet allocation or move activity recorded yet.
              </p>
            ) : (
              <>
                <div className="hidden md:block">
                  <DataTable>
                    <DataTableHead>
                      <DataTableRow>
                        <DataTableHeaderCell>Reference</DataTableHeaderCell>
                        <DataTableHeaderCell>Destination</DataTableHeaderCell>
                        <DataTableHeaderCell>Direction</DataTableHeaderCell>
                        <DataTableHeaderCell>Date</DataTableHeaderCell>
                        <DataTableHeaderCell>Status</DataTableHeaderCell>
                        <DataTableHeaderCell className="text-right">Amount</DataTableHeaderCell>
                        <DataTableHeaderCell className="w-8" />
                      </DataTableRow>
                    </DataTableHead>
                    <DataTableBody>
                      {activityItems.map((item) => {
                        const isCredit = item.direction === "CREDIT" || item.direction === "IN";
                        const kind = resolveActivityVisualKind(
                          isCredit ? "WALLET_IN" : "OUTFLOW",
                          item.transactionType,
                          "SAVINGS"
                        );
                        return (
                          <DataTableRow key={item.transactionId}>
                            <DataTableCell className="font-mono text-xs text-gray-800">
                              {item.referenceCode}
                            </DataTableCell>
                            <DataTableCell>
                              <div className="flex items-center gap-2.5">
                                <ActivityDirectionIcon kind={kind} />
                                <span className="font-medium text-black">{item.walletName || item.description}</span>
                              </div>
                            </DataTableCell>
                            <DataTableCell>
                              <span className="inline-flex rounded-lg border border-gray-150 bg-surface-subtle px-2.5 py-0.5 text-xs text-gray-800">
                                {isCredit ? "Money in" : "Money out"}
                              </span>
                            </DataTableCell>
                            <DataTableCell className="text-xs text-gray-700">
                              {formatFigmaDateTime(item.createdAt)}
                            </DataTableCell>
                            <DataTableCell>
                              <Badge variant="success">Success</Badge>
                            </DataTableCell>
                            <DataTableCell
                              data-figma-brand="true"
                              className={`tabular-money text-right font-semibold ${getAmountColorClass(kind)}`}
                            >
                              {isCredit ? "" : "-"}
                              {formatMinorToCurrency(item.amountMinor, { currency: item.currencyCode })}
                            </DataTableCell>
                            <DataTableCell className="text-right">
                              <Link
                                href={`/wallets/${item.walletId}`}
                                aria-label={`Inspect ${item.walletName}`}
                                className="inline-flex text-gray-700 hover:text-black"
                              >
                                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                              </Link>
                            </DataTableCell>
                          </DataTableRow>
                        );
                      })}
                    </DataTableBody>
                  </DataTable>
                </div>

                <ul className="divide-y divide-gray-100 md:hidden">
                  {activityItems.map((item) => {
                    const isCredit = item.direction === "CREDIT" || item.direction === "IN";
                    return (
                      <li key={item.transactionId} className="flex items-center justify-between py-3 text-xs">
                        <div>
                          <p className="font-semibold text-black">{item.walletName || item.description}</p>
                          <p className="text-[11px] text-gray-700">{item.referenceCode}</p>
                        </div>
                        <span className="tabular-money font-semibold text-brand-700">
                          {isCredit ? "+" : "-"}
                          {formatMinorToCurrency(item.amountMinor, { currency: item.currencyCode })}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <PaginationBar
                  page={activityData?.page ?? 0}
                  totalPages={activityData?.totalPages ?? 1}
                  shownCount={activityItems.length}
                  totalItems={activityData?.totalItems ?? activityItems.length}
                  onPageChange={setActivityPage}
                />
              </>
            )}
          </div>
        ) : null}
      </div>

      <WalletFormModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
}

export default function WalletsPage() {
  return <CustomerShell>{(user) => <WalletsContent user={user} />}</CustomerShell>;
}
