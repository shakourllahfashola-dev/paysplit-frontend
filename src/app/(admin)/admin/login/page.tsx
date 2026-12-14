"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useAdminLoginMutation } from "@/modules/api/auth";
import { AuthCardShell } from "@/modules/auth/auth-card-shell";
import { loginSchema, type LoginFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { FormFieldError, Input, Label, PasswordInput } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export default function AdminLoginPage() {
  const router = useRouter();
  const loginMutation = useAdminLoginMutation();
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    try {
      await loginMutation.mutateAsync({
        email: values.email,
        password: values.password,
      });
      router.push("/admin");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Invalid email address or password.";
      setSubmitError(message);
      sileo.error({
        title: "Admin sign in failed",
        description: message,
      });
    }
  };

  return (
    <AuthCardShell
      title="Welcome back!"
      subtitle="Please enter your details, to log in to your admin account"
      minimalLayout
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {submitError ? (
          <ErrorBanner title="Admin sign in failed" message={submitError} />
        ) : null}

        <div>
          <Label htmlFor="admin-email">Email</Label>
          <Input
            id="admin-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            className="mt-1.5"
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby={errors.email ? "admin-email-error" : undefined}
            {...register("email")}
          />
          <FormFieldError id="admin-email-error" message={errors.email?.message} />
        </div>

        <div>
          <Label htmlFor="admin-password">Password</Label>
          <div className="mt-1.5">
            <PasswordInput
              id="admin-password"
              autoComplete="current-password"
              placeholder="******"
              aria-invalid={Boolean(errors.password) || undefined}
              aria-describedby={errors.password ? "admin-password-error" : undefined}
              {...register("password")}
            />
          </div>
          <FormFieldError id="admin-password-error" message={errors.password?.message} />
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-850">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
              {...register("rememberMe")}
            />
            <span>Remember for 30 days</span>
          </label>
          <Link
            href="/admin/forgot-password"
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            Forgot password
          </Link>
        </div>

        <div className="border-t border-gray-100 pt-4">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={loginMutation.isPending}
          >
            Confirm
          </Button>
        </div>
      </form>
    </AuthCardShell>
  );
}
