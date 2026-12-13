"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Wallet } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import { useBeneficiaries, useWallets } from "@/modules/api/destinations";
import type { UserProfileView } from "@/modules/contracts/types";
import { KycLockedState } from "@/modules/destinations/kyc-locked-state";
import { WalletFormModal } from "@/modules/destinations/wallet-form-modal";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { Tabs } from "@/ui/primitives/tabs";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

function WalletsContent({ user }: { user: UserProfileView }) {
  const router = useRouter();
  const { data: wallets = [], isLoading, error, refetch } = useWallets();
  const { data: beneficiaries = [] } = useBeneficiaries();
  const [modalOpen, setModalOpen] = React.useState(false);

  return (
    <>
      <PageHeader
        title="Destinations"
        subtitle="Manage internal savings Wallets and NUBAN-verified external Beneficiaries."
        actions={
          <Button type="button" onClick={() => setModalOpen(true)} disabled={user.kycStatus !== "APPROVED"}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Wallet
          </Button>
        }
      />

      <div className="mb-6">
        <Tabs
          value="wallets"
          onChange={(id) => {
            if (id === "beneficiaries") router.push("/beneficiaries");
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
        <LoadingSkeleton rows={3} label="Loading wallets" />
      ) : error ? (
        <ErrorBanner
          title="Could not load wallets"
          message={error instanceof Error ? error.message : "Failed to fetch wallets."}
          onRetry={() => void refetch()}
        />
      ) : wallets.length === 0 ? (
        <EmptyStateCard
          icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
          title="No Wallets Created Yet"
          description="Create purpose-built internal wallets like Rent, Emergency Reserve, or Travel to isolate partitioned salary funds."
          action={
            <Button type="button" onClick={() => setModalOpen(true)}>
              Create First Wallet
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wallets.map((wallet) => (
            <Card key={wallet.id} className="flex flex-col justify-between">
              <CardHeader>
                <Badge variant="brand">{wallet.category}</Badge>
                <CardTitle className="mt-2 text-base">{wallet.name}</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-gray-600">Current Balance</p>
                  <p className="tabular-money mt-0.5 text-2xl font-bold text-black">
                    {formatMinorToCurrency(wallet.balanceMinor, { currency: wallet.currencyCode })}
                  </p>
                </div>

                {wallet.progressPercent !== null && wallet.targetAmountMinor ? (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-gray-700">
                      <span>Goal progress</span>
                      <span className="font-semibold text-black">{wallet.progressPercent}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${Math.min(100, wallet.progressPercent)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-gray-600">
                      Target: {formatMinorToCurrency(wallet.targetAmountMinor)}
                    </p>
                  </div>
                ) : null}

                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={`/wallets/${wallet.id}`}>Manage Wallet</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <WalletFormModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
}

export default function WalletsPage() {
  return <CustomerShell>{(user) => <WalletsContent user={user} />}</CustomerShell>;
}
