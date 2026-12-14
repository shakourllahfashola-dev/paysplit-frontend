"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Globe } from "lucide-react";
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
    defaultValues: { email: "", password: "", rememberMe: false },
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
    <div className="flex min-h-screen flex-col justify-between bg-white">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-6 lg:px-10">
          <Link href="/" className="rounded-lg">
            <BrandLogo variant="light" />
          </Link>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            Admin Console
          </span>
        </div>
      </header>

      <main id="main-content" className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px]">
          <div className="text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-black">Welcome back!</h1>
            <p className="mt-1.5 text-xs text-gray-700">
              Please enter your details, to log in to your account
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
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
                placeholder="Enter your email"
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
                placeholder="••••••"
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
                href="/admin/forgot-password"
                data-figma-brand="true"
                className="font-medium text-brand-500 hover:underline"
              >
                Forgot password
              </Link>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={form.formState.isSubmitting || loginMutation.isPending}
              >
                Sign in to Admin Console
              </Button>
            </div>
          </form>

          <p className="mt-6 text-center text-xs text-gray-700">
            Looking for your personal account?{" "}
            <Link
              href="/login"
              data-figma-brand="true"
              className="font-medium text-brand-500 hover:underline"
            >
              Customer Sign In
            </Link>
          </p>
        </div>
      </main>

      <footer className="border-t border-gray-100 bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-4 text-xs text-gray-600 lg:px-10">
          <div className="flex items-center gap-5">
            <span className="font-medium text-black">Paysplit 2026</span>
            <Link href="/terms" className="underline hover:text-black">
              Terms of Use
            </Link>
            <Link href="/privacy" className="underline hover:text-black">
              Privacy Policy
            </Link>
          </div>
          <div className="inline-flex items-center gap-2 text-gray-700">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>English</span>
            <span className="text-gray-400">•</span>
            <span className="underline">Nigeria</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
