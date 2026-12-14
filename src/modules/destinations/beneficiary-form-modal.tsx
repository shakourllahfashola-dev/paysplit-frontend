"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import {
  useBanks,
  useCreateBeneficiaryMutation,
  useResolveBankAccountMutation,
} from "@/modules/api/destinations";
import { beneficiaryFormSchema, type BeneficiaryFormValues } from "@/modules/validation/schemas";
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

const BENEFICIARY_CATEGORIES = [
  "Family",
  "Rent",
  "Bills",
  "Investments",
  "Vendor",
  "Other",
] as const;

export function BeneficiaryFormModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const banksQuery = useBanks();
  const resolveMutation = useResolveBankAccountMutation();
  const createBeneficiary = useCreateBeneficiaryMutation();
  const [resolvedName, setResolvedName] = React.useState<string | null>(null);
  const [resolveError, setResolveError] = React.useState<string | null>(null);

  const uniqueBanks = React.useMemo(() => {
    const seen = new Set<string>();
    return (banksQuery.data ?? []).filter((bank) => {
      const code = bank.code?.trim();
      if (!code || seen.has(code)) {
        return false;
      }
      seen.add(code);
      return true;
    });
  }, [banksQuery.data]);

  const form = useForm<BeneficiaryFormValues>({
    resolver: zodResolver(beneficiaryFormSchema),
    defaultValues: {
      alias: "",
      bankCode: uniqueBanks[0]?.code ?? "058",
      accountNumber: "",
      relationshipTag: "Rent",
    },
  });

  const selectedBankCode = useWatch({ control: form.control, name: "bankCode" }) ?? "";
  const enteredAccountNumber = useWatch({ control: form.control, name: "accountNumber" }) ?? "";
  const isTenDigits = /^\d{10}$/.test(enteredAccountNumber.trim());

  const resolveAccount = React.useCallback(
    async (bankCode: string, accountNumber: string) => {
      if (!bankCode || !/^\d{10}$/.test(accountNumber.trim())) {
        return;
      }
      setResolveError(null);
      try {
        const resolved = await resolveMutation.mutateAsync({
          bankCode,
          accountNumber: accountNumber.trim(),
        });
        setResolvedName(resolved.accountName);
      } catch (err) {
        setResolvedName(null);
        setResolveError(
          err instanceof Error ? err.message : "Could not verify account details with Paystack."
        );
      }
    },
    [resolveMutation]
  );

  React.useEffect(() => {
    if (!open || !selectedBankCode || !isTenDigits) {
      return;
    }
    const timer = window.setTimeout(() => {
      void resolveAccount(selectedBankCode, enteredAccountNumber);
    }, 150);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBankCode, enteredAccountNumber, isTenDigits, open]);

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      const created = await createBeneficiary.mutateAsync({
        name: values.alias.trim(),
        bankCode: values.bankCode,
        accountNumber: values.accountNumber.trim(),
        category: values.relationshipTag,
      });
      sileo.success({
        title: "Beneficiary added",
        description: `${resolvedName ?? created.accountName ?? "Recipient"} saved for salary payouts.`,
      });
      setResolvedName(null);
      setResolveError(null);
      form.reset();
      onOpenChange(false);
    } catch (err) {
      sileo.error({
        title: "Could not save beneficiary",
        description: err instanceof Error ? err.message : "Please check bank account details.",
      });
    }
  });

  const bankRegister = form.register("bankCode");
  const accountRegister = form.register("accountNumber");

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setResolvedName(null);
          setResolveError(null);
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-w-[540px]">
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle>Add Recipient/Beneficiary</DialogTitle>
          <DialogDescription>
            Verify a Nigerian bank account via Paystack NUBAN lookup to add a payout recipient.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="beneficiary-alias">Nickname / Alias *</Label>
              <Input
                id="beneficiary-alias"
                placeholder="e.g. Mum Allowance"
                className="mt-1.5"
                hasError={Boolean(form.formState.errors.alias)}
                {...form.register("alias")}
              />
              <FormFieldError message={form.formState.errors.alias?.message} />
            </div>

            <div>
              <Label htmlFor="beneficiary-bank">Bank Name *</Label>
              <select
                id="beneficiary-bank"
                aria-invalid={Boolean(form.formState.errors.bankCode)}
                className="mt-1.5 flex h-11 w-full rounded-[10px] border border-input-border bg-white px-3.5 text-sm text-black focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                {...bankRegister}
                onChange={(e) => {
                  setResolvedName(null);
                  setResolveError(null);
                  void bankRegister.onChange(e);
                }}
              >
                {uniqueBanks.length > 0 ? (
                  uniqueBanks.map((bank, idx) => (
                    <option key={`${bank.code ?? "bank"}-${bank.slug ?? idx}`} value={bank.code}>
                      {bank.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="058">Guaranty Trust Bank</option>
                    <option value="044">Access Bank</option>
                    <option value="057">Zenith Bank</option>
                  </>
                )}
              </select>
              <FormFieldError message={form.formState.errors.bankCode?.message} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="beneficiary-account-number">10-digit NUBAN account number</Label>
              <div className="mt-1.5 flex gap-2">
                <Input
                  id="beneficiary-account-number"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="e.g 0123456789"
                  hasError={Boolean(form.formState.errors.accountNumber || resolveError)}
                  {...accountRegister}
                  onChange={(e) => {
                    setResolvedName(null);
                    setResolveError(null);
                    void accountRegister.onChange(e);
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  disabled={!isTenDigits || resolveMutation.isPending}
                  onClick={() => void resolveAccount(selectedBankCode, enteredAccountNumber)}
                >
                  Verify
                </Button>
              </div>
              <FormFieldError message={form.formState.errors.accountNumber?.message} />

              {selectedBankCode && isTenDigits ? (
                <div className="mt-2 min-h-[20px] text-xs" aria-live="polite">
                  {resolveMutation.isPending ? (
                    <span className="inline-flex items-center gap-1.5 text-gray-700">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Verifying account name...
                    </span>
                  ) : resolvedName ? (
                    <span
                      data-testid="resolved-account-name"
                      className="inline-flex items-center gap-1.5 font-medium text-success-text"
                    >
                      Resolved: {resolvedName}
                      <CheckCircle2 className="h-4 w-4 text-success-accent" aria-hidden="true" />
                    </span>
                  ) : resolveError ? (
                    <span className="text-danger-text">{resolveError}</span>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div>
              <Label htmlFor="beneficiary-category">Select Category</Label>
              <select
                id="beneficiary-category"
                className="mt-1.5 flex h-11 w-full rounded-[10px] border border-input-border bg-white px-3.5 text-sm text-black focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                {...form.register("relationshipTag")}
              >
                {BENEFICIARY_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <FormFieldError message={form.formState.errors.relationshipTag?.message} />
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
              isLoading={createBeneficiary.isPending}
              disabled={!resolvedName || resolveMutation.isPending}
            >
              Save Beneficiary
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
