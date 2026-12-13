"use client";

import { Download } from "lucide-react";
import { formatMinorToCurrency } from "@/lib/money";
import type { TransactionSummaryView } from "@/modules/contracts/types";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";

export function TransactionReceiptModal({
  transaction,
  open,
  onOpenChange,
}: {
  transaction: TransactionSummaryView | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!transaction) return null;

  const isInflow = transaction.direction === "INFLOW" || transaction.signedAmountMinor > 0;
  const pdfHref = `/api/proxy/v1/transactions/${encodeURIComponent(transaction.id)}/receipt.pdf`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Transaction Receipt"
        description={`Reference ${transaction.referenceCode}`}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-gray-100 bg-kpi-gradient p-5 text-center">
            <p className="text-xs font-medium text-gray-700">{transaction.category}</p>
            <p className="tabular-money mt-1 text-2xl font-bold text-black">
              {isInflow ? "+" : "-"}
              {formatMinorToCurrency(transaction.amountMinor, { currency: transaction.currencyCode })}
            </p>
            <div className="mt-2 flex justify-center">
              <Badge
                variant={
                  transaction.status === "COMPLETED"
                    ? "success"
                    : transaction.status === "FAILED"
                      ? "danger"
                      : "warning"
                }
              >
                {transaction.status}
              </Badge>
            </div>
          </div>

          <dl className="divide-y divide-gray-100 rounded-xl border border-gray-100 bg-white text-xs">
            <div className="flex justify-between gap-4 px-4 py-2.5">
              <dt className="text-gray-700">Description</dt>
              <dd className="text-right font-medium text-black">{transaction.description}</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-2.5">
              <dt className="text-gray-700">Destination</dt>
              <dd className="text-right font-medium text-black">
                {transaction.destinationName ?? "Salary Account"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-2.5">
              <dt className="text-gray-700">Timestamp</dt>
              <dd className="text-right font-medium text-black">
                {new Date(transaction.createdAt).toLocaleString()}
              </dd>
            </div>
            {transaction.providerReference ? (
              <div className="flex justify-between gap-4 px-4 py-2.5">
                <dt className="text-gray-700">Provider Reference</dt>
                <dd className="font-mono text-gray-850">{transaction.providerReference}</dd>
              </div>
            ) : null}
            {transaction.failureReason ? (
              <div className="flex justify-between gap-4 px-4 py-2.5">
                <dt className="text-danger-text">Failure Note</dt>
                <dd className="text-right font-medium text-danger-text">{transaction.failureReason}</dd>
              </div>
            ) : null}
          </dl>
        </div>

        <ModalFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button variant="primary" asChild>
            <a href={pdfHref} download={`${transaction.referenceCode}.pdf`}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PDF Receipt
            </a>
          </Button>
        </ModalFooter>
      </DialogContent>
    </Dialog>
  );
}
