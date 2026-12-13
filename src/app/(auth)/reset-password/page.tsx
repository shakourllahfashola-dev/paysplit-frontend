"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useResetPasswordMutation } from "@/modules/api/auth";
import { AuthCardShell } from "@/modules/auth/auth-card-shell";
import { resetPasswordSchema, type ResetPasswordFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetMutation = useResetPasswordMutation("customer");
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
      sileo.success({
        title: "Password updated",
        description: "Sign in with your new password.",
      });
      router.push("/login");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Failed to reset password.");
    }
  });

  return (
    <AuthCardShell
      title="Set new password"
      subtitle="Confirm your 6-digit OTP and choose a strong replacement password."
      footer={
        <Link href="/login" className="font-medium text-brand-700 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError ? <ErrorBanner title="Reset failed" message={serverError} /> : null}

        <FieldWrapper
          id="reset-email"
          label="Email address"
          error={form.formState.errors.email?.message}
          required
        >
          <Input
            id="reset-email"
            type="email"
            hasError={Boolean(form.formState.errors.email)}
            {...form.register("email")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="reset-otp"
          label="6-digit OTP code"
          error={form.formState.errors.otp?.message}
          required
        >
          <Input
            id="reset-otp"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            className="text-center font-mono tracking-[0.35em]"
            hasError={Boolean(form.formState.errors.otp)}
            {...form.register("otp")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="reset-password"
          label="New password"
          error={form.formState.errors.newPassword?.message}
          required
        >
          <Input
            id="reset-password"
            type="password"
            allowPasswordToggle
            hasError={Boolean(form.formState.errors.newPassword)}
            {...form.register("newPassword")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="reset-confirm"
          label="Confirm new password"
          error={form.formState.errors.confirmPassword?.message}
          required
        >
          <Input
            id="reset-confirm"
            type="password"
            allowPasswordToggle
            hasError={Boolean(form.formState.errors.confirmPassword)}
            {...form.register("confirmPassword")}
          />
        </FieldWrapper>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={form.formState.isSubmitting || resetMutation.isPending}
        >
          Update Password
        </Button>
      </form>
    </AuthCardShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#020508]" />}>
      <ResetPasswordForm />
    </React.Suspense>
  );
}
