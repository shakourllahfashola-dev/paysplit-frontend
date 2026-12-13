"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { formatMinorToCurrency, parseMajorToMinor, parsePercentToBps } from "@/lib/money";
import { useBeneficiaries, useWallets } from "@/modules/api/destinations";
import { useCreateSplitRuleMutation, useUpdateSplitRuleMutation } from "@/modules/api/splits";
import type { SplitRuleView } from "@/modules/contracts/types";
import { splitRuleFormSchema, type SplitRuleFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";
import { FieldWrapper, Input, SelectField } from "@/ui/primitives/input";
import { PrioritySlider } from "@/ui/primitives/priority-slider";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export function SplitRuleFormModal({
  open,
  onOpenChange,
  editingRule,
  baselineSalaryMinor = 85_000_000,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRule?: SplitRuleView | null;
  baselineSalaryMinor?: number;
}) {
  const { data: wallets = [] } = useWallets();
  const { data: beneficiaries = [] } = useBeneficiaries();
  const createRule = useCreateSplitRuleMutation();
  const updateRule = useUpdateSplitRuleMutation();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const defaultWalletId = wallets[0]?.id ?? "";
  const defaultBenId = beneficiaries[0]?.id ?? "";

  const form = useForm<SplitRuleFormValues>({
    resolver: zodResolver(splitRuleFormSchema),
    values: {
      name: editingRule?.name ?? "",
      destinationType: editingRule?.destinationType ?? "WALLET",
      destinationId: editingRule?.destinationId ?? defaultWalletId,
      allocationType: editingRule?.allocationType ?? "PERCENTAGE",
      allocationValue: editingRule
        ? editingRule.allocationType === "PERCENTAGE"
          ? String((editingRule.percentageBps ?? 1000) / 100)
          : String(Math.round((editingRule.fixedAmountMinor ?? 100_000) / 100))
        : "15",
      priority: editingRule?.priority ?? 1,
    },
  });

  const destType = useWatch({ control: form.control, name: "destinationType" });
  const allocType = useWatch({ control: form.control, name: "allocationType" });
  const allocVal = useWatch({ control: form.control, name: "allocationValue" }) ?? "";
  const priorityVal = useWatch({ control: form.control, name: "priority" }) ?? 1;

  const previewMinor =
    allocType === "PERCENTAGE"
      ? Math.floor((baselineSalaryMinor * (parsePercentToBps(allocVal) ?? 0)) / 10_000)
      : parseMajorToMinor(allocVal) ?? 0;

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    const bps =
      values.allocationType === "PERCENTAGE" ? parsePercentToBps(values.allocationValue) : null;
    const fixedMinor =
      values.allocationType === "FIXED" ? parseMajorToMinor(values.allocationValue) : null;

    try {
      if (editingRule) {
        await updateRule.mutateAsync({
          ruleId: editingRule.id,
          payload: {
            name: values.name,
            allocationType: values.allocationType,
            percentageBps: bps,
            fixedAmountMinor: fixedMinor,
            priority: values.priority,
            status: editingRule.status,
          },
        });
        sileo.success({ title: "Split rule updated", description: `${values.name} saved.` });
      } else {
        await createRule.mutateAsync({
          name: values.name,
          destinationType: values.destinationType,
          destinationId: values.destinationId,
          allocationType: values.allocationType,
          percentageBps: bps,
          fixedAmountMinor: fixedMinor,
          priority: values.priority,
          status: "ACTIVE",
        });
        sileo.success({
          title: "Split rule created",
          description: `${values.name} added at priority #${values.priority}.`,
        });
      }
      form.reset();
      onOpenChange(false);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Could not save split rule.");
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={editingRule ? "Edit Split Rule" : "Create Split Rule"}
        description="Rules execute deterministically from Priority #1 upward whenever salary is split."
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError ? <ErrorBanner title="Save failed" message={serverError} /> : null}

          <FieldWrapper
            id="rule-name"
            label="Rule name"
            error={form.formState.errors.name?.message}
            required
          >
            <Input
              id="rule-name"
              placeholder="e.g. Rent Reserve"
              hasError={Boolean(form.formState.errors.name)}
              {...form.register("name")}
            />
          </FieldWrapper>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldWrapper id="rule-dest-type" label="Destination type" required>
              <SelectField
                id="rule-dest-type"
                disabled={Boolean(editingRule)}
                value={destType}
                onChange={(e) => {
                  const nextType = e.target.value as "WALLET" | "BENEFICIARY";
                  form.setValue("destinationType", nextType);
                  form.setValue("destinationId", nextType === "WALLET" ? defaultWalletId : defaultBenId);
                }}
              >
                <option value="WALLET">Internal Wallet</option>
                <option value="BENEFICIARY">External Beneficiary</option>
              </SelectField>
            </FieldWrapper>

            <FieldWrapper
              id="rule-dest-id"
              label={destType === "WALLET" ? "Target Wallet" : "Target Beneficiary"}
              error={form.formState.errors.destinationId?.message}
              required
            >
              <SelectField
                id="rule-dest-id"
                disabled={Boolean(editingRule)}
                {...form.register("destinationId")}
              >
                {destType === "WALLET"
                  ? wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))
                  : beneficiaries.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.maskedAccountNumber})
                      </option>
                    ))}
              </SelectField>
            </FieldWrapper>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldWrapper id="rule-alloc-type" label="Allocation type" required>
              <SelectField id="rule-alloc-type" {...form.register("allocationType")}>
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (₦)</option>
              </SelectField>
            </FieldWrapper>

            <FieldWrapper
              id="rule-alloc-val"
              label={allocType === "PERCENTAGE" ? "Percentage (%)" : "Fixed amount (NGN)"}
              hint={`Est. ${formatMinorToCurrency(previewMinor)} per payroll`}
              error={form.formState.errors.allocationValue?.message}
              required
            >
              <Input
                id="rule-alloc-val"
                inputMode="decimal"
                placeholder={allocType === "PERCENTAGE" ? "20" : "50000"}
                hasError={Boolean(form.formState.errors.allocationValue)}
                {...form.register("allocationValue")}
              />
            </FieldWrapper>
          </div>

          <PrioritySlider
            value={priorityVal}
            onChange={(val) => form.setValue("priority", val, { shouldValidate: true })}
          />

          <ModalFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={form.formState.isSubmitting || createRule.isPending || updateRule.isPending}
            >
              {editingRule ? "Save Rule" : "Create Rule"}
            </Button>
          </ModalFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
