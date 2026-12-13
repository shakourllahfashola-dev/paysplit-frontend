"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Plus } from "lucide-react";
import { BeneficiaryFormModal } from "@/modules/destinations/beneficiary-form-modal";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { EmptyStateCard } from "@/ui/primitives/state-feedback";
import { Tabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function BeneficiariesPage() {
  const router = useRouter();
  const { user, wallets, beneficiaries } = useFixtureStore();
  const [modalOpen, setModalOpen] = React.useState(false);

  return (
    <CustomerShell>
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
                  <Badge variant="default">{ben.relationshipTag}</Badge>
                  <CardTitle className="mt-2 text-base">{ben.alias}</CardTitle>
                </div>
                <Badge variant={ben.verified ? "success" : "warning"}>
                  {ben.verified ? "NUBAN Verified" : "Pending"}
                </Badge>
              </CardHeader>

              <CardContent className="space-y-3 text-xs">
                <div className="rounded-xl bg-surface-subtle p-3">
                  <p className="font-semibold text-black">{ben.bankName}</p>
                  <p className="mt-0.5 font-mono text-gray-800">{ben.accountNumberMasked}</p>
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
    </CustomerShell>
  );
}
