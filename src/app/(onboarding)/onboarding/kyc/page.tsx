"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { sileo } from "sileo";
import { useCurrentUser } from "@/modules/api/auth";
import { useVerifyIdentityMutation } from "@/modules/api/onboarding";
import { kycIdentitySchema, type KycIdentityValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input, SelectField } from "@/ui/primitives/input";
import { ErrorBanner } from "@/ui/primitives/state-feedback";
import { KycFlowShell } from "@/ui/shells/kyc-flow-shell";

function OnboardingKycForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: user } = useCurrentUser();
  const verifyIdentity = useVerifyIdentityMutation();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const paramCountry = searchParams.get("country") ?? user?.countryCode ?? "NG";
  const defaultCountry = (["NG", "GB", "US", "CA", "GH"].includes(paramCountry)
    ? paramCountry
    : "NG") as KycIdentityValues["countryCode"];

  const form = useForm<KycIdentityValues>({
    resolver: zodResolver(kycIdentitySchema),
    defaultValues: {
      countryCode: defaultCountry,
      idType: defaultCountry === "NG" ? "BVN" : "PASSPORT",
      idNumber: "",
    },
  });

  const watchedCountry = useWatch({ control: form.control, name: "countryCode" });
  const watchedId = useWatch({ control: form.control, name: "idNumber" }) ?? "";
  const maskedPreview =
    watchedId.length >= 4
      ? `${"*".repeat(Math.max(0, watchedId.length - 4))}${watchedId.slice(-4)}`
      : "—";

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await verifyIdentity.mutateAsync({
        regionCode: values.countryCode,
        idType: values.idType,
        idValue: values.idNumber,
      });
      sileo.success({
        title: "Identity document submitted",
        description: "Complete biometric liveness verification next.",
      });
      router.push("/onboarding/liveness");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Identity verification failed.");
    }
  });

  return (
    <KycFlowShell
      currentStep="identity"
      userName={user?.firstName ?? "Account"}
      previousHref="/onboarding/profile"
    >
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-black">Identity Verification</h2>
        <p className="mt-1 text-xs text-gray-700">
          {watchedCountry === "NG"
            ? "Nigerian accounts verify with 11-digit BVN or NIN via Dojah before DVA provisioning."
            : "International accounts verify with a valid Passport or National Identity document."}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError ? <ErrorBanner title="KYC submission error" message={serverError} /> : null}

        <FieldWrapper
          id="kyc-country"
          label="Issuing country"
          error={form.formState.errors.countryCode?.message}
          required
        >
          <SelectField id="kyc-country" {...form.register("countryCode")}>
            <option value="NG">Nigeria (Dojah BVN / NIN)</option>
            <option value="GB">United Kingdom</option>
            <option value="US">United States</option>
            <option value="CA">Canada</option>
            <option value="GH">Ghana</option>
          </SelectField>
        </FieldWrapper>

        <FieldWrapper
          id="kyc-id-type"
          label="Document type"
          error={form.formState.errors.idType?.message}
          required
        >
          <SelectField id="kyc-id-type" {...form.register("idType")}>
            {watchedCountry === "NG" ? (
              <>
                <option value="BVN">Bank Verification Number (BVN)</option>
                <option value="NIN">National Identification Number (NIN)</option>
              </>
            ) : (
              <>
                <option value="PASSPORT">International Passport</option>
                <option value="NATIONAL_ID">National ID Card</option>
                <option value="DRIVERS_LICENSE">Driver&apos;s License</option>
              </>
            )}
          </SelectField>
        </FieldWrapper>

        <FieldWrapper
          id="kyc-id-number"
          label="Identity number"
          hint={`Stored securely masked (${maskedPreview}). Raw numbers are never displayed in clear text.`}
          error={form.formState.errors.idNumber?.message}
          required
        >
          <Input
            id="kyc-id-number"
            inputMode={watchedCountry === "NG" ? "numeric" : "text"}
            placeholder={watchedCountry === "NG" ? "22345678901" : "A01234567"}
            hasError={Boolean(form.formState.errors.idNumber)}
            {...form.register("idNumber")}
          />
        </FieldWrapper>

        <div className="flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50/60 p-3.5 text-xs text-brand-850">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
          <p>
            Your document is hashed for duplicate checks and transmitted directly over TLS to our licensed verification provider.
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            size="lg"
            isLoading={form.formState.isSubmitting || verifyIdentity.isPending}
          >
            Verify Identity
          </Button>
        </div>
      </form>
    </KycFlowShell>
  );
}

export default function OnboardingKycPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-white" />}>
      <OnboardingKycForm />
    </React.Suspense>
  );
}
