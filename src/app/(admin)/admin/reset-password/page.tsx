"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useResetPasswordMutation } from "@/modules/api/auth";
import { resetPasswordSchema, type ResetPasswordFormValues } from "@/modules/validation/schemas";
import { BrandLogo } from "@/ui/primitives/brand-logo";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

function AdminResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetMutation = useResetPasswordMutation("admin");
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: searchParams.get("email") ?? "",
      otp: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await resetMutation.mutateAsync({
        email: values.email,
        code: values.otp,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      sileo.success({ title: "Admin password updated" });
      router.push("/admin/login");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Password reset failed.");
    }
  });

  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center bg-[#020508] px-4 py-12">
      <div className="w-full max-w-md rounded-[20px] bg-white p-8 shadow-2xl">
        <BrandLogo variant="light" />
        <h1 className="mt-5 text-xl font-semibold text-black">Set New Admin Password</h1>
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {serverError ? <ErrorBanner title="Reset failed" message={serverError} /> : null}
          <FieldWrapper
            id="adm-res-email"
            label="Admin email"
            error={form.formState.errors.email?.message}
            required
          >
            <Input id="adm-res-email" type="email" {...form.register("email")} />
          </FieldWrapper>
          <FieldWrapper
            id="adm-res-otp"
            label="6-digit OTP"
            error={form.formState.errors.otp?.message}
            required
          >
            <Input id="adm-res-otp" maxLength={6} {...form.register("otp")} />
          </FieldWrapper>
          <FieldWrapper
            id="adm-res-pw"
            label="New password"
            error={form.formState.errors.newPassword?.message}
            required
          >
            <Input id="adm-res-pw" type="password" allowPasswordToggle {...form.register("newPassword")} />
          </FieldWrapper>
          <FieldWrapper
            id="adm-res-cpw"
            label="Confirm new password"
            error={form.formState.errors.confirmPassword?.message}
            required
          >
            <Input id="adm-res-cpw" type="password" allowPasswordToggle {...form.register("confirmPassword")} />
          </FieldWrapper>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            isLoading={form.formState.isSubmitting || resetMutation.isPending}
          >
            Update Admin Password
          </Button>
        </form>
        <p className="mt-6 text-center text-xs">
          <Link href="/admin/login" className="font-medium text-brand-700 hover:underline">
            Back to Admin Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#020508]" />}>
      <AdminResetForm />
    </React.Suspense>
  );
}
