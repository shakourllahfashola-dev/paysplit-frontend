"use client";

import * as React from "react";
import { Eye, Landmark, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sileo } from "sileo";
import { ApiError } from "@/lib/api/problem";
import { useBeneficiaries, useDeleteBeneficiaryMutation } from "@/modules/api/destinations";
import { useOnboardingStatus } from "@/modules/api/onboarding";
import type { BeneficiaryView, UserProfileView } from "@/modules/contracts/types";
import { BeneficiaryFormModal } from "@/modules/destinations/beneficiary-form-modal";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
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

function BeneficiariesContent({ user }: { user: UserProfileView }) {
  const router = useRouter();
  const onboardingQuery = useOnboardingStatus();

  const [createOpen, setCreateOpen] = React.useState(false);
  const [deletingBeneficiary, setDeletingBeneficiary] = React.useState<BeneficiaryView | null>(
    null
  );
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const onboarding = onboardingQuery.data;
  const kycStatus = onboarding?.kycStatus ?? user.kycStatus;
  const destinationsUnlocked =
    kycStatus === "APPROVED" &&
    (onboarding ? Boolean(onboarding.salaryAccountProvisioned) : true);

  const beneficiariesQuery = useBeneficiaries();
  const deleteBeneficiary = useDeleteBeneficiaryMutation();

  const filteredBeneficiaries = React.useMemo(() => {
    const list = beneficiariesQuery.data ?? [];
    const term = search.trim().toLowerCase();
    return list.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }
      if (!term) {
        return true;
      }
      return (
        (item.name ?? "").toLowerCase().includes(term) ||
        (item.accountName ?? "").toLowerCase().includes(term) ||
        (item.bankName ?? "").toLowerCase().includes(term) ||
        (item.category ?? "").toLowerCase().includes(term) ||
        (item.maskedAccountNumber ?? "").toLowerCase().includes(term)
      );
    });
  }, [beneficiariesQuery.data, search, statusFilter]);

  const allBeneficiaries = beneficiariesQuery.data ?? [];

  const handleConfirmDelete = async () => {
    if (!deletingBeneficiary?.id) return;
    try {
      await deleteBeneficiary.mutateAsync(deletingBeneficiary.id);
      sileo.success({
        title: "Beneficiary removed",
        description: `${deletingBeneficiary.accountName || deletingBeneficiary.name} was removed.`,
      });
      setDeletingBeneficiary(null);
    } catch (err) {
      sileo.error({
        title: "Could not remove beneficiary",
        description: err instanceof Error ? err.message : "Unable to remove beneficiary.",
      });
    }
  };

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
        <LoadingSkeleton rows={5} label="Loading beneficiaries" />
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
              value="beneficiary"
              onChange={(nextTab) => {
                if (nextTab === "wallets") {
                  router.push("/wallets");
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
              Add beneficiary
            </Button>
          </div>

          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>All Beneficiaries</CardTitle>

              <div className="flex flex-wrap items-center gap-3">
                <SearchInput
                  aria-label="Search beneficiaries"
                  placeholder="Search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="w-full sm:w-52"
                />
                <SegmentedTabs
                  ariaLabel="Filter beneficiary status"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: "ALL", label: "All" },
                    { value: "ACTIVE", label: "Active" },
                    { value: "INACTIVE", label: "Paused" },
                  ]}
                />
              </div>
            </CardHeader>

            <CardContent>
              {beneficiariesQuery.isLoading ? (
                <LoadingSkeleton rows={4} label="Loading beneficiaries" />
              ) : beneficiariesQuery.isError ? (
                <ErrorBanner
                  message={
                    beneficiariesQuery.error instanceof ApiError
                      ? beneficiariesQuery.error.message
                      : "Unable to load beneficiaries right now."
                  }
                  onRetry={() => void beneficiariesQuery.refetch()}
                />
              ) : allBeneficiaries.length === 0 ? (
                <EmptyState
                  icon={<Landmark className="h-5 w-5" aria-hidden="true" />}
                  title="No beneficiaries yet"
                  description="Add verified external Nigerian bank accounts for family support, rent, or vendors to include them in your automatic salary split rules."
                  action={
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      onClick={() => setCreateOpen(true)}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add First Beneficiary
                    </Button>
                  }
                />
              ) : filteredBeneficiaries.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-surface-subtle px-4 py-10 text-center">
                  <p className="text-sm font-medium text-black">
                    No beneficiaries match your filter
                  </p>
                  <p className="mt-1 text-xs text-gray-700">
                    Try clearing the search query or switching status filter.
                  </p>
                </div>
              ) : (
                <>
                  <ResponsiveDataView
                    desktopTable={
                      <Table>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent">
                            <TableHead>Recipient / Entity</TableHead>
                            <TableHead>Bank Name</TableHead>
                            <TableHead>Account Number</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredBeneficiaries.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium text-black">
                                <Link
                                  href={`/beneficiaries/${item.id}`}
                                  className="hover:text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-brand-600"
                                >
                                  {item.name || item.accountName}
                                </Link>
                              </TableCell>
                              <TableCell className="text-gray-850">{item.bankName}</TableCell>
                              <TableCell className="font-mono text-xs text-gray-850">
                                {item.maskedAccountNumber}
                              </TableCell>
                              <TableCell>
                                <CategoryBadge>{item.category}</CategoryBadge>
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  status={item.status === "INACTIVE" ? "paused" : "active"}
                                  label={item.status === "INACTIVE" ? "Paused" : "Active"}
                                />
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <Link
                                    href={`/beneficiaries/${item.id}`}
                                    aria-label={`View ${item.accountName || item.name}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-50 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
                                  >
                                    <Eye className="h-4 w-4" aria-hidden="true" />
                                  </Link>
                                  <button
                                    type="button"
                                    aria-label={`Delete ${item.accountName || item.name}`}
                                    onClick={() => setDeletingBeneficiary(item)}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-danger-text hover:bg-danger-bg focus-visible:outline-2 focus-visible:outline-brand-600"
                                  >
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    }
                    mobileCards={
                      <div className="space-y-3">
                        {filteredBeneficiaries.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-xl border border-gray-100 bg-surface-subtle p-4"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <Link
                                  href={`/beneficiaries/${item.id}`}
                                  className="text-sm font-semibold text-black hover:text-brand-700"
                                >
                                  {item.name || item.accountName}
                                </Link>
                                <p className="mt-0.5 text-xs text-gray-700">
                                  {item.bankName} · {item.maskedAccountNumber}
                                </p>
                              </div>
                              <StatusBadge
                                status={item.status === "INACTIVE" ? "paused" : "active"}
                                label={item.status === "INACTIVE" ? "Paused" : "Active"}
                              />
                            </div>

                            <div className="mt-3 flex items-center justify-between">
                              <CategoryBadge>{item.category}</CategoryBadge>
                              <div className="flex items-center gap-1.5">
                                <Button variant="ghost" size="sm" asChild>
                                  <Link href={`/beneficiaries/${item.id}`}>View</Link>
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeletingBeneficiary(item)}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    }
                  />

                  <p className="mt-4 text-xs text-gray-700">
                    Showing {filteredBeneficiaries.length} of {allBeneficiaries.length} beneficiary
                    entries
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </SurfaceFrame>
      )}

      <BeneficiaryFormModal open={createOpen} onOpenChange={setCreateOpen} />

      <Dialog
        open={Boolean(deletingBeneficiary)}
        onOpenChange={(nextOpen) => (!nextOpen ? setDeletingBeneficiary(null) : undefined)}
      >
        <DialogContent className="max-w-[440px]">
          <DialogHeader>
            <DialogTitle>
              Remove {deletingBeneficiary?.accountName || deletingBeneficiary?.name}?
            </DialogTitle>
            <DialogDescription>
              Removing this beneficiary archives them from future salary payouts while preserving
              any past transfer history.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-5 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setDeletingBeneficiary(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="md"
              isLoading={deleteBeneficiary.isPending}
              onClick={() => void handleConfirmDelete()}
            >
              Confirm Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function BeneficiariesPage() {
  return <CustomerShell>{(user) => <BeneficiariesContent user={user} />}</CustomerShell>;
}
