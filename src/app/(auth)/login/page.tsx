"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { ApiError } from "@/lib/api/problem";
import { useCustomerLoginMutation } from "@/modules/api/auth";
import { AuthCardShell } from "@/modules/auth/auth-card-shell";
import { loginSchema, type LoginFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { FormFieldError, Input, Label, PasswordInput } from "@/ui/primitives/input";
import { ErrorBanner, LoadingSkeleton } from "@/ui/primitives/state-feedback";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginMutation = useCustomerLoginMutation();
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: searchParams.get("email") ?? "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    try {
      await loginMutation.mutateAsync({
        email: values.email,
        password: values.password,
        rememberMe: Boolean(values.rememberMe),
      });
      const nextPath = searchParams.get("next");
      router.push(
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/dashboard"
      );
    } catch (err) {
      if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        router.push(`/verify-email?email=${encodeURIComponent(values.email.trim())}`);
        return;
      }
      const message = err instanceof Error ? err.message : "Invalid email address or password.";
      setSubmitError(message);
      sileo.error({
        title: "Sign in failed",
        description: message,
      });
    }
  };

  return (
    <AuthCardShell
      title="Welcome back!"
      subtitle="Please enter your details, to log in to your account"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800"
          >
            Create One
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {submitError ? <ErrorBanner title="Sign in failed" message={submitError} /> : null}

        <div>
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            className="mt-1.5"
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
          />
          <FormFieldError id="login-email-error" message={errors.email?.message} />
        </div>

        <div>
          <Label htmlFor="login-password">Password</Label>
          <div className="mt-1.5">
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              placeholder="******"
              aria-invalid={Boolean(errors.password) || undefined}
              aria-describedby={errors.password ? "login-password-error" : undefined}
              {...register("password")}
            />
          </div>
          <FormFieldError id="login-password-error" message={errors.password?.message} />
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
            href="/forgot-password"
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            Forgot password
          </Link>
        </div>

        <div className="-mx-6 border-t border-gray-100 px-6 pt-5 sm:-mx-8 sm:px-8">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={loginMutation.isPending}
            className="w-full"
          >
            Confirm
          </Button>
        </div>
      </form>
    </AuthCardShell>
  );
}

export default function CustomerLoginPage() {
  return (
    <React.Suspense
      fallback={
        <main className="mx-auto max-w-md px-4 py-16">
          <LoadingSkeleton rows={4} label="Loading sign in" />
        </main>
      }
    >
      <LoginForm />
    </React.Suspense>
  );
}
