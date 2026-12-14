"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { parseMajorToMinor } from "@/lib/money";
import { useCreateWalletMutation, useUpdateWalletMutation } from "@/modules/api/destinations";
import type { WalletCategory, WalletSummaryView } from "@/modules/contracts/types";
import { walletFormSchema, type WalletFormValues } from "@/modules/validation/schemas";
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

const WALLET_CATEGORIES: ReadonlyArray<{ value: WalletCategory; label: string }> = [
  { value: "SAVINGS", label: "Savings" },
  { value: "EMERGENCY", label: "Emergency" },
  { value: "RENT", label: "Rent" },
  { value: "BILLS", label: "Bills" },
  { value: "TRAVEL", label: "Travel" },
  { value: "CUSTOM", label: "Custom" },
];

const WALLET_ACCENT_SWATCHES = [
  { hex: "#2689D4", label: "PaySplit Blue" },
  { hex: "#16A34A", label: "Emerald Green" },
  { hex: "#FF4D2E", label: "Coral Red" },
  { hex: "#8B3DFF", label: "Violet Purple" },
  { hex: "#D97706", label: "Amber Gold" },
  { hex: "#111827", label: "Obsidian Dark" },
] as const;

function WalletFormBody({
  onOpenChange,
  editingWallet,
}: {
  onOpenChange: (open: boolean) => void;
  editingWallet?: WalletSummaryView | null;
}) {
  const isEditing = Boolean(editingWallet);
  const createWallet = useCreateWalletMutation();
  const updateWallet = useUpdateWalletMutation(editingWallet?.id ?? "");
  const activeMutation = isEditing ? updateWallet : createWallet;

  const [noTarget, setNoTarget] = React.useState(
    editingWallet ? !editingWallet.targetAmountMinor : false
  );
  const [accentColor, setAccentColor] = React.useState(
    editingWallet?.accentColor ?? "#2689D4"
  );

  const form = useForm<WalletFormValues>({
    resolver: zodResolver(walletFormSchema),
    defaultValues: {
      name: editingWallet?.name ?? "",
      category: editingWallet?.category ?? "EMERGENCY",
      targetAmountMajor: editingWallet?.targetAmountMinor
        ? String(Math.round(editingWallet.targetAmountMinor / 100))
        : "",
    },
  });

  useWatch({ control: form.control });

  const handleSubmit = form.handleSubmit(async (values) => {
    const targetMinor = noTarget
      ? null
      : values.targetAmountMajor
        ? parseMajorToMinor(values.targetAmountMajor)
        : null;

    try {
      if (isEditing && editingWallet) {
        await updateWallet.mutateAsync({
          name: values.name.trim(),
          category: values.category,
          accentColor,
          targetAmountMinor: targetMinor,
        });
        sileo.success({
          title: "Wallet updated",
          description: `${values.name.trim()} changes saved.`,
        });
      } else {
        await createWallet.mutateAsync({
          name: values.name.trim(),
          category: values.category,
          accentColor,
          targetAmountMinor: targetMinor,
        });
        sileo.success({
          title: "Wallet created",
          description: `${values.name.trim()} is ready for salary allocations.`,
        });
      }
      onOpenChange(false);
    } catch (err) {
      sileo.error({
        title: isEditing ? "Could not update wallet" : "Could not create wallet",
        description:
          err instanceof Error ? err.message : "Could not save wallet. Please try again.",
      });
    }
  });

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="wallet-name">Wallet Name *</Label>
          <Input
            id="wallet-name"
            placeholder="e.g Children school fees"
            className="mt-1.5"
            hasError={Boolean(form.formState.errors.name)}
            {...form.register("name")}
          />
          <FormFieldError message={form.formState.errors.name?.message} />
        </div>

        <div>
          <Label htmlFor="wallet-category">Select Category</Label>
          <select
            id="wallet-category"
            className="mt-1.5 flex h-11 w-full rounded-[10px] border border-input-border bg-white px-3.5 text-sm text-black focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            {...form.register("category")}
          >
            {WALLET_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          <FormFieldError message={form.formState.errors.category?.message} />
        </div>

        <div>
          <Label htmlFor="wallet-target">Budget Target Amount (₦)</Label>
          <Input
            id="wallet-target"
            type="text"
            inputMode="decimal"
            disabled={noTarget}
            placeholder="e.g 1,500,000"
            className="mt-1.5"
            hasError={Boolean(form.formState.errors.targetAmountMajor)}
            {...form.register("targetAmountMajor")}
          />
          <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-gray-800">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              checked={noTarget}
              onChange={(event) => {
                const checked = event.target.checked;
                setNoTarget(checked);
                if (checked) {
                  form.setValue("targetAmountMajor", "", { shouldValidate: true });
                }
              }}
            />
            No Targeted Amount
          </label>
          <FormFieldError message={form.formState.errors.targetAmountMajor?.message} />
        </div>

        <div>
          <Label htmlFor="wallet-accent">Accent Color</Label>
          <div className="relative mt-1.5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 rounded-full border border-gray-200"
              style={{ backgroundColor: accentColor }}
            />
            <select
              id="wallet-accent"
              aria-label="Accent Color"
              className="flex h-11 w-full rounded-[10px] border border-input-border bg-white pr-3.5 pl-11 text-sm text-black focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={accentColor}
              onChange={(event) => setAccentColor(event.target.value)}
            >
              {WALLET_ACCENT_SWATCHES.map((swatch) => (
                <option key={swatch.hex} value={swatch.hex}>
                  {swatch.label}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {WALLET_ACCENT_SWATCHES.map((swatch) => {
              const active = swatch.hex.toUpperCase() === accentColor.toUpperCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  aria-label={`Select ${swatch.label} accent color`}
                  aria-pressed={active}
                  onClick={() => setAccentColor(swatch.hex)}
                  className={`h-4 w-4 rounded-full border transition-transform ${
                    active
                      ? "scale-110 border-black ring-2 ring-brand-200"
                      : "border-gray-200 hover:scale-105"
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>
        </div>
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
          isLoading={activeMutation.isPending}
        >
          {isEditing ? "Save Changes" : "Save Wallet"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function WalletFormModal({
  open,
  onOpenChange,
  editingWallet,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingWallet?: WalletSummaryView | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[540px]">
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle>{editingWallet ? "Edit Wallet" : "Create New Wallet"}</DialogTitle>
          <DialogDescription>
            {editingWallet
              ? "Update this internal ledger wallet name, category, or savings goal."
              : "Create an internal PaySplit wallet to allocate salary funds toward a goal."}
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <WalletFormBody
            key={editingWallet ? `edit-${editingWallet.id}` : "create-wallet"}
            onOpenChange={onOpenChange}
            editingWallet={editingWallet}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
