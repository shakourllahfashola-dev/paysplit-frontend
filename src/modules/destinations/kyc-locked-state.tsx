import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/ui/primitives/button";
import { Card, CardContent } from "@/ui/primitives/card";

export function KycLockedState({
  title = "Complete KYC to unlock destinations",
  description = "Identity verification and biometric liveness must be approved before creating Wallets, Beneficiaries, or Split Rules.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <Card className="border-warning-accent/30 bg-warning-bg/50">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-warning-bg text-warning-text">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-black">{title}</h2>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-gray-700">{description}</p>
        <div className="mt-5">
          <Button variant="primary" asChild>
            <Link href="/onboarding/profile">Complete Verification</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
