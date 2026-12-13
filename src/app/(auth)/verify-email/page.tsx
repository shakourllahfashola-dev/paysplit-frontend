"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useResendVerificationMutation, useVerifyEmailMutation } from "@/modules/api/auth";
import { AuthCardShell } from "@/modules/auth/auth-card-shell";
import { verifyOtpSchema, type VerifyOtpFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verifyMutation = useVerifyEmailMutation();
  const resendMutation = useResendVerificationMutation();
  const [cooldown, setCooldown] = React.useState(0);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<VerifyOtpFormValues>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email: searchParams.get("email") ?? "",
      otp: "",
    },
  });

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await verifyMutation.mutateAsync({ email: values.email, code: values.otp });
      sileo.success({
        title: "Email verified",
        description: "Continue with your KYC profile setup.",
      });
      router.push("/onboarding/profile");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Invalid verification code.");
    }
  });

  const handleResend = async () => {
    const email = form.getValues("email");
    if (!email) return;
    try {
      await resendMutation.mutateAsync({ email });
      setCooldown(60);
      sileo.info({
        title: "Code re-sent",
        description: "A fresh 6-digit verification OTP has been dispatched.",
      });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Could not resend OTP.");
    }
  };

  return (
    <AuthCardShell
      title="Verify your email"
      subtitle="Enter the 6-digit verification code sent to your inbox."
      footer={
        <Link href="/login" className="font-medium text-brand-700 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError ? <ErrorBanner title="Verification failed" message={serverError} /> : null}

        <FieldWrapper
          id="verify-email"
          label="Email address"
          error={form.formState.errors.email?.message}
          required
        >
          <Input
            id="verify-email"
            type="email"
            hasError={Boolean(form.formState.errors.email)}
            {...form.register("email")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="verify-otp"
          label="6-digit OTP code"
          error={form.formState.errors.otp?.message}
          hint="Check your inbox or dev logs if running locally."
          required
        >
          <Input
            id="verify-otp"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            className="text-center font-mono text-base tracking-[0.35em]"
            hasError={Boolean(form.formState.errors.otp)}
            {...form.register("otp")}
          />
        </FieldWrapper>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={form.formState.isSubmitting || verifyMutation.isPending}
        >
          Verify &amp; Continue
        </Button>

        <div className="text-center">
          <button
            type="button"
            disabled={cooldown > 0 || resendMutation.isPending}
            onClick={() => void handleResend()}
            className="text-xs font-medium text-brand-700 hover:underline disabled:cursor-not-allowed disabled:text-gray-500 cursor-pointer"
          >
            {cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend verification code"}
          </button>
        </div>
      </form>
    </AuthCardShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#020508]" />}>
      <VerifyEmailForm />
    </React.Suspense>
  );
}
