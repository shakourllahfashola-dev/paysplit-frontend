"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { sileo } from "sileo";
import { formatMinorToCurrency } from "@/lib/money";
import {
  useBeneficiaryDetail,
  useBeneficiaryTransfers,
  useDeleteBeneficiaryMutation,
} from "@/modules/api/destinations";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { EmptyStateCard, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { CustomerShell } from "@/ui/shells/customer-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function BeneficiaryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const { data: ben, isLoading, error, refetch } = useBeneficiaryDetail(id);
  const { data: payouts = [] } = useBeneficiaryTransfers(id);
  const deleteBeneficiary = useDeleteBeneficiaryMutation();

  const handleRemove = async () => {
    if (!ben) return;
    try {
      await deleteBeneficiary.mutateAsync(ben.id);
      sileo.info({ title: "Beneficiary removed", description: `${ben.name} deleted.` });
      router.push("/beneficiaries");
    } catch (err) {
      sileo.error({
        title: "Cannot remove beneficiary",
        description: err instanceof Error ? err.message : "Delete failed.",
      });
    }
  };

  return (
    <CustomerShell>
      {isLoading ? (
        <LoadingSkeleton rows={4} label="Loading beneficiary details" />
      ) : error ? (
        <ErrorBanner
          title="Could not load beneficiary"
          message={error instanceof Error ? error.message : "Beneficiary fetch failed."}
          onRetry={() => void refetch()}
        />
      ) : !ben ? (
        <EmptyStateCard
          icon={<Trash2 className="h-5 w-5" aria-hidden="true" />}
          title="Beneficiary not found"
          description="This beneficiary record has been removed or does not exist."
          action={
            <Button asChild>
              <Link href="/beneficiaries">Back to Beneficiaries</Link>
            </Button>
          }
        />
      ) : (
        <>
          <PageHeader
            title={ben.name}
            breadcrumbs={[
              { label: "Beneficiaries", href: "/beneficiaries" },
              { label: ben.name },
            ]}
            actions={
              <Button
                type="button"
                variant="destructive"
                disabled={deleteBeneficiary.isPending}
                onClick={() => void handleRemove()}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Remove Beneficiary
              </Button>
            }
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Bank Details</CardTitle>
                <Badge variant="success">Verified</Badge>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <p className="text-sm font-semibold text-black">{ben.bankName}</p>
                <p className="font-mono text-gray-800">{ben.maskedAccountNumber}</p>
                <p className="text-gray-700">{ben.accountName}</p>
                <p className="text-gray-600">Category: {ben.category}</p>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Payout History</CardTitle>
              </CardHeader>
              <CardContent>
                {payouts.length === 0 ? (
                  <p className="py-8 text-center text-xs text-gray-600">
                    No payouts sent to {ben.name} yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {payouts.map((tx) => (
                      <li key={tx.id} className="flex items-center justify-between py-3 text-xs">
                        <div>
                          <p className="font-semibold text-black">{tx.description}</p>
                          <p className="text-[11px] text-gray-600">{tx.referenceCode}</p>
                        </div>
                        <div className="text-right">
                          <p className="tabular-money font-semibold text-black">
                            {formatMinorToCurrency(tx.amountMinor, { currency: tx.currencyCode })}
                          </p>
                          <p className="text-[11px] text-gray-600">{tx.status}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </CustomerShell>
  );
}
