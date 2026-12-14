"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { formatMinorToCurrency, parseMajorToMinor } from "@/lib/money";
import { useAdminSimulatePayInMutation } from "@/modules/api/admin";
import type { AdminTestPayInView } from "@/modules/contracts/types";
import { adminTestPayInSchema, type AdminTestPayInValues } from "@/modules/validation/schemas";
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

interface SimulatePayInModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetUserId: string;
  targetUserName: string;
  defaultSenderName?: string | null;
  onSuccess?: (result: AdminTestPayInView) => void;
}

export function SimulatePayInModal({
  open,
  onOpenChange,
  targetUserId,
  targetUserName,
  defaultSenderName,
  onSuccess,
}: SimulatePayInModalProps) {
  const simulateMutation = useAdminSimulatePayInMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdminTestPayInValues>({
    resolver: zodResolver(adminTestPayInSchema),
    defaultValues: {
      userId: targetUserId,
      amountMajor: "500000",
      senderName: defaultSenderName ?? "Admin Sandbox Payroll",
      triggerAutoSplit: true,
      notes: "",
    },
  });

  React.useEffect(() => {
    if (open) {
      reset({
        userId: targetUserId,
        amountMajor: "500000",
        senderName: defaultSenderName ?? "Admin Sandbox Payroll",
        triggerAutoSplit: true,
        notes: "",
      });
      simulateMutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, targetUserId, defaultSenderName]);

  const onSubmit = async (values: AdminTestPayInValues) => {
    const amountMinor = parseMajorToMinor(values.amountMajor);
    if (!amountMinor) {
      return;
    }
    try {
      const created = await simulateMutation.mutateAsync({
        userId: values.userId,
        amountMinor,
        senderName: values.senderName.trim(),
        triggerAutoSplit: values.triggerAutoSplit,
        notes: values.notes?.trim() || null,
      });
      sileo.success({
        title: "Test salary credited",
        description: `Credited ${formatMinorToCurrency(created.amountMinor ?? 0)} (${created.providerReference}).`,
      });
      onOpenChange(false);
      onSuccess?.(created);
    } catch (err) {
      sileo.error({
        title: "Pay-in simulation failed",
        description: err instanceof Error ? err.message : "Unable to credit test salary.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Trigger Test Salary Pay-In</DialogTitle>
          <DialogDescription>
            Credit a sandbox confirmed salary deposit directly into{" "}
            <span className="font-medium text-black">{targetUserName}</span>&apos;s Salary Account.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4">
          <input type="hidden" {...register("userId")} />

          <div>
            <Label htmlFor="sim-modal-amount">Amount (NGN)</Label>
            <Input
              id="sim-modal-amount"
              placeholder="e.g. 500000"
              className="mt-1.5"
              aria-invalid={Boolean(errors.amountMajor) || undefined}
              aria-describedby={errors.amountMajor ? "sim-modal-amount-error" : undefined}
              {...register("amountMajor")}
            />
            <FormFieldError id="sim-modal-amount-error" message={errors.amountMajor?.message} />
          </div>

          <div>
            <Label htmlFor="sim-modal-sender">Employer / Sender Name</Label>
            <Input
              id="sim-modal-sender"
              placeholder="Talent Nation Ltd"
              className="mt-1.5"
              aria-invalid={Boolean(errors.senderName) || undefined}
              {...register("senderName")}
            />
            <FormFieldError message={errors.senderName?.message} />
          </div>

          <div>
            <Label htmlFor="sim-modal-notes">Notes (optional)</Label>
            <Input
              id="sim-modal-notes"
              placeholder="Q4 Sandbox verification run"
              className="mt-1.5"
              {...register("notes")}
            />
            <FormFieldError message={errors.notes?.message} />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gray-150 bg-surface-subtle px-3.5 py-2.5 text-sm text-gray-850">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
              {...register("triggerAutoSplit")}
            />
            <span>Trigger customer&apos;s active split rules automatically</span>
          </label>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={simulateMutation.isPending}>
              Credit Test Salary
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
