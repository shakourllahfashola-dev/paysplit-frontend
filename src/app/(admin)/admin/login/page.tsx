"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Shield } from "lucide-react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useAdminLoginMutation } from "@/modules/api/auth";
import { loginSchema, type LoginFormValues } from "@/modules/validation/schemas";
import { BrandLogo } from "@/ui/primitives/brand-logo";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export default function AdminLoginPage() {
  const router = useRouter();
  const loginMutation = useAdminLoginMutation();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await loginMutation.mutateAsync({ email: values.email, password: values.password });
      sileo.success({
        title: "Admin session started",
        description: "Opening isolated operations console.",
      });
      router.push("/admin");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Invalid admin credentials.");
    }
  });

  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-[#020508] px-4 py-12"
    >
      <div className="w-full max-w-md rounded-[20px] border border-gray-150 bg-white p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo variant="light" />
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Admin Portal
          </span>
        </div>

        <h1 className="text-xl font-semibold text-black">Admin Operations Sign In</h1>
        <p className="mt-1 text-xs text-gray-700">
          Isolated session portal for KYC review, settlement oversight, and test pay-ins.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {serverError ? <ErrorBanner title="Sign in failed" message={serverError} /> : null}

          <FieldWrapper
            id="admin-email"
            label="Admin email"
            error={form.formState.errors.email?.message}
            required
          >
            <Input
              id="admin-email"
              type="email"
              placeholder="admin@paysplit.ng"
              hasError={Boolean(form.formState.errors.email)}
              {...form.register("email")}
            />
          </FieldWrapper>

          <FieldWrapper
            id="admin-password"
            label="Password"
            error={form.formState.errors.password?.message}
            required
          >
            <Input
              id="admin-password"
              type="password"
              allowPasswordToggle
              hasError={Boolean(form.formState.errors.password)}
              {...form.register("password")}
            />
          </FieldWrapper>

          <div className="flex justify-end text-xs">
            <Link href="/admin/forgot-password" className="font-medium text-brand-700 hover:underline">
              Forgot admin password?
            </Link>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            isLoading={form.formState.isSubmitting || loginMutation.isPending}
          >
            Sign in to Admin Console
          </Button>
        </form>

        <p className="mt-6 border-t border-gray-100 pt-4 text-center text-xs text-gray-700">
          Looking for your personal account?{" "}
          <Link href="/login" className="font-medium text-brand-700 hover:underline">
            Customer Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
