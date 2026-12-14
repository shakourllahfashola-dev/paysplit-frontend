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
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginMutation = useCustomerLoginMutation();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: searchParams.get("email") ?? "",
      password: "",
      rememberMe: false,
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await loginMutation.mutateAsync({
        email: values.email,
        password: values.password,
        rememberMe: Boolean(values.rememberMe),
      });
      sileo.success({
        title: "Signed in",
        description: "Welcome back to PaySplit.",
      });
      const nextPath = searchParams.get("next");
      router.push(
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/dashboard"
      );
    } catch (err) {
      if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
        return;
      }
      setServerError(err instanceof Error ? err.message : "Invalid email or password.");
    }
  });

  return (
    <AuthCardShell
      title="Welcome back!"
      subtitle="Please enter your details, to log in to your account"
      footer={
        <div className="space-y-2">
          <p>
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              data-figma-brand="true"
              className="font-semibold text-brand-500 underline hover:text-brand-600"
            >
              Create One
            </Link>
          </p>
          <p className="text-[11px] text-gray-700">
            Operations team?{" "}
            <Link href="/admin/login" className="font-medium text-gray-800 hover:underline">
              Open Admin Portal
            </Link>
          </p>
        </div>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError ? <ErrorBanner title="Sign in failed" message={serverError} /> : null}

        <FieldWrapper
          id="login-email"
          label="Email address"
          error={form.formState.errors.email?.message}
          required
        >
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="adaeze@company.ng"
            hasError={Boolean(form.formState.errors.email)}
            {...form.register("email")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="login-password"
          label="Password"
          error={form.formState.errors.password?.message}
          required
        >
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            allowPasswordToggle
            placeholder="Enter your password"
            hasError={Boolean(form.formState.errors.password)}
            {...form.register("password")}
          />
        </FieldWrapper>

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
              {...form.register("rememberMe")}
            />
            Remember for 30 days
          </label>
          <Link
            href="/forgot-password"
            data-figma-brand="true"
            className="font-medium text-brand-500 hover:underline"
          >
            Forgot password
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={form.formState.isSubmitting || loginMutation.isPending}
        >
          Sign in
        </Button>
      </form>
    </AuthCardShell>
  );
}

export default function CustomerLoginPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#020508]" />}>
      <LoginForm />
    </React.Suspense>
  );
}
