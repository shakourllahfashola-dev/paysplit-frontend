"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { ApiError } from "@/lib/api/problem";
import { useRegisterMutation } from "@/modules/api/auth";
import { AuthCardShell } from "@/modules/auth/auth-card-shell";
import { registerSchema, type RegisterFormValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { FormFieldError, Input, Label, PasswordInput } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";

export default function CustomerRegisterPage() {
  const router = useRouter();
  const registerMutation = useRegisterMutation();
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    setError,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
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

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitError(null);
    try {
      await registerMutation.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      sileo.success({
        title: "Account created",
        description: "We sent a 6-digit verification code to your email.",
      });
      router.push(`/verify-email?email=${encodeURIComponent(values.email.trim())}`);
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        for (const [field, msg] of Object.entries(err.fieldErrors)) {
          if (field in values) {
            setError(field as keyof RegisterFormValues, { message: msg });
          }
        }
      }
      const message = err instanceof Error ? err.message : "Unable to create your account.";
      setSubmitError(message);
      sileo.error({
        title: "Registration failed",
        description: message,
      });
    }
  };

  return (
    <AuthCardShell
      title="Create an account"
      subtitle="Enter your details to create your PaySplit account"
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {submitError ? <ErrorBanner title="Registration failed" message={submitError} /> : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="register-first-name">First Name</Label>
            <Input
              id="register-first-name"
              autoComplete="given-name"
              placeholder="Enter first name"
              className="mt-1.5"
              aria-invalid={Boolean(errors.firstName) || undefined}
              aria-describedby={errors.firstName ? "register-first-name-error" : undefined}
              {...register("firstName")}
            />
            <FormFieldError id="register-first-name-error" message={errors.firstName?.message} />
          </div>

          <div>
            <Label htmlFor="register-last-name">Last Name</Label>
            <Input
              id="register-last-name"
              autoComplete="family-name"
              placeholder="Enter last name"
              className="mt-1.5"
              aria-invalid={Boolean(errors.lastName) || undefined}
              aria-describedby={errors.lastName ? "register-last-name-error" : undefined}
              {...register("lastName")}
            />
            <FormFieldError id="register-last-name-error" message={errors.lastName?.message} />
          </div>
        </div>

        <div>
          <Label htmlFor="register-email">Email</Label>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            className="mt-1.5"
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            {...register("email")}
          />
          <FormFieldError id="register-email-error" message={errors.email?.message} />
        </div>

        <div>
          <Label htmlFor="register-password">Password</Label>
          <div className="mt-1.5">
            <PasswordInput
              id="register-password"
              autoComplete="new-password"
              placeholder="Create a strong password"
              aria-invalid={Boolean(errors.password) || undefined}
              aria-describedby={
                errors.password
                  ? "register-password-hint register-password-error"
                  : "register-password-hint"
              }
              {...register("password")}
            />
          </div>
          <p id="register-password-hint" className="mt-1 text-xs text-gray-700">
            At least 8 characters with uppercase, lowercase, and a number.
          </p>
          <FormFieldError id="register-password-error" message={errors.password?.message} />
        </div>

        <div>
          <Label htmlFor="register-confirm-password">Confirm Password</Label>
          <div className="mt-1.5">
            <PasswordInput
              id="register-confirm-password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              aria-invalid={Boolean(errors.confirmPassword) || undefined}
              aria-describedby={
                errors.confirmPassword ? "register-confirm-password-error" : undefined
              }
              {...register("confirmPassword")}
            />
          </div>
          <FormFieldError
            id="register-confirm-password-error"
            message={errors.confirmPassword?.message}
          />
        </div>

        <div className="-mx-6 border-t border-gray-100 px-6 pt-5 sm:-mx-8 sm:px-8">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={registerMutation.isPending}
            className="w-full"
          >
            Confirm
          </Button>
        </div>
      </form>
    </AuthCardShell>
  );
}
