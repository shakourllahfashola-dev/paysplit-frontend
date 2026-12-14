"use client";

import * as React from "react";
import Link from "next/link";
import { GitFork, History, Pause, Pencil, Play, Plus, Trash2, Wallet } from "lucide-react";
import { sileo } from "sileo";
import { formatBpsToPercent, formatMinorToCurrency } from "@/lib/money";
import { useOnboardingStatus } from "@/modules/api/onboarding";
import {
  useDeleteSplitRuleMutation,
  useSplitRulesOverview,
  useUpdateSplitRuleStatusMutation,
} from "@/modules/api/splits";
import type { SplitRuleView, UserProfileView } from "@/modules/contracts/types";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import { RunNowModal } from "@/modules/splits/run-now-modal";
import { SplitAllocationBar } from "@/modules/splits/split-allocation-bar";
import { SplitRuleFormModal } from "@/modules/splits/split-rule-form-modal";
import { CategoryBadge, StatusBadge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle, SurfaceFrame } from "@/ui/primitives/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/primitives/dialog";
import { SearchInput } from "@/ui/primitives/input";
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
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

function formatRuleDate(iso?: string): string {
  if (!iso) {
    return "—";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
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

function SplitRulesContent({ user }: { user: UserProfileView }) {
  const onboardingQuery = useOnboardingStatus();
  const onboarding = onboardingQuery.data;
  const kycStatus = onboarding?.kycStatus ?? user.kycStatus;
  const unlocked =
    kycStatus === "APPROVED" &&
    (onboarding && typeof onboarding.salaryAccountProvisioned === "boolean"
      ? onboarding.salaryAccountProvisioned
      : true);

  const overviewQuery = useSplitRulesOverview();
  const updateStatus = useUpdateSplitRuleStatusMutation();
  const deleteRule = useDeleteSplitRuleMutation();

  const [statusFilter, setStatusFilter] = React.useState<"ALL" | "ACTIVE" | "PAUSED">("ALL");
  const [search, setSearch] = React.useState("");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingRule, setEditingRule] = React.useState<SplitRuleView | null>(null);
  const [deletingRule, setDeletingRule] = React.useState<SplitRuleView | null>(null);
  const [runNowOpen, setRunNowOpen] = React.useState(false);

  const overview = overviewQuery.data;
  const currency = overview?.currencyCode ?? "NGN";
  const allRules = overview?.rules ?? [];
  const destinations = overview?.availableDestinations ?? [];
  const hasDestinations = destinations.length > 0;
  const hasAnyRules = allRules.length > 0;

  const filteredRules = [...allRules]
    .filter((rule) => {
      if (statusFilter !== "ALL" && rule.status !== statusFilter) {
        return false;
      }
      if (!search.trim()) {
        return true;
      }
      const q = search.trim().toLowerCase();
      return (
        rule.name.toLowerCase().includes(q) ||
        rule.destinationName.toLowerCase().includes(q) ||
        rule.destinationSubtitle.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => a.priority - b.priority);

  const handleToggleRule = async (rule: SplitRuleView) => {
    const nextStatus = rule.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    try {
      await updateStatus.mutateAsync({ ruleId: rule.id, status: nextStatus });
      sileo.success({
        title: nextStatus === "ACTIVE" ? "Split rule resumed" : "Split rule paused",
        description: `${rule.name} is now ${nextStatus === "ACTIVE" ? "active" : "paused"}.`,
      });
    } catch (err) {
      sileo.error({
        title: "Could not update split rule",
        description:
          err instanceof Error ? err.message : "Unable to update split rule status.",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingRule) {
      return;
    }
    try {
      await deleteRule.mutateAsync(deletingRule.id);
      sileo.success({
        title: "Split rule deleted",
        description: `Deleted "${deletingRule.name}".`,
      });
      setDeletingRule(null);
    } catch (err) {
      sileo.error({
        title: "Could not delete split rule",
        description:
          err instanceof Error ? err.message : "Unable to delete split rule.",
      });
    }
  };

  return (
    <>
      <PageHeader
        title="Split Rules"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Split Rules" },
        ]}
        actions={
          unlocked ? (
            <>
              <Button variant="outline" size="md" asChild>
                <Link href="/split-history">
                  <History className="h-4 w-4" aria-hidden="true" />
                  Split History
                </Link>
              </Button>
              <Button
                type="button"
                variant="brandOutline"
                size="md"
                onClick={() => setRunNowOpen(true)}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Run Split Now
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                disabled={!hasDestinations}
                onClick={() => {
                  setEditingRule(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add New Rule
              </Button>
            </>
          ) : null
        }
      />

      {!unlocked ? (
        <KycLockedState
          kycStatus={kycStatus}
          salaryProvisioned={onboarding?.salaryAccountProvisioned}
        />
      ) : overviewQuery.isLoading ? (
        <LoadingSkeleton rows={5} label="Loading your split rules" />
      ) : overviewQuery.isError || !overview ? (
        <ErrorBanner
          message={
            overviewQuery.error instanceof Error
              ? overviewQuery.error.message
              : "Unable to load split rules right now."
          }
          onRetry={() => void overviewQuery.refetch()}
        />
      ) : (
        <SurfaceFrame className="space-y-6">
          <SplitAllocationBar
            overview={overview}
            onRunNowClick={() => setRunNowOpen(true)}
          />

          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>All Salary Rules</CardTitle>

              <div className="flex flex-wrap items-center gap-3">
                <SearchInput
                  aria-label="Search split rules"
                  placeholder="Search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="w-full sm:w-52"
                />
                <SegmentedTabs
                  ariaLabel="Filter split rules by status"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: "ALL", label: "All" },
                    { value: "ACTIVE", label: "Active" },
                    { value: "PAUSED", label: "Paused" },
                  ]}
                />
              </div>
            </CardHeader>

            <CardContent>
              {!hasDestinations ? (
                <EmptyState
                  icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
                  title="Add a wallet or beneficiary first"
                  description="Create at least one PaySplit wallet or bank beneficiary before configuring automatic salary split rules."
                  action={
                    <Button variant="primary" size="md" asChild>
                      <Link href="/wallets">Go to Destinations</Link>
                    </Button>
                  }
                />
              ) : !hasAnyRules ? (
                <EmptyState
                  icon={<GitFork className="h-5 w-5" aria-hidden="true" />}
                  title="No split rules configured"
                  description="Set up priority-ordered percentage or fixed rules so every confirmed salary deposit routes automatically."
                  action={
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      onClick={() => {
                        setEditingRule(null);
                        setFormOpen(true);
                      }}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add Your First Rule
                    </Button>
                  }
                />
              ) : filteredRules.length === 0 ? (
                <EmptyState
                  icon={<GitFork className="h-5 w-5" aria-hidden="true" />}
                  title="No matching split rules"
                  description="Try clearing your search or switching the status filter."
                  action={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearch("");
                        setStatusFilter("ALL");
                      }}
                    >
                      Reset Filters
                    </Button>
                  }
                />
              ) : (
                <>
                  <ResponsiveDataView
                    desktopTable={
                      <Table>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent">
                            <TableHead>Priority</TableHead>
                            <TableHead>Rule Name</TableHead>
                            <TableHead>Destination</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date Created</TableHead>
                            <TableHead className="text-right">Allocated This Month</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredRules.map((rule) => {
                            const isActive = rule.status === "ACTIVE";
                            const methodLabel =
                              rule.allocationType === "PERCENTAGE"
                                ? formatBpsToPercent(rule.percentageBps ?? 0)
                                : formatMinorToCurrency(rule.fixedAmountMinor ?? 0, { currency });
                            return (
                              <TableRow key={rule.id}>
                                <TableCell>
                                  <span className="inline-flex h-6 min-w-7 items-center justify-center rounded-md bg-brand-50 px-2 text-xs font-semibold text-brand-700">
                                    P{rule.priority}
                                  </span>
                                </TableCell>
                                <TableCell className="font-medium text-black">
                                  {rule.name}
                                </TableCell>
                                <TableCell>
                                  <div className="flex flex-col">
                                    <span className="font-medium text-black">
                                      {rule.destinationName}
                                    </span>
                                    <span className="text-xs text-gray-700">
                                      {rule.destinationSubtitle}
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell className="tabular-money font-medium text-black">
                                  {methodLabel}
                                </TableCell>
                                <TableCell>
                                  <StatusBadge
                                    status={isActive ? "active" : "paused"}
                                    label={isActive ? "Active" : "Paused"}
                                  />
                                </TableCell>
                                <TableCell className="text-xs text-gray-700">
                                  {formatRuleDate(rule.createdAt)}
                                </TableCell>
                                <TableCell className="tabular-money text-right font-semibold text-black">
                                  {formatMinorToCurrency(rule.allocatedThisMonthMinor ?? 0, {
                                    currency,
                                  })}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center justify-end gap-1">
                                    <button
                                      type="button"
                                      aria-label={
                                        isActive
                                          ? `Pause rule ${rule.name}`
                                          : `Resume rule ${rule.name}`
                                      }
                                      onClick={() => void handleToggleRule(rule)}
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
                                    >
                                      {isActive ? (
                                        <Pause className="h-4 w-4" aria-hidden="true" />
                                      ) : (
                                        <Play className="h-4 w-4" aria-hidden="true" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Edit rule ${rule.name}`}
                                      onClick={() => {
                                        setEditingRule(rule);
                                        setFormOpen(true);
                                      }}
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
                                    >
                                      <Pencil className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Delete rule ${rule.name}`}
                                      onClick={() => setDeletingRule(rule)}
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-danger-text hover:bg-danger-bg focus-visible:outline-2 focus-visible:outline-brand-600"
                                    >
                                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    }
                    mobileCards={
                      <div className="space-y-3">
                        {filteredRules.map((rule) => {
                          const isActive = rule.status === "ACTIVE";
                          const methodLabel =
                            rule.allocationType === "PERCENTAGE"
                              ? formatBpsToPercent(rule.percentageBps ?? 0)
                              : formatMinorToCurrency(rule.fixedAmountMinor ?? 0, { currency });
                          return (
                            <div
                              key={rule.id}
                              className="rounded-xl border border-gray-100 bg-surface-subtle p-4"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-700">
                                      P{rule.priority}
                                    </span>
                                    <p className="text-sm font-semibold text-black">{rule.name}</p>
                                  </div>
                                  <p className="mt-1 text-xs text-gray-700">
                                    {rule.destinationName} • {rule.destinationSubtitle}
                                  </p>
                                </div>
                                <StatusBadge
                                  status={isActive ? "active" : "paused"}
                                  label={isActive ? "Active" : "Paused"}
                                />
                              </div>

                              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs">
                                <div className="flex items-center gap-2">
                                  <CategoryBadge>{methodLabel}</CategoryBadge>
                                  <span className="tabular-money text-gray-700">
                                    Month:{" "}
                                    <strong className="text-black">
                                      {formatMinorToCurrency(rule.allocatedThisMonthMinor ?? 0, {
                                        currency,
                                      })}
                                    </strong>
                                  </span>
                                </div>

                                <div className="flex items-center gap-1">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => void handleToggleRule(rule)}
                                  >
                                    {isActive ? "Pause" : "Resume"}
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setEditingRule(rule);
                                      setFormOpen(true);
                                    }}
                                  >
                                    Edit
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="text-danger-text"
                                    onClick={() => setDeletingRule(rule)}
                                  >
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    }
                  />
                  <p className="mt-4 text-xs text-gray-700">
                    Showing {filteredRules.length} of {allRules.length} rule(s)
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </SurfaceFrame>
      )}

      {overview ? (
        <SplitRuleFormModal
          open={formOpen}
          onOpenChange={(nextOpen) => {
            setFormOpen(nextOpen);
            if (!nextOpen) {
              setEditingRule(null);
            }
          }}
          editingRule={editingRule}
          overview={overview}
          onSwitchToRule={(existing) => setEditingRule(existing)}
        />
      ) : null}

      <RunNowModal open={runNowOpen} onOpenChange={setRunNowOpen} />

      <Dialog
        open={Boolean(deletingRule)}
        onOpenChange={(nextOpen) => (!nextOpen ? setDeletingRule(null) : undefined)}
      >
        <DialogContent className="max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Delete Split Rule</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <strong className="text-black">{deletingRule?.name}</strong>? Historical split
              executions will remain intact in your Split History.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 sm:justify-between">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setDeletingRule(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="md"
              isLoading={deleteRule.isPending}
              onClick={() => void handleConfirmDelete()}
            >
              Delete Rule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function SplitRulesPage() {
  return <CustomerShell>{(user) => <SplitRulesContent user={user} />}</CustomerShell>;
}
