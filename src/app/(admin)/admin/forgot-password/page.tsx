"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useForgotPasswordMutation } from "@/modules/api/auth";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "@/modules/validation/schemas";
import { BrandLogo } from "@/ui/primitives/brand-logo";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export default function AdminForgotPasswordPage() {
  const router = useRouter();
  const forgotMutation = useForgotPasswordMutation("admin");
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
        title: "Admin reset code sent",
        description: "Check your operations mailbox for the 6-digit OTP.",
      });
      router.push(`/admin/reset-password?email=${encodeURIComponent(values.email)}`);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Request failed.");
    }
  });

  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center bg-[#020508] px-4 py-12">
      <div className="w-full max-w-md rounded-[20px] bg-white p-8 shadow-2xl">
        <BrandLogo variant="light" />
        <h1 className="mt-5 text-xl font-semibold text-black">Reset Admin Password</h1>
        <p className="mt-1 text-xs text-gray-700">
          Enter your operations admin email to receive a one-time reset code.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {serverError ? <ErrorBanner title="Request failed" message={serverError} /> : null}
          <FieldWrapper
            id="adm-forgot-email"
            label="Admin email"
            error={form.formState.errors.email?.message}
            required
          >
            <Input
              id="adm-forgot-email"
              type="email"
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

        <p className="mt-6 text-center text-xs">
          <Link href="/admin/login" className="font-medium text-brand-700 hover:underline">
            Back to Admin Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
