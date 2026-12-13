"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Coins } from "lucide-react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { formatMinorToCurrency, parseMajorToMinor } from "@/lib/money";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { adminTestPayInSchema, type AdminTestPayInValues } from "@/modules/validation/schemas";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/primitives/card";
import { FieldWrapper, Input, SelectField } from "@/ui/primitives/input";
import { EmptyStateCard } from "@/ui/primitives/state-feedback";
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

export default function AdminTestPayInPage() {
  const { adminUsers, testPayIns, submitTestPayIn } = useFixtureStore();
  const eligibleUsers = adminUsers.filter((u) => u.hasActiveDva && !u.frozen);

  const form = useForm<AdminTestPayInValues>({
    resolver: zodResolver(adminTestPayInSchema),
    defaultValues: {
      userId: eligibleUsers[0]?.id ?? "",
      amountMajor: "850000",
      senderName: "Interswitch Payroll Sandbox",
      triggerAutoSplit: true,
      notes: "",
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    const amountMinor = parseMajorToMinor(values.amountMajor);
    if (!amountMinor) return;
    submitTestPayIn({
      userId: values.userId,
      amountMinor,
      senderName: values.senderName,
      triggerAutoSplit: values.triggerAutoSplit,
    });
    sileo.success({
      title: "Test pay-in settled",
      description: `${formatMinorToCurrency(amountMinor)} credited cleanly.`,
    });
  });

  return (
    <AdminShell>
      <PageHeader
        title="Admin Test Pay-In"
        subtitle="Simulate a confirmed payroll deposit to a verified customer's dedicated salary account."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Execute Sandbox Pay-In</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <FieldWrapper
                id="payin-user"
                label="Verified customer (Active DVA)"
                error={form.formState.errors.userId?.message}
                required
              >
                <SelectField id="payin-user" {...form.register("userId")}>
                  {eligibleUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.fullName} ({u.email})
                    </option>
                  ))}
                </SelectField>
              </FieldWrapper>

              <FieldWrapper
                id="payin-amount"
                label="Salary deposit amount (NGN)"
                error={form.formState.errors.amountMajor?.message}
                required
              >
                <Input
                  id="payin-amount"
                  inputMode="decimal"
                  hasError={Boolean(form.formState.errors.amountMajor)}
                  {...form.register("amountMajor")}
                />
              </FieldWrapper>

              <FieldWrapper
                id="payin-sender"
                label="Sender / Employer name"
                error={form.formState.errors.senderName?.message}
                required
              >
                <Input
                  id="payin-sender"
                  hasError={Boolean(form.formState.errors.senderName)}
                  {...form.register("senderName")}
                />
              </FieldWrapper>

              <label className="flex items-start gap-2.5 rounded-xl border border-gray-150 bg-surface-subtle p-3 text-xs text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-700"
                  {...form.register("triggerAutoSplit")}
                />
                <span>Trigger customer&apos;s automatic split rules immediately after credit</span>
              </label>

              <Button type="submit" size="lg" className="w-full" isLoading={form.formState.isSubmitting}>
                <Coins className="h-4 w-4" aria-hidden="true" />
                Settle Test Pay-In
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Admin Test Runs</CardTitle>
          </CardHeader>
          <CardContent>
            {testPayIns.length === 0 ? (
              <EmptyStateCard
                icon={<Coins className="h-5 w-5" aria-hidden="true" />}
                title="No Admin Test Runs Yet"
                description="Execute a sandbox salary pay-in on the left to inspect settlement and split triggers."
              />
            ) : (
              <ul className="divide-y divide-gray-100">
                {testPayIns.map((run) => (
                  <li key={run.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                    <div>
                      <p className="font-semibold text-black">{run.userName}</p>
                      <p className="text-[11px] text-gray-600">
                        {run.senderName} • {new Date(run.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={run.status === "SUCCEEDED" ? "success" : "danger"}>
                        {run.status}
                      </Badge>
                      <span className="tabular-money font-bold text-black">
                        {formatMinorToCurrency(run.amountMinor)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
