"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { NIGERIAN_BANKS, useFixtureStore } from "@/modules/preview/fixture-store";
import { beneficiaryFormSchema, type BeneficiaryFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";
import { FieldWrapper, Input, SelectField } from "@/ui/primitives/input";

export function BeneficiaryFormModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { addBeneficiary } = useFixtureStore();
  const form = useForm<BeneficiaryFormValues>({
    resolver: zodResolver(beneficiaryFormSchema),
    defaultValues: {
      alias: "",
      bankCode: "058",
      accountNumber: "",
      relationshipTag: "Family",
    },
  });
  const watchedAccount = useWatch({ control: form.control, name: "accountNumber" }) ?? "";
  const resolvedName = /^\d{10}$/.test(watchedAccount) ? "VERIFIED ACCOUNT HOLDER" : null;

  const handleSubmit = form.handleSubmit((values) => {
    const bank = NIGERIAN_BANKS.find((b) => b.code === values.bankCode);
    const masked = `****${values.accountNumber.slice(-4)}`;
    addBeneficiary({
      id: "",
      alias: values.alias,
      bankCode: values.bankCode,
      bankName: bank?.name ?? "Verified Nigerian Bank",
      accountNumberMasked: masked,
      accountName: resolvedName ?? "VERIFIED ACCOUNT HOLDER",
      relationshipTag: values.relationshipTag,
      verified: true,
      createdAt: new Date().toISOString(),
    });
    sileo.success({
      title: "Beneficiary saved",
      description: `${values.alias} (${masked}) verified and ready for payout rules.`,
    });
    form.reset();
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Add Bank Beneficiary"
        description="External beneficiaries receive automated bank transfers after priority split rules execute. Account numbers are always masked in lists."
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
              {NIGERIAN_BANKS.map((bank) => (
                <option key={bank.code} value={bank.code}>
                  {bank.name}
                </option>
              ))}
            </SelectField>
          </FieldWrapper>

          <FieldWrapper
            id="ben-account"
            label="10-digit NUBAN account number"
            error={form.formState.errors.accountNumber?.message}
            required
          >
            <Input
              id="ben-account"
              inputMode="numeric"
              maxLength={10}
              placeholder="0123456789"
              hasError={Boolean(form.formState.errors.accountNumber)}
              {...form.register("accountNumber")}
            />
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
            <Button type="submit" isLoading={form.formState.isSubmitting}>
              Save Beneficiary
            </Button>
          </ModalFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
