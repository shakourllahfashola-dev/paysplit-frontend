"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Building2, GitFork, History, Pause, Pencil, Play, Plus, Trash2, Wallet } from "lucide-react";
import { sileo } from "sileo";
import { formatBpsToPercent, formatMinorToCurrency } from "@/lib/money";
import {
  useDeleteSplitRuleMutation,
  useSplitRulesOverview,
  useUpdateSplitRuleMutation,
  useUpdateSplitRuleStatusMutation,
} from "@/modules/api/splits";
import type { SplitRuleView, UserProfileView } from "@/modules/contracts/types";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import { RunNowModal } from "@/modules/splits/run-now-modal";
import { SplitAllocationBar } from "@/modules/splits/split-allocation-bar";
import { SplitRuleFormModal } from "@/modules/splits/split-rule-form-modal";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

function SplitRulesContent({ user }: { user: UserProfileView }) {
  const { data: overview, isLoading, error, refetch } = useSplitRulesOverview();
  const updateRule = useUpdateSplitRuleMutation();
  const updateStatus = useUpdateSplitRuleStatusMutation();
  const deleteRule = useDeleteSplitRuleMutation();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingRule, setEditingRule] = React.useState<SplitRuleView | null>(null);
  const [runNowOpen, setRunNowOpen] = React.useState(false);

  const rules = overview?.rules ?? [];
  const sortedRules = [...rules].sort((a, b) => a.priority - b.priority);

  const nudgePriority = async (rule: SplitRuleView, delta: -1 | 1) => {
    const nextPriority = Math.min(10, Math.max(1, rule.priority + delta));
    if (nextPriority === rule.priority) return;
    await updateRule.mutateAsync({
      ruleId: rule.id,
      payload: {
        name: rule.name,
        allocationType: rule.allocationType,
        fixedAmountMinor: rule.fixedAmountMinor,
        percentageBps: rule.percentageBps,
        priority: nextPriority,
        status: rule.status,
      },
    });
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
          <div className="flex flex-wrap items-center gap-2.5">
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
              disabled={sortedRules.length === 0 || user.kycStatus !== "APPROVED"}
              onClick={() => setRunNowOpen(true)}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Run Split Now
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={user.kycStatus !== "APPROVED"}
              onClick={() => {
                setEditingRule(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Split Rule
            </Button>
          </div>
        }
      />

      <div className="rounded-[24px] border border-gray-100 bg-white p-5 sm:p-6">
        {user.kycStatus !== "APPROVED" ? (
          <KycLockedState />
        ) : isLoading ? (
          <LoadingSkeleton rows={4} label="Loading split rules" />
        ) : error ? (
          <ErrorBanner
            title="Could not load split rules"
            message={error instanceof Error ? error.message : "Failed to load split rules."}
            onRetry={() => void refetch()}
          />
        ) : (
          <div className="space-y-6">
            <SplitAllocationBar
              rules={sortedRules}
              salaryBaselineMinor={overview?.baselineSalaryMinor ?? 0}
            />

            {sortedRules.length === 0 ? (
              <EmptyStateCard
                icon={<GitFork className="h-5 w-5" aria-hidden="true" />}
                title="No Split Rules Configured"
                description="Create your first priority rule to automatically partition salary inflows into Wallets or Beneficiaries."
                action={
                  <Button type="button" onClick={() => setFormOpen(true)}>
                    Create Split Rule
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {sortedRules.map((rule) => {
                  const isWallet = rule.destinationType === "WALLET";
                  return (
                    <div
                      key={rule.id}
                      className="flex flex-col gap-4 rounded-[20px] border border-gray-100 bg-white p-4 transition-colors hover:border-brand-200/80 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white ${
                            isWallet ? "bg-brand-500" : "bg-[#111827]"
                          }`}
                        >
                          {isWallet ? (
                            <Wallet className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            <Building2 className="h-5 w-5" aria-hidden="true" />
                          )}
                        </span>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-brand-50 px-2 text-xs font-bold text-brand-700">
                              #{rule.priority}
                            </span>
                            <h2 className="text-sm font-semibold text-black">{rule.name}</h2>
                            <Badge variant={isWallet ? "brand" : "default"}>
                              {isWallet ? "Internal Wallet" : "External Beneficiary"}
                            </Badge>
                            <Badge variant={rule.status === "ACTIVE" ? "success" : "neutral"}>
                              {rule.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-700">
                            Destination: <strong className="text-black">{rule.destinationName}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                        <div className="text-left sm:text-right">
                          <p className="tabular-money text-base font-bold text-black">
                            {rule.allocationType === "PERCENTAGE" && rule.percentageBps
                              ? formatBpsToPercent(rule.percentageBps)
                              : formatMinorToCurrency(rule.fixedAmountMinor ?? 0)}
                          </p>
                          <p className="tabular-money text-[11px] text-gray-700">
                            Est. {formatMinorToCurrency(rule.projectedAmountMinor)} / pay
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            aria-label={`Move ${rule.name} higher priority`}
                            onClick={() => void nudgePriority(rule, -1)}
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            aria-label={`Move ${rule.name} lower priority`}
                            onClick={() => void nudgePriority(rule, 1)}
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              void updateStatus.mutateAsync({
                                ruleId: rule.id,
                                status: rule.status === "ACTIVE" ? "PAUSED" : "ACTIVE",
                              })
                            }
                          >
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            {rule.status === "ACTIVE" ? "Pause" : "Resume"}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="brandOutline"
                            onClick={() => {
                              setEditingRule(rule);
                              setFormOpen(true);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label={`Delete ${rule.name}`}
                            onClick={() => {
                              void deleteRule.mutateAsync(rule.id);
                              sileo.info({ title: "Rule removed", description: `${rule.name} deleted.` });
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-danger-text" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <SplitRuleFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        editingRule={editingRule}
        baselineSalaryMinor={overview?.baselineSalaryMinor || 85_000_000}
      />
      <RunNowModal open={runNowOpen} onOpenChange={setRunNowOpen} />
    </>
  );
}

export default function SplitRulesPage() {
  return <CustomerShell>{(user) => <SplitRulesContent user={user} />}</CustomerShell>;
}
