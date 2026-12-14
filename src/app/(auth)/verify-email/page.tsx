"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { cn } from "@/lib/cn";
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
  const [focused, setFocused] = React.useState(false);

  const emailParam = searchParams.get("email") ?? "";
  const form = useForm<VerifyOtpFormValues>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email: emailParam,
      otp: "",
    },
  });

  const otpValue = useWatch({ control: form.control, name: "otp" }) ?? "";
  const digits = otpValue.replace(/\D/g, "").slice(0, 6);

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
      title="Please check your email"
      subtitle={
        emailParam
          ? `We've sent a 6-digit code to ${emailParam}`
          : "Enter the 6-digit verification code sent to your inbox."
      }
      footer={
        <Link
          href="/login"
          data-figma-brand="true"
          className="font-medium text-brand-500 hover:underline"
        >
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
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

        <div className="space-y-2">
          <label htmlFor="verify-otp" className="block text-xs font-medium text-gray-850">
            6-digit OTP code <span className="text-danger-text">*</span>
          </label>

          <div className="relative">
            <div className="grid grid-cols-6 gap-2 sm:gap-2.5" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const char = digits[idx] ?? "";
                const isActiveBox = focused && idx === Math.min(digits.length, 5);
                return (
                  <div
                    key={idx}
                    className={cn(
                      "flex h-13 items-center justify-center rounded-xl border text-xl font-semibold text-black transition-all",
                      form.formState.errors.otp
                        ? "border-danger-accent bg-danger-bg/30"
                        : isActiveBox
                          ? "border-brand-500 ring-2 ring-brand-500/20 bg-white"
                          : char
                            ? "border-gray-300 bg-white"
                            : "border-gray-200 bg-white"
                    )}
                  >
                    {char}
                  </div>
                );
              })}
            </div>

            <input
              id="verify-otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              aria-label="6-digit OTP code"
              aria-invalid={Boolean(form.formState.errors.otp) || undefined}
              value={otpValue}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(e) => {
                const next = e.target.value.replace(/\D/g, "").slice(0, 6);
                form.setValue("otp", next, { shouldValidate: form.formState.isSubmitted });
              }}
              className="absolute inset-0 h-full w-full cursor-text opacity-0"
            />
          </div>

          {form.formState.errors.otp ? (
            <p role="alert" className="text-xs font-medium text-danger-text">
              {form.formState.errors.otp.message}
            </p>
          ) : null}
        </div>

        <p className="text-center text-xs text-gray-700">
          Didn&apos;t get a code?{" "}
          <button
            type="button"
            disabled={cooldown > 0 || resendMutation.isPending}
            onClick={() => void handleResend()}
            className="font-medium text-gray-850 underline hover:text-black disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Click to resend"}
          </button>
          .
        </p>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={form.formState.isSubmitting || verifyMutation.isPending}
        >
          Verify &amp; Continue
        </Button>
      </form>
    </AuthCardShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#03060A]" />}>
      <VerifyEmailForm />
    </React.Suspense>
  );
}
