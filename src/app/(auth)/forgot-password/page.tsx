"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useForgotPasswordMutation } from "@/modules/api/auth";
import { AuthCardShell } from "@/modules/auth/auth-card-shell";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const forgotMutation = useForgotPasswordMutation("customer");
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await forgotMutation.mutateAsync({ email: values.email });
      sileo.success({
        title: "Reset instructions sent",
        description: "If an account exists for that email, you'll receive a 6-digit reset OTP.",
      });
      router.push(`/reset-password?email=${encodeURIComponent(values.email)}`);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Could not send reset code.");
    }
  });

  return (
    <AuthCardShell
      title="Reset your password"
      subtitle="Enter your registered email address and we'll send a one-time reset code."
      footer={
        <Link href="/login" className="font-medium text-brand-700 hover:underline">
          Remembered your password? Sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError ? <ErrorBanner title="Request failed" message={serverError} /> : null}

        <FieldWrapper
          id="forgot-email"
          label="Email address"
          error={form.formState.errors.email?.message}
          required
        >
          <Input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="adaeze@company.ng"
            hasError={Boolean(form.formState.errors.email)}
            {...form.register("email")}
          />
        </FieldWrapper>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={form.formState.isSubmitting || forgotMutation.isPending}
        >
          Send Reset OTP
        </Button>
      </form>
    </AuthCardShell>
  );
}
