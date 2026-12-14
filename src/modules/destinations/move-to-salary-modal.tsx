"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRightLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { formatMinorToCurrency, parseMajorToMinor } from "@/lib/money";
import { useMoveToSalaryMutation } from "@/modules/api/destinations";
import type { WalletSummaryView } from "@/modules/contracts/types";
import { moveToSalarySchema, type MoveToSalaryValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/primitives/dialog";
import { FormFieldError, Input, Label } from "@/ui/primitives/input";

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

  const form = useForm<MoveToSalaryValues>({
    resolver: zodResolver(moveToSalarySchema),
    defaultValues: {
      amountMajor: "",
      reason: "Rebalancing available salary buffer",
    },
  });

  React.useEffect(() => {
    if (open) {
      form.reset({
        amountMajor: "",
        reason: "Rebalancing available salary buffer",
      });
    }
  }, [form, open, wallet.id]);

  const handleSubmit = form.handleSubmit(async (values) => {
    const minor = parseMajorToMinor(values.amountMajor);
    if (!minor || minor <= 0) {
      return;
    }
    if (minor > wallet.balanceMinor) {
      form.setError("amountMajor", {
        message: `Amount cannot exceed available wallet balance (${formatMinorToCurrency(wallet.balanceMinor)})`,
      });
      return;
    }

    try {
      await moveMutation.mutateAsync({
        amountMinor: minor,
        description: values.reason.trim(),
      });
      sileo.success({
        title: "Moved to Salary Account",
        description: `${formatMinorToCurrency(minor)} transferred from ${wallet.name}.`,
      });
      onOpenChange(false);
    } catch (err) {
      sileo.error({
        title: "Transfer failed",
        description:
          err instanceof Error
            ? err.message
            : "Unable to transfer funds back to your salary account right now.",
      });
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px]">
        <DialogHeader className="text-center sm:text-center">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <ArrowRightLeft className="h-5 w-5" aria-hidden="true" />
          </div>
          <DialogTitle>Move Funds to Salary Account</DialogTitle>
          <DialogDescription>
            Return internal wallet funds back to your main PaySplit salary balance using an
            atomic double-entry transfer.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="flex items-center justify-between rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3 text-sm">
            <span className="text-gray-700">Available in {wallet.name}</span>
            <span className="tabular-money font-semibold text-black">
              {formatMinorToCurrency(wallet.balanceMinor, { currency: wallet.currencyCode })}
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="move-amount">Amount to Move (₦) *</Label>
              {wallet.balanceMinor > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    form.setValue("amountMajor", String(wallet.balanceMinor / 100), {
                      shouldValidate: true,
                    })
                  }
                  className="text-xs font-medium text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-brand-600"
                >
                  Use full balance
                </button>
              ) : null}
            </div>
            <Input
              id="move-amount"
              type="text"
              inputMode="decimal"
              placeholder="e.g 25,000"
              className="mt-1.5"
              hasError={Boolean(form.formState.errors.amountMajor)}
              {...form.register("amountMajor")}
            />
            <FormFieldError message={form.formState.errors.amountMajor?.message} />
          </div>

          <div>
            <Label htmlFor="move-reason">Reference Note</Label>
            <Input
              id="move-reason"
              placeholder="e.g., Moving funds back to salary pool"
              className="mt-1.5"
              hasError={Boolean(form.formState.errors.reason)}
              {...form.register("reason")}
            />
            <FormFieldError message={form.formState.errors.reason?.message} />
          </div>

          <DialogFooter className="border-t border-gray-100 pt-4 sm:justify-between">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="w-full sm:flex-1"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full sm:flex-1"
              isLoading={moveMutation.isPending}
              disabled={wallet.balanceMinor <= 0}
            >
              Move to Salary Account
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
