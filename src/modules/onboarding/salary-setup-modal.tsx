"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { sileo } from "sileo";
import { parseMajorToMinor } from "@/lib/money";
import { useSalaryAccount, useUpdateSalaryScheduleMutation } from "@/modules/api/onboarding";
import { salarySetupSchema, type SalarySetupValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export function SalarySetupModal({
  open,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}) {
  const { data } = useSalaryAccount();
  const updateSchedule = useUpdateSalaryScheduleMutation();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const account = data?.account;

  const form = useForm<SalarySetupValues>({
    resolver: zodResolver(salarySetupSchema) as Resolver<SalarySetupValues>,
    values: {
      expectedSalaryMajor: account?.expectedSalaryMinor
        ? String(Math.round(account.expectedSalaryMinor / 100))
        : "850000",
      expectedPaydayDay: account?.expectedSalaryDay ?? 25,
      employerName: account?.employerName ?? "",
      autoSplitEnabled: true,
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    const minor = parseMajorToMinor(values.expectedSalaryMajor);
    if (minor === null) return;

    try {
      await updateSchedule.mutateAsync({
        employerName: values.employerName,
        expectedSalaryMinor: minor,
        expectedSalaryDay: values.expectedPaydayDay,
      });
      sileo.success({
        title: "Salary schedule saved",
        description: "PaySplit will monitor incoming deposits against your expected payday.",
      });
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Failed to save salary schedule.");
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Configure Expected Salary"
        description="Expected salary amounts and paydays help forecast your partition bar and detect late payroll."
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError ? <ErrorBanner title="Save failed" message={serverError} /> : null}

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

          <ModalFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={form.formState.isSubmitting || updateSchedule.isPending}
            >
              Save Salary Schedule
            </Button>
          </ModalFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
