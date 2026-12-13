"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { useFixtureStore } from "@/modules/preview/fixture-store";
import { onboardingProfileSchema, type OnboardingProfileValues } from "@/modules/validation/schemas";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input, SelectField } from "@/ui/primitives/input";
import { KycFlowShell } from "@/ui/shells/kyc-flow-shell";

export default function OnboardingProfilePage() {
  const router = useRouter();
  const { user, updateUser } = useFixtureStore();

  const form = useForm<OnboardingProfileValues>({
    resolver: zodResolver(onboardingProfileSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      countryCode: (["NG", "GB", "US", "CA", "GH"].includes(user.countryCode)
        ? user.countryCode
        : "NG") as OnboardingProfileValues["countryCode"],
      phoneNumber: user.phoneNumber ?? "+2348091234567",
      dateOfBirth: "1995-04-18",
      residentialAddress: "14 Admiralty Way, Lekki Phase 1, Lagos",
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    updateUser({
      firstName: values.firstName,
      lastName: values.lastName,
      countryCode: values.countryCode,
      phoneNumber: values.phoneNumber,
    });
    sileo.success({
      title: "Profile saved",
      description: "Proceed to identity document verification.",
    });
    router.push("/onboarding/kyc");
  });

  return (
    <KycFlowShell currentStep="profile" userName={user.firstName}>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-black">Profile Basics</h2>
        <p className="mt-1 text-xs text-gray-700">
          Confirm your legal name, residence country, and contact phone number.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldWrapper
            id="ob-first"
            label="First name"
            error={form.formState.errors.firstName?.message}
            required
          >
            <Input
              id="ob-first"
              hasError={Boolean(form.formState.errors.firstName)}
              {...form.register("firstName")}
            />
          </FieldWrapper>
          <FieldWrapper
            id="ob-last"
            label="Last name"
            error={form.formState.errors.lastName?.message}
            required
          >
            <Input
              id="ob-last"
              hasError={Boolean(form.formState.errors.lastName)}
              {...form.register("lastName")}
            />
          </FieldWrapper>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldWrapper
            id="ob-country"
            label="Country of residence"
            error={form.formState.errors.countryCode?.message}
            required
          >
            <SelectField id="ob-country" {...form.register("countryCode")}>
              <option value="NG">Nigeria (NG)</option>
              <option value="GB">United Kingdom (GB)</option>
              <option value="US">United States (US)</option>
              <option value="CA">Canada (CA)</option>
              <option value="GH">Ghana (GH)</option>
            </SelectField>
          </FieldWrapper>

          <FieldWrapper
            id="ob-phone"
            label="Phone number"
            error={form.formState.errors.phoneNumber?.message}
            required
          >
            <Input
              id="ob-phone"
              placeholder="+2348012345678"
              hasError={Boolean(form.formState.errors.phoneNumber)}
              {...form.register("phoneNumber")}
            />
          </FieldWrapper>
        </div>

        <FieldWrapper
          id="ob-dob"
          label="Date of birth"
          error={form.formState.errors.dateOfBirth?.message}
          required
        >
          <Input
            id="ob-dob"
            type="date"
            hasError={Boolean(form.formState.errors.dateOfBirth)}
            {...form.register("dateOfBirth")}
          />
        </FieldWrapper>

        <FieldWrapper
          id="ob-address"
          label="Residential address"
          error={form.formState.errors.residentialAddress?.message}
          required
        >
          <Input
            id="ob-address"
            hasError={Boolean(form.formState.errors.residentialAddress)}
            {...form.register("residentialAddress")}
          />
        </FieldWrapper>

        <div className="flex justify-end pt-2">
          <Button type="submit" size="lg" isLoading={form.formState.isSubmitting}>
            Save & Continue
          </Button>
        </div>
      </form>
    </KycFlowShell>
  );
}
