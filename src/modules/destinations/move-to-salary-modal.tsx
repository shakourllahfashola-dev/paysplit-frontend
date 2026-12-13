"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info } from "lucide-react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { formatMinorToCurrency, parseMajorToMinor } from "@/lib/money";
import { useMoveToSalaryMutation } from "@/modules/api/destinations";
import type { WalletSummaryView } from "@/modules/contracts/types";
import { moveToSalarySchema, type MoveToSalaryValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export function MoveToSalaryModal({
  open,
  onOpenChange,
  wallet,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wallet: WalletSummaryView;
}) {
  const moveMutation = useMoveToSalaryMutation(wallet.id);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<MoveToSalaryValues>({
    resolver: zodResolver(moveToSalarySchema),
    defaultValues: {
      amountMajor: "",
      reason: "Rebalancing available salary buffer",
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    const minor = parseMajorToMinor(values.amountMajor);
    if (!minor || minor > wallet.balanceMinor) {
      form.setError("amountMajor", {
        message: `Amount cannot exceed available wallet balance (${formatMinorToCurrency(wallet.balanceMinor)})`,
      });
      return;
    }

    try {
      await moveMutation.mutateAsync({
        amountMinor: minor,
        description: values.reason,
      });
      sileo.success({
        title: "Moved back to Salary Account",
        description: `${formatMinorToCurrency(minor)} returned and excluded from auto-splits.`,
      });
      form.reset();
      onOpenChange(false);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Transfer failed.");
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={`Move Funds from ${wallet.name}`}
        description={`Available balance: ${formatMinorToCurrency(wallet.balanceMinor)}`}
      >
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 p-3 text-xs text-brand-850">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
          <p>
            Returned wallet funds remain in your Salary Balance as withdrawn liquidity and are{" "}
            <strong>excluded from automatic re-splitting</strong>.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError ? <ErrorBanner title="Move failed" message={serverError} /> : null}

          <FieldWrapper
            id="move-amount"
            label="Amount to move (NGN)"
            error={form.formState.errors.amountMajor?.message}
            required
          >
            <Input
              id="move-amount"
              inputMode="decimal"
              placeholder="50000"
              hasError={Boolean(form.formState.errors.amountMajor)}
              {...form.register("amountMajor")}
            />
          </FieldWrapper>

          <FieldWrapper
            id="move-reason"
            label="Note"
            error={form.formState.errors.reason?.message}
            required
          >
            <Input
              id="move-reason"
              hasError={Boolean(form.formState.errors.reason)}
              {...form.register("reason")}
            />
          </FieldWrapper>

          <ModalFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={form.formState.isSubmitting || moveMutation.isPending}
            >
              Move to Salary Account
            </Button>
          </ModalFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
