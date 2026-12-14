"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Plus } from "lucide-react";
import { useBeneficiaries, useWallets } from "@/modules/api/destinations";
import type { UserProfileView } from "@/modules/contracts/types";
import { BeneficiaryFormModal } from "@/modules/destinations/beneficiary-form-modal";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import { formatFigmaShortDate } from "@/ui/primitives/activity-row-helpers";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { Tabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

const BENEFICIARY_SURFACES = [
  { surface: "bg-wallet-sky", iconBg: "bg-[#33A7F5]" },
  { surface: "bg-wallet-coral", iconBg: "bg-[#F94D27]" },
  { surface: "bg-wallet-lavender", iconBg: "bg-[#8B3DFF]" },
];

function BeneficiariesContent({ user }: { user: UserProfileView }) {
  const router = useRouter();
  const { data: wallets = [] } = useWallets();
  const { data: beneficiaries = [], isLoading, error, refetch } = useBeneficiaries();
  const [modalOpen, setModalOpen] = React.useState(false);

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
            value="beneficiaries"
            onChange={(id) => {
              if (id === "wallets") router.push("/wallets");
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
            Add Beneficiary
          </Button>
        </div>

        {user.kycStatus !== "APPROVED" ? (
          <KycLockedState />
        ) : isLoading ? (
          <LoadingSkeleton rows={3} label="Loading beneficiaries" />
        ) : error ? (
          <ErrorBanner
            title="Could not load beneficiaries"
            message={error instanceof Error ? error.message : "Failed to fetch beneficiaries."}
            onRetry={() => void refetch()}
          />
        ) : beneficiaries.length === 0 ? (
          <EmptyStateCard
            icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
            title="No Saved Beneficiaries Yet"
            description="Add a verified Nigerian bank account via NUBAN resolution to route recurring salary payouts."
            action={
              <Button type="button" onClick={() => setModalOpen(true)}>
                Add First Beneficiary
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {beneficiaries.map((ben, index) => {
              const palette = BENEFICIARY_SURFACES[index % BENEFICIARY_SURFACES.length]!;
              return (
                <div
                  key={ben.id}
                  className={`${palette.surface} flex flex-col justify-between rounded-[20px] border border-gray-100/90 p-5`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`${palette.iconBg} flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs`}
                        >
                          <Building2 className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h2 className="truncate text-sm font-semibold text-black">{ben.name}</h2>
                          <p className="text-xs text-gray-700">{ben.category}</p>
                        </div>
                      </div>

                      <Badge variant={ben.status === "ACTIVE" ? "success" : "warning"}>
                        {ben.status === "ACTIVE" ? "NUBAN Verified" : ben.status}
                      </Badge>
                    </div>

                    <div className="mt-4 rounded-xl border border-white/80 bg-white/85 p-3.5 text-xs">
                      <p className="font-semibold text-black">{ben.bankName}</p>
                      <p className="mt-0.5 font-mono text-gray-800">{ben.maskedAccountNumber}</p>
                      <p className="mt-0.5 truncate text-[11px] text-gray-700">{ben.accountName}</p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-dashed border-gray-200 pt-3.5 text-xs">
                    <span className="text-gray-700">
                      Added:{" "}
                      <strong className="font-medium text-gray-850">
                        {formatFigmaShortDate(ben.createdAt)}
                      </strong>
                    </span>
                    <Link
                      href={`/beneficiaries/${ben.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-black hover:text-brand-600"
                    >
                      View details
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BeneficiaryFormModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
}

export default function BeneficiariesPage() {
  return <CustomerShell>{(user) => <BeneficiariesContent user={user} />}</CustomerShell>;
}
