"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, Sparkles } from "lucide-react";
import { sileo } from "sileo";
import { useCurrentUser } from "@/modules/api/auth";
import { useVerifyLivenessMutation } from "@/modules/api/onboarding";
import type { SalaryAccountSummary } from "@/modules/contracts/types";
import { IdentityApprovedModal } from "@/modules/onboarding/identity-approved-modal";
import { SalarySetupModal } from "@/modules/onboarding/salary-setup-modal";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { ErrorBanner } from "@/ui/primitives/state-feedback";
import { KycFlowShell } from "@/ui/shells/kyc-flow-shell";

const SAMPLE_SELFIE_BASE64 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

export default function OnboardingLivenessPage() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const verifyLiveness = useVerifyLivenessMutation();
  const [captured, setCaptured] = React.useState(false);
  const [provisionedAccount, setProvisionedAccount] = React.useState<SalaryAccountSummary | null>(null);
  const [approvedModalOpen, setApprovedModalOpen] = React.useState(false);
  const [salaryModalOpen, setSalaryModalOpen] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const handleCapture = async () => {
    setServerError(null);
    try {
      const res = await verifyLiveness.mutateAsync({ selfieBase64: SAMPLE_SELFIE_BASE64 });
      setCaptured(true);
      setProvisionedAccount(res.salaryAccount);
      sileo.success({
        title: "Liveness check passed",
        description: "Your identity is verified and your dedicated salary account is ready.",
      });
      setApprovedModalOpen(true);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Liveness check failed.");
    }
  };

  return (
    <KycFlowShell
      currentStep="liveness"
      userName={user?.firstName ?? "Account"}
      previousHref="/onboarding/kyc"
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-black">Biometrics Liveness</h2>
          <p className="mt-1 text-xs text-gray-700">
            Center your face inside the frame under good lighting to complete verification.
          </p>
        </div>
        <Badge variant={captured ? "success" : "brand"}>
          {captured ? "Verified" : "Ready"}
        </Badge>
      </div>

      {serverError ? <ErrorBanner title="Liveness error" message={serverError} className="mb-4" /> : null}

      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-surface-subtle px-6 py-10 text-center">
        <div
          className={`flex h-28 w-28 items-center justify-center rounded-full border-4 ${
            captured
              ? "border-success-accent bg-success-bg text-success-text"
              : "border-brand-400 bg-brand-50 text-brand-700"
          }`}
        >
          {captured ? (
            <CheckCircle2 className="h-12 w-12" aria-hidden="true" />
          ) : (
            <Camera className="h-10 w-10" aria-hidden="true" />
          )}
        </div>

        <p className="mt-4 text-sm font-medium text-black">
          {captured ? "Liveness check completed" : "Position face centered in camera view"}
        </p>
        <p className="mt-1 max-w-sm text-xs text-gray-600">
          {captured
            ? "Face match passed verification. Configure expected payday details to enable split previews."
            : "We match a real-time selfie frame against your verified government record."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            size="lg"
            isLoading={verifyLiveness.isPending}
            onClick={() => void handleCapture()}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {captured ? "Re-run Check" : "Start Liveness Check"}
          </Button>
          {captured ? (
            <Button type="button" variant="outline" size="lg" onClick={() => setSalaryModalOpen(true)}>
              Configure Expected Salary
            </Button>
          ) : null}
        </div>
      </div>

      <IdentityApprovedModal
        open={approvedModalOpen}
        onOpenChange={setApprovedModalOpen}
        salaryAccount={provisionedAccount}
        onContinueToSalary={() => {
          setApprovedModalOpen(false);
          setSalaryModalOpen(true);
        }}
        onGoToDashboard={() => {
          setApprovedModalOpen(false);
          router.push("/dashboard");
        }}
      />

      <SalarySetupModal
        open={salaryModalOpen}
        onOpenChange={setSalaryModalOpen}
        onSaved={() => router.push("/dashboard")}
      />
    </KycFlowShell>
  );
}
