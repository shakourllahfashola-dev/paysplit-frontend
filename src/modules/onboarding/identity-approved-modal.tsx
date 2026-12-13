"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/ui/primitives/button";
import { Dialog, DialogContent, ModalFooter } from "@/ui/primitives/dialog";

export function IdentityApprovedModal({
  open,
  onOpenChange,
  onContinueToSalary,
  onGoToDashboard,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinueToSalary: () => void;
  onGoToDashboard: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Identity Approved"
        description="Your KYC verification is approved and your dedicated PaySplit salary account is provisioned."
      >
        <div className="flex flex-col items-center rounded-2xl border border-success-accent/30 bg-success-bg/60 p-6 text-center">
          <CheckCircle2 className="h-10 w-10 text-success-text" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-black">Dedicated Salary Account Ready</p>
          <p className="mt-1 text-xs text-gray-700">
            Wema Bank (PaySplit DVA) • 9940182736
          </p>
        </div>

        <ModalFooter>
          <Button type="button" variant="outline" onClick={onGoToDashboard}>
            Go to Dashboard
          </Button>
          <Button type="button" variant="primary" onClick={onContinueToSalary}>
            Configure Expected Salary
          </Button>
        </ModalFooter>
      </DialogContent>
    </Dialog>
  );
}
