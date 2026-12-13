"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeftRight, Pencil, Trash2, Wallet } from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import {
  useDeleteWalletMutation,
  useWalletActivity,
  useWalletDetail,
} from "@/modules/api/destinations";
import { MoveToSalaryModal } from "@/modules/destinations/move-to-salary-modal";
import { WalletFormModal } from "@/modules/destinations/wallet-form-modal";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function WalletDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const walletId = params.id;

  const { data: wallet, isLoading, error, refetch } = useWalletDetail(walletId);
  const { data: activity = [] } = useWalletActivity(walletId);
  const deleteWallet = useDeleteWalletMutation();

  const [editOpen, setEditOpen] = React.useState(false);
  const [moveOpen, setMoveOpen] = React.useState(false);

  const handleDelete = async () => {
    if (!wallet) return;
    try {
      await deleteWallet.mutateAsync(wallet.id);
      sileo.info({ title: "Wallet deleted", description: `${wallet.name} removed.` });
      router.push("/wallets");
    } catch (err) {
      sileo.error({
        title: "Cannot delete wallet",
        description: err instanceof Error ? err.message : "Failed to delete wallet.",
      });
    }
  };

  return (
    <CustomerShell>
      {isLoading ? (
        <LoadingSkeleton rows={4} label="Loading wallet details" />
      ) : error ? (
        <ErrorBanner
          title="Could not load wallet"
          message={error instanceof Error ? error.message : "Wallet fetch failed."}
          onRetry={() => void refetch()}
        />
      ) : !wallet ? (
        <EmptyStateCard
          icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
          title="Wallet not found"
          description="The requested internal wallet could not be located."
          action={
            <Button asChild>
              <Link href="/wallets">Back to Wallets</Link>
            </Button>
          }
        />
      ) : (
        <>
          <PageHeader
            title={wallet.name}
            breadcrumbs={[
              { label: "Destinations", href: "/wallets" },
              { label: wallet.name },
            ]}
            actions={
              <div className="flex flex-wrap items-center gap-2.5">
                <Button type="button" variant="outline" onClick={() => setEditOpen(true)}>
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Edit Wallet
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  disabled={wallet.balanceMinor <= 0}
                  onClick={() => setMoveOpen(true)}
                >
                  <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                  Move to Salary Account
                </Button>
              </div>
            }
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="bg-kpi-gradient lg:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Wallet Balance</CardTitle>
                <Badge variant="brand">{wallet.category}</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="tabular-money text-3xl font-bold text-black">
                  {formatMinorToCurrency(wallet.balanceMinor, { currency: wallet.currencyCode })}
                </p>
                {wallet.targetAmountMinor ? (
                  <p className="text-xs text-gray-700">
                    Goal target: {formatMinorToCurrency(wallet.targetAmountMinor)}
                  </p>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={wallet.balanceMinor > 0 || deleteWallet.isPending}
                  onClick={() => void handleDelete()}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete Empty Wallet
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Wallet Ledger History</CardTitle>
              </CardHeader>
              <CardContent>
                {activity.length === 0 ? (
                  <p className="py-8 text-center text-xs text-gray-700">
                    No ledger entries recorded for {wallet.name} yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {activity.map((tx) => (
                      <li key={tx.id} className="flex items-center justify-between gap-4 py-3 text-xs">
                        <div>
                          <p className="font-semibold text-black">{tx.description}</p>
                          <p className="text-[11px] text-gray-700">{tx.referenceCode}</p>
                        </div>
                        <span className="tabular-money font-semibold text-black">
                          {formatMinorToCurrency(tx.amountMinor, { currency: tx.currencyCode })}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <WalletFormModal open={editOpen} onOpenChange={setEditOpen} editingWallet={wallet} />
          <MoveToSalaryModal open={moveOpen} onOpenChange={setMoveOpen} wallet={wallet} />
        </>
      )}
    </CustomerShell>
  );
}
