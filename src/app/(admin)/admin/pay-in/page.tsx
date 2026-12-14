"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Coins } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { formatMinorToCurrency, parseMajorToMinor } from "@/lib/money";
import { formatAdminDateTime, mapAdminOperationBadge } from "@/modules/admin/utils";
import {
  useAdminPayIns,
  useAdminSimulatePayInMutation,
  useAdminUsers,
} from "@/modules/api/admin";
import { adminTestPayInSchema, type AdminTestPayInValues } from "@/modules/validation/schemas";
import { StatusBadge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SurfaceFrame,
} from "@/ui/primitives/card";
import { FormFieldError, Input, Label } from "@/ui/primitives/input";
import { PaginationBar } from "@/ui/primitives/pagination-bar";
import { EmptyState, ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";
import {
  ResponsiveDataView,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/table";
import { AdminShell } from "@/ui/shells/admin-shell";
import { PageHeader } from "@/ui/shells/page-header";

function AdminPayInContent() {
  const [page, setPage] = React.useState(0);

  const usersQuery = useAdminUsers({ kycStatus: "APPROVED", page: 0, size: 50 });
  const payInsQuery = useAdminPayIns(page, 10);
  const simulateMutation = useAdminSimulatePayInMutation();

  const eligibleUsers = React.useMemo(
    () => (usersQuery.data?.items ?? []).filter((u) => u.active && u.hasSalaryAccount),
    [usersQuery.data?.items]
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AdminTestPayInValues>({
    resolver: zodResolver(adminTestPayInSchema),
    defaultValues: {
      userId: "",
      amountMajor: "500000",
      senderName: "Admin Sandbox Payroll",
      triggerAutoSplit: true,
      notes: "",
    },
  });

  const selectedUserId = useWatch({ control, name: "userId" });

  React.useEffect(() => {
    const first = eligibleUsers[0];
    if (!selectedUserId && first?.id) {
      setValue("userId", first.id);
    }
  }, [eligibleUsers, selectedUserId, setValue]);

  const onSubmit = async (values: AdminTestPayInValues) => {
    const amountMinor = parseMajorToMinor(values.amountMajor);
    if (!amountMinor) return;
    try {
      const created = await simulateMutation.mutateAsync({
        userId: values.userId,
        amountMinor,
        senderName: values.senderName.trim(),
        triggerAutoSplit: values.triggerAutoSplit,
        notes: values.notes?.trim() || null,
      });
      sileo.success({
        title: "Test salary deposit recorded",
        description: `Credited ${formatMinorToCurrency(created.amountMinor ?? 0)} to ${created.targetCustomerName} (${created.providerReference}).`,
      });
      setPage(0);
    } catch (err) {
      sileo.error({
        title: "Pay-in simulation failed",
        description: err instanceof Error ? err.message : "Unable to credit test salary pay-in.",
      });
    }
  };

  const payInItems = payInsQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Test Salary Pay-In"
        subtitle="Simulate confirmed employer salary deposits for KYC-verified customers in test mode and inspect split execution results."
      />

      <SurfaceFrame>
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Run Test Salary Deposit</CardTitle>
              <CardDescription>
                Uses an atomic idempotency key per run to post a confirmed deposit and optional
                automatic split execution.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {usersQuery.isLoading ? (
                <LoadingSkeleton rows={3} label="Loading verified customers" />
              ) : eligibleUsers.length === 0 ? (
                <EmptyState
                  title="No eligible verified customers"
                  description="Approve customer KYC to provision an active Salary Account before triggering a test salary pay-in."
                  action={
                    <Button variant="brandOutline" size="sm" asChild>
                      <Link href="/admin/users">Browse Customers</Link>
                    </Button>
                  }
                />
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                  <div>
                    <Label htmlFor="payin-customer">Target Verified Customer</Label>
                    <select
                      id="payin-customer"
                      aria-invalid={Boolean(errors.userId) || undefined}
                      aria-describedby={errors.userId ? "payin-customer-error" : undefined}
                      className="mt-1.5 flex h-11 w-full rounded-[10px] border border-input-border bg-white px-3.5 text-sm text-black focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                      {...register("userId")}
                    >
                      <option value="">Select verified customer...</option>
                      {eligibleUsers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.firstName} {u.lastName} ({u.email})
                        </option>
                      ))}
                    </select>
                    <FormFieldError id="payin-customer-error" message={errors.userId?.message} />
                  </div>

                  <div>
                    <Label htmlFor="payin-amount">Deposit Amount (NGN)</Label>
                    <Input
                      id="payin-amount"
                      placeholder="e.g. 500000"
                      className="mt-1.5"
                      aria-invalid={Boolean(errors.amountMajor) || undefined}
                      aria-describedby={errors.amountMajor ? "payin-amount-error" : undefined}
                      {...register("amountMajor")}
                    />
                    <FormFieldError id="payin-amount-error" message={errors.amountMajor?.message} />
                  </div>

                  <div>
                    <Label htmlFor="payin-sender">Employer / Sender Name</Label>
                    <Input
                      id="payin-sender"
                      placeholder="Talent Nation Ltd"
                      className="mt-1.5"
                      {...register("senderName")}
                    />
                    <FormFieldError message={errors.senderName?.message} />
                  </div>

                  <div>
                    <Label htmlFor="payin-notes">Audit Notes (optional)</Label>
                    <Input
                      id="payin-notes"
                      placeholder="QA automated salary simulation"
                      className="mt-1.5"
                      {...register("notes")}
                    />
                    <FormFieldError message={errors.notes?.message} />
                  </div>

                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gray-150 bg-surface-subtle px-3.5 py-2.5 text-sm text-gray-850">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
                      {...register("triggerAutoSplit")}
                    />
                    <span>Automatically run active split rules after credit</span>
                  </label>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={simulateMutation.isPending}
                    className="w-full"
                  >
                    <Coins className="h-4 w-4" aria-hidden="true" />
                    Credit Test Salary Pay-In
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Test Pay-In Runs</CardTitle>
              <CardDescription>
                Immutable log of simulated salary credits triggered from the Admin console.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {payInsQuery.isLoading ? (
                <LoadingSkeleton rows={4} label="Loading test salary pay-in history" />
              ) : payInsQuery.error ? (
                <ErrorBanner
                  title="Unable to load test pay-in history"
                  message={
                    payInsQuery.error instanceof Error
                      ? payInsQuery.error.message
                      : "Failed to load pay-in runs"
                  }
                  onRetry={() => void payInsQuery.refetch()}
                />
              ) : payInItems.length === 0 ? (
                <EmptyState
                  title="No Admin Test Runs"
                  description="No simulated salary pay-ins have been executed yet. Submit the form to run an end-to-end test salary split."
                />
              ) : (
                <>
                  <ResponsiveDataView
                    desktopTable={
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Customer &amp; Ref</TableHead>
                            <TableHead>Sender</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead>Timestamp</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {payInItems.map((run) => {
                            const badge = mapAdminOperationBadge(run.status);
                            return (
                              <TableRow key={run.id}>
                                <TableCell>
                                  <Link
                                    href={`/admin/users/${run.targetUserId}`}
                                    className="font-medium text-brand-700 hover:underline"
                                  >
                                    {run.targetCustomerName}
                                  </Link>
                                  <div className="font-mono text-xs text-gray-700">
                                    {run.providerReference}
                                  </div>
                                </TableCell>
                                <TableCell className="text-xs text-gray-850">
                                  <div>{run.senderName}</div>
                                  {run.notes ? (
                                    <div className="text-gray-700">{run.notes}</div>
                                  ) : null}
                                </TableCell>
                                <TableCell>
                                  <StatusBadge status={badge.variant} label={badge.label} />
                                </TableCell>
                                <TableCell className="tabular-money text-right font-semibold text-black">
                                  {formatMinorToCurrency(run.amountMinor ?? 0, {
                                    currency: run.currencyCode ?? "NGN",
                                  })}
                                </TableCell>
                                <TableCell className="whitespace-nowrap text-xs text-gray-700">
                                  {formatAdminDateTime(run.createdAt)}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    }
                    mobileCards={
                      <div className="space-y-3">
                        {payInItems.map((run) => {
                          const badge = mapAdminOperationBadge(run.status);
                          return (
                            <div
                              key={run.id}
                              className="rounded-xl border border-gray-100 bg-white p-3.5 text-sm"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-semibold text-black">
                                    {run.targetCustomerName}
                                  </p>
                                  <p className="font-mono text-xs text-gray-700">
                                    {run.providerReference}
                                  </p>
                                </div>
                                <span className="tabular-money font-semibold text-black">
                                  {formatMinorToCurrency(run.amountMinor ?? 0, {
                                    currency: run.currencyCode ?? "NGN",
                                  })}
                                </span>
                              </div>
                              <div className="mt-2 flex items-center justify-between text-xs text-gray-700">
                                <StatusBadge status={badge.variant} label={badge.label} />
                                <span>{formatAdminDateTime(run.createdAt)}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    }
                  />

                  <PaginationBar
                    page={payInsQuery.data?.page ?? 0}
                    totalPages={payInsQuery.data?.totalPages ?? 1}
                    totalItems={payInsQuery.data?.totalItems ?? payInItems.length}
                    shownCount={payInItems.length}
                    entityLabel="test pay-ins"
                    onPageChange={setPage}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </SurfaceFrame>
    </div>
  );
}

export default function AdminPayInPage() {
  return <AdminShell>{() => <AdminPayInContent />}</AdminShell>;
}
