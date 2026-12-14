"use client";

import { Check, Star } from "lucide-react";
import type { SalaryAccountSummary } from "@/modules/contracts/types";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";

export function IdentityApprovedModal({
  open,
  onOpenChange,
  salaryAccount,
  onContinueToSalary,
  onGoToDashboard,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salaryAccount?: SalaryAccountSummary | null;
  onContinueToSalary: () => void;
  onGoToDashboard: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Identity Approved"
        description="Your account and KYC verification are confirmed. Personalize your expected salary schedule or jump straight to your dashboard."
        className="max-w-xl"
      >
        <div className="relative flex flex-col items-center py-4 text-center">
          {/* Celebratory radial glow + Figma gradient checkmark circle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-4 h-36 w-36 rounded-full opacity-25 blur-xl"
            style={{
              background: "radial-gradient(circle, #33A7F5 0%, rgba(255,255,255,0) 70%)",
            }}
          />
          <div
            className="relative flex h-24 w-24 items-center justify-center rounded-full shadow-lg"
            style={{
              background: "linear-gradient(180deg, #071926 0%, #1F6493 52%, #33A7F5 100%)",
            }}
          >
            <Check className="h-11 w-11 stroke-[3] text-white" aria-hidden="true" />
          </div>

          <p className="mt-4 text-sm font-semibold text-black">
            {salaryAccount
              ? `Dedicated Salary Account Ready • ${salaryAccount.bankName} (${salaryAccount.accountNumber})`
              : "Dedicated Salary Account Provisioned"}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-150 bg-white p-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-700">
              <Star className="h-3 w-3 fill-gray-500 text-gray-500" aria-hidden="true" />
              Step 1
            </span>
            <p className="mt-2.5 text-sm font-semibold text-black">
              Profile &amp; Identity Verification
            </p>
            <p className="mt-0.5 text-xs text-gray-700">Biometric liveness completed</p>
          </div>

          <div className="rounded-2xl border border-gray-150 bg-white p-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-700">
              <Star className="h-3 w-3 fill-gray-500 text-gray-500" aria-hidden="true" />
              Step 2
            </span>
            <p className="mt-2.5 text-sm font-semibold text-black">Setup Checklist</p>
            <p className="mt-0.5 text-xs text-gray-700">Income, wallets &amp; split rules</p>
          </div>
        </div>

        <ModalFooter className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button type="button" variant="outline" size="lg" className="w-full" onClick={onGoToDashboard}>
            Go to Dashboard
          </Button>
          <Button type="button" variant="primary" size="lg" className="w-full" onClick={onContinueToSalary}>
            Configure Expected Salary
          </Button>
        </ModalFooter>
      </DialogContent>
    </Dialog>
  );
}
