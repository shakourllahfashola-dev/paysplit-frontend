"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Circle } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { ApiError } from "@/lib/api/problem";
import { useRegisterMutation } from "@/modules/api/auth";
import { AuthCardShell } from "@/modules/auth/auth-card-shell";
import { registerSchema, type RegisterFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input, SelectField } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export default function RegisterPage() {
  const router = useRouter();
  const registerMutation = useRegisterMutation();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      countryCode: "NG",
      password: "",
      confirmPassword: "",
      acceptTerms: true,
    },
  });

  const passwordVal = useWatch({ control: form.control, name: "password" }) ?? "";
  const checks = [
    { label: "8+ characters", ok: passwordVal.length >= 8 },
    { label: "Uppercase & lowercase", ok: /[A-Z]/.test(passwordVal) && /[a-z]/.test(passwordVal) },
    { label: "At least one number", ok: /\d/.test(passwordVal) },
  ];

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await registerMutation.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      sileo.success({
        title: "Verification code sent",
        description: `Check ${values.email} for your 6-digit OTP.`,
      });
      router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        for (const [field, msg] of Object.entries(err.fieldErrors)) {
          if (field in values) {
            form.setError(field as keyof RegisterFormValues, { message: msg });
          }
        }
      }
      setServerError(err instanceof Error ? err.message : "Could not create account.");
    }
  });

  return (
    <AuthCardShell
      title="Create an account"
      subtitle="Enter your details to create your PaySplit account"
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href="/login"
            data-figma-brand="true"
            className="font-semibold text-brand-500 underline hover:text-brand-600"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError ? <ErrorBanner title="Registration error" message={serverError} /> : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldWrapper
            id="reg-first-name"
            label="First name"
            error={form.formState.errors.firstName?.message}
            required
          >
            <Input
              id="reg-first-name"
              placeholder="Adaeze"
              hasError={Boolean(form.formState.errors.firstName)}
              {...form.register("firstName")}
            />
          </FieldWrapper>

          <FieldWrapper
            id="reg-last-name"
            label="Last name"
            error={form.formState.errors.lastName?.message}
            required
          >
            <Input
              id="reg-last-name"
              placeholder="Okafor"
              hasError={Boolean(form.formState.errors.lastName)}
              {...form.register("lastName")}
            />
          </FieldWrapper>
        </div>

        <FieldWrapper
          id="reg-email"
          label="Email address"
          error={form.formState.errors.email?.message}
          required
        >
          <Input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="adaeze@company.ng"
            hasError={Boolean(form.formState.errors.email)}
            {...form.register("email")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="reg-country"
          label="Country"
          error={form.formState.errors.countryCode?.message}
          required
        >
          <SelectField id="reg-country" {...form.register("countryCode")}>
            <option value="NG">Nigeria (NGN • Dedicated Virtual Account)</option>
            <option value="GB">United Kingdom</option>
            <option value="US">United States</option>
            <option value="CA">Canada</option>
            <option value="GH">Ghana</option>
          </SelectField>
        </FieldWrapper>

        <FieldWrapper
          id="reg-password"
          label="Password"
          error={form.formState.errors.password?.message}
          required
        >
          <Input
            id="reg-password"
            type="password"
            allowPasswordToggle
            placeholder="Create a strong password"
            hasError={Boolean(form.formState.errors.password)}
            {...form.register("password")}
          />
        </FieldWrapper>

        <ul className="space-y-1 rounded-xl bg-surface-subtle p-3">
          {checks.map((check) => (
            <li key={check.label} className="flex items-center gap-2 text-[11px]">
              {check.ok ? (
                <Check className="h-3.5 w-3.5 text-success-text" aria-hidden="true" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
              )}
              <span className={check.ok ? "font-medium text-success-text" : "text-gray-700"}>
                {check.label}
              </span>
            </li>
          ))}
        </ul>

        <FieldWrapper
          id="reg-confirm-password"
          label="Confirm password"
          error={form.formState.errors.confirmPassword?.message}
          required
        >
          <Input
            id="reg-confirm-password"
            type="password"
            allowPasswordToggle
            placeholder="Repeat your password"
            hasError={Boolean(form.formState.errors.confirmPassword)}
            {...form.register("confirmPassword")}
          />
        </FieldWrapper>

        <div className="space-y-1">
          <label className="flex items-start gap-2.5 text-xs text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-700"
              {...form.register("acceptTerms")}
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="font-medium text-brand-700 hover:underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-medium text-brand-700 hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {form.formState.errors.acceptTerms ? (
            <p role="alert" className="text-xs font-medium text-danger-text">
              {form.formState.errors.acceptTerms.message}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={form.formState.isSubmitting || registerMutation.isPending}
        >
          Create Account
        </Button>
      </form>
    </AuthCardShell>
  );
}
