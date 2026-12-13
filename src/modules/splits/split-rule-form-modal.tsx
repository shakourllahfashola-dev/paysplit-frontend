"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { formatMinorToCurrency, parseMajorToMinor, parsePercentToBps } from "@/lib/money";
import type { SplitRuleView } from "@/modules/contracts/types";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { splitRuleFormSchema, type SplitRuleFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";
import { FieldWrapper, Input, SelectField } from "@/ui/primitives/input";
import { PrioritySlider } from "@/ui/primitives/priority-slider";

export function SplitRuleFormModal({
  open,
  onOpenChange,
  editingRule,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRule?: SplitRuleView | null;
}) {
  const { wallets, beneficiaries, salaryAccount, addRule, updateRule } = useFixtureStore();

  const defaultWalletId = wallets[0]?.id ?? "";
  const defaultBenId = beneficiaries[0]?.id ?? "";

  const form = useForm<SplitRuleFormValues>({
    resolver: zodResolver(splitRuleFormSchema),
    defaultValues: {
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

  React.useEffect(() => {
    if (!editingRule) {
      form.setValue("destinationId", destType === "WALLET" ? defaultWalletId : defaultBenId);
    }
  }, [defaultBenId, defaultWalletId, destType, editingRule, form]);

  const baselineMinor = salaryAccount.expectedSalaryMinor ?? 85_000_000;
  const previewMinor =
    allocType === "PERCENTAGE"
      ? Math.floor((baselineMinor * (parsePercentToBps(allocVal) ?? 0)) / 10_000)
      : parseMajorToMinor(allocVal) ?? 0;

  const handleSubmit = form.handleSubmit((values) => {
    const destinationName =
      values.destinationType === "WALLET"
        ? wallets.find((w) => w.id === values.destinationId)?.name ?? "Wallet"
        : (() => {
            const b = beneficiaries.find((item) => item.id === values.destinationId);
            return b ? `${b.alias} (${b.accountNumberMasked})` : "Beneficiary";
          })();

    const bps = values.allocationType === "PERCENTAGE" ? parsePercentToBps(values.allocationValue) : null;
    const fixedMinor =
      values.allocationType === "FIXED" ? parseMajorToMinor(values.allocationValue) : null;

    if (editingRule) {
      updateRule(editingRule.id, {
        name: values.name,
        destinationType: values.destinationType,
        destinationId: values.destinationId,
        destinationName,
        allocationType: values.allocationType,
        percentageBps: bps,
        fixedAmountMinor: fixedMinor,
        priority: values.priority,
        estimatedAmountMinor: previewMinor,
      });
      sileo.success({ title: "Split rule updated", description: `${values.name} saved.` });
    } else {
      addRule({
        id: "",
        name: values.name,
        destinationType: values.destinationType,
        destinationId: values.destinationId,
        destinationName,
        allocationType: values.allocationType,
        percentageBps: bps,
        fixedAmountMinor: fixedMinor,
        priority: values.priority,
        status: "ACTIVE",
        estimatedAmountMinor: previewMinor,
      });
      sileo.success({ title: "Split rule created", description: `${values.name} added at priority #${values.priority}.` });
    }
    form.reset();
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={editingRule ? "Edit Split Rule" : "Create Split Rule"}
        description="Rules execute deterministically from Priority #1 upward whenever salary is split."
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
              <SelectField id="rule-dest-type" {...form.register("destinationType")}>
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
              <SelectField id="rule-dest-id" {...form.register("destinationId")}>
                {destType === "WALLET"
                  ? wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))
                  : beneficiaries.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.alias} ({b.accountNumberMasked})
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
            <Button type="submit" isLoading={form.formState.isSubmitting}>
              {editingRule ? "Save Rule" : "Create Rule"}
            </Button>
          </ModalFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
