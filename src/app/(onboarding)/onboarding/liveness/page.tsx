"use client";

import * as React from "react";
import { Camera, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { sileo } from "sileo";
import { ApiError } from "@/lib/api/problem";
import { useCurrentUser } from "@/modules/api/auth";
import { useVerifyLivenessMutation } from "@/modules/api/onboarding";
import { IdentityApprovedModal } from "@/modules/onboarding/identity-approved-modal";
import { Button } from "@/ui/primitives/button";
import { LoadingSkeleton } from "@/ui/primitives/state-feedback";
import { KycFlowShell } from "@/ui/shells/kyc-flow-shell";

const FALLBACK_LIVENESS_FRAME =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

export default function OnboardingLivenessPage() {
  const router = useRouter();
  const { data: user, isLoading, error } = useCurrentUser();
  const submitLiveness = useVerifyLivenessMutation();

  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = React.useState(false);
  const [approvedMessage, setApprovedMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (error instanceof ApiError && error.status === 401) {
      router.replace("/login");
    }
  }, [error, router]);

  React.useEffect(() => {
    let activeStream: MediaStream | null = null;
    let cancelled = false;

    async function enableCamera() {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        activeStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraActive(true);
        }
      } catch {
        setCameraActive(false);
      }
    }

    void enableCamera();

    return () => {
      cancelled = true;
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleCapture = async () => {
    let frameData = FALLBACK_LIVENESS_FRAME;
    if (cameraActive && videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        frameData = canvas.toDataURL("image/jpeg", 0.8);
      }
    }

    try {
      const response = await submitLiveness.mutateAsync({ selfieBase64: frameData });
      setApprovedMessage(
        response.kyc?.failureReason ??
          "Your identity and biometric liveness check have been authenticated by the provider."
      );
    } catch (err) {
      sileo.error({
        title: "Liveness verification failed",
        description: err instanceof Error ? err.message : "Biometric check could not be completed.",
      });
    }
  };

  if (isLoading || (error instanceof ApiError && error.status === 401)) {
    return (
      <KycFlowShell
        currentStep="liveness"
        userName="Loading..."
        previousHref="/onboarding/kyc"
      >
        <LoadingSkeleton rows={4} label="Loading biometric liveness capture" />
      </KycFlowShell>
    );
  }

  return (
    <>
      <KycFlowShell
        currentStep="liveness"
        userName={user?.firstName ?? "Account"}
        previousHref="/onboarding/kyc"
      >
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-black">
            Biometric Liveness Verification
          </h2>
          <p className="mt-1.5 text-sm text-gray-700">
            Ensure you are in good lighting. Look directly into the camera frame.
          </p>

          <div className="mt-6 space-y-4">
            <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-gray-150 bg-surface-muted sm:h-72">
              <div className="relative flex h-48 w-48 items-center justify-center overflow-hidden rounded-full border-4 border-success-accent bg-white shadow-sm">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  aria-label="Live camera preview"
                  className={cameraActive ? "h-full w-full object-cover" : "hidden"}
                />
                {!cameraActive ? (
                  <div className="flex flex-col items-center justify-center px-4 text-center text-gray-700">
                    <UserCheck className="h-12 w-12 text-brand-700" aria-hidden="true" />
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-gray-800">
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      Guided capture ready
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            <p className="text-center text-xs font-medium text-gray-800">
              Position your face inside the oval
            </p>

            <Button
              type="button"
              variant="primary"
              size="lg"
              isLoading={submitLiveness.isPending}
              onClick={() => void handleCapture()}
              className="w-full"
            >
              Take shot
            </Button>
          </div>
        </div>
      </KycFlowShell>

      <IdentityApprovedModal
        open={Boolean(approvedMessage)}
        providerLabel={approvedMessage ?? undefined}
        continueHref="/dashboard?setup=salary"
      />
    </>
  );
}
