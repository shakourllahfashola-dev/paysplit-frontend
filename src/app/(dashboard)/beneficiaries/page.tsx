"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Plus } from "lucide-react";
import { useBeneficiaries, useWallets } from "@/modules/api/destinations";
import type { UserProfileView } from "@/modules/contracts/types";
import { BeneficiaryFormModal } from "@/modules/destinations/beneficiary-form-modal";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { Tabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

function BeneficiariesContent({ user }: { user: UserProfileView }) {
  const router = useRouter();
  const { data: wallets = [] } = useWallets();
  const { data: beneficiaries = [], isLoading, error, refetch } = useBeneficiaries();
  const [modalOpen, setModalOpen] = React.useState(false);

  return (
    <>
      <PageHeader
        title="Destinations"
        subtitle="Verified external Nigerian bank accounts for automated payroll payouts."
        actions={
          <Button type="button" onClick={() => setModalOpen(true)} disabled={user.kycStatus !== "APPROVED"}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Beneficiary
          </Button>
        }
      />

      <div className="mb-6">
        <Tabs
          value="beneficiaries"
          onChange={(id) => {
            if (id === "wallets") router.push("/wallets");
          }}
          options={[
            { id: "wallets", label: "Internal Wallets", count: wallets.length },
            { id: "beneficiaries", label: "External Beneficiaries", count: beneficiaries.length },
          ]}
        />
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {beneficiaries.map((ben) => (
            <Card key={ben.id} className="flex flex-col justify-between">
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div>
                  <Badge variant="default">{ben.category}</Badge>
                  <CardTitle className="mt-2 text-base">{ben.name}</CardTitle>
                </div>
                <Badge variant={ben.status === "ACTIVE" ? "success" : "warning"}>
                  {ben.status === "ACTIVE" ? "NUBAN Verified" : ben.status}
                </Badge>
              </CardHeader>

              <CardContent className="space-y-3 text-xs">
                <div className="rounded-xl bg-surface-subtle p-3">
                  <p className="font-semibold text-black">{ben.bankName}</p>
                  <p className="mt-0.5 font-mono text-gray-800">{ben.maskedAccountNumber}</p>
                  <p className="mt-0.5 text-[11px] text-gray-600">{ben.accountName}</p>
                </div>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={`/beneficiaries/${ben.id}`}>View Details</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <BeneficiaryFormModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
}

export default function BeneficiariesPage() {
  return <CustomerShell>{(user) => <BeneficiariesContent user={user} />}</CustomerShell>;
}
