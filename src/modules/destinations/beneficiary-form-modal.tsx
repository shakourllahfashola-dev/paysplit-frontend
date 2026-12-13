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
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";
import { FieldWrapper, Input, SelectField } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export function BeneficiaryFormModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: banks = [] } = useBanks();
  const resolveMutation = useResolveBankAccountMutation();
  const createBeneficiary = useCreateBeneficiaryMutation();
  const [resolvedName, setResolvedName] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<BeneficiaryFormValues>({
    resolver: zodResolver(beneficiaryFormSchema),
    defaultValues: {
      alias: "",
      bankCode: banks[0]?.code ?? "058",
      accountNumber: "",
      relationshipTag: "Family",
    },
  });

  const watchedAccount = useWatch({ control: form.control, name: "accountNumber" }) ?? "";
  const watchedBankCode = useWatch({ control: form.control, name: "bankCode" }) ?? "";

  const handleResolveNuban = async () => {
    if (!watchedBankCode || !/^\d{10}$/.test(watchedAccount)) return;
    setServerError(null);
    try {
      const resolved = await resolveMutation.mutateAsync({
        bankCode: watchedBankCode,
        accountNumber: watchedAccount,
      });
      setResolvedName(resolved.accountName);
    } catch (err) {
      setResolvedName(null);
      setServerError(err instanceof Error ? err.message : "Could not resolve NUBAN account.");
    }
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      const created = await createBeneficiary.mutateAsync({
        name: values.alias,
        bankCode: values.bankCode,
        accountNumber: values.accountNumber,
        category: values.relationshipTag,
      });
      sileo.success({
        title: "Beneficiary saved",
        description: `${created.name} (${created.maskedAccountNumber}) verified and ready for split rules.`,
      });
      setResolvedName(null);
      form.reset();
      onOpenChange(false);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Failed to save beneficiary.");
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Add Bank Beneficiary"
        description="External beneficiaries receive automated bank transfers after priority split rules execute. Account numbers are always masked in lists."
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError ? <ErrorBanner title="Beneficiary error" message={serverError} /> : null}

          <FieldWrapper
            id="ben-alias"
            label="Nickname / Alias"
            error={form.formState.errors.alias?.message}
            required
          >
            <Input
              id="ben-alias"
              placeholder="e.g. Mum Monthly Allowance"
              hasError={Boolean(form.formState.errors.alias)}
              {...form.register("alias")}
            />
          </FieldWrapper>

          <FieldWrapper
            id="ben-bank"
            label="Destination bank"
            error={form.formState.errors.bankCode?.message}
            required
          >
            <SelectField id="ben-bank" {...form.register("bankCode")}>
              {banks.length > 0 ? (
                banks.map((bank) => (
                  <option key={bank.code} value={bank.code}>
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
            </SelectField>
          </FieldWrapper>

          <FieldWrapper
            id="ben-account"
            label="10-digit NUBAN account number"
            error={form.formState.errors.accountNumber?.message}
            required
          >
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  id="ben-account"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="0123456789"
                  hasError={Boolean(form.formState.errors.accountNumber)}
                  {...form.register("accountNumber")}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={!/^\d{10}$/.test(watchedAccount) || resolveMutation.isPending}
                onClick={() => void handleResolveNuban()}
              >
                {resolveMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  "Verify"
                )}
              </Button>
            </div>
          </FieldWrapper>

          {resolvedName ? (
            <div className="flex items-center gap-2 rounded-xl border border-success-accent/30 bg-success-bg px-3 py-2 text-xs text-success-text">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Resolved: {resolvedName}</span>
            </div>
          ) : null}

          <FieldWrapper
            id="ben-relationship"
            label="Relationship tag"
            error={form.formState.errors.relationshipTag?.message}
            required
          >
            <Input
              id="ben-relationship"
              placeholder="Family, Landlord, Vendor..."
              hasError={Boolean(form.formState.errors.relationshipTag)}
              {...form.register("relationshipTag")}
            />
          </FieldWrapper>

          <ModalFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={form.formState.isSubmitting || createBeneficiary.isPending}
            >
              Save Beneficiary
            </Button>
          </ModalFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
