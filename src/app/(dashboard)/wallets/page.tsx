"use client";

import * as React from "react";
import { Plus, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/problem";
import { formatMinorToCurrency } from "@/lib/money";
import { useAllWalletActivity, useWallets } from "@/modules/api/destinations";
import { useOnboardingStatus } from "@/modules/api/onboarding";
import type { UserProfileView, WalletActivityItemView } from "@/modules/contracts/types";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import { WalletFormModal } from "@/modules/destinations/wallet-form-modal";
import { CategoryBadge, StatusBadge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle, SurfaceFrame } from "@/ui/primitives/card";
import { SearchInput } from "@/ui/primitives/input";
import { PaginationBar } from "@/ui/primitives/pagination-bar";
import { EmptyState, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import {
  ResponsiveDataView,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/table";
import { SegmentedTabs } from "@/ui/primitives/tabs";
import { WalletCard } from "@/ui/primitives/wallet-card";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

function formatShortDate(iso?: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatActivityDateTime(iso?: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const datePart = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timePart = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} | ${timePart}`;
}

function WalletsContent({ user }: { user: UserProfileView }) {
  const router = useRouter();
  const onboardingQuery = useOnboardingStatus();

  const [createOpen, setCreateOpen] = React.useState(false);
  const [activitySearch, setActivitySearch] = React.useState("");
  const [directionFilter, setDirectionFilter] = React.useState<"ALL" | "IN" | "OUT">("ALL");
  const [page, setPage] = React.useState(0);

  const onboarding = onboardingQuery.data;
  const kycStatus = onboarding?.kycStatus ?? user.kycStatus;
  const destinationsUnlocked =
    kycStatus === "APPROVED" &&
    (onboarding ? Boolean(onboarding.salaryAccountProvisioned) : true);

  const walletsQuery = useWallets();
  const activityQuery = useAllWalletActivity({
    direction: directionFilter,
    search: activitySearch,
    page,
    size: 10,
  });

  const wallets = walletsQuery.data ?? [];
  const activity = activityQuery.data;
  const activityItems: WalletActivityItemView[] = activity?.items ?? [];

  return (
    <>
      <PageHeader
        title="Destinations"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Destinations" },
        ]}
      />

      {onboardingQuery.isLoading ? (
        <LoadingSkeleton rows={5} label="Loading wallets" />
      ) : onboardingQuery.isError ? (
        <ErrorBanner
          message={
            onboardingQuery.error instanceof ApiError
              ? onboardingQuery.error.message
              : "Could not load onboarding status."
          }
          onRetry={() => void onboardingQuery.refetch()}
        />
      ) : !destinationsUnlocked ? (
        <KycLockedState
          kycStatus={kycStatus}
          salaryProvisioned={onboarding?.salaryAccountProvisioned}
        />
      ) : (
        <SurfaceFrame className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedTabs
              ariaLabel="Destination type"
              value="wallets"
              onChange={(nextTab) => {
                if (nextTab === "beneficiary") {
                  router.push("/beneficiaries");
                }
              }}
              options={[
                { value: "wallets", label: "Wallets" },
                { value: "beneficiary", label: "Beneficiary" },
              ]}
            />

            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Wallet
            </Button>
          </div>

          {walletsQuery.isLoading ? (
            <LoadingSkeleton rows={3} label="Loading wallets" />
          ) : walletsQuery.isError ? (
            <ErrorBanner
              message={
                walletsQuery.error instanceof ApiError
                  ? walletsQuery.error.message
                  : "Unable to load your wallets right now."
              }
              onRetry={() => void walletsQuery.refetch()}
            />
          ) : wallets.length === 0 ? (
            <EmptyState
              icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
              title="No wallets yet"
              description="Create internal PaySplit wallets for rent, emergencies, or personal goals and fund them automatically whenever salary arrives."
              action={
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => setCreateOpen(true)}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create Your First Wallet
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {wallets.map((wallet) => (
                <WalletCard
                  key={wallet.id}
                  id={wallet.id}
                  name={wallet.name}
                  category={wallet.category}
                  currencyCode={wallet.currencyCode}
                  balanceMinor={wallet.balanceMinor}
                  targetMinor={wallet.targetAmountMinor}
                  createdAtLabel={formatShortDate(wallet.createdAt)}
                  href={`/wallets/${wallet.id}`}
                />
              ))}
            </div>
          )}

          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>All Wallet Activity</CardTitle>

              <div className="flex flex-wrap items-center gap-3">
                <SearchInput
                  aria-label="Search wallet activity"
                  placeholder="Search"
                  value={activitySearch}
                  onChange={(event) => {
                    setActivitySearch(event.target.value);
                    setPage(0);
                  }}
                  className="w-full sm:w-52"
                />
                <SegmentedTabs
                  ariaLabel="Filter wallet activity"
                  value={directionFilter}
                  onChange={(nextDir) => {
                    setDirectionFilter(nextDir);
                    setPage(0);
                  }}
                  options={[
                    { value: "ALL", label: "All" },
                    { value: "IN", label: "Money in" },
                    { value: "OUT", label: "Money out" },
                  ]}
                />
              </div>
            </CardHeader>

            <CardContent>
              {activityQuery.isLoading ? (
                <LoadingSkeleton rows={4} label="Loading wallet activity" />
              ) : activityQuery.isError ? (
                <ErrorBanner
                  message={
                    activityQuery.error instanceof ApiError
                      ? activityQuery.error.message
                      : "Unable to load wallet activity."
                  }
                  onRetry={() => void activityQuery.refetch()}
                />
              ) : activityItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-surface-subtle px-4 py-10 text-center">
                  <p className="text-sm font-medium text-black">No wallet activity yet</p>
                  <p className="mt-1 text-xs text-gray-700">
                    Credits from salary splits and funds moved back to your salary account will
                    appear here.
                  </p>
                </div>
              ) : (
                <>
                  <ResponsiveDataView
                    desktopTable={
                      <Table>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent">
                            <TableHead>Reference</TableHead>
                            <TableHead>Destination</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {activityItems.map((item, idx) => {
                            const isCredit =
                              item.direction === "CREDIT" || item.direction === "IN";
                            return (
                              <TableRow
                                key={item.transactionId ?? item.referenceCode ?? `wa-${idx}`}
                                className="cursor-pointer"
                                onClick={() => {
                                  if (item.walletId) {
                                    router.push(`/wallets/${item.walletId}`);
                                  }
                                }}
                              >
                                <TableCell className="font-mono text-xs text-gray-850">
                                  {item.referenceCode}
                                </TableCell>
                                <TableCell className="font-medium text-black">
                                  {item.walletName}
                                </TableCell>
                                <TableCell>
                                  <CategoryBadge>
                                    {item.transactionType?.replaceAll("_", " ").toLowerCase()}
                                  </CategoryBadge>
                                </TableCell>
                                <TableCell className="text-gray-700">
                                  {formatActivityDateTime(item.createdAt)}
                                </TableCell>
                                <TableCell>
                                  <StatusBadge status="completed" label="Completed" />
                                </TableCell>
                                <TableCell
                                  className={`tabular-money text-right font-semibold ${
                                    isCredit ? "text-success-text" : "text-brand-700"
                                  }`}
                                >
                                  {isCredit ? "+" : "-"}
                                  {formatMinorToCurrency(item.amountMinor ?? 0, {
                                    currency: item.currencyCode,
                                  })}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    }
                    mobileCards={
                      <div className="space-y-3">
                        {activityItems.map((item) => {
                          const isCredit =
                            item.direction === "CREDIT" || item.direction === "IN";
                          return (
                            <div
                              key={item.transactionId}
                              className="rounded-xl border border-gray-100 bg-surface-subtle p-4"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-sm font-semibold text-black">
                                    {item.walletName}
                                  </p>
                                  <p className="font-mono text-xs text-gray-700">
                                    {item.referenceCode}
                                  </p>
                                </div>
                                <span
                                  className={`tabular-money text-sm font-semibold ${
                                    isCredit ? "text-success-text" : "text-brand-700"
                                  }`}
                                >
                                  {isCredit ? "+" : "-"}
                                  {formatMinorToCurrency(item.amountMinor ?? 0, {
                                    currency: item.currencyCode,
                                  })}
                                </span>
                              </div>
                              <div className="mt-3 flex items-center justify-between text-xs text-gray-700">
                                <span>{formatActivityDateTime(item.createdAt)}</span>
                                <StatusBadge status="completed" label="Completed" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    }
                  />

                  <PaginationBar
                    page={activity?.page ?? 0}
                    totalPages={Math.max(activity?.totalPages ?? 1, 1)}
                    shownCount={activityItems.length}
                    totalItems={activity?.totalItems ?? activityItems.length}
                    onPageChange={setPage}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </SurfaceFrame>
      )}

      <WalletFormModal open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}

export default function WalletsPage() {
  return <CustomerShell>{(user) => <WalletsContent user={user} />}</CustomerShell>;
}
