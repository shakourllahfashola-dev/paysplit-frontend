"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { sileo } from "sileo";
import { parseMajorToMinor } from "@/lib/money";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { salarySetupSchema, type SalarySetupValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";
import { FieldWrapper, Input } from "@/ui/primitives/input";

export function SalarySetupModal({
  open,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}) {
  const { salaryAccount, updateSalaryAccount } = useFixtureStore();

  const form = useForm<SalarySetupValues>({
    resolver: zodResolver(salarySetupSchema) as Resolver<SalarySetupValues>,
    defaultValues: {
      expectedSalaryMajor: salaryAccount.expectedSalaryMinor
        ? String(Math.round(salaryAccount.expectedSalaryMinor / 100))
        : "850000",
      expectedPaydayDay: salaryAccount.expectedPaydayDay ?? 25,
      employerName: salaryAccount.employerName ?? "",
      autoSplitEnabled: salaryAccount.autoSplitEnabled,
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    const minor = parseMajorToMinor(values.expectedSalaryMajor);
    if (minor === null) return;
    updateSalaryAccount({
      expectedSalaryMinor: minor,
      expectedPaydayDay: values.expectedPaydayDay,
      employerName: values.employerName,
      autoSplitEnabled: values.autoSplitEnabled,
    });
    sileo.success({
      title: "Salary schedule saved",
      description: "PaySplit will monitor incoming deposits against your expected payday.",
    });
    onOpenChange(false);
    onSaved?.();
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Configure Expected Salary"
        description="Expected salary amounts and paydays help forecast your partition bar and detect late payroll."
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FieldWrapper
            id="salary-amount"
            label="Expected monthly salary (NGN)"
            error={form.formState.errors.expectedSalaryMajor?.message}
            required
          >
            <Input
              id="salary-amount"
              inputMode="decimal"
              placeholder="850000"
              hasError={Boolean(form.formState.errors.expectedSalaryMajor)}
              {...form.register("expectedSalaryMajor")}
            />
          </FieldWrapper>

          <FieldWrapper
            id="salary-payday"
            label="Expected payday (day of month 1–31)"
            hint="Displayed strictly as Expected Next Payday until settlement is confirmed."
            error={form.formState.errors.expectedPaydayDay?.message}
            required
          >
            <Input
              id="salary-payday"
              type="number"
              min={1}
              max={31}
              hasError={Boolean(form.formState.errors.expectedPaydayDay)}
              {...form.register("expectedPaydayDay", { valueAsNumber: true })}
            />
          </FieldWrapper>

          <FieldWrapper
            id="salary-employer"
            label="Employer name"
            error={form.formState.errors.employerName?.message}
            required
          >
            <Input
              id="salary-employer"
              placeholder="Acme Engineering Ltd"
              hasError={Boolean(form.formState.errors.employerName)}
              {...form.register("employerName")}
            />
          </FieldWrapper>

          <label className="flex items-start gap-2.5 rounded-xl border border-gray-150 bg-surface-subtle p-3 text-xs text-gray-800 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-700"
              {...form.register("autoSplitEnabled")}
            />
            <span>
              Automatically run active split rules whenever settled salary enters my Salary Account.
            </span>
          </label>

          <ModalFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={form.formState.isSubmitting}>
              Save Salary Schedule
            </Button>
          </ModalFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
