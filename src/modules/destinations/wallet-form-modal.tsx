"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { parseMajorToMinor } from "@/lib/money";
import { useCreateWalletMutation, useUpdateWalletMutation } from "@/modules/api/destinations";
import type { WalletSummaryView } from "@/modules/contracts/types";
import { walletFormSchema, type WalletFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";
import { FieldWrapper, Input, SelectField } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export function WalletFormModal({
  open,
  onOpenChange,
  editingWallet,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingWallet?: WalletSummaryView | null;
}) {
  const createWallet = useCreateWalletMutation();
  const updateWallet = useUpdateWalletMutation(editingWallet?.id ?? "");
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<WalletFormValues>({
    resolver: zodResolver(walletFormSchema),
    values: {
      name: editingWallet?.name ?? "",
      category: editingWallet?.category ?? "SAVINGS",
      targetAmountMajor: editingWallet?.targetAmountMinor
        ? String(Math.round(editingWallet.targetAmountMinor / 100))
        : "",
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    const targetMinor = values.targetAmountMajor ? parseMajorToMinor(values.targetAmountMajor) : null;
    try {
      if (editingWallet) {
        await updateWallet.mutateAsync({
          name: values.name,
          category: values.category,
          targetAmountMinor: targetMinor,
        });
        sileo.success({ title: "Wallet updated", description: `${values.name} saved.` });
      } else {
        await createWallet.mutateAsync({
          name: values.name,
          category: values.category,
          targetAmountMinor: targetMinor,
        });
        sileo.success({
          title: "Wallet created",
          description: `${values.name} is ready for split rules.`,
        });
      }
      form.reset();
      onOpenChange(false);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Could not save wallet.");
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={editingWallet ? "Edit Wallet" : "Create Internal Wallet"}
        description="Internal Wallets isolate partitioned salary funds inside your ledger account."
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError ? <ErrorBanner title="Save failed" message={serverError} /> : null}

          <FieldWrapper
            id="wallet-name"
            label="Wallet name"
            error={form.formState.errors.name?.message}
            required
          >
            <Input
              id="wallet-name"
              placeholder="e.g. Annual Rent Reserve"
              hasError={Boolean(form.formState.errors.name)}
              {...form.register("name")}
            />
          </FieldWrapper>

          <FieldWrapper
            id="wallet-category"
            label="Category"
            error={form.formState.errors.category?.message}
            required
          >
            <SelectField id="wallet-category" {...form.register("category")}>
              <option value="RENT">Rent &amp; Housing</option>
              <option value="SAVINGS">Savings &amp; Investments</option>
              <option value="EMERGENCY">Emergency Fund</option>
              <option value="BILLS">Bills &amp; Utilities</option>
              <option value="TRAVEL">Travel &amp; Relocation</option>
              <option value="CUSTOM">Custom Goal</option>
            </SelectField>
          </FieldWrapper>

          <FieldWrapper
            id="wallet-target"
            label="Target goal amount (NGN, optional)"
            error={form.formState.errors.targetAmountMajor?.message}
          >
            <Input
              id="wallet-target"
              inputMode="decimal"
              placeholder="2500000"
              hasError={Boolean(form.formState.errors.targetAmountMajor)}
              {...form.register("targetAmountMajor")}
            />
          </FieldWrapper>

          <ModalFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={form.formState.isSubmitting || createWallet.isPending || updateWallet.isPending}
            >
              {editingWallet ? "Save Changes" : "Create Wallet"}
            </Button>
          </ModalFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
